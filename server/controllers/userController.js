import bcrypt from 'bcryptjs';
import User from '../models/userModel.js';
import Profile from '../models/profileModel.js';
import Service from '../models/serviceModel.js';
import RendezVous from '../models/rendezVousModel.js';
import handleError from '../utils/handleError.js';

// GET /api/users?role=patient (admin)
export const getUsers = async (req, res) => {
  try {
    const filtre = req.query.role ? { role: req.query.role } : {};
    res.json(await User.find(filtre).select('-password'));
  } catch (err) { handleError(res, err); }
};

// GET /api/users/medecins (tout utilisateur connecté)
export const getMedecins = async (req, res) => {
  try {
    res.json(await User.find({ role: 'medecin' }).select('nom email'));
  } catch (err) { handleError(res, err); }
};

// POST /api/users/medecins (admin)
export const createMedecin = async (req, res) => {
  try {
    const { nom, email, password } = req.body || {};
    if (!nom || !email || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Nom, email et mot de passe (6 caracteres min) requis' });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ nom, email, password: hash, role: 'medecin' });
    res.status(201).json({ id: user._id, nom: user.nom, email: user.email, role: user.role });
  } catch (err) { handleError(res, err); }
};

// DELETE /api/users/:id (admin)
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Impossible de supprimer un admin' });

    const lie = await RendezVous.exists({ $or: [{ patient: user._id }, { medecin: user._id }] });
    if (lie) return res.status(400).json({ message: 'Cet utilisateur a des rendez-vous' });

    await Service.updateMany({ medecins: user._id }, { $pull: { medecins: user._id } });
    await Profile.deleteOne({ user: user._id });
    await user.deleteOne();
    res.json({ message: 'Utilisateur supprime' });
  } catch (err) { handleError(res, err); }
};