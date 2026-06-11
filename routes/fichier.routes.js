import express        from 'express';
import multer         from 'multer';
import path           from 'path';
import { protect }    from '../middleware/auth.middleware.js';
import * as fichierController from '../controllers/fichier.controller.js';

const router = express.Router();

// ============================================================
// ✅ Configuration Multer
// ============================================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext          = path.extname(file.originalname);
    const base         = path.basename(file.originalname, ext)
                             .replace(/[^a-zA-Z0-9]/g, '-') // ✅ sécuriser le nom
                             .substring(0, 50);
    cb(null, `${base}-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'image/jpeg', 'image/png', 'image/jpg',
    'image/gif',  'image/webp', 'image/tiff',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/dicom'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Format non autorisé: ${file.mimetype}`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50 MB
});

// ============================================================
// ✅ Routes
// ============================================================
router.use(protect); // Toutes les routes protégées

// Stats dossier (avant /:id pour éviter conflit)
router.get('/dossier/:dossierId/stats', fichierController.getStatsFichiers);

// Fichiers d'un dossier
router.get('/dossier/:dossierId',       fichierController.getFichiersByDossier);

// Upload
router.post('/', upload.single('fichier'), fichierController.uploadFichier);

// CRUD fichier individuel
router.get   ('/:id',          fichierController.getFichier);
router.get   ('/:id/download', fichierController.downloadFichier);
router.put   ('/:id',          fichierController.updateFichier);
router.delete('/:id',          fichierController.deleteFichier);

// ✅ Gestion erreur Multer
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Fichier trop volumineux (max 50 MB)'
      });
    }
    return res.status(400).json({
      success: false,
      message: `Erreur upload: ${err.message}`
    });
  }
  if (err.message?.includes('Format non autorisé')) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  next(err);
});

export default router;