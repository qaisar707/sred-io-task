import express from 'express';
import integrationController from '../controllers/integrationController.js';
import { isAuthenticated } from '../helpers/auth.js';

const router = express.Router();

router.delete('/remove', isAuthenticated, integrationController.removeIntegration);
router.post('/resync', isAuthenticated, integrationController.resyncIntegration);
router.get('/status', isAuthenticated, integrationController.getStatus);

export default router;
