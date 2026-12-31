import Consultation from '../models/consultationModel.js';
import RendezVous from '../models/rendezVousModel.js';
import handleError from '../utils/handleError.js';

// populate imbriqué : consultation -> rendez-vous -> patient et médecin
const details = {
  path: 'rendezVous',
  populate: [{ path: 'patient', select: 'nom' }, { path: 'medecin', select: 'nom' }]
};

// POST /api/consultations (médecin)
export const createConsultation = async (req, res) => {
  try {
    const { rendezVous, compteRendu, diagnostic, ordonnance } = req.body || {};
    if (!rendezVous || !compteRendu) {
      return res.status(400).json({ message: 'rendezVous et compteRendu requis' });
    }
    const rdv = await RendezVous.findOne({ _id: rendezVous, medecin: req.user._id });
    if (!rdv) return res.status(404).json({ message: 'Rendez-vous introuvable' });
    if (rdv.statut !== 'confirme') {
      return res.status(400).json({ message: 'Le rendez-vous doit etre confirme' });
    }
    const consultation = await Consultation.create({ rendezVous, compteRendu, diagnostic, ordonnance });
    rdv.statut = 'termine';
    await rdv.save();
    res.status(201).json(await consultation.populate(details));
  } catch (err) { handleError(res, err); }
};

// GET /api/consultations
export const getConsultations = async (req, res) => {
  try {
    const { role, _id } = req.user;
    let filtre = {};
    if (role !== 'admin') {
      const ids = await RendezVous.find({ [role]: _id }).distinct('_id');
      filtre = { rendezVous: { $in: ids } };
    }
    const requete = Consultation.find(filtre).populate(details);
    // L'admin supervise sans lire le contenu médical
    if (role === 'admin') requete.select('-compteRendu -diagnostic -ordonnance');
    res.json(await requete);
  } catch (err) { handleError(res, err); }
};