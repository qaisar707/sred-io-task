import githubService from '../services/githubService.js';

class GithubController {
  async getOrganizations(req, res) {
    try {
      const organizations = await githubService.getOrganizations(req.user.accessToken);
      res.json({
        success: true,
        count: organizations.length,
        data: organizations
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getOrgRepositories(req, res) {
    try {
      const { org } = req.params;
      const repositories = await githubService.getOrgRepositories(req.user.accessToken, org);
      res.json({
        success: true,
        organization: org,
        count: repositories.length,
        data: repositories
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getRepoCommits(req, res) {
    try {
      const { org, repo } = req.params;
      const { page = 1, per_page = 30 } = req.query;
      const commits = await githubService.getRepoCommits(
        req.user.accessToken,
        org,
        repo,
        parseInt(page),
        parseInt(per_page)
      );
      res.json({
        success: true,
        organization: org,
        repository: repo,
        count: commits.length,
        data: commits
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getRepoPullRequests(req, res) {
    try {
      const { org, repo } = req.params;
      const { state = 'all' } = req.query;
      const pulls = await githubService.getRepoPullRequests(
        req.user.accessToken,
        org,
        repo,
        state
      );
      res.json({
        success: true,
        organization: org,
        repository: repo,
        count: pulls.length,
        data: pulls
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getRepoIssues(req, res) {
    try {
      const { org, repo } = req.params;
      const { state = 'all' } = req.query;
      const issues = await githubService.getRepoIssues(
        req.user.accessToken,
        org,
        repo,
        state
      );
      res.json({
        success: true,
        organization: org,
        repository: repo,
        count: issues.length,
        data: issues
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getIssueChangelogs(req, res) {
    try {
      const { org, repo, issue_number } = req.params;
      const timeline = await githubService.getIssueTimeline(
        req.user.accessToken,
        org,
        repo,
        parseInt(issue_number)
      );
      res.json({
        success: true,
        organization: org,
        repository: repo,
        issueNumber: issue_number,
        count: timeline.length,
        data: timeline
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getOrgUsers(req, res) {
    try {
      const { org } = req.params;
      const members = await githubService.getOrgMembers(req.user.accessToken, org);
      res.json({
        success: true,
        organization: org,
        count: members.length,
        data: members
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new GithubController();
