import express from 'express';
import mongoose from 'mongoose';
import Dossier from '../models/Dossier.js';
import Patient from '../models/Patient.js';
import Consultation from '../models/Consultation.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// ✅ Toutes les routes protégées
router.use(protect);

// ============================================================
// 🔧 UTILITAIRE
// ============================================================
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// ============================================================
// GET /api/dossiers
// Récupérer tous les dossiers
// ============================================================
router.get('/', async (req, res) => {
  try {
    const dossiers = await Dossier.find()
      .populate('patient', 'nom prenom numeroPatient')
      .populate('medecin', 'nom prenom specialite')
      .select('-__v')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: dossiers.length,
      data: dossiers
    });
  } catch (error) {
    console.error('❌ Erreur getAllDossiers:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des dossiers',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================================
// GET /api/dossiers/patient/:patientId
// Récupérer dossier par Patient ID
// ============================================================
router.get('/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;

    // ✅ Validation ObjectId
    if (!isValidObjectId(patientId)) {
      return res.status(400).json({
        success: false,
        message: 'ID patient invalide'
      });
    }

    const dossier = await Dossier.findOne({ patient: patientId })
      .populate('patient', 'nom prenom numeroPatient groupeSanguin telephone email')
      .populate({
        path: 'consultations',
        select: 'motif date diagnostic traitement notes',
        options: { sort: { date: -1 } }
      })
      .select('-__v')
      .lean();

    if (!dossier) {
      return res.status(200).json({
        success: true,
        hasDossier: false,
        message: 'Aucun dossier créé pour ce patient',
        data: null
      });
    }

    res.status(200).json({
      success: true,
      hasDossier: true,
      data: dossier
    });

  } catch (error) {
    console.error('❌ Erreur getDossierByPatient:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du dossier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================================
// GET /api/dossiers/:id
// Récupérer un dossier par son ID
// ============================================================
router.get('/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID dossier invalide'
      });
    }

    const dossier = await Dossier.findById(req.params.id)
      .populate('patient', '-qrCode -__v')
      .populate('medecin', 'nom prenom specialite')
      .populate({
        path: 'consultations',
        options: { sort: { date: -1 } }
      })
      .select('-__v')
      .lean();

    if (!dossier) {
      return res.status(404).json({
        success: false,
        message: 'Dossier non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      data: dossier
    });

  } catch (error) {
    console.error('❌ Erreur getDossierById:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du dossier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================================
// POST /api/dossiers
// Créer un dossier
// ============================================================
router.post('/', async (req, res) => {
  try {
    const {
      patient: patientId,
      antecedentsPersonnels,
      antecedentsFamiliaux,
      medicamentsActuels,
      examensComplementaires,
      diagnostics,
      notes
    } = req.body;

    // ✅ Validation
    if (!patientId || !isValidObjectId(patientId)) {
      return res.status(400).json({
        success: false,
        message: 'ID patient invalide ou manquant'
      });
    }

    // ✅ Vérifier patient existe - UNE seule requête groupée
    const [patientExists, dossierExistant] = await Promise.all([
      Patient.findOne({ _id: patientId, actif: true }).lean(),
      Dossier.findOne({ patient: patientId }).lean()
    ]);

    if (!patientExists) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé ou inactif'
      });
    }

    // ✅ Dossier déjà existant
    if (dossierExistant) {
      return res.status(409).json({
        success: false,
        message: 'Ce patient a déjà un dossier médical',
        data: { dossierId: dossierExistant._id }
      });
    }

    // ✅ Créer le dossier
    const dossier = await Dossier.create({
      patient: patientId,
      antecedentsPersonnels: antecedentsPersonnels || '',
      antecedentsFamiliaux:  antecedentsFamiliaux  || '',
      medicamentsActuels:    medicamentsActuels    || [],
      examensComplementaires:examensComplementaires|| [],
      diagnostics:           diagnostics           || [],
      notes:                 notes                 || '',
      medecin: req.user?.id || req.user?._id,
      consultations: []
    });

    await dossier.populate('patient', '-qrCode -__v');

    res.status(201).json({
      success: true,
      message: 'Dossier créé avec succès',
      data: dossier
    });

  } catch (error) {
    // ✅ Gestion duplicate key (index unique sur patient)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Ce patient a déjà un dossier médical'
      });
    }
    console.error('❌ Erreur createDossier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du dossier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================================
// PUT /api/dossiers/:id
// Mettre à jour un dossier
// ============================================================
router.put('/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID dossier invalide'
      });
    }

    // ✅ Champs autorisés uniquement
    const champsAutorisés = [
      'antecedentsPersonnels', 'antecedentsFamiliaux',
      'medicamentsActuels', 'examensComplementaires',
      'diagnostics', 'notes'
    ];

    const updates = {};
    champsAutorisés.forEach(champ => {
      if (req.body[champ] !== undefined) {
        updates[champ] = req.body[champ];
      }
    });
    updates.updatedAt = new Date();

    const dossier = await Dossier.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate('patient', '-qrCode -__v')
      .select('-__v')
      .lean();

    if (!dossier) {
      return res.status(404).json({
        success: false,
        message: 'Dossier non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Dossier mis à jour avec succès',
      data: dossier
    });

  } catch (error) {
    console.error('❌ Erreur updateDossier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du dossier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================================
// DELETE /api/dossiers/:id
// Supprimer un dossier
// ============================================================
router.delete('/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID dossier invalide'
      });
    }

    // ✅ Supprimer dossier + consultations en parallèle
    const dossier = await Dossier.findById(req.params.id).lean();

    if (!dossier) {
      return res.status(404).json({
        success: false,
        message: 'Dossier non trouvé'
      });
    }

    await Promise.all([
      Dossier.findByIdAndDelete(req.params.id),
      Consultation.deleteMany({ dossier: req.params.id })
    ]);

    res.status(200).json({
      success: true,
      message: 'Dossier supprimé avec succès'
    });

  } catch (error) {
    console.error('❌ Erreur deleteDossier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du dossier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================================
// POST /api/dossiers/:id/consultations
// Ajouter une consultation
// ============================================================
router.post('/:id/consultations', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID dossier invalide'
      });
    }

    const { consultationId } = req.body;

    if (!consultationId || !isValidObjectId(consultationId)) {
      return res.status(400).json({
        success: false,
        message: 'ID consultation invalide'
      });
    }

    const dossier = await Dossier.findByIdAndUpdate(
      req.params.id,
      { 
        $addToSet: { consultations: consultationId }, // ✅ addToSet évite les doublons
        $set: { updatedAt: new Date() }
      },
      { new: true }
    )
      .populate({
        path: 'consultations',
        options: { sort: { date: -1 } }
      })
      .select('-__v')
      .lean();

    if (!dossier) {
      return res.status(404).json({
        success: false,
        message: 'Dossier non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Consultation ajoutée au dossier',
      data: dossier
    });

  } catch (error) {
    console.error('❌ Erreur addConsultation:', error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de l'ajout de la consultation",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================================
// DELETE /api/dossiers/:id/consultations/:consultationId
// Retirer une consultation
// ============================================================
router.delete('/:id/consultations/:consultationId', async (req, res) => {
  try {
    const { id, consultationId } = req.params;

    if (!isValidObjectId(id) || !isValidObjectId(consultationId)) {
      return res.status(400).json({
        success: false,
        message: 'ID invalide'
      });
    }

    // ✅ Supprimer en parallèle
    const [dossier] = await Promise.all([
      Dossier.findByIdAndUpdate(
        id,
        { $pull: { consultations: consultationId } },
        { new: true }
      ).lean(),
      Consultation.findByIdAndDelete(consultationId)
    ]);

    if (!dossier) {
      return res.status(404).json({
        success: false,
        message: 'Dossier non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Consultation supprimée du dossier'
    });

  } catch (error) {
    console.error('❌ Erreur removeConsultation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la consultation',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;