import mongoose from 'mongoose';

const PatientSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: true,
    trim: true
  },

  prenom: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    lowercase: true,
    set: value => {
      if (!value || !String(value).trim()) return undefined;
      return String(value).trim().toLowerCase();
    }
  },

  telephone: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    set: value => {
      if (!value) return value;
      return String(value).trim().replace(/\s+/g, '');
    }
  },

  dateNaissance: {
    type: Date,
    required: true
  },

  sexe: {
    type: String,
    enum: ['Homme', 'Femme', 'Masculin', 'Féminin'],
    required: true,
    set: (value) => {
      // Normalise les anciennes valeurs vers les nouvelles
      if (value === 'Homme') return 'Masculin';
      if (value === 'Femme') return 'Féminin';
      return value;
    }
  },

  adresse: {
    type: String,
    trim: true
  },

  ville: {
    type: String,
    trim: true
  },

  codePostal: {
    type: String,
    trim: true
  },

  groupeSanguin: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Inconnu'],
    default: 'Inconnu'
  },

  numeroPatient: {
    type: String,
    unique: true,
    sparse: true
  },

  qrCode: {
    type: String
  },

  photo: {
    type: String
  },

  observations: {
    type: String
  },

  allergies: {
    type: [String],
    default: []
  },

  statut: {
    type: String,
    enum: ['actif', 'inactif', 'archivé'],
    default: 'actif'
  },

  actif: {
    type: Boolean,
    default: true
  },

  deletedAt: {
    type: Date
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Génère un numéro patient unique avant sauvegarde
PatientSchema.pre('save', async function(next) {
  try {
    if (this.isNew && !this.numeroPatient) {
      let numero = null;

      for (let i = 0; i < 10; i++) {
        const uniqueId = Math.random().toString(36).substring(2, 7).toUpperCase();
        const candidate = `PAT-${new Date().getFullYear()}-${uniqueId}`;

        const exists = await this.constructor.exists({ numeroPatient: candidate });

        if (!exists) {
          numero = candidate;
          break;
        }
      }

      if (!numero) {
        return next(new Error('Impossible de générer un numéro patient unique'));
      }

      this.numeroPatient = numero;
      console.log('📋 Numéro patient généré:', this.numeroPatient);
    }

    next();
  } catch (error) {
    console.error('❌ Erreur génération numéro patient:', error);
    next(error);
  }
});

// Index utiles
PatientSchema.index({ nom: 1, prenom: 1 });
PatientSchema.index({ statut: 1 });
PatientSchema.index({ actif: 1 });
PatientSchema.index({ createdAt: -1 });

// Ne pas ajouter PatientSchema.index({ email: 1 }) ni PatientSchema.index({ telephone: 1 })
// car unique: true crée déjà les index nécessaires.

// Nom complet virtuel
PatientSchema.virtual('nomComplet').get(function() {
  return `${this.prenom} ${this.nom}`;
});

// Calcul de l'âge
PatientSchema.methods.getAge = function() {
  const today = new Date();
  const birthDate = new Date(this.dateNaissance);

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
};

export default mongoose.model('Patient', PatientSchema);