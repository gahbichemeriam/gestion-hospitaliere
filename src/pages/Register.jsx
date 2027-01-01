import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';

export default function Register() {
  const [form, setForm] = useState({ nom: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      dispatch(loginSuccess(res.data));
      navigate('/patient');
    } catch (err) {
      setError(err.response?.data?.message || 'Serveur injoignable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-card">
        <h1>🧑‍⚕️ Créer un compte patient</h1>
        <form className="form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nom complet</label>
            <input
              name="nom"
              placeholder="Prénom et Nom"
              value={form.nom}
              onChange={change}
              required
            />
          </div>
          <div className="form-group">
            <label>Adresse e-mail</label>
            <input
              name="email"
              type="email"
              placeholder="exemple@email.com"
              value={form.email}
              onChange={change}
              required
            />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input
              name="password"
              type="password"
              placeholder="Minimum 6 caractères"
              minLength={6}
              value={form.password}
              onChange={change}
              required
            />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Inscription…' : "S'inscrire gratuitement"}
          </button>
        </form>
        <hr className="divider" />
        <p className="form-link">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
