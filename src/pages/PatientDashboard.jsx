import { useEffect, useState } from 'react';
import api from '../services/api';
import RendezVousCard from '../components/RendezVousCard';

const vide = { service: '', medecin: '', date: '', motif: '' };

export default function PatientDashboard() {
  const [services, setServices] = useState([]);
  const [liste, setListe] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [form, setForm] = useState(vide);
  const [message, setMessage] = useState('');

  const charger = async () => {
    try {
      const [s, r, c] = await Promise.all([api.get('/services'), api.get('/rendezvous'), api.get('/consultations')]);
      setServices(s.data);
      setListe(r.data);
      setConsultations(c.data);
    } catch { setMessage('Chargement impossible'); }
  };
  useEffect(() => { charger(); }, []);

  const medecins = services.find((s) => s._id === form.service)?.medecins || [];
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const envoyer = async (action, succes) => {
    try {
      await action();
      setMessage(succes);
      await charger();
    } catch (err) { setMessage(err.response?.data?.message || 'Erreur'); }
  };

  const reserver = (e) => {
    e.preventDefault();
    envoyer(async () => {
      await api.post('/rendezvous', { ...form, date: new Date(form.date).toISOString() });
      setForm(vide);
    }, 'Rendez-vous demandé');
  };

  return (
    <>
      <h1>Espace patient</h1>
      <form className="form" onSubmit={reserver}>
        <select name="service" value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value, medecin: '' })} required>
          <option value="">Choisir un service</option>
          {services.map((s) => <option key={s._id} value={s._id}>{s.nom}</option>)}
        </select>
        <select name="medecin" value={form.medecin} onChange={change} required>
          <option value="">Choisir un médecin</option>
          {medecins.map((m) => <option key={m._id} value={m._id}>{m.nom}</option>)}
        </select>
        <input type="datetime-local" name="date" step="1800" value={form.date} onChange={change} required />
        <input name="motif" placeholder="Motif (minutes : 00 ou 30)" value={form.motif} onChange={change} required />
        <button type="submit">Prendre rendez-vous</button>
      </form>
      {message && <p role="status">{message}</p>}

      <h2>Mes rendez-vous</h2>
      {liste.length === 0 && <p>Aucun rendez-vous.</p>}
      {liste.map((rdv) => (
        <RendezVousCard key={rdv._id} rdv={rdv}>
          {['en_attente', 'confirme'].includes(rdv.statut) && (
            <button onClick={() => envoyer(() => api.patch(`/rendezvous/${rdv._id}/statut`, { statut: 'annule' }), 'Rendez-vous annulé')}>Annuler</button>
          )}
        </RendezVousCard>
      ))}

      <h2>Mes consultations</h2>
      {consultations.map((c) => (
        <article className="card" key={c._id}>
          <p>{c.compteRendu}</p>
          <p>Diagnostic : {c.diagnostic}</p>
          <p>Ordonnance : {c.ordonnance}</p>
        </article>
      ))}
    </>
  );
}