import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

// Vérifie le jeton "Bearer <token>"
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Acces refuse : jeton manquant' });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'Utilisateur introuvable' });
    }
    next();
  } catch (err) {
    res.status(401).json({ message: 'Jeton invalide ou expire' });
  }
};

// Autorise seulement certains rôles, ex : authorize('admin')
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Acces interdit pour votre role' });
  }
  next();
};