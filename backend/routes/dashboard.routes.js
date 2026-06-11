import express from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// ✅ Protéger
router.use(protect);

// ✅ GET - Statistiques
router.get('/stats', dashboardController.getDashboardStats);

// ✅ EXPORT PAR DÉFAUT
export default router;