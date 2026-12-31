import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    telephone: { type: String, match: [/^\d{8}$/, 'Numero de 8 chiffres requis'] },
    adresse: { type: String, trim: true },
    dateNaissance: Date,
    specialite: { type: String, trim: true } // pour les médecins
  },
  { timestamps: true }
);

export default mongoose.model('Profile', profileSchema);