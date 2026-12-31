import mongoose from 'mongoose';

export default async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGO_URI est manquant dans le fichier .env');
  }
  await mongoose.connect(uri); // attend la réponse d'Atlas
  console.log('Connexion a MongoDB Atlas reussie');
}