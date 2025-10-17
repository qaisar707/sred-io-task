import express from 'express';
import githubController from '../controllers/githubController.js';
import { isAuthenticated } from '../helpers/auth.js';

const router = express.Router();

router.use(isAuthenticated);

router.get('/organizations', githubController.getOrganizations);
router.get('/organizations/:org/repos', githubController.getOrgRepositories);
router.get('/organizations/:org/repos/:repo/commits', githubController.getRepoCommits);
router.get('/organizations/:org/repos/:repo/pulls', githubController.getRepoPullRequests);
router.get('/organizations/:org/repos/:repo/issues', githubController.getRepoIssues);
router.get('/organizations/:org/repos/:repo/issues/:issue_number/changelogs', githubController.getIssueChangelogs);
router.get('/organizations/:org/users', githubController.getOrgUsers);

export default router;
