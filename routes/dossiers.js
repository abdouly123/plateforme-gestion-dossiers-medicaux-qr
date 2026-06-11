import express from 'express';
import * as dossierController from '../controllers/dossier.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// ✅ Toutes les routes sont protégées
router.use(protect);

// ✅ Créer un dossier médical
router.post('/', dossierController.createDossier);

// ✅ Récupérer tous les dossiers
router.get('/', dossierController.getAllDossiers);

// ✅ Récupérer le dossier d'un patient
router.get('/patient/:patientId', dossierController.getDossierByPatient);

// ✅ Opérations spécifiques par ID
router.get('/:id', dossierController.getDossierById);
router.put('/:id', dossierController.updateDossier);
router.delete('/:id', dossierController.deleteDossier);

export default router;