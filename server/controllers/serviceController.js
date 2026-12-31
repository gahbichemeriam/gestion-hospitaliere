import Service from '../models/serviceModel.js';
import User from '../models/userModel.js';
import RendezVous from '../models/rendezVousModel.js';
import handleError from '../utils/handleError.js';

// Vérifie que tous les identifiants sont des médecins
const sontDesMedecins = async (ids) => {
  if (!Array.isArray(ids)) return false;
  const total = await User.countDocuments({ _id: { $in: ids }, role: 'medecin' });
  return total === new Set(ids).size;
};

export const getServices = async (req, res) => {
  try {
    res.json(await Service.find().populate('medecins', 'nom email'));
  } catch (err) { handleError(res, err); }
};

export const createService = async (req, res) => {
  try {
    const { nom, description, medecins = [] } = req.body || {};
    if (!(await sontDesMedecins(medecins))) {
      return res.status(400).json({ message: 'Liste de medecins invalide' });
    }
    const service = await Service.create({ nom, description, medecins });
    res.status(201).json(await service.populate('medecins', 'nom email'));
  } catch (err) { handleError(res, err); }
};

export const updateService = async (req, res) => {
  try {
    const { nom, description, medecins } = req.body || {};
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service introuvable' });
    if (medecins !== undefined) {
      if (!(await sontDesMedecins(medecins))) {
        return res.status(400).json({ message: 'Liste de medecins invalide' });
      }
      service.medecins = medecins;
    }
    if (nom !== undefined) service.nom = nom;
    if (description !== undefined) service.description = description;
    await service.save();
    res.json(await service.populate('medecins', 'nom email'));
  } catch (err) { handleError(res, err); }
};

export const deleteService = async (req, res) => {
  try {
    if (await RendezVous.exists({ service: req.params.id })) {
      return res.status(400).json({ message: 'Ce service a des rendez-vous' });
    }
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service introuvable' });
    res.json({ message: 'Service supprime' });
  } catch (err) { handleError(res, err); }
};