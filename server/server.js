import 'dotenv/config'; // Ligne 1 : charge les variables du fichier .env
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import rendezVousRoutes from './routes/rendezVousRoutes.js';
import consultationRoutes from './routes/consultationRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares globaux
// Origines autorisées : localhost en dev, l'URL Vercel plus tard
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// Route de test
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'API Gestion Hospitaliere' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/rendezvous', rendezVousRoutes);
app.use('/api/consultations', consultationRoutes);

// Connexion à la base, puis démarrage du serveur
try {
  await connectDB(process.env.MONGO_URI);
  app.listen(PORT, () => {
    console.log(`Serveur disponible sur http://localhost:${PORT}`);
  });
} catch (err) {
  console.error('Erreur de demarrage :', err.message);
  process.exit(1); // arrête le processus
}