import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { generateQR } from '../controllers/qrcode.controller.js';

const router = express.Router();

router.post("/", protect, generateQR);

export default router;