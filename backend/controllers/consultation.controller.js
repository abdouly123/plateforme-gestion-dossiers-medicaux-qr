import Consultation from '../models/Consultation.js';
import Dossier from '../models/Dossier.js';
import Patient from '../models/Patient.js';

// ✅ GET - Récupérer toutes les consultations
export const getAllConsultations = async (req, res) => {
  try {
    const consultations = await Consultation.find()
      .populate('patient', 'nom prenom numeroPatient')
      .populate('dossier')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      message: 'Consultations récupérées avec succès',
      data: consultations,
      count: consultations.length
    });
  } catch (error) {
    console.error('❌ Erreur getAllConsultations:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des consultations',
      error: error.message
    });
  }
};

// ✅ GET - Récupérer consultation par ID
export const getConsultationById = async (req, res) => {
  try {
    const { id } = req.params;

    const consultation = await Consultation.findById(id)
      .populate('patient')
      .populate('dossier');

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: 'Consultation non trouvée'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Consultation récupérée avec succès',
      data: consultation
    });
  } catch (error) {
    console.error('❌ Erreur getConsultationById:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la consultation',
      error: error.message
    });
  }
};

// ✅ GET - Récupérer consultations par Patient
export const getConsultationsByPatient = async (req, res) => {
  try {
    const { patientId } = req.params;

    const consultations = await Consultation.find({ patient: patientId })
      .populate('patient')
      .populate('dossier')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      message: 'Consultations récupérées avec succès',
      data: consultations,
      count: consultations.length
    });
  } catch (error) {
    console.error('❌ Erreur getConsultationsByPatient:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des consultations',
      error: error.message
    });
  }
};

// ✅ POST - Créer une consultation
export const createConsultation = async (req, res) => {
  try {
    const {
      patient,
      dossier,
      motif,
      symtomes,
      examenClinique,
      diagnostic,
      traitement,
      ordonnance,
      prochainRDV,
      notes,
      medecin
    } = req.body;

    // Validation
    if (!patient || !motif) {
      return res.status(400).json({
        success: false,
        message: 'Patient et motif sont obligatoires'
      });
    }

    // Vérifier que le patient existe
    const patientExists = await Patient.findById(patient);
    if (!patientExists) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé'
      });
    }

    // Si dossier est fourni, le vérifier
    if (dossier) {
      const dossierExists = await Dossier.findById(dossier);
      if (!dossierExists) {
        return res.status(404).json({
          success: false,
          message: 'Dossier non trouvé'
        });
      }
    }

    // Créer la consultation
    const consultation = new Consultation({
      patient,
      dossier: dossier || null,
      motif,
      symtomes: symtomes || '',
      examenClinique: examenClinique || '',
      diagnostic: diagnostic || '',
      traitement: traitement || [],
      ordonnance: ordonnance || '',
      prochainRDV: prochainRDV || null,
      notes: notes || '',
      medecin: medecin || 'Dr. Inconnu',
      date: new Date()
    });

    await consultation.save();
    await consultation.populate('patient');

    // Si dossier fourni, ajouter la consultation au dossier
    if (dossier) {
      await Dossier.findByIdAndUpdate(
        dossier,
        { $push: { consultations: consultation._id } }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Consultation créée avec succès',
      data: consultation
    });
  } catch (error) {
    console.error('❌ Erreur createConsultation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la consultation',
      error: error.message
    });
  }
};

// ✅ PUT - Mettre à jour une consultation
export const updateConsultation = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID consultation manquant'
      });
    }

    const consultation = await Consultation.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('patient')
      .populate('dossier');

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: 'Consultation non trouvée'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Consultation mise à jour avec succès',
      data: consultation
    });
  } catch (error) {
    console.error('❌ Erreur updateConsultation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la consultation',
      error: error.message
    });
  }
};

// ✅ DELETE - Supprimer une consultation
export const deleteConsultation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID consultation manquant'
      });
    }

    const consultation = await Consultation.findByIdAndDelete(id);

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: 'Consultation non trouvée'
      });
    }

    // Retirer la consultation du dossier
    if (consultation.dossier) {
      await Dossier.findByIdAndUpdate(
        consultation.dossier,
        { $pull: { consultations: id } }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Consultation supprimée avec succès',
      data: consultation
    });
  } catch (error) {
    console.error('❌ Erreur deleteConsultation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la consultation',
      error: error.message
    });
  }
};