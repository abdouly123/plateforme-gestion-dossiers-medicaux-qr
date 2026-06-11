import express from 'express';
import * as patientController from '../controllers/patient.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// ✅ Toutes les routes protégées
router.use(protect);

// ✅ GET/POST - Tous les patients
router.get('/', patientController.getPatients);
router.post('/', patientController.createPatient);

// ✅ POST - Scanner QR
router.post('/scan', patientController.scanQRCode);

// ✅ GET - QR Code d'un patient (⚠️ DOIT être AVANT /:id)
router.get('/:id/qrcode', patientController.getPatientQRCode);

// ✅ GET/PUT/DELETE - Patient spécifique
router.get('/:id', patientController.getPatient);
router.put('/:id', patientController.updatePatient);
router.delete('/:id', patientController.deletePatient);

// ✅ EXPORT PAR DÉFAUT
export default router;