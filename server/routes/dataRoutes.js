import express from 'express';
import dataController from '../controllers/dataController.js';
import { isAuthenticated } from '../helpers/auth.js';

const router = express.Router();

router.use(isAuthenticated);
router.get('/collections', dataController.getCollections);
router.get('/collections/:collection', dataController.getCollectionData);
router.post('/sync', dataController.syncAllData);
router.post('/sync/:org', dataController.syncOrganization);
router.get('/search', dataController.globalSearch);

export default router;
