import GithubIntegration from '../models/GithubIntegration.js';

class IntegrationRepository {
  async findByUserId(userId) {
    return await GithubIntegration.findOne({ userId });
  }

  async create(integrationData) {
    return await GithubIntegration.create(integrationData);
  }

  async update(userId, integrationData) {
    return await GithubIntegration.findOneAndUpdate(
      { userId },
      integrationData,
      { new: true, upsert: true }
    );
  }

  async delete(userId) {
    return await GithubIntegration.findOneAndDelete({ userId });
  }

  async updateSyncStatus(userId, status, error = null) {
    const update = {
      integrationStatus: status,
      lastSyncedAt: new Date()
    };

    if (error) {
      update.$push = {
        syncErrors: {
          error: error.message || error,
          timestamp: new Date()
        }
      };
    }

    return await GithubIntegration.findOneAndUpdate(
      { userId },
      update,
      { new: true, upsert: true }
    );
  }
}

export default new IntegrationRepository();
