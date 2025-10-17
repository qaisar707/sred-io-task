import { Octokit } from '@octokit/rest';

class GithubService {
  constructor() {
    this.octokitInstances = new Map();
  }

  getOctokit(accessToken) {
    if (!this.octokitInstances.has(accessToken)) {
      this.octokitInstances.set(accessToken, new Octokit({ auth: accessToken }));
    }
    return this.octokitInstances.get(accessToken);
  }

  async getUserRepositories(accessToken) {
    const octokit = this.getOctokit(accessToken);
    const response = await octokit.rest.repos.listForAuthenticatedUser({
      per_page: 100,
      sort: 'updated',
      affiliation: 'owner,collaborator,organization_member'
    });
    return response.data;
  }

  async getOrganizations(accessToken) {
    const octokit = this.getOctokit(accessToken);
    const response = await octokit.rest.orgs.listForAuthenticatedUser({
      per_page: 100
    });
    return response.data;
  }

  async getOrgRepositories(accessToken, org) {
    const octokit = this.getOctokit(accessToken);
    const response = await octokit.rest.repos.listForOrg({
      org,
      per_page: 100,
      sort: 'updated'
    });
    return response.data;
  }

  async getRepoCommits(accessToken, owner, repo, page = 1, perPage = 30) {
    const octokit = this.getOctokit(accessToken);
    const response = await octokit.rest.repos.listCommits({
      owner,
      repo,
      per_page: perPage,
      page
    });
    return response.data;
  }

  async getRepoPullRequests(accessToken, owner, repo, state = 'all') {
    const octokit = this.getOctokit(accessToken);
    const response = await octokit.rest.pulls.list({
      owner,
      repo,
      state,
      per_page: 100,
      sort: 'updated',
      direction: 'desc'
    });
    return response.data;
  }

  async getRepoIssues(accessToken, owner, repo, state = 'all') {
    const octokit = this.getOctokit(accessToken);
    const response = await octokit.rest.issues.listForRepo({
      owner,
      repo,
      state,
      per_page: 100,
      sort: 'updated',
      direction: 'desc'
    });
    return response.data;
  }

  async getIssueTimeline(accessToken, owner, repo, issueNumber) {
    const octokit = this.getOctokit(accessToken);
    const response = await octokit.rest.issues.listEventsForTimeline({
      owner,
      repo,
      issue_number: issueNumber,
      per_page: 100
    });
    return response.data;
  }

  async getOrgMembers(accessToken, org) {
    const octokit = this.getOctokit(accessToken);
    const response = await octokit.rest.orgs.listMembers({
      org,
      per_page: 100
    });
    return response.data;
  }

  async getUserProfile(accessToken) {
    const octokit = this.getOctokit(accessToken);
    const response = await octokit.rest.users.getAuthenticated();
    return response.data;
  }

  async syncAllData(accessToken) {
    const profile = await this.getUserProfile(accessToken);
    const organizations = await this.getOrganizations(accessToken);
    
    return {
      profile,
      organizations,
      syncedAt: new Date()
    };
  }
}

export default new GithubService();
