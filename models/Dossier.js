import mongoose from 'mongoose';

const dossierSchema = new mongoose.Schema(
  {
    // Référence au patient
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
      unique: true
    },

    // Antécédents
    antecedentsPersonnels: {
      type: String,
      default: ''
    },

    antecedentsFamiliaux: {
      type: String,
      default: ''
    },

    // Médicaments
    medicamentsActuels: [
      {
        nom: String,
        dosage: String,
        frequence: String
      }
    ],

    // Examens
    examensComplementaires: [
      {
        type: String,
        date: Date,
        resultats: String,
        fichier: String
      }
    ],

    // Diagnostics
    diagnostics: [
      {
        date: Date,
        diagnostic: String,
        cim10: String
      }
    ],

    // Consultations
    consultations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Consultation'
      }
    ],

    // Notes
    notes: {
      type: String,
      default: ''
    },

    // Médecin responsable
    medecin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },

    // Timestamps
    createdAt: {
      type: Date,
      default: Date.now
    },

    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// ✅ EXPORT ES6
export default mongoose.model('Dossier', dossierSchema);