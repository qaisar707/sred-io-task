import integrationRepository from '../repositories/integrationRepository.js';
import userRepository from '../repositories/userRepository.js';
import githubService from './githubService.js';
import dataSyncService from './dataSyncService.js';

class IntegrationService {
  async createIntegration(userId) {
    return await integrationRepository.create({
      userId,
      integrationStatus: 'active',
      lastSyncedAt: new Date()
    });
  }

  async removeIntegration(userId) {
    await integrationRepository.update(userId, {
      integrationStatus: 'removed',
      lastSyncedAt: new Date()
    });

    return { message: 'Integration removed successfully' };
  }

  async resyncIntegration(userId) {
    try {
      const user = await userRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      if (!user.accessToken) {
        throw new Error('No access token found. Please re-authenticate with GitHub.');
      }

      const syncData = await githubService.syncAllData(user.accessToken);

      await userRepository.update(userId, {
        displayName: syncData.profile.name,
        email: syncData.profile.email,
        avatarUrl: syncData.profile.avatar_url,
        bio: syncData.profile.bio,
        company: syncData.profile.company,
        location: syncData.profile.location,
        blog: syncData.profile.blog,
        publicRepos: syncData.profile.public_repos,
        publicGists: syncData.profile.public_gists,
        followers: syncData.profile.followers,
        following: syncData.profile.following,
        lastSyncedAt: new Date()
      });

      await integrationRepository.updateSyncStatus(userId, 'active');

      dataSyncService.syncAllData(userId, user.accessToken)
        .catch(error => console.error('Background data sync error:', error));

      return {
        message: 'Integration re-synced successfully',
        syncedAt: syncData.syncedAt,
        organizationsCount: syncData.organizations.length
      };
    } catch (error) {
      await integrationRepository.updateSyncStatus(userId, 'error', error);
      throw error;
    }
  }

  async getIntegrationStatus(userId) {
    const integration = await integrationRepository.findByUserId(userId);
    const user = await userRepository.findById(userId);

    return {
      status: integration?.integrationStatus || 'not_connected',
      lastSyncedAt: integration?.lastSyncedAt || user?.lastSyncedAt,
      errors: integration?.syncErrors?.slice(-5) || [] // Last 5 errors
    };
  }
}

export default new IntegrationService();
