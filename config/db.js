import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    // 🔥 SANS useNewUrlParser et useUnifiedTopology (dépréciés)
    const conn = await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/plateforme-medicale'
    );

    console.log(`✅ MongoDB connecté: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`❌ Erreur MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;