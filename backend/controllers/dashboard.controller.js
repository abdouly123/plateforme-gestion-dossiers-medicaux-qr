import Patient from '../models/Patient.js';
import Dossier from '../models/Dossier.js';
import Consultation from '../models/Consultation.js';
import mongoose from 'mongoose';

// ✅ GET - Statistiques Dashboard
export const getDashboardStats = async (req, res) => {
  try {
    // Exécute toutes les requêtes en parallèle pour de meilleures performances
    const [
      activePatients, // On récupère les patients actifs
      totalConsultations,
      hommes,
      femmes,
      groupesSanguins,
      patientsParMois,
      consultationsParMois,
    ] = await Promise.all([
      Patient.find({ actif: { $ne: false } }).select('_id').lean(),
      Consultation.countDocuments(),
      // ✅ Gère les anciennes et nouvelles valeurs pour le sexe
      Patient.countDocuments({ sexe: { $in: ['Homme', 'Masculin'] } }),
      Patient.countDocuments({ sexe: { $in: ['Femme', 'Féminin'] } }),
      // ✅ Répartition par groupe sanguin
      Patient.aggregate([
        { $match: { actif: { $ne: false } } },
        { $group: { _id: '$groupeSanguin', value: { $sum: 1 } } },
        { $project: { name: '$_id', value: 1, _id: 0 } },
        { $sort: { name: 1 } },
      ]),
      // ✅ Patients par mois sur les 12 derniers mois
      Patient.aggregate([
        { $match: { createdAt: { $gte: new Date(new Date().setFullYear(new Date().getFullYear() - 1)) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, patients: { $sum: 1 } } },
        { $project: { mois: '$_id', patients: 1, _id: 0 } },
        { $sort: { mois: 1 } },
      ]),
      // ✅ Consultations par mois sur les 12 derniers mois
      Consultation.aggregate([
        { $match: { date: { $gte: new Date(new Date().setFullYear(new Date().getFullYear() - 1)) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$date' } }, consultations: { $sum: 1 } } },
        { $project: { mois: '$_id', consultations: 1, _id: 0 } },
        { $sort: { mois: 1 } },
      ]),
    ]);

    const activePatientIds = activePatients.map(p => p._id);

    // ✅ On compte les dossiers et QR codes uniquement pour les patients actifs
    const [totalDossiers, totalQRCodes] = await Promise.all([
      Dossier.countDocuments({ patient: { $in: activePatientIds } }),
      Patient.countDocuments({ _id: { $in: activePatientIds }, qrCode: { $exists: true, $ne: '' } }),
    ]);

    // =====================
    // RESPONSE
    // =====================
    res.status(200).json({
      success: true,
      message: '✅ Statistiques récupérées',
      data: {
        totalPatients: activePatients.length,
        totalDossiers,
        totalConsultations,
        totalQRCodes,
        patientsParMois,
        consultationsParMois,
        repartitionSexe: [
          { name: 'Hommes', value: hommes },
          { name: 'Femmes', value: femmes },
        ],
        groupesSanguins,
      },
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