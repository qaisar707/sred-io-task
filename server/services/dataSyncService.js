import Organization from '../models/Organization.js';
import Repository from '../models/Repository.js';
import Commit from '../models/Commit.js';
import PullRequest from '../models/PullRequest.js';
import Issue from '../models/Issue.js';
import IssueChangelog from '../models/IssueChangelog.js';
import OrgUser from '../models/OrgUser.js';
import githubService from './githubService.js';

class DataSyncService {
  async syncAllData(userId, accessToken) {
    try {
      console.log(`Starting full sync for user ${userId}`);
      
      const userRepos = await this.syncUserRepositories(userId, accessToken);
      console.log(`Synced ${userRepos.length} user-accessible repositories`);

      const orgs = await this.syncOrganizations(userId, accessToken);
      console.log(`Synced ${orgs.length} organizations`);

      const repoMap = new Map();

      const addRepoToMap = (repo) => {
        if (!repo?.name) {
          return;
        }
        const key = `${repo.organizationLogin || repo.owner?.login || ''}/${repo.name}`;
        repoMap.set(key, repo);
      };

      userRepos.forEach(addRepoToMap);

      for (const org of orgs) {
        const orgRepos = await this.syncRepositories(userId, accessToken, org.login);
        orgRepos.forEach(addRepoToMap);
      }

      const allRepos = Array.from(repoMap.values());
      console.log(`Prepared ${allRepos.length} repositories for deep sync`);

      // Sync data for each repository (limit to prevent timeout)
      const reposToSync = allRepos.slice(0, 15);
      for (const repo of reposToSync) {
        const repoOwner = repo.organizationLogin || repo.owner?.login || repo.full_name?.split('/')?.[0];
        if (!repoOwner) {
          console.warn(`Skipping repo sync for ${repo.name} due to missing owner information`);
          continue;
        }
        await this.syncRepoData(userId, accessToken, repoOwner, repo.name);
      }

      // Sync organization members for each org
      for (const org of orgs) {
        await this.syncOrgUsers(userId, accessToken, org.login);
      }
      
      console.log(`Completed full sync for user ${userId}`);
      return { success: true, message: 'Data synced successfully' };
    } catch (error) {
      console.error('Error syncing data:', error);
      throw error;
    }
  }
  
  async syncUserRepositories(userId, accessToken) {
    const reposData = await githubService.getUserRepositories(accessToken);
    const repositories = [];

    await Repository.deleteMany({ userId, organizationLogin: { $exists: false } });

    for (const repoData of reposData) {
      const ownerLogin = repoData.owner?.login || repoData.full_name?.split('/')[0] || 'personal';

      const repo = await Repository.findOneAndUpdate(
        { userId, organizationLogin: ownerLogin, name: repoData.name },
        {
          userId,
          organizationLogin: ownerLogin,
          id: repoData.id,
          node_id: repoData.node_id,
          name: repoData.name,
          full_name: repoData.full_name,
          owner: repoData.owner,
          private: repoData.private,
          html_url: repoData.html_url,
          description: repoData.description,
          fork: repoData.fork,
          url: repoData.url,
          created_at: repoData.created_at,
          updated_at: repoData.updated_at,
          pushed_at: repoData.pushed_at,
          git_url: repoData.git_url,
          ssh_url: repoData.ssh_url,
          clone_url: repoData.clone_url,
          homepage: repoData.homepage,
          size: repoData.size,
          stargazers_count: repoData.stargazers_count,
          watchers_count: repoData.watchers_count,
          language: repoData.language,
          has_issues: repoData.has_issues,
          has_projects: repoData.has_projects,
          has_downloads: repoData.has_downloads,
          has_wiki: repoData.has_wiki,
          has_pages: repoData.has_pages,
          forks_count: repoData.forks_count,
          open_issues_count: repoData.open_issues_count,
          default_branch: repoData.default_branch,
          archived: repoData.archived,
          disabled: repoData.disabled,
          visibility: repoData.visibility,
          permissions: repoData.permissions,
          topics: repoData.topics,
          syncedAt: new Date()
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      repositories.push(repo.toObject());
    }

    return repositories;
  }

  async syncOrganizations(userId, accessToken) {
    const orgsData = await githubService.getOrganizations(accessToken);
    const organizations = [];

    for (const orgData of orgsData) {
      const org = await Organization.findOneAndUpdate(
        { userId, login: orgData.login },
        {
          userId,
          ...orgData,
          syncedAt: new Date()
        },
        { upsert: true, new: true }
      );
      organizations.push(org);
    }

    console.log(`Synced ${organizations.length} organizations`);
    return organizations;
  }

  async syncOrgData(userId, accessToken, org) {
    try {
      const repos = await this.syncRepositories(userId, accessToken, org);
      
      await this.syncOrgUsers(userId, accessToken, org);
      const reposToSync = repos.slice(0, 10);
      for (const repo of reposToSync) {
        await this.syncRepoData(userId, accessToken, org, repo.name);
      }
      
      return { success: true };
    } catch (error) {
      console.error(`Error syncing org ${org}:`, error);
      throw error;
    }
  }

  async syncRepositories(userId, accessToken, org) {
    const reposData = await githubService.getOrgRepositories(accessToken, org);
    const repositories = [];

    for (const repoData of reposData) {
      const repo = await Repository.findOneAndUpdate(
        { userId, organizationLogin: org, name: repoData.name },
        {
          userId,
          organizationLogin: org,
          ...repoData,
          syncedAt: new Date()
        },
        { upsert: true, new: true }
      );
      repositories.push(repo.toObject());
    }

    console.log(`Synced ${repositories.length} repositories for ${org}`);
    return repositories;
  }

  async syncRepoData(userId, accessToken, org, repo) {
    try {
      await this.syncCommits(userId, accessToken, org, repo, 1, 30);
      
      await this.syncPullRequests(userId, accessToken, org, repo);
      await this.syncIssues(userId, accessToken, org, repo);
      
      return { success: true };
    } catch (error) {
      console.error(`Error syncing repo ${org}/${repo}:`, error);
      return { success: false, error: error.message };
    }
  }

  async syncCommits(userId, accessToken, org, repo, page = 1, perPage = 30) {
    try {
      const commitsData = await githubService.getRepoCommits(accessToken, org, repo, page, perPage);
      const commits = [];

      for (const commitData of commitsData) {
        const commit = await Commit.findOneAndUpdate(
          { userId, organizationLogin: org, repositoryName: repo, sha: commitData.sha },
          {
            userId,
            organizationLogin: org,
            repositoryName: repo,
            ...commitData,
            message: commitData.commit?.message || '',
            syncedAt: new Date()
          },
          { upsert: true, new: true }
        );
        commits.push(commit);
      }

      console.log(`Synced ${commits.length} commits for ${org}/${repo}`);
      return commits;
    } catch (error) {
      console.error(`Error syncing commits for ${org}/${repo}:`, error);
      return [];
    }
  }

  async syncPullRequests(userId, accessToken, org, repo) {
    try {
      const prsData = await githubService.getRepoPullRequests(accessToken, org, repo, 'all');
      const pullRequests = [];

      for (const prData of prsData) {
        const pr = await PullRequest.findOneAndUpdate(
          { userId, organizationLogin: org, repositoryName: repo, number: prData.number },
          {
            userId,
            organizationLogin: org,
            repositoryName: repo,
            ...prData,
            body: prData.body || '',
            syncedAt: new Date()
          },
          { upsert: true, new: true }
        );
        pullRequests.push(pr);
      }

      console.log(`Synced ${pullRequests.length} pull requests for ${org}/${repo}`);
      return pullRequests;
    } catch (error) {
      console.error(`Error syncing PRs for ${org}/${repo}:`, error);
      return [];
    }
  }

  async syncIssues(userId, accessToken, org, repo) {
    try {
      const issuesData = await githubService.getRepoIssues(accessToken, org, repo, 'all');
      const issues = [];

      for (const issueData of issuesData) {
        if (issueData.pull_request) continue;

        const issue = await Issue.findOneAndUpdate(
          { userId, organizationLogin: org, repositoryName: repo, number: issueData.number },
          {
            userId,
            organizationLogin: org,
            repositoryName: repo,
            ...issueData,
            body: issueData.body || '',
            syncedAt: new Date()
          },
          { upsert: true, new: true }
        );
        issues.push(issue);

        if (issues.length <= 5) {
          await this.syncIssueChangelogs(userId, accessToken, org, repo, issueData.number);
        }
      }

      console.log(`Synced ${issues.length} issues for ${org}/${repo}`);
      return issues;
    } catch (error) {
      console.error(`Error syncing issues for ${org}/${repo}:`, error);
      return [];
    }
  }

  async syncIssueChangelogs(userId, accessToken, org, repo, issueNumber) {
    try {
      const changelogsData = await githubService.getIssueTimeline(accessToken, org, repo, issueNumber);
      const changelogs = [];

      for (const changelogData of changelogsData) {
        const changelog = await IssueChangelog.findOneAndUpdate(
          { userId, organizationLogin: org, repositoryName: repo, issueNumber, id: changelogData.id },
          {
            userId,
            organizationLogin: org,
            repositoryName: repo,
            issueNumber,
            ...changelogData,
            syncedAt: new Date()
          },
          { upsert: true, new: true }
        );
        changelogs.push(changelog);
      }

      console.log(`Synced ${changelogs.length} changelogs for issue ${org}/${repo}#${issueNumber}`);
      return changelogs;
    } catch (error) {
      console.error(`Error syncing changelogs for ${org}/${repo}#${issueNumber}:`, error);
      return [];
    }
  }

  async syncOrgUsers(userId, accessToken, org) {
    try {
      const usersData = await githubService.getOrgMembers(accessToken, org);
      const users = [];

      for (const userData of usersData) {
        const user = await OrgUser.findOneAndUpdate(
          { userId, organizationLogin: org, login: userData.login },
          {
            userId,
            organizationLogin: org,
            ...userData,
            syncedAt: new Date()
          },
          { upsert: true, new: true }
        );
        users.push(user);
      }

      return users;
    } catch (error) {
      console.error(`Error syncing users for ${org}:`, error);
      return [];
    }
  }

  async getCollections() {
    return [
      { name: 'organizations', label: 'Organizations', model: Organization },
      { name: 'repositories', label: 'Repositories', model: Repository },
      { name: 'commits', label: 'Commits', model: Commit },
      { name: 'pullrequests', label: 'Pull Requests', model: PullRequest },
      { name: 'issues', label: 'Issues', model: Issue },
      { name: 'issuechangelogs', label: 'Issue Changelogs', model: IssueChangelog },
      { name: 'orgusers', label: 'Organization Users', model: OrgUser }
    ];
  }


  getModel(collectionName) {
    const models = {
      organizations: Organization,
      repositories: Repository,
      commits: Commit,
      pullrequests: PullRequest,
      issues: Issue,
      issuechangelogs: IssueChangelog,
      orgusers: OrgUser
    };
    return models[collectionName];
  }
}

export default new DataSyncService();
