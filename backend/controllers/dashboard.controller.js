import Patient from '../models/Patient.js';
import Dossier from '../models/Dossier.js';
import Consultation from '../models/Consultation.js';

// ✅ GET - Statistiques Dashboard
export const getDashboardStats = async (req, res) => {
  try {
    // =====================
    // TOTAL PATIENTS
    // =====================
    const totalPatients = await Patient.countDocuments();

    // =====================
    // TOTAL DOSSIERS
    // =====================
    const totalDossiers = await Dossier.countDocuments();

    // =====================
    // HOMMES / FEMMES
    // =====================
    const hommes = await Patient.countDocuments({
      sexe: 'Homme'
    });

    const femmes = await Patient.countDocuments({
      sexe: 'Femme'
    });

    // =====================
    // PATIENTS RÉCENTS
    // =====================
    const recentPatients = await Patient.find()
      .sort({ createdAt: -1 })
      .limit(5);

    // =====================
    // TOTAL CONSULTATIONS
    // =====================
    const totalConsultations = await Consultation.countDocuments();

    // =====================
    // CONSULTATIONS RÉCENTES
    // =====================
    const recentConsultations = await Consultation.find()
      .populate('patient', 'nom prenom')
      .sort({ date: -1 })
      .limit(5);

    // =====================
    // RESPONSE
    // =====================
    res.status(200).json({
      success: true,
      message: '✅ Statistiques récupérées',
      data: {
        totalPatients,
        totalDossiers,
        hommes,
        femmes,
        totalConsultations,
        recentPatients,
        recentConsultations
      }
    });
  } catch (error) {
    console.error('❌ Erreur getDashboardStats:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur dashboard',
      error: error.message
    });
  }
};