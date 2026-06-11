import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { generatePDF } from '../controllers/pdf.controller.js';

const router = express.Router();

router.get("/:id", protect, generatePDF);

export default router;