import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: true
  },
  prenom: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['admin', 'medecin', 'infirmier', 'receptionniste'],
    default: 'medecin'
  },
  specialite: {
    type: String,
    default: ''
  },
  telephone: {
    type: String,
    default: ''
  },
  avatar: {
    type: String,
    default: null
  },
  statut: {
    type: String,
    enum: ['actif', 'inactif', 'suspendu'],
    default: 'actif'
  }
}, {
  timestamps: true
});

export default mongoose.model('User', UserSchema);