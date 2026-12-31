import { useEffect, useState } from 'react';
import api from '../services/api';
import RendezVousCard from '../components/RendezVousCard';

export default function MedecinCalendrier() {
  const [liste, setListe] = useState([]);
  const [jour, setJour] = useState('');
  const [comptes, setComptes] = useState({});
  const [message, setMessage] = useState('');

  const charger = () => api.get('/rendezvous').then((res) => setListe(res.data)).catch(() => setMessage('Chargement impossible'));
  useEffect(() => { charger(); }, []);

  const envoyer = async (action) => {
    try { await action(); setMessage('Enregistré'); charger(); }
    catch (err) { setMessage(err.response?.data?.message || 'Erreur'); }
  };
  const statut = (id, valeur) => envoyer(() => api.patch(`/rendezvous/${id}/statut`, { statut: valeur }));

  // en-CA donne le format AAAA-MM-JJ, comme l'input date
  const visibles = liste.filter((r) => !jour || new Date(r.date).toLocaleDateString('en-CA') === jour);

  return (
    <>
      <h1>Mon calendrier</h1>
      <input type="date" value={jour} onChange={(e) => setJour(e.target.value)} />
      {message && <p role="status">{message}</p>}
      {visibles.length === 0 && <p>Aucun rendez-vous.</p>}
      {visibles.map((rdv) => (
        <RendezVousCard key={rdv._id} rdv={rdv}>
          {rdv.statut === 'en_attente' && <button onClick={() => statut(rdv._id, 'confirme')}>Confirmer</button>}
          {['en_attente', 'confirme'].includes(rdv.statut) && <button onClick={() => statut(rdv._id, 'annule')}>Annuler</button>}
          {rdv.statut === 'confirme' && (
            <form className="form" onSubmit={(e) => {
              e.preventDefault();
              envoyer(() => api.post('/consultations', { rendezVous: rdv._id, compteRendu: comptes[rdv._id] }));
            }}>
              <textarea placeholder="Compte-rendu" value={comptes[rdv._id] || ''} onChange={(e) => setComptes({ ...comptes, [rdv._id]: e.target.value })} required />
              <button type="submit">Terminer la consultation</button>
            </form>
          )}
        </RendezVousCard>
      ))}
    </>
  );
}