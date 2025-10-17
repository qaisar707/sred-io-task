import express from 'express';
import authController from '../controllers/authController.js';

const router = express.Router();

// GitHub OAuth routes
router.get('/github', authController.githubAuth);
router.get('/github/callback', authController.githubCallback);
router.get('/success', authController.authSuccess);
router.get('/failure', authController.authFailure);
router.post('/logout', authController.logout);
router.get('/me', authController.getCurrentUser);

export default router;
