import Dossier from '../models/Dossier.js';
import Patient from '../models/Patient.js';
import Consultation from '../models/Consultation.js';
import asyncHandler from '../routes/asyncHandler.js';

// ✅ GET - Récupérer tous les dossiers
export const getAllDossiers = asyncHandler(async (req, res) => {
  const dossiers = await Dossier.find()
    .populate('patient', 'nom prenom numeroPatient')
    .populate('medecin', 'nom prenom specialite')
    .populate({ path: 'consultations', select: 'motif date diagnostic' })
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: 'Dossiers récupérés avec succès',
    data: dossiers,
    count: dossiers.length,
  });
});

// ✅ GET - Récupérer dossier par Patient ID
export const getDossierByPatient = asyncHandler(async (req, res) => {
  const { patientId } = req.params;
  console.log('📍 Recherche dossier pour patient:', patientId);

  const dossier = await Dossier.findOne({ patient: patientId })
    .populate('patient', 'nom prenom numeroPatient groupeSanguin telephone email allergies')
    .populate({
      path: 'consultations',
      populate: { path: 'patient', select: 'nom prenom' },
    });

  // Si aucun dossier n'est trouvé, nous allons quand même vérifier si le patient existe
  // et renvoyer une structure de données cohérente au frontend.
  if (!dossier) {
    console.log('⚠️ Aucun dossier trouvé pour patient:', patientId);
    const patient = await Patient.findById(patientId)
      .select('nom prenom numeroPatient groupeSanguin telephone email allergies')
      .lean();

    // Si même le patient n'existe pas, on ne peut rien faire.
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient non trouvé' });
    }

    // Le patient existe, mais n'a pas de dossier. On prépare une réponse pour le frontend.
    return res.status(200).json({
      success: true,
      message: 'Aucun dossier créé pour ce patient',
      // On renvoie un objet "dossier vide" pour que le frontend puisse l'utiliser
      data: { patient, consultations: [], isNew: true },
    });
  }

  console.log('✅ Dossier trouvé:', dossier._id);
  res.status(200).json({
    success: true,
    message: 'Dossier récupéré avec succès',
    data: { ...dossier.toObject(), isNew: false },
  });
});

// ✅ GET - Récupérer un dossier par ID
export const getDossierById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const dossier = await Dossier.findById(id)
    .populate('patient')
    .populate('medecin', 'nom prenom specialite')
    .populate({
      path: 'consultations',
      populate: { path: 'patient', select: 'nom prenom' },
    });

  if (!dossier) {
    return res.status(404).json({ success: false, message: 'Dossier non trouvé' });
  }

  res.status(200).json({
    success: true,
    message: 'Dossier récupéré avec succès',
    data: { ...dossier.toObject(), isNew: false },
  });
});

// ✅ POST - Créer un dossier
export const createDossier = asyncHandler(async (req, res) => {
  const { patient: patientId, ...dossierData } = req.body;

  const patientExists = await Patient.findById(patientId);
  if (!patientExists) {
    return res.status(404).json({ success: false, message: 'Patient non trouvé' });
  }

  const existingDossier = await Dossier.findOne({ patient: patientId });
  if (existingDossier) {
    return res.status(409).json({
      success: false,
      message: 'Un dossier existe déjà pour ce patient',
    });
  }

  const dossier = new Dossier({
    ...dossierData,
    patient: patientId,
    medecin: req.user?._id,
  });

  await dossier.save();
  await dossier.populate('patient', 'nom prenom numeroPatient');

  res.status(201).json({
    success: true,
    message: 'Dossier créé avec succès',
    data: dossier,
  });
});

// ✅ PUT - Mettre à jour un dossier
export const updateDossier = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const dossier = await Dossier.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true }
  )
    .populate('patient')
    .populate({
      path: 'consultations',
      populate: { path: 'patient', select: 'nom prenom' },
    });

  if (!dossier) {
    return res.status(404).json({ success: false, message: 'Dossier non trouvé' });
  }

  res.status(200).json({
    success: true,
    message: 'Dossier mis à jour avec succès',
    data: dossier,
  });
});

// ✅ DELETE - Supprimer un dossier
export const deleteDossier = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const dossier = await Dossier.findById(id);

  if (!dossier) {
    return res.status(404).json({ success: false, message: 'Dossier non trouvé' });
  }

  // Supprimer le dossier et ses consultations associées en parallèle
  await Promise.all([
    dossier.deleteOne(),
    Consultation.deleteMany({ dossier: id }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Dossier et consultations associées supprimés avec succès',
  });
});

// ✅ POST - Ajouter une consultation au dossier
export const addConsultation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { consultationId } = req.body;

  if (!consultationId) {
    return res.status(400).json({ success: false, message: 'ID de la consultation manquant' });
  }

  const dossier = await Dossier.findByIdAndUpdate(
    id,
    { $addToSet: { consultations: consultationId } }, // $addToSet évite les doublons
    { new: true }
  ).populate({
    path: 'consultations',
    populate: { path: 'patient', select: 'nom prenom' },
  });

  if (!dossier) {
    return res.status(404).json({ success: false, message: 'Dossier non trouvé' });
  }

  res.status(200).json({
    success: true,
    message: 'Consultation ajoutée au dossier',
    data: dossier,
  });
});

// ✅ DELETE - Retirer une consultation du dossier
export const removeConsultation = asyncHandler(async (req, res) => {
  const { id, consultationId } = req.params;

  // Exécuter les opérations en parallèle pour plus d'efficacité
  const [dossier, consultationSupprimee] = await Promise.all([
    Dossier.findByIdAndUpdate(
      id,
      { $pull: { consultations: consultationId } },
      { new: true }
    ),
    Consultation.findByIdAndDelete(consultationId),
  ]);

  if (!dossier) {
    return res.status(404).json({ success: false, message: 'Dossier non trouvé' });
  }

  if (!consultationSupprimee) {
    console.log(`⚠️ Tentative de suppression d'une consultation déjà supprimée: ${consultationId}`);
  }

  res.status(200).json({
    success: true,
    message: 'Consultation retirée du dossier et supprimée avec succès',
  });
});