import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function Profil() {
  const user = useSelector((state) => state.auth.user);
  const [form, setForm] = useState({ telephone: '', adresse: '', dateNaissance: '', specialite: '' });
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/profiles/me')
      .then(({ data }) => {
        setForm({
          telephone:     data.telephone     || '',
          adresse:       data.adresse       || '',
          dateNaissance: data.dateNaissance ? data.dateNaissance.slice(0, 10) : '',
          specialite:    data.specialite    || '',
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enregistrer = async (e) => {
    e.preventDefault();
    try {
      await api.put('/profiles/me', form);
      setMessage('Profil enregistré avec succès.');
      setIsError(false);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Erreur lors de la sauvegarde.');
      setIsError(true);
    }
  };

  const initiales = user?.nom
    ? user.nom.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  const roleLabel = { patient: 'Patient', medecin: 'Médecin', admin: 'Administrateur' };

  if (loading) return <div className="spinner" />;

  return (
    <>
      <h1>Mon profil</h1>
      <div className="profil-grid">
        {/* Left: identity card */}
        <div className="profil-info-card">
          <div className="profil-avatar">{initiales}</div>
          <h2 style={{ marginBottom: 4 }}>{user?.nom}</h2>
          <span className="profil-role-badge">{roleLabel[user?.role] || user?.role}</span>
          <p className="card-meta" style={{ marginTop: 10 }}>📧 {user?.email}</p>
        </div>

        {/* Right: editable fields */}
        <div className="card">
          <h2>Modifier mes informations</h2>
          <form className="form" style={{ maxWidth: '100%' }} onSubmit={enregistrer}>
            <div className="form-group">
              <label>Téléphone</label>
              <input
                name="telephone"
                placeholder="8 chiffres"
                value={form.telephone}
                onChange={change}
              />
            </div>
            <div className="form-group">
              <label>Adresse</label>
              <input
                name="adresse"
                placeholder="Votre adresse"
                value={form.adresse}
                onChange={change}
              />
            </div>
            <div className="form-group">
              <label>Date de naissance</label>
              <input
                name="dateNaissance"
                type="date"
                value={form.dateNaissance}
                onChange={change}
              />
            </div>
            {user?.role === 'medecin' && (
              <div className="form-group">
                <label>Spécialité</label>
                <input
                  name="specialite"
                  placeholder="Ex : Cardiologie"
                  value={form.specialite}
                  onChange={change}
                />
              </div>
            )}
            {message && (
              <div className={`alert ${isError ? 'alert-error' : 'alert-success'}`}>
                {message}
              </div>
            )}
            <button type="submit" className="btn btn-primary">Enregistrer</button>
          </form>
        </div>
      </div>
    </>
  );
}
