import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import * as dossierController from '../controllers/dossier.controller.js';
import { validateDossier } from '../validators/dossier.validator.js';
import validateObjectId from './validateObjectId.middleware.js';

const router = express.Router();

// ✅ Toutes les routes protégées
router.use(protect);

// CRUD Dossier
router.get('/', dossierController.getAllDossiers);

/**
 * @swagger
 * /api/dossiers:
 *   post:
 *     summary: Crée un nouveau dossier médical pour un patient
 *     tags: [Dossiers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - patient
 *             properties:
 *               patient:
 *                 type: string
 *                 description: L'ID du patient pour qui créer le dossier.
 *                 example: '6a04c9e15f2b3e4d5c6a7b8c'
 *               antecedentsPersonnels:
 *                 type: string
 *                 description: Antécédents personnels du patient.
 *               antecedentsFamiliaux:
 *                 type: string
 *                 description: Antécédents familiaux du patient.
 *               notes:
 *                 type: string
 *                 description: Notes générales sur le dossier.
 *     responses:
 *       '201':
 *         description: Dossier créé avec succès.
 *       '400':
 *         description: Données invalides (ID patient manquant/invalide, ou dossier déjà existant).
 *       '401':
 *         description: Non autorisé (token manquant ou invalide).
 *       '404':
 *         description: Patient non trouvé.
 */
router.post('/', validateDossier, dossierController.createDossier);
router.get('/patient/:patientId', validateObjectId('patientId'), dossierController.getDossierByPatient);
router.get('/:id', validateObjectId('id'), dossierController.getDossierById);
router.put('/:id', validateObjectId('id'), validateDossier, dossierController.updateDossier);
router.delete('/:id', validateObjectId('id'), dossierController.deleteDossier);

// Gestion des consultations dans un dossier
router.post('/:id/consultations', validateObjectId('id'), dossierController.addConsultation);
router.delete('/:id/consultations/:consultationId', validateObjectId('id', 'consultationId'), dossierController.removeConsultation);

export default router;