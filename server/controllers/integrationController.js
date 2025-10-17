import integrationService from '../services/integrationService.js';

class IntegrationController {
  async removeIntegration(req, res) {
    try {
      const result = await integrationService.removeIntegration(req.user._id);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async resyncIntegration(req, res) {
    try {
      const result = await integrationService.resyncIntegration(req.user._id);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getStatus(req, res) {
    try {
      const status = await integrationService.getIntegrationStatus(req.user._id);
      res.json(status);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new IntegrationController();
