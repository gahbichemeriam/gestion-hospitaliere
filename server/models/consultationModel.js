import mongoose from 'mongoose';

const consultationSchema = new mongoose.Schema(
  {
    rendezVous: { type: mongoose.Schema.Types.ObjectId, ref: 'RendezVous', required: true, unique: true },
    compteRendu: { type: String, required: [true, 'Le compte-rendu est obligatoire'] },
    diagnostic: String,
    ordonnance: String
  },
  { timestamps: true }
);

export default mongoose.model('Consultation', consultationSchema);