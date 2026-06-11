import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';

// ✅ Routes
import dashboardRoutes from './routes/dashboard.routes.js';
import authRoutes from './routes/auth.routes.js';
import patientRoutes from './routes/patient.routes.js';
import dossierRoutes from './routes/dossier.routes.js';
import consultationRoutes from './routes/consultation.routes.js';
import fichierRoutes from './routes/fichier.routes.js';
import pdfRoutes from './routes/pdf.routes.js';
import qrcodeRoutes from './routes/qrcode.routes.js';

// ✅ Configuration
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ✅ Connexion MongoDB
connectDB();

// 🔥 CORS CORRIGÉ - Accepte localhost:5173 (Vite)
app.use(cors({
  origin: function(origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:3000'
    ];
    
    // Autoriser les requêtes sans origine (Postman, curl, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Non autorisé par CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Range', 'X-Content-Range']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ✅ Création dossier uploads
const uploadsDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('📁 Dossier uploads créé');
}

// ✅ Configuration stockage fichiers
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  }
});

// ✅ Types de fichiers autorisés
const allowedMimes = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/jpg',
  'image/gif',
  'image/webp',
  'application/dicom',
  'image/tiff',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

// ✅ Configuration upload
const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB
  },
  fileFilter: (req, file, cb) => {
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`❌ Format non autorisé: ${file.mimetype}`));
    }
  }
});

// ✅ Export upload middleware
app.locals.upload = upload;

// ✅ ROUTES API
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/dossiers', dossierRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/fichiers', fichierRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/qrcode', qrcodeRoutes);

// ✅ Accès fichiers uploads
app.use('/uploads', express.static(uploadsDir, {
  maxAge: '1d',
  etag: true
}));

// ✅ Route racine
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🏥 API Plateforme Médicale',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      patients: '/api/patients',
      dossiers: '/api/dossiers',
      consultations: '/api/consultations',
      fichiers: '/api/fichiers',
      dashboard: '/api/dashboard'
    }
  });
});

// ✅ Route santé
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'operational',
    message: '✅ API est opérationnelle',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ✅ Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: '❌ Route non trouvée',
    path: req.originalUrl
  });
});

// ✅ Gestion des erreurs multer
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: '❌ Fichier trop volumineux (max 50 MB)'
      });
    }
    return res.status(400).json({
      success: false,
      message: `❌ Erreur upload: ${err.message}`
    });
  }
  next(err);
});

// ✅ Gestion des erreurs globales
app.use((err, req, res, next) => {
  console.error('❌ Erreur:', err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Erreur serveur',
    error: process.env.NODE_ENV === 'development' ? {
      message: err.message,
      stack: err.stack
    } : undefined
  });
});

// ✅ Port
const PORT = process.env.PORT || 5000;

// ✅ Démarrer le serveur
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 Serveur lancé sur le port', PORT);
  console.log('📍 http://localhost:' + PORT);
  console.log('🔗 API: http://localhost:' + PORT + '/api');
  console.log('💾 Base de données:', process.env.MONGODB_URI?.split('?')[0] || 'MongoDB');
  console.log('🌍 Environnement:', process.env.NODE_ENV || 'development');
  console.log('✅ CORS autorisé pour: localhost:3000, localhost:5173');
  console.log('='.repeat(60) + '\n');
});

// ✅ Gestion gracieuse de l'arrêt
process.on('SIGTERM', () => {
  console.log('⚠️ SIGTERM reçu. Arrêt gracieux...');
  server.close(() => {
    console.log('✅ Serveur arrêté proprement');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n⚠️ SIGINT reçu (Ctrl+C). Arrêt gracieux...');
  server.close(() => {
    console.log('✅ Serveur arrêté proprement');
    process.exit(0);
  });
});

// ✅ Gestion erreurs non capturées
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promesse non gérée:', reason);
  if (process.env.NODE_ENV !== 'production') {
    process.exit(1);
  }
});

process.on('uncaughtException', (error) => {
  console.error('❌ Exception non capturée:', error);
  server.close(() => {
    process.exit(1);
  });
});

export default app;