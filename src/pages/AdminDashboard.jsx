import { useEffect, useState } from 'react';
import api from '../services/api';
import RendezVousCard from '../components/RendezVousCard';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [liste, setListe] = useState([]);
  const [medecin, setMedecin] = useState({ nom: '', email: '', password: '' });
  const [service, setService] = useState({ nom: '', medecins: [] });
  const [message, setMessage] = useState('');

  const charger = async () => {
    try {
      const [u, s, r] = await Promise.all([api.get('/users'), api.get('/services'), api.get('/rendezvous')]);
      setUsers(u.data); setServices(s.data); setListe(r.data);
    } catch { setMessage('Chargement impossible'); }
  };
  useEffect(() => { charger(); }, []);

  const envoyer = async (action) => {
    try { await action(); setMessage('Enregistré'); charger(); }
    catch (err) { setMessage(err.response?.data?.message || 'Erreur'); }
  };

  const ajouterMedecin = (e) => {
    e.preventDefault();
    envoyer(async () => { await api.post('/users/medecins', medecin); setMedecin({ nom: '', email: '', password: '' }); });
  };
  const ajouterService = (e) => {
    e.preventDefault();
    envoyer(async () => { await api.post('/services', service); setService({ nom: '', medecins: [] }); });
  };
  const cocher = (id) => setService({
    ...service,
    medecins: service.medecins.includes(id) ? service.medecins.filter((m) => m !== id) : [...service.medecins, id]
  });

  return (
    <>
      <h1>Supervision</h1>
      <p>{users.length} utilisateurs, {services.length} services, {liste.length} rendez-vous</p>
      {message && <p role="status">{message}</p>}

      <h2>Ajouter un médecin</h2>
      <form className="form" onSubmit={ajouterMedecin}>
        {['nom', 'email', 'password'].map((champ) => (
          <input key={champ} type={champ === 'nom' ? 'text' : champ} placeholder={champ} value={medecin[champ]}
            onChange={(e) => setMedecin({ ...medecin, [champ]: e.target.value })} required />
        ))}
        <button type="submit">Ajouter le médecin</button>
      </form>

      <h2>Ajouter un service</h2>
      <form className="form" onSubmit={ajouterService}>
        <input placeholder="Nom du service" value={service.nom} onChange={(e) => setService({ ...service, nom: e.target.value })} required />
        {users.filter((u) => u.role === 'medecin').map((m) => (
          <label key={m._id}><input type="checkbox" checked={service.medecins.includes(m._id)} onChange={() => cocher(m._id)} /> {m.nom}</label>
        ))}
        <button type="submit">Ajouter le service</button>
      </form>

      <h2>Services</h2>
      {services.map((s) => (
        <p key={s._id}>{s.nom} : {s.medecins.map((m) => m.nom).join(', ')} <button onClick={() => envoyer(() => api.delete(`/services/${s._id}`))}>Supprimer</button></p>
      ))}

      <h2>Utilisateurs</h2>
      {users.filter((u) => u.role !== 'admin').map((u) => (
        <p key={u._id}>{u.nom} ({u.role}) <button onClick={() => envoyer(() => api.delete(`/users/${u._id}`))}>Supprimer</button></p>
      ))}

      <h2>Rendez-vous</h2>
      {liste.map((rdv) => (
        <RendezVousCard key={rdv._id} rdv={rdv}>
          <button onClick={() => envoyer(() => api.delete(`/rendezvous/${rdv._id}`))}>Supprimer</button>
        </RendezVousCard>
      ))}
    </>
  );
}