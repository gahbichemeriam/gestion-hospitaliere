import mongoose from 'mongoose';

const rendezVousSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    medecin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    date: { type: Date, required: [true, 'La date est obligatoire'] },
    motif: { type: String, required: [true, 'Le motif est obligatoire'], trim: true },
    statut: {
      type: String,
      enum: ['en_attente', 'confirme', 'annule', 'termine'],
      default: 'en_attente'
    }
  },
  { timestamps: true }
);

// Un médecin ne peut pas avoir deux rendez-vous actifs à la même date et heure
rendezVousSchema.index(
  { medecin: 1, date: 1 },
  { unique: true, partialFilterExpression: { statut: { $in: ['en_attente', 'confirme', 'termine'] } } }
);

export default mongoose.model('RendezVous', rendezVousSchema);