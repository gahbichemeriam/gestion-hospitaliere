import { useEffect, useState } from 'react';
import api from '../services/api';
import RendezVousCard from '../components/RendezVousCard';

/* ── Popup ajouter médecin ── */
function ModalMedecin({ onClose, onSuccess }) {
  const [form, setForm]       = useState({ nom: '', email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/users/medecins', form);
      onSuccess('Médecin ajouté avec succès.');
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
        <h2>👨‍⚕️ Ajouter un médecin</h2>
        <form className="form" style={{ maxWidth: '100%' }} onSubmit={submit}>
          <div className="form-group">
            <label>Nom complet</label>
            <input name="nom" placeholder="Prénom et Nom" value={form.nom} onChange={change} required />
          </div>
          <div className="form-group">
            <label>Adresse e-mail</label>
            <input name="email" type="email" placeholder="medecin@email.com" value={form.email} onChange={change} required />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input name="password" type="password" placeholder="Minimum 6 caractères" minLength={6} value={form.password} onChange={change} required />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Ajout…' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Popup ajouter/modifier service ── */
function ModalService({ medecins, serviceEdite, onClose, onSuccess }) {
  const [form, setForm]       = useState(
    serviceEdite
      ? { nom: serviceEdite.nom, medecins: serviceEdite.medecins.map((m) => m._id ?? m) }
      : { nom: '', medecins: [] }
  );
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const cocher = (id) =>
    setForm({
      ...form,
      medecins: form.medecins.includes(id)
        ? form.medecins.filter((m) => m !== id)
        : [...form.medecins, id],
    });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (serviceEdite) {
        await api.put(`/services/${serviceEdite._id}`, form);
        onSuccess('Service mis à jour.');
      } else {
        await api.post('/services', form);
        onSuccess('Service ajouté.');
      }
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
        <h2>{serviceEdite ? '✏️ Modifier le service' : '🏥 Ajouter un service'}</h2>
        <form className="form" style={{ maxWidth: '100%' }} onSubmit={submit}>
          <div className="form-group">
            <label>Nom du service</label>
            <input
              placeholder="Ex : Cardiologie"
              value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Médecins assignés</label>
            {medecins.length === 0 ? (
              <p className="card-meta">Aucun médecin disponible.</p>
            ) : (
              <div className="checkbox-group">
                {medecins.map((m) => (
                  <label key={m._id}>
                    <input
                      type="checkbox"
                      checked={form.medecins.includes(m._id)}
                      onChange={() => cocher(m._id)}
                    />
                    {m.nom}
                  </label>
                ))}
              </div>
            )}
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Enregistrement…' : serviceEdite ? 'Mettre à jour' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Dashboard admin ── */
export default function AdminDashboard() {
  const [users, setUsers]         = useState([]);
  const [services, setServices]   = useState([]);
  const [liste, setListe]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [message, setMessage]     = useState('');
  const [isError, setIsError]     = useState(false);

  // Modals
  const [showMedecin, setShowMedecin]   = useState(false);
  const [showService, setShowService]   = useState(false);
  const [serviceEdite, setServiceEdite] = useState(null);

  const charger = async () => {
    try {
      const [u, s, r] = await Promise.all([
        api.get('/users'),
        api.get('/services'),
        api.get('/rendezvous'),
      ]);
      setUsers(u.data);
      setServices(s.data);
      setListe(r.data);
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

  const supprimerUser = async (id) => {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    try {
      await api.delete(`/users/${id}`);
      notify('Utilisateur supprimé.');
      charger();
    } catch (err) {
      notify(err.response?.data?.message || 'Erreur.', true);
    }
  };

  const supprimerService = async (id) => {
    if (!confirm('Supprimer ce service ?')) return;
    try {
      await api.delete(`/services/${id}`);
      notify('Service supprimé.');
      charger();
    } catch (err) {
      notify(err.response?.data?.message || 'Erreur.', true);
    }
  };

  const supprimerRdv = async (id) => {
    if (!confirm('Supprimer ce rendez-vous ?')) return;
    try {
      await api.delete(`/rendezvous/${id}`);
      notify('Rendez-vous supprimé.');
      charger();
    } catch (err) {
      notify(err.response?.data?.message || 'Erreur.', true);
    }
  };

  const medecins = users.filter((u) => u.role === 'medecin');

  if (loading) return <div className="spinner" />;

  return (
    <>
      <h1>🛡️ Supervision</h1>

      {message && (
        <div className={`alert ${isError ? 'alert-error' : 'alert-success'}`}>{message}</div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-num">{users.length}</div>
          <div className="stat-label">Utilisateurs</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{medecins.length}</div>
          <div className="stat-label">Médecins</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{services.length}</div>
          <div className="stat-label">Services</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{liste.length}</div>
          <div className="stat-label">Rendez-vous</div>
        </div>
      </div>

      {/* ── Services ── */}
      <div className="section-header">
        <h2>Services médicaux</h2>
        <button className="btn btn-primary" onClick={() => { setServiceEdite(null); setShowService(true); }}>
          + Ajouter un service
        </button>
      </div>
      {services.length === 0 ? (
        <p className="empty">Aucun service.</p>
      ) : (
        services.map((s) => (
          <div className="list-item" key={s._id}>
            <div className="list-item-info">
              <strong>🏥 {s.nom}</strong><br />
              <small>{s.medecins?.map((m) => m.nom).join(', ') || 'Aucun médecin'}</small>
            </div>
            <div className="list-item-actions">
              <button
                className="btn btn-outline btn-sm"
                onClick={() => { setServiceEdite(s); setShowService(true); }}
              >
                ✏️ Modifier
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => supprimerService(s._id)}>
                Supprimer
              </button>
            </div>
          </div>
        ))
      )}

      {/* ── Médecins ── */}
      <div className="section-header">
        <h2>Médecins</h2>
        <button className="btn btn-primary" onClick={() => setShowMedecin(true)}>
          + Ajouter un médecin
        </button>
      </div>
      {medecins.length === 0 ? (
        <p className="empty">Aucun médecin enregistré.</p>
      ) : (
        medecins.map((m) => (
          <div className="list-item" key={m._id}>
            <div className="list-item-info">
              <strong>👨‍⚕️ {m.nom}</strong><br />
              <small>📧 {m.email}</small>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => supprimerUser(m._id)}>
              Supprimer
            </button>
          </div>
        ))
      )}

      {/* ── Patients ── */}
      <div className="section-header">
        <h2>Patients</h2>
      </div>
      {users.filter((u) => u.role === 'patient').length === 0 ? (
        <p className="empty">Aucun patient enregistré.</p>
      ) : (
        users.filter((u) => u.role === 'patient').map((u) => (
          <div className="list-item" key={u._id}>
            <div className="list-item-info">
              <strong>🧑‍⚕️ {u.nom}</strong><br />
              <small>📧 {u.email}</small>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => supprimerUser(u._id)}>
              Supprimer
            </button>
          </div>
        ))
      )}

      {/* ── Rendez-vous ── */}
      <div className="section-header">
        <h2>Tous les rendez-vous</h2>
      </div>
      {liste.length === 0 ? (
        <p className="empty">Aucun rendez-vous.</p>
      ) : (
        liste.map((rdv) => (
          <RendezVousCard key={rdv._id} rdv={rdv}>
            <button className="btn btn-danger btn-sm" onClick={() => supprimerRdv(rdv._id)}>
              Supprimer
            </button>
          </RendezVousCard>
        ))
      )}

      {/* Modals */}
      {showMedecin && (
        <ModalMedecin
          onClose={() => setShowMedecin(false)}
          onSuccess={(msg) => { notify(msg); charger(); }}
        />
      )}
      {showService && (
        <ModalService
          medecins={medecins}
          serviceEdite={serviceEdite}
          onClose={() => { setShowService(false); setServiceEdite(null); }}
          onSuccess={(msg) => { notify(msg); charger(); }}
        />
      )}
    </>
  );
}
