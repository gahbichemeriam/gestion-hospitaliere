export default function handleError(res, err) {
  if (err.code === 11000) return res.status(409).json({ message: 'Cette valeur existe deja' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Identifiant ou valeur invalide' });
  res.status(500).json({ message: 'Erreur serveur' });
}