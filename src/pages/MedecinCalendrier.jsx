import { useEffect, useState } from 'react';
import api from '../services/api';
import RendezVousCard from '../components/RendezVousCard';

const FORM_VIDE = { compteRendu: '', diagnostic: '', ordonnance: '' };

/* ── Popup pour terminer une consultation ── */
function ModalConsultation({ rdv, onClose, onSuccess }) {
  const [form, setForm]       = useState(FORM_VIDE);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const terminer = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/consultations', { rendezVous: rdv._id, ...form });
      onSuccess('Consultation enregistrée.');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>×</button>
        <h2>🩺 Terminer la consultation</h2>
        <p className="card-meta" style={{ marginBottom: 16 }}>
          Patient : <strong>{rdv.patient?.nom}</strong>
        </p>
        <form className="form" style={{ maxWidth: '100%' }} onSubmit={terminer}>
          <div className="form-group">
            <label>Compte-rendu *</label>
            <textarea
              name="compteRendu"
              placeholder="Résumé de la consultation…"
              value={form.compteRendu}
              onChange={change}
              required
            />
          </div>
          <div className="form-group">
            <label>Diagnostic</label>
            <input
              name="diagnostic"
              placeholder="Diagnostic posé"
              value={form.diagnostic}
              onChange={change}
            />
          </div>
          <div className="form-group">
            <label>Ordonnance</label>
            <textarea
              name="ordonnance"
              placeholder="Médicaments, posologie…"
              value={form.ordonnance}
              onChange={change}
            />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Enregistrement…' : 'Valider la consultation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Calendrier médecin ── */
export default function MedecinCalendrier() {
  const [liste, setListe]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [jour, setJour]                 = useState('');
  const [message, setMessage]           = useState('');
  const [isError, setIsError]           = useState(false);
  const [rdvConsult, setRdvConsult]     = useState(null); // rdv pour lequel on ouvre le modal

  const charger = () =>
    api.get('/rendezvous')
      .then((res) => setListe(res.data))
      .catch(() => notify('Chargement impossible.', true))
      .finally(() => setLoading(false));

  useEffect(() => { charger(); }, []);

  const notify = (msg, error = false) => {
    setMessage(msg);
    setIsError(error);
    setTimeout(() => setMessage(''), 4000);
  };

  const changerStatut = async (id, statut) => {
    try {
      await api.patch(`/rendezvous/${id}/statut`, { statut });
      notify('Statut mis à jour.');
      charger();
    } catch (err) {
      notify(err.response?.data?.message || 'Erreur.', true);
    }
  };

  // Filtre par jour sélectionné (format AAAA-MM-JJ)
  const visibles = liste.filter(
    (r) => !jour || new Date(r.date).toLocaleDateString('en-CA') === jour
  );

  if (loading) return <div className="spinner" />;

  return (
    <>
      <h1>👨‍⚕️ Mon calendrier</h1>

      {message && (
        <div className={`alert ${isError ? 'alert-error' : 'alert-success'}`}>{message}</div>
      )}

      {/* Filtre date */}
      <div className="filters">
        <label>Jour :&nbsp;</label>
        <input type="date" value={jour} onChange={(e) => setJour(e.target.value)} />
        {jour && (
          <button className="btn btn-outline btn-sm" onClick={() => setJour('')}>
            Effacer
          </button>
        )}
        <span className="card-meta" style={{ marginLeft: 8 }}>
          {visibles.length} rendez-vous
        </span>
      </div>

      {visibles.length === 0 ? (
        <p className="empty">Aucun rendez-vous{jour ? ' ce jour' : ''}.</p>
      ) : (
        visibles.map((rdv) => (
          <RendezVousCard key={rdv._id} rdv={rdv}>
            {rdv.statut === 'en_attente' && (
              <button
                className="btn btn-success btn-sm"
                onClick={() => changerStatut(rdv._id, 'confirme')}
              >
                ✅ Confirmer
              </button>
            )}
            {['en_attente', 'confirme'].includes(rdv.statut) && (
              <button
                className="btn btn-warning btn-sm"
                onClick={() => changerStatut(rdv._id, 'annule')}
              >
                Annuler
              </button>
            )}
            {rdv.statut === 'confirme' && (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setRdvConsult(rdv)}
              >
                🩺 Terminer la consultation
              </button>
            )}
          </RendezVousCard>
        ))
      )}

      {/* Popup consultation */}
      {rdvConsult && (
        <ModalConsultation
          rdv={rdvConsult}
          onClose={() => setRdvConsult(null)}
          onSuccess={(msg) => { notify(msg); charger(); }}
        />
      )}
    </>
  );
}
