import Patient from '../models/Patient.js';
import QRCode from 'qrcode';
import asyncHandler from '../routes/asyncHandler.js';

const escapeRegex = str => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeEmail = email => {
  if (!email || !String(email).trim()) return undefined;
  return String(email).trim().toLowerCase();
};

const normalizeTelephone = telephone => {
  if (!telephone || !String(telephone).trim()) return undefined;
  return String(telephone).trim().replace(/\s+/g, '');
};

const generateQRCode = async data => {
  try {
    return await QRCode.toDataURL(JSON.stringify(data), {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 256
    });
  } catch (error) {
    console.error('❌ Erreur génération QR:', error.message);
    return null;
  }
};

const findDuplicatePatient = async ({ email, telephone }, excludeId = null) => {
  const conditions = [];

  // On ne cherche un doublon par email que si un email est explicitement fourni et non vide.
  if (email !== undefined && email !== null && email !== '') {
    conditions.push({ email });
  }

  if (telephone) {
    conditions.push({ telephone });
  }

  if (!conditions.length) {
    return null;
  }

  const query = {
    $or: conditions,
    actif: { $ne: false }
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Patient.findOne(query)
    .select('_id nom prenom email telephone numeroPatient')
    .lean();
};

// ============================================================
// POST /api/patients
// ============================================================
export const createPatient = asyncHandler(async (req, res) => {
    const {
      dateNaissance,
      sexe,
      telephone,
      email,
      adresse,
      ville,
      codePostal,
      groupeSanguin,
      allergies,
      observations
    } = req.body; // Joi a déjà validé les champs requis

    const emailNormalized = normalizeEmail(email);
    const telephoneNormalized = normalizeTelephone(telephone);

    const duplicate = await findDuplicatePatient({
      email: emailNormalized,
      telephone: telephoneNormalized
    });

    if (duplicate) {
      let champ = 'email ou téléphone';

      if (emailNormalized && duplicate.email === emailNormalized) {
        champ = 'email';
      } else if (telephoneNormalized && duplicate.telephone === telephoneNormalized) {
        champ = 'téléphone';
      }

      return res.status(409).json({
        success: false,
        message: `Un patient avec ce ${champ} existe déjà`,
        duplicate: {
          id: duplicate._id,
          numeroPatient: duplicate.numeroPatient,
          nom: duplicate.nom,
          prenom: duplicate.prenom
        }
      });
    }

    const patient = new Patient({
      nom: req.body.nom.trim(),
      prenom: req.body.prenom.trim(),
      dateNaissance,
      sexe,
      telephone: telephoneNormalized,
      email: emailNormalized,
      adresse: adresse?.trim(),
      ville: ville?.trim(),
      codePostal: codePostal?.trim(),
      groupeSanguin: groupeSanguin || 'Inconnu',
      allergies: Array.isArray(allergies) ? allergies : [],
      observations: observations?.trim(),
      statut: 'actif',
      actif: true
    });

    // Première sauvegarde : génère numeroPatient via pre-save
    await patient.save();

    // Génération QR après avoir numeroPatient
    patient.qrCode = await generateQRCode({
      id: patient._id,
      numeroPatient: patient.numeroPatient,
      nom: patient.nom,
      prenom: patient.prenom
    }) || '';

    await patient.save({ validateBeforeSave: false });

    console.log(`✅ Patient créé: ${patient.numeroPatient}`);

    const response = patient.toObject();
    delete response.qrCode;
    delete response.__v;

    return res.status(201).json({
      success: true,
      message: 'Patient créé avec succès',
      data: response
    });

});

// ============================================================
// GET /api/patients
// ============================================================
export const getPatients = asyncHandler(async (req, res) => {
    const {
      search,
      sexe,
      groupeSanguin,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      includeQRCode = 'false'
    } = req.query;

    const pageNum = parseInt(page, 10) > 0 ? parseInt(page, 10) : 1;
    const limitNum = parseInt(limit, 10) > 0 ? Math.min(1000, parseInt(limit, 10)) : 20;
    const skip = (pageNum - 1) * limitNum;

    const filter = {
      actif: { $ne: false }
    };

    if (search?.trim()) {
      const s = escapeRegex(search.trim());

      filter.$and = [{
        $or: [
          { nom: { $regex: s, $options: 'i' } },
          { prenom: { $regex: s, $options: 'i' } },
          { numeroPatient: { $regex: s, $options: 'i' } },
          { telephone: { $regex: s, $options: 'i' } },
          { email: { $regex: s, $options: 'i' } }
        ]
      }];
    }

    if (sexe) {
      filter.sexe = sexe;
    }

    if (groupeSanguin) {
      filter.groupeSanguin = groupeSanguin;
    }

    const allowedSortFields = ['createdAt', 'nom', 'prenom', 'numeroPatient'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sort = { [sortField]: sortOrder === 'asc' ? 1 : -1 };

    const projection = includeQRCode === 'true'
      ? '-__v'
      : '-qrCode -__v';

    const [patients, total] = await Promise.all([
      Patient.find(filter)
        .select(projection)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),

      Patient.countDocuments(filter)
    ]);

    console.log(`✅ ${patients.length} patients récupérés sur ${total}`);

    return res.json({
      success: true,
      data: patients,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
        hasNext: pageNum < Math.ceil(total / limitNum),
        hasPrev: pageNum > 1
      }
    });

});

// ============================================================
// GET /api/patients/:id
// ============================================================
export const getPatient = asyncHandler(async (req, res) => {
    // On n'utilise PAS .lean() pour pouvoir sauvegarder les modifications
    const patient = await Patient.findOne({
      _id: req.params.id,
      actif: { $ne: false }
    })
      .select('-__v');

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé ou supprimé'
      });
    }

    // Si le QR code est manquant, on le génère ET on le sauvegarde avant de répondre
    if (!patient.qrCode) {
      patient.qrCode = await generateQRCode({
        id: patient._id,
        numeroPatient: patient.numeroPatient,
        nom: patient.nom,
        prenom: patient.prenom
      }) || '';

      await patient.save({ validateBeforeSave: false }); // On attend la sauvegarde
    }

    return res.json({
      success: true,
      data: patient.toObject() // On renvoie un objet simple
    });
});

// ============================================================
// PUT /api/patients/:id
// ============================================================
export const updatePatient = asyncHandler(async (req, res) => {
    const patient = await Patient.findById(req.params.id);

    if (!patient || patient.actif === false) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé'
      });
    }

    const updates = {};

    const champsString = [
      'nom',
      'prenom',
      'adresse',
      'ville',
      'codePostal',
      'observations'
    ];

    champsString.forEach(champ => {
      if (req.body[champ] !== undefined) {
        updates[champ] = req.body[champ]?.trim?.() || '';
      }
    });

    if (req.body.dateNaissance !== undefined) {
      updates.dateNaissance = req.body.dateNaissance;
    }

    if (req.body.sexe !== undefined) {
      updates.sexe = req.body.sexe;
    }

    if (req.body.groupeSanguin !== undefined) {
      updates.groupeSanguin = req.body.groupeSanguin || 'Inconnu';
    }

    if (req.body.email !== undefined) {
      updates.email = normalizeEmail(req.body.email);
    }

    if (req.body.telephone !== undefined) {
      updates.telephone = normalizeTelephone(req.body.telephone);
    }

    if (Array.isArray(req.body.allergies)) {
      updates.allergies = req.body.allergies;
    }

    const finalEmail = Object.prototype.hasOwnProperty.call(updates, 'email')
      ? updates.email
      : patient.email;

    const finalTelephone = Object.prototype.hasOwnProperty.call(updates, 'telephone')
      ? updates.telephone
      : patient.telephone;

    const duplicate = await findDuplicatePatient({
      email: finalEmail,
      telephone: finalTelephone
    }, req.params.id);

    if (duplicate) {
      let champ = 'email ou téléphone';

      if (finalEmail && duplicate.email === finalEmail) {
        champ = 'email';
      } else if (finalTelephone && duplicate.telephone === finalTelephone) {
        champ = 'téléphone';
      }

      return res.status(409).json({
        success: false,
        message: `Un autre patient utilise déjà ce ${champ}`,
        duplicate: {
          id: duplicate._id,
          numeroPatient: duplicate.numeroPatient,
          nom: duplicate.nom,
          prenom: duplicate.prenom
        }
      });
    }

    Object.assign(patient, updates);
    patient.actif = true;
    
    // On regénère le QR code avec les nouvelles informations
    patient.qrCode = await generateQRCode({
      id: patient._id,
      numeroPatient: patient.numeroPatient,
      nom: patient.nom,
      prenom: patient.prenom
    }) || patient.qrCode || '';

    const updatedPatient = await patient.save();

    return res.json({
      success: true,
      message: 'Patient modifié avec succès',
      data: updatedPatient.toObject() // On renvoie l'objet complet, QR code inclus
    });

});

// ============================================================
// DELETE /api/patients/:id - soft delete
// ============================================================
export const deletePatient = asyncHandler(async (req, res) => {
    const patient = await Patient.findById(req.params.id);

    if (!patient || patient.actif === false) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé'
      });
    }

    patient.actif = false;
    patient.statut = 'archivé';
    patient.deletedAt = new Date();

    await patient.save();

    return res.json({
      success: true,
      message: 'Patient supprimé avec succès'
    });

});

// ============================================================
// POST /api/patients/scan
// ============================================================
export const scanQRCode = asyncHandler(async (req, res) => {
    const { qrData } = req.body;

    if (!qrData) {
      return res.status(400).json({
        success: false,
        message: 'QR Data manquant'
      });
    }

    let data;

    try {
      data = typeof qrData === 'string' ? JSON.parse(qrData) : qrData;
    } catch {
      return res.status(400).json({
        success: false,
        message: 'QR Code invalide'
      });
    }

    if (!data?.id) { // Le middleware validateObjectId s'en chargera si on l'ajoute
      return res.status(400).json({
        success: false,
        message: 'QR Code corrompu'
      });
    }

    const patient = await Patient.findOne({
      _id: data.id,
      actif: { $ne: false }
    })
      .select('-__v')
      .lean();

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé'
      });
    }

    return res.json({
      success: true,
      data: patient
    });

});

// ============================================================
// GET /api/patients/:id/qrcode
// ============================================================
export const getPatientQRCode = asyncHandler(async (req, res) => {
    const patient = await Patient.findOne({
      _id: req.params.id,
      actif: { $ne: false }
    }).select('qrCode numeroPatient nom prenom actif');

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient non trouvé'
      });
    }

    if (!patient.qrCode) {
      patient.qrCode = await generateQRCode({
        id: patient._id,
        numeroPatient: patient.numeroPatient,
        nom: patient.nom,
        prenom: patient.prenom
      }) || '';

      await patient.save({ validateBeforeSave: false });
    }

    return res.json({
      success: true,
      data: {
        qrCode: patient.qrCode
      }
    });

});