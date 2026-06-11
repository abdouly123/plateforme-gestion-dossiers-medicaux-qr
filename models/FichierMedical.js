import mongoose from 'mongoose';

const fichierMedicalSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true
    },

    dossier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dossier',
      required: true
    },

    nom: {
      type: String,
      required: true
    },

    type: {
      type: String,
      enum: ['radio', 'analyse', 'ordonnance', 'document', 'autre'],
      default: 'document'
    },

    description: {
      type: String,
      default: ''
    },

    nomFichier: {
      type: String,
      required: true
    },

    cheminFichier: {
      type: String,
      required: true
    },

    tailleFichier: {
      type: Number
    },

    typeMime: {
      type: String
    },

    uploadePar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    actif: {
      type: Boolean,
      default: true
    },

    dateUpload: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// ✅ INDEX pour recherche
fichierMedicalSchema.index({ dossier: 1, actif: 1 });
fichierMedicalSchema.index({ patient: 1, actif: 1 });

export default mongoose.model('FichierMedical', fichierMedicalSchema);