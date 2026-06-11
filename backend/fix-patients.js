import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connecté MongoDB');

  const result = await mongoose.connection.collection('patients').updateMany(
    { $or: [{ actif: { $exists: false } }, { actif: null }] },
    { $set: { actif: true } }
  );

  console.log(`✅ ${result.modifiedCount} patients mis à jour`);

  const total = await mongoose.connection.collection('patients').countDocuments();
  const actifs = await mongoose.connection.collection('patients').countDocuments({ actif: true });
  console.log(`📊 Total: ${total} | Actifs: ${actifs}`);

  await mongoose.disconnect();
  process.exit(0);
};

run().catch(console.error);
