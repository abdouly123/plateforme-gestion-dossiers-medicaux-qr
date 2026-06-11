import mongoose from 'mongoose';

const dossierMedicalSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: [true, 'Le patient est obligatoire']
  },
  
  // Antécédents médicaux
  antecedents: {
    type: String,
    trim: true
  },
  
  // Allergies
  allergies: {
    type: String,
    trim: true
  },
  
  // Groupe sanguin (redondant avec patient mais utile ici)
  groupeSanguin: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Non déterminé'],
    default: 'Non déterminé'
  },
  
  // Médicaments actuels
  medicamentsActuels: [{
    nom: String,
    dosage: String,
    frequence: String,
    dateDebut: Date
  }],
  
  // Consultations
  consultations: [{
    date: {
      type: Date,
      default: Date.now
    },
    medecin: String,
    motif: String,
    diagnostic: String,
    traitement: String,
    notes: String
  }],
  
  // Prescriptions
  prescriptions: [{
    date: {
      type: Date,
      default: Date.now
    },
    medecin: String,
    medicaments: [{
      nom: String,
      dosage: String,
      duree: String,
      instructions: String
    }],
    notes: String
  }],
  
  // Résultats d'examens
  examens: [{
    date: {
      type: Date,
      default: Date.now
    },
    type: String, // Radio, Scanner, IRM, Analyses, etc.
    resultat: String,
    notes: String
  }],
  
  // Chirurgies/Interventions
  interventions: [{
    date: {
      type: Date,
      default: Date.now
    },
    type: String,
    description: String,
    chirurgien: String,
    notes: String
  }],
  
  // Historique tensions
  tensionArterielle: [{
    date: {
      type: Date,
      default: Date.now
    },
    systolique: Number,
    diastolique: Number
  }],
  
  // Poids/Taille
  anthropometrie: [{
    date: {
      type: Date,
      default: Date.now
    },
    poids: Number, // kg
    taille: Number, // cm
    imc: Number
  }],

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  createdAt: {
    type: Date,
    default: Date.now
  },

  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('DossierMedical', dossierMedicalSchema);