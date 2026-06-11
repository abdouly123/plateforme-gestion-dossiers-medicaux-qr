import express from 'express';
import * as consultationController from '../controllers/consultation.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// ✅ Toutes les routes nécessitent l'authentification
router.use(protect);

// ✅ GET - Récupérer toutes les consultations
router.get('/', consultationController.getAllConsultations);

// ✅ GET - Récupérer consultations par patient
router.get('/patient/:patientId', consultationController.getConsultationsByPatient);

// ✅ GET - Récupérer une consultation par ID
router.get('/:id', consultationController.getConsultationById);

// ✅ POST - Créer une consultation
router.post('/', consultationController.createConsultation);

// ✅ PUT - Mettre à jour une consultation
router.put('/:id', consultationController.updateConsultation);

// ✅ DELETE - Supprimer une consultation
router.delete('/:id', consultationController.deleteConsultation);

export default router;