import FichierMedical from '../models/FichierMedical.js';
import Dossier        from '../models/Dossier.js';
import fs             from 'fs/promises';   // ✅ fs/promises = async/await
import path           from 'path';
import mongoose       from 'mongoose';

// ============================================================
// 🔧 UTILITAIRES
// ============================================================

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Supprime un fichier physique de façon sécurisée
 * Ne lève pas d'erreur si le fichier n'existe pas
 */
const supprimerFichierPhysique = async (cheminFichier) => {
  try {
    if (!cheminFichier) return;
    await fs.unlink(cheminFichier);
    console.log(`🗑️ Fichier physique supprimé: ${path.basename(cheminFichier)}`);
  } catch (err) {
    // ✅ ENOENT = fichier déjà absent, pas une vraie erreur
    if (err.code !== 'ENOENT') {
      console.error('⚠️ Erreur suppression physique:', err.message);
    }
  }
};

/**
 * Nettoie la réponse : retire le chemin physique du serveur
 */
const sanitizeFichier = (fichier) => {
  const obj = fichier.toObject ? fichier.toObject() : { ...fichier };
  delete obj.cheminFichier;  // ✅ Ne jamais exposer le chemin serveur
  delete obj.__v;
  return obj;
};

// ============================================================
// @desc    Upload un fichier médical
// @route   POST /api/fichiers
// @access  Private
// ============================================================
export const uploadFichier = async (req, res) => {
  // ✅ Référence au fichier uploadé pour cleanup en cas d'erreur
  const fichierUpload = req.file;

  try {
    const { dossierId, type, description, nom } = req.body;

    // ✅ Validation : fichier présent
    if (!fichierUpload) {
      return res.status(400).json({
        success: false,
        message: 'Aucun fichier uploadé'
      });
    }

    // ✅ Validation : dossierId présent et valide
    if (!dossierId || !isValidObjectId(dossierId)) {
      await supprimerFichierPhysique(fichierUpload.path);
      return res.status(400).json({
        success: false,
        message: 'ID dossier invalide ou manquant'
      });
    }

    // ✅ Vérifier que le dossier existe
    const dossier = await Dossier.findById(dossierId)
      .populate('patient', '_id nom prenom')
      .lean();

    if (!dossier) {
      await supprimerFichierPhysique(fichierUpload.path);
      return res.status(404).json({
        success: false,
        message: 'Dossier médical non trouvé'
      });
    }

    // ✅ Validation du type de fichier
    const typesAutorisés = [
      'radiologie', 'analyse', 'ordonnance',
      'compte-rendu', 'imagerie', 'document', 'autre'
    ];
    const typeNormalisé = typesAutorisés.includes(type) ? type : 'document';

    // ✅ Nom du fichier : priorité au nom fourni, sinon nom original sans extension
    const nomFichier = nom?.trim() ||
      path.basename(fichierUpload.originalname, path.extname(fichierUpload.originalname));

    // ✅ Créer le fichier en base
    const fichier = await FichierMedical.create({
      dossier:      dossierId,
      patient:      dossier.patient._id,
      nom:          nomFichier,
      type:         typeNormalisé,
      description:  description?.trim() || '',
      nomFichier:   fichierUpload.filename,
      cheminFichier:fichierUpload.path,
      tailleFichier:fichierUpload.size,
      typeMime:     fichierUpload.mimetype,
      uploadePar:   req.user._id,
      actif:        true
    });

    // ✅ Populate pour la réponse
    await fichier.populate('uploadePar', 'nom prenom');

    console.log(`✅ Fichier uploadé: ${nomFichier} (${fichierUpload.size} bytes)`);

    res.status(201).json({
      success: true,
      message: 'Fichier uploadé avec succès',
      data: sanitizeFichier(fichier)
    });

  } catch (error) {
    // ✅ Cleanup fichier en cas d'erreur
    if (fichierUpload?.path) {
      await supprimerFichierPhysique(fichierUpload.path);
    }

    console.error('❌ Erreur upload:', error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de l'upload du fichier",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ============================================================
// @desc    Récupérer les fichiers d'un dossier
// @route   GET /api/fichiers/dossier/:dossierId
// @access  Private
// ============================================================
export const getFichiersByDossier = async (req, res) => {
  try {
    const { dossierId } = req.params;

    // ✅ Validation ObjectId
    if (!isValidObjectId(dossierId)) {
      return res.status(400).json({
        success: false,
        message: 'ID dossier invalide'
      });
    }

    // ✅ Pagination optionnelle
    const page    = Math.max(1, parseInt(req.query.page)  || 1);
    const limit   = Math.min(50, parseInt(req.query.limit) || 20);
    const skip    = (page - 1) * limit;
    const type    = req.query.type; // filtre optionnel par type

    // ✅ Filtre
    const filter = { dossier: dossierId, actif: true };
    if (type) filter.type = type;

    // ✅ Requête parallèle
    const [fichiers, total] = await Promise.all([
      FichierMedical.find(filter)
        .populate('uploadePar', 'nom prenom')
        .select('-cheminFichier -__v')  // ✅ Sécurité : pas de chemin
        .sort({ dateUpload: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      FichierMedical.countDocuments(filter)
    ]);

    // ✅ Ajouter URL d'accès pour chaque fichier
    const fichiersAvecUrl = fichiers.map(f => ({
      ...f,
      url: `${req.protocol}://${req.get('host')}/uploads/${f.nomFichier}`
    }));

    res.status(200).json({
      success: true,
      count:   total,
      data:    fichiersAvecUrl,
      pagination: {
        total,
        page,
        limit,
        pages:   Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('❌ Erreur getFichiersByDossier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des fichiers',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ============================================================
// @desc    Récupérer un fichier par ID
// @route   GET /api/fichiers/:id
// @access  Private
// ============================================================
export const getFichier = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Validation ObjectId
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID fichier invalide'
      });
    }

    const fichier = await FichierMedical.findOne({ _id: id, actif: true })
      .populate('uploadePar', 'nom prenom')
      .populate('patient',    'nom prenom numeroPatient')
      .select('-cheminFichier -__v')  // ✅ Sécurité
      .lean();

    if (!fichier) {
      return res.status(404).json({
        success: false,
        message: 'Fichier non trouvé'
      });
    }

    // ✅ Ajouter URL d'accès
    const fichierAvecUrl = {
      ...fichier,
      url: `${req.protocol}://${req.get('host')}/uploads/${fichier.nomFichier}`
    };

    res.status(200).json({
      success: true,
      data:    fichierAvecUrl
    });

  } catch (error) {
    console.error('❌ Erreur getFichier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du fichier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ============================================================
// @desc    Télécharger / Servir un fichier
// @route   GET /api/fichiers/:id/download
// @access  Private
// ============================================================
export const downloadFichier = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID fichier invalide'
      });
    }

    // ✅ Besoin du cheminFichier ici (usage interne uniquement)
    const fichier = await FichierMedical.findOne({ _id: id, actif: true })
      .select('cheminFichier nomFichier typeMime nom');

    if (!fichier) {
      return res.status(404).json({
        success: false,
        message: 'Fichier non trouvé'
      });
    }

    // ✅ Vérifier que le fichier existe physiquement
    try {
      await fs.access(fichier.cheminFichier);
    } catch {
      return res.status(404).json({
        success: false,
        message: 'Fichier physique introuvable'
      });
    }

    // ✅ Envoyer le fichier
    res.setHeader('Content-Type', fichier.typeMime);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(fichier.nom)}${path.extname(fichier.nomFichier)}"`
    );

    res.sendFile(path.resolve(fichier.cheminFichier));

  } catch (error) {
    console.error('❌ Erreur downloadFichier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du téléchargement',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ============================================================
// @desc    Mettre à jour les métadonnées d'un fichier
// @route   PUT /api/fichiers/:id
// @access  Private
// ============================================================
export const updateFichier = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID fichier invalide'
      });
    }

    const fichier = await FichierMedical.findOne({ _id: id, actif: true });

    if (!fichier) {
      return res.status(404).json({
        success: false,
        message: 'Fichier non trouvé'
      });
    }

    // ✅ Vérifier que c'est l'uploader ou un admin
    const isOwner = fichier.uploadePar.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à modifier ce fichier'
      });
    }

    // ✅ Champs modifiables uniquement
    const { nom, type, description } = req.body;

    const typesAutorisés = [
      'radiologie', 'analyse', 'ordonnance',
      'compte-rendu', 'imagerie', 'document', 'autre'
    ];

    if (nom?.trim())                        fichier.nom         = nom.trim();
    if (type && typesAutorisés.includes(type)) fichier.type     = type;
    if (description !== undefined)          fichier.description = description.trim();

    await fichier.save();

    const response = sanitizeFichier(fichier);
    response.url   = `${req.protocol}://${req.get('host')}/uploads/${fichier.nomFichier}`;

    res.status(200).json({
      success: true,
      message: 'Fichier mis à jour avec succès',
      data:    response
    });

  } catch (error) {
    console.error('❌ Erreur updateFichier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ============================================================
// @desc    Supprimer un fichier
// @route   DELETE /api/fichiers/:id
// @access  Private
// ============================================================
export const deleteFichier = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Validation ObjectId
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID fichier invalide'
      });
    }

    // ✅ Récupérer avec cheminFichier pour suppression physique
    const fichier = await FichierMedical.findOne({ _id: id, actif: true })
      .select('+cheminFichier'); // forcer si exclut par défaut

    if (!fichier) {
      return res.status(404).json({
        success: false,
        message: 'Fichier non trouvé'
      });
    }

    // ✅ Vérification permissions
    const isOwner = fichier.uploadePar?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à supprimer ce fichier'
      });
    }

    // ✅ 1. Soft delete en base (priorité)
    fichier.actif      = false;
    fichier.deletedAt  = new Date();
    fichier.deletedBy  = req.user._id;
    await fichier.save();

    // ✅ 2. Suppression physique APRÈS (async, non bloquant)
    await supprimerFichierPhysique(fichier.cheminFichier);

    console.log(`🗑️ Fichier supprimé: ${fichier.nom} par user ${req.user._id}`);

    res.status(200).json({
      success: true,
      message: 'Fichier supprimé avec succès'
    });

  } catch (error) {
    console.error('❌ Erreur deleteFichier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ============================================================
// @desc    Statistiques fichiers d'un dossier
// @route   GET /api/fichiers/dossier/:dossierId/stats
// @access  Private
// ============================================================
export const getStatsFichiers = async (req, res) => {
  try {
    const { dossierId } = req.params;

    if (!isValidObjectId(dossierId)) {
      return res.status(400).json({
        success: false,
        message: 'ID dossier invalide'
      });
    }

    const stats = await FichierMedical.aggregate([
      {
        $match: {
          dossier: new mongoose.Types.ObjectId(dossierId),
          actif: true
        }
      },
      {
        $group: {
          _id:           '$type',
          count:         { $sum: 1 },
          tailleTotal:   { $sum: '$tailleFichier' },
          dernierUpload: { $max: '$dateUpload' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // ✅ Total général
    const totaux = stats.reduce(
      (acc, s) => ({
        totalFichiers: acc.totalFichiers + s.count,
        tailleTotal:   acc.tailleTotal   + s.tailleTotal
      }),
      { totalFichiers: 0, tailleTotal: 0 }
    );

    res.status(200).json({
      success: true,
      data: {
        parType:       stats,
        totalFichiers: totaux.totalFichiers,
        tailleTotal:   totaux.tailleTotal,
        // ✅ Taille lisible
        tailleTotaleFormatée: formatTaille(totaux.tailleTotal)
      }
    });

  } catch (error) {
    console.error('❌ Erreur getStatsFichiers:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors des statistiques',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ============================================================
// 🔧 Formater la taille en Ko/Mo/Go
// ============================================================
const formatTaille = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  const k     = 1024;
  const sizes = ['B', 'Ko', 'Mo', 'Go'];
  const i     = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};