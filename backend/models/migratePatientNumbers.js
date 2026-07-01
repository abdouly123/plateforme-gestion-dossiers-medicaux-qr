import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Patient from './Patient.js';

dotenv.config({ path: './backend/.env' });

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connecté: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Erreur: ${error.message}`);
    process.exit(1);
  }
};

/**
 * ✅ Génère un numéro patient unique.
 * Copié de la logique pre-save du modèle Patient pour pouvoir l'utiliser ici.
 */
const generateUniquePatientNumber = async () => {
  for (let i = 0; i < 10; i++) {
    const uniqueId = Math.random().toString(36).substring(2, 7).toUpperCase();
    const candidate = `PAT-${new Date().getFullYear()}-${uniqueId}`;

    const exists = await Patient.exists({ numeroPatient: candidate });

    if (!exists) {
      return candidate;
    }
  }
  // Si après 10 tentatives on ne trouve pas de numéro, on lève une erreur.
  throw new Error('Impossible de générer un numéro patient unique après 10 tentatives.');
};


const migrate = async () => {
  await connectDB();

  // Regex pour identifier les numéros de patient qui ne sont PAS dans le bon format (ex: PAT-2024-XXXXX)
  // Ce regex est flexible : il considère tout ce qui ne commence pas par "PAT-" comme invalide.
  const invalidFormatRegex = /^(?!PAT-)\w*/;

  // Trouve les patients qui n'ont pas de numeroPatient, ou dont le format est invalide.
  const patientsToUpdate = await Patient.find({
    $or: [
      { numeroPatient: { $exists: false } },
      { numeroPatient: null },
      { numeroPatient: '' },
      { numeroPatient: { $regex: invalidFormatRegex } },
    ],
  });

  if (patientsToUpdate.length === 0) {
    console.log('✅ Tous les patients ont déjà un numéro valide. Aucune migration nécessaire.');
    process.exit(0);
  }

  console.log(`🔍 ${patientsToUpdate.length} patient(s) à mettre à jour...`);

  let updatedCount = 0;
  for (const patient of patientsToUpdate) {
    try {
      const newNumber = await generateUniquePatientNumber();
      patient.numeroPatient = newNumber;
      await patient.save();
      console.log(`  -> Patient ${patient.nomComplet} (${patient._id}) mis à jour avec le numéro: ${newNumber}`);
      updatedCount++;
    } catch (error) {
      console.error(`❌ Erreur lors de la mise à jour du patient ${patient._id}:`, error);
    }
  }

  console.log(`\n✨ Migration terminée. ${updatedCount}/${patientsToUpdate.length} patient(s) mis à jour.`);
  process.exit(0);
};

migrate();