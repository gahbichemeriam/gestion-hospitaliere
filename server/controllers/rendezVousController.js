import RendezVous from '../models/rendezVousModel.js';
import Service from '../models/serviceModel.js';
import Consultation from '../models/consultationModel.js';
import handleError from '../utils/handleError.js';

const details = [
  { path: 'patient', select: 'nom email' },
  { path: 'medecin', select: 'nom email' },
  { path: 'service', select: 'nom' }
];

// Chacun voit ses rendez-vous, l'admin voit tout
const filtreParRole = (user) => (user.role === 'admin' ? {} : { [user.role]: user._id });

// POST /api/rendezvous (patient)
export const createRendezVous = async (req, res) => {
  try {
    const { medecin, service, date, motif } = req.body || {};
    if (!medecin || !service || !date || !motif) {
      return res.status(400).json({ message: 'medecin, service, date et motif requis' });
    }
    const d = new Date(date);
    if (Number.isNaN(d.getTime()) || d <= new Date()) {
      return res.status(400).json({ message: 'La date doit etre valide et future' });
    }
    if (d.getUTCMinutes() % 30 !== 0 || d.getUTCSeconds() !== 0 || d.getUTCMilliseconds() !== 0) {
      return res.status(400).json({ message: 'Creneaux de 30 minutes (ex : 09:00, 09:30)' });
    }
    if (!(await Service.exists({ _id: service, medecins: medecin }))) {
      return res.status(400).json({ message: "Ce medecin n'appartient pas a ce service" });
    }
    const rdv = await RendezVous.create({ patient: req.user._id, medecin, service, date: d, motif });
    res.status(201).json(await rdv.populate(details));
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Creneau deja reserve' });
    handleError(res, err);
  }
};

// GET /api/rendezvous (calendrier)
export const getRendezVous = async (req, res) => {
  try {
    const liste = await RendezVous.find(filtreParRole(req.user)).populate(details).sort({ date: 1 });
    res.json(liste);
  } catch (err) { handleError(res, err); }
};

// PATCH /api/rendezvous/:id/statut
export const updateStatut = async (req, res) => {
  try {
    const { statut } = req.body || {};
    const permis = req.user.role === 'patient' ? ['annule'] : ['confirme', 'annule'];
    if (!permis.includes(statut)) {
      return res.status(403).json({ message: 'Statut non autorise pour votre role' });
    }
    // Le filtre empêche de modifier le rendez-vous d'un autre
    const rdv = await RendezVous.findOne({ _id: req.params.id, ...filtreParRole(req.user) });
    if (!rdv) return res.status(404).json({ message: 'Rendez-vous introuvable' });
    if (['annule', 'termine'].includes(rdv.statut)) {
      return res.status(400).json({ message: 'Ce rendez-vous est deja cloture' });
    }
    rdv.statut = statut;
    await rdv.save();
    res.json(await rdv.populate(details));
  } catch (err) { handleError(res, err); }
};

// DELETE /api/rendezvous/:id (admin)
export const deleteRendezVous = async (req, res) => {
  try {
    if (await Consultation.exists({ rendezVous: req.params.id })) {
      return res.status(400).json({ message: 'Ce rendez-vous a une consultation' });
    }
    const rdv = await RendezVous.findByIdAndDelete(req.params.id);
    if (!rdv) return res.status(404).json({ message: 'Rendez-vous introuvable' });
    res.json({ message: 'Rendez-vous supprime' });
  } catch (err) { handleError(res, err); }
};