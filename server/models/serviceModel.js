import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    nom: { type: String, required: [true, 'Le nom du service est obligatoire'], unique: true, trim: true },
    description: { type: String, trim: true },
    medecins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  { timestamps: true }
);

export default mongoose.model('Service', serviceSchema);