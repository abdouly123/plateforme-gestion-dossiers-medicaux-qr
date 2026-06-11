import express from 'express';
import * as authController from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// ✅ Routes publiques
router.post('/register', authController.register);
router.post('/login', authController.login);

// ✅ Routes protégées
router.get('/me', protect, authController.getCurrentUser);      // NEW
router.get('/profile', protect, authController.getProfile);
router.put('/profile', protect, authController.updateProfile);
router.post('/logout', protect, authController.logout);
router.post('/refresh', authController.refreshToken);

export default router;