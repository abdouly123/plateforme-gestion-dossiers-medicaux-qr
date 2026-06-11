import mongoose from 'mongoose';

const QRCodeSchema = new mongoose.Schema({
  dossierMedical: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DossierMedical',
    required: true,
    index: true
  },
  
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
    index: true
  },
  
  numeroPatient: {
    type: String,
    required: true,
    index: true
  },
  
  format: {
    type: String,
    enum: ['complet', 'hybride', 'minimal'],
    required: true
  },
  
  payload: {
    type: String,
    required: true
  },
  
  qrCodeImage: {
    type: String,
    required: true
  },
  
  taille: Number,
  
  dateGeneration: {
    type: Date,
    default: Date.now
  },
  
  dateExpiration: {
    type: Date,
    required: true
  },
  
  statut: {
    type: String,
    enum: ['actif', 'expire', 'revoque'],
    default: 'actif'
  },
  
  nombreScans: {
    type: Number,
    default: 0
  },
  
  historiqueScans: [{
    date: { type: Date, default: Date.now },
    utilisateur: String,
    ip: String
  }]
  
}, {
  timestamps: true,
  collection: 'qrcodes'
});

QRCodeSchema.methods.enregistrerScan = function(infos) {
  this.nombreScans += 1;
  this.historiqueScans.push(infos);
  return this.save();
};

export default mongoose.model('QRCode', QRCodeSchema);