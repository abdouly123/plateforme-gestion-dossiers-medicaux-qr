import Dossier from '../models/Dossier.js';
import Patient from '../models/Patient.js';
import Consultation from '../models/Consultation.js';

// ✅ GET - Récupérer tous les dossiers
export const getAllDossiers = async (req, res) => {
  try {
    const dossiers = await Dossier.find()
      .populate('patient', 'nom prenom numeroPatient')
      .populate('medecin', 'nom prenom specialite')
      .populate({
        path: 'consultations',
        select: 'motif date diagnostic'
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Dossiers récupérés avec succès',
      data: dossiers,
      count: dossiers.length
    });
  } catch (error) {
    console.error('❌ Erreur getAllDossiers:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des dossiers',
      error: error.message
    });
  }
};

// ✅ GET - Récupérer dossier par Patient ID
export const getDossierByPatient = async (req, res) => {
  try {
    const { patientId } = req.params;

    console.log('📍 Recherche dossier pour patient:', patientId);

    if (!patientId) {
      return res.status(400).json({
        success: false,
        message: 'ID patient manquant'
      });
    }

    // Vérifier MongoDB ID valide
    if (!patientId.match(/^[0-9a-fA-F]{24}$/)) {
      console.log('⚠️ ID patient invalide');
      return res.status(200).json({
        success: true,
        message: 'Aucun dossier trouvé',
        data: null
      });
    }

    const dossier = await Dossier.findOne({ patient: patientId })
      .populate('patient', 'nom prenom numeroPatient groupeSanguin telephone email allergies')
      .populate({
        path: 'consultations',
        populate: {
          path: 'patient',
          select: 'nom prenom'
        }
      });

    if (!dossier) {
      console.log('⚠️ Aucun dossier trouvé pour patient:', patientId);
      return res.status(200).json({
        success: true,
        message: 'Aucun dossier créé pour ce patient',
        data: null
      });
    }

    console.log('✅ Dossier trouvé:', dossier._id);

    res.status(200).json({
      success: true,
      message: 'Dossier récupéré avec succès',
      data: dossier
    });
  } catch (error) {
    console.error('❌ Erreur getDossierByPatient:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du dossier',
      error: error.message
    });
  }
};

// ✅ GET - Récupérer un dossier par ID
export const getDossierById = async (req, res) => {
  try {
    const { id } = req.params;

    const dossier = await Dossier.findById(id)
      .populate('patient')
      .populate('medecin', 'nom prenom specialite')
      .populate({
        path: 'consultations',
        populate: {
          path: 'patient',
          select: 'nom prenom'
        }
      });

    if (!dossier) {
      return res.status(404).json({
        success: false,
        message: 'Dossier non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Dossier récupéré avec succès',
      data: dossier
    });
  } catch (error) {
    console.error('❌ Erreur getDossierById:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du dossier',
      error: error.message
    });
  }
};

// ✅ POST - Créer un dossier
export const createDossier = async (req, res) => {
  try {
    const {
      patient,
      antecedentsPersonnels,
      antecedentsFamiliaux,
      medicamentsActuels,
      examensComplementaires,
      diagnostics,
      notes
    } = req.body;

    if (!patient) {
      return res.status(400).json({
        success: false,
        message: 'Patient ID est obligatoire'
      });
    }

    const patientExists = await Patient.findById(patient);
    if (!patientExists) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé'
      });
    }

    const existingDossier = await Dossier.findOne({ patient });
    if (existingDossier) {
      return res.status(400).json({
        success: false,
        message: 'Un dossier existe déjà pour ce patient'
      });
    }

    const dossier = new Dossier({
      patient,
      antecedentsPersonnels: antecedentsPersonnels || '',
      antecedentsFamiliaux: antecedentsFamiliaux || '',
      medicamentsActuels: medicamentsActuels || [],
      examensComplementaires: examensComplementaires || [],
      diagnostics: diagnostics || [],
      notes: notes || '',
      medecin: req.user?.id || req.user?._id,
      consultations: []
    });

    await dossier.save();
    await dossier.populate('patient');

    res.status(201).json({
      success: true,
      message: 'Dossier créé avec succès',
      data: dossier
    });
  } catch (error) {
    console.error('❌ Erreur createDossier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du dossier',
      error: error.message
    });
  }
};

// ✅ PUT - Mettre à jour un dossier
export const updateDossier = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID dossier manquant'
      });
    }

    const dossier = await Dossier.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: Date.now() },
      { new: true, runValidators: true }
    )
      .populate('patient')
      .populate({
        path: 'consultations',
        populate: {
          path: 'patient',
          select: 'nom prenom'
        }
      });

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
      error: error.message
    });
  }
};

// ✅ DELETE - Supprimer un dossier
export const deleteDossier = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID dossier manquant'
      });
    }

    const dossier = await Dossier.findByIdAndDelete(id);

    if (!dossier) {
      return res.status(404).json({
        success: false,
        message: 'Dossier non trouvé'
      });
    }

    // Supprimer les consultations du dossier
    await Consultation.deleteMany({ dossier: id });

    res.status(200).json({
      success: true,
      message: 'Dossier supprimé avec succès',
      data: dossier
    });
  } catch (error) {
    console.error('❌ Erreur deleteDossier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du dossier',
      error: error.message
    });
  }
};

// ✅ POST - Ajouter une consultation au dossier
export const addConsultation = async (req, res) => {
  try {
    const { id } = req.params;
    const { consultationId } = req.body;

    if (!id || !consultationId) {
      return res.status(400).json({
        success: false,
        message: 'ID dossier et consultation manquants'
      });
    }

    const dossier = await Dossier.findByIdAndUpdate(
      id,
      { $push: { consultations: consultationId } },
      { new: true }
    ).populate({
      path: 'consultations',
      populate: {
        path: 'patient',
        select: 'nom prenom'
      }
    });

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
      message: 'Erreur lors de l\'ajout de la consultation',
      error: error.message
    });
  }
};

// ✅ DELETE - Retirer une consultation du dossier
export const removeConsultation = async (req, res) => {
  try {
    const { id, consultationId } = req.params;

    if (!id || !consultationId) {
      return res.status(400).json({
        success: false,
        message: 'ID dossier et consultation manquants'
      });
    }

    const dossier = await Dossier.findByIdAndUpdate(
      id,
      { $pull: { consultations: consultationId } },
      { new: true }
    ).populate({
      path: 'consultations',
      populate: {
        path: 'patient',
        select: 'nom prenom'
      }
    });

    if (!dossier) {
      return res.status(404).json({
        success: false,
        message: 'Dossier non trouvé'
      });
    }

    // Supprimer la consultation
    await Consultation.findByIdAndDelete(consultationId);

    res.status(200).json({
      success: true,
      message: 'Consultation supprimée du dossier',
      data: dossier
    });
  } catch (error) {
    console.error('❌ Erreur removeConsultation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la consultation',
      error: error.message
    });
  }
};