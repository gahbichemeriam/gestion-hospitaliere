import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

const formatUser = (user) => ({ id: user._id, nom: user.nom, email: user.email, role: user.role });

// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { nom, email, password } = req.body || {};
    if (!nom || typeof email !== 'string' || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Nom, email et mot de passe (6 caracteres min) requis' });
    }
    const hash = await bcrypt.hash(password, 10);
    // Le rôle est imposé : personne ne peut s'inscrire comme admin
    const user = await User.create({ nom, email, password: hash, role: 'patient' });
    res.status(201).json({ token: generateToken(user), user: formatUser(user) });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Email deja utilise' });
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email et mot de passe requis' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }
    res.status(200).json({ token: generateToken(user), user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// GET /api/auth/me
export const getMe = (req, res) => res.status(200).json(formatUser(req.user));