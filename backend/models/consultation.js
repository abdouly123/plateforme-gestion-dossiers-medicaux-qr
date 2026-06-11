import mongoose from 'mongoose';

const consultationSchema = new mongoose.Schema(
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

    motif: {
      type: String,
      required: true
    },

    symptomes: {
      type: String,
      default: ''
    },

    examenClinique: {
      type: String,
      default: ''
    },

    diagnostic: {
      type: String,
      default: ''
    },

    traitement: [
      {
        medicament: String,
        dosage: String,
        duree: String
      }
    ],

    ordonnance: {
      type: String,
      default: ''
    },

    notes: {
      type: String,
      default: ''
    },

    prochainRDV: {
      type: Date
    },

    medecin: {
      type: String,
      default: 'Dr. Inconnu'
    },

    date: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

export default mongoose.model('Consultation', consultationSchema);