import { useEffect, useState } from 'react';
import api from '../services/api';
import RendezVousCard from '../components/RendezVousCard';

const FORM_VIDE = { service: '', medecin: '', date: '', motif: '' };

// Calcule le min datetime-local = prochain créneau de 30 min à partir de maintenant
function prochainCreneau() {
  const now = new Date();
  // on ajoute 30 min de marge minimum
  now.setMinutes(now.getMinutes() + 30);
  // arrondi au prochain créneau de 30 min
  const m = now.getMinutes();
  if (m < 30) now.setMinutes(30);
  else { now.setMinutes(0); now.setHours(now.getHours() + 1); }
  now.setSeconds(0, 0);
  // format "YYYY-MM-DDThh:mm" pour l'attribut min
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

// Arrondit une date au créneau de 30 min le plus proche (>=)
function arrondir(dateStr) {
  const d = new Date(dateStr);
  const m = d.getMinutes();
  if (m === 0 || m === 30) { /* déjà rond */ }
  else if (m < 30) d.setMinutes(30);
  else { d.setMinutes(0); d.setHours(d.getHours() + 1); }
  d.setSeconds(0, 0);
  return d;
}

/* ── Popup de prise de rendez-vous ── */
function ModalRdv({ services, onClose, onSuccess }) {
  const [form, setForm]       = useState(FORM_VIDE);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const minDate               = prochainCreneau();

  const medecins = services.find((s) => s._id === form.service)?.medecins || [];

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const reserver = async (e) => {
    e.preventDefault();
    setError('');

    // Validation frontend : date dans le futur
    const d = arrondir(form.date);
    if (d <= new Date()) {
      setError('Veuillez choisir une date et une heure dans le futur.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/rendezvous', { ...form, date: d.toISOString() });
      onSuccess('Rendez-vous demandé avec succès !');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la réservation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>×</button>
        <h2>📅 Prendre un rendez-vous</h2>
        <form className="form" style={{ maxWidth: '100%' }} onSubmit={reserver}>
          <div className="form-group">
            <label>Service</label>
            <select
              name="service"
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value, medecin: '' })}
              required
            >
              <option value="">Choisir un service</option>
              {services.map((s) => <option key={s._id} value={s._id}>{s.nom}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Médecin</label>
            <select name="medecin" value={form.medecin} onChange={change} required disabled={!form.service}>
              <option value="">Choisir un médecin</option>
              {medecins.map((m) => <option key={m._id} value={m._id}>{m.nom}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Date et heure</label>
            <input
              name="date"
              type="datetime-local"
              step="1800"
              min={minDate}
              value={form.date}
              onChange={change}
              required
            />
            <small style={{ color: 'var(--text-muted)', fontSize: '.82rem' }}>
              ⏰ Créneaux disponibles : heure pile ou et demie (09:00, 09:30, 14:00…)
            </small>
          </div>
          <div className="form-group">
            <label>Motif de consultation</label>
            <input
              name="motif"
              placeholder="Ex : Douleur au dos, Contrôle de routine…"
              value={form.motif}
              onChange={change}
              required
            />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Envoi…' : 'Confirmer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Dashboard patient ── */
export default function PatientDashboard() {
  const [services, setServices]         = useState([]);
  const [liste, setListe]               = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [message, setMessage]           = useState('');
  const [isError, setIsError]           = useState(false);
  const [showModal, setShowModal]       = useState(false);
  const [filtreStatut, setFiltreStatut] = useState('');

  const charger = async () => {
    try {
      const [s, r, c] = await Promise.all([
        api.get('/services'),
        api.get('/rendezvous'),
        api.get('/consultations'),
      ]);
      setServices(s.data);
      setListe(r.data);
      setConsultations(c.data);
    } catch {
      notify('Chargement impossible.', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, []);

  const notify = (msg, error = false) => {
    setMessage(msg);
    setIsError(error);
    setTimeout(() => setMessage(''), 4000);
  };

  const annuler = async (id) => {
    try {
      await api.patch(`/rendezvous/${id}/statut`, { statut: 'annule' });
      notify('Rendez-vous annulé.');
      charger();
    } catch (err) {
      notify(err.response?.data?.message || 'Erreur.', true);
    }
  };

  const rdvFiltres = filtreStatut
    ? liste.filter((r) => r.statut === filtreStatut)
    : liste;

  if (loading) return <div className="spinner" />;

  return (
    <>
      <h1>🧑‍⚕️ Espace patient</h1>

      {message && (
        <div className={`alert ${isError ? 'alert-error' : 'alert-success'}`}>{message}</div>
      )}

      {/* ── Mes rendez-vous ── */}
      <div className="section-header">
        <h2>Mes rendez-vous</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Prendre un rendez-vous
        </button>
      </div>

      <div className="filters">
        <label>Filtrer :&nbsp;</label>
        <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="en_attente">En attente</option>
          <option value="confirme">Confirmé</option>
          <option value="termine">Terminé</option>
          <option value="annule">Annulé</option>
        </select>
      </div>

      {rdvFiltres.length === 0 ? (
        <p className="empty">Aucun rendez-vous{filtreStatut ? ' pour ce statut' : ''}.</p>
      ) : (
        rdvFiltres.map((rdv) => (
          <RendezVousCard key={rdv._id} rdv={rdv}>
            {['en_attente', 'confirme'].includes(rdv.statut) && (
              <button className="btn btn-danger btn-sm" onClick={() => annuler(rdv._id)}>
                Annuler
              </button>
            )}
          </RendezVousCard>
        ))
      )}

      {/* ── Mes consultations ── */}
      <div className="section-header">
        <h2>Mes consultations</h2>
      </div>

      {consultations.length === 0 ? (
        <p className="empty">Aucune consultation enregistrée.</p>
      ) : (
        consultations.map((c) => (
          <article className="card" key={c._id}>
            <div className="card-header">
              <span className="card-title">🩺 Consultation</span>
              <span className="badge badge-done">Terminée</span>
            </div>
            {c.compteRendu  && <p><strong>Compte-rendu :</strong> {c.compteRendu}</p>}
            {c.diagnostic   && <p><strong>Diagnostic :</strong> {c.diagnostic}</p>}
            {c.ordonnance   && <p><strong>Ordonnance :</strong> {c.ordonnance}</p>}
          </article>
        ))
      )}

      {/* ── Popup ── */}
      {showModal && (
        <ModalRdv
          services={services}
          onClose={() => setShowModal(false)}
          onSuccess={(msg) => { notify(msg); charger(); }}
        />
      )}
    </>
  );
}
