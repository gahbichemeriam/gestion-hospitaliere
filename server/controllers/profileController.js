import Profile from '../models/profileModel.js';
import handleError from '../utils/handleError.js';

// GET /api/profiles/me
export const getMyProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id }).populate('user', 'nom email role');
    if (!profile) return res.status(404).json({ message: 'Profil non cree' });
    res.json(profile);
  } catch (err) { handleError(res, err); }
};

// PUT /api/profiles/me (crée ou modifie)
export const saveMyProfile = async (req, res) => {
  try {
    const data = {};
    for (const champ of ['telephone', 'adresse', 'dateNaissance', 'specialite']) {
      if (req.body?.[champ] !== undefined) data[champ] = req.body[champ];
    }
    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      data,
      { upsert: true, returnDocument: 'after', runValidators: true }
    ).populate('user', 'nom email role');
    res.json(profile);
  } catch (err) { handleError(res, err); }
};