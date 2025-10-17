import dataSyncService from '../services/dataSyncService.js';

class DataController {
  async getCollections(req, res) {
    try {
      const collections = await dataSyncService.getCollections();
      res.json({
        success: true,
        data: collections.map(c => ({ name: c.name, label: c.label }))
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getCollectionData(req, res) {
    try {
      const { collection } = req.params;
      const {
        page = 1,
        limit = 100,
        sortField = 'createdAt',
        sortOrder = 'desc',
        search = '',
        filters = '{}'
      } = req.query;

      const Model = dataSyncService.getModel(collection);
      if (!Model) {
        return res.status(404).json({ error: 'Collection not found' });
      }

      const query = { userId: req.user._id };

      try {
        const filterObj = JSON.parse(filters);
        Object.keys(filterObj).forEach(key => {
          if (filterObj[key]) {
            query[key] = new RegExp(filterObj[key], 'i');
          }
        });
      } catch (e) {
        console.error('Error parsing filters:', e);
      }

      if (search) {
        const schema = Model.schema.obj;
        const searchFields = Object.keys(schema).filter(key => {
          const type = schema[key].type || schema[key];
          return type === String;
        });

        if (searchFields.length > 0) {
          query.$or = searchFields.map(field => ({
            [field]: new RegExp(search, 'i')
          }));
        }
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);
      const sortObj = { [sortField]: sortOrder === 'asc' ? 1 : -1 };

      const [data, total] = await Promise.all([
        Model.find(query)
          .sort(sortObj)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Model.countDocuments(query)
      ]);

      let fields = [];
      if (data.length > 0) {
        const sampleDoc = data[0];
        fields = Object.keys(sampleDoc).filter(key => 
          !key.startsWith('_') && key !== '__v' && key !== 'userId'
        );
      } else {
        const schema = Model.schema.obj;
        fields = Object.keys(schema).filter(key => 
          !key.startsWith('_') && key !== '__v' && key !== 'userId'
        );
      }

      res.json({
        success: true,
        data,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        },
        fields
      });
    } catch (error) {
      console.error('Error fetching collection data:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async syncAllData(req, res) {
    try {
      const userId = req.user._id;
      const accessToken = req.user.accessToken;

      dataSyncService.syncAllData(userId, accessToken)
        .catch(error => console.error('Background sync error:', error));

      res.json({
        success: true,
        message: 'Data sync started in background'
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async syncOrganization(req, res) {
    try {
      const { org } = req.params;
      const userId = req.user._id;
      const accessToken = req.user.accessToken;

      dataSyncService.syncOrgData(userId, accessToken, org)
        .catch(error => console.error('Background org sync error:', error));

      res.json({
        success: true,
        message: `Syncing data for ${org} in background`
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async globalSearch(req, res) {
    try {
      const { search } = req.query;
      if (!search) {
        return res.status(400).json({ error: 'Search query required' });
      }

      const collections = await dataSyncService.getCollections();
      const results = {};

      for (const collection of collections) {
        const Model = collection.model;
        const schema = Model.schema.obj;
        const searchFields = Object.keys(schema).filter(key => {
          const type = schema[key].type || schema[key];
          return type === String;
        });

        if (searchFields.length > 0) {
          const query = {
            userId: req.user._id,
            $or: searchFields.map(field => ({
              [field]: new RegExp(search, 'i')
            }))
          };

          const count = await Model.countDocuments(query);
          const data = await Model.find(query).limit(10).lean();

          results[collection.name] = {
            count,
            label: collection.label,
            sample: data
          };
        }
      }

      res.json({
        success: true,
        search,
        results
      });
    } catch (error) {
      console.error('Error in global search:', error);
      res.status(500).json({ error: error.message });
    }
  }
}

export default new DataController();
