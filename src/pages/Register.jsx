import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';

export default function Register() {
  const [form, setForm] = useState({ nom: '', email: '', password: '' });
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/register', form);
      dispatch(loginSuccess(res.data));
      navigate('/patient');
    } catch (err) {
      setError(err.response?.data?.message || 'Serveur injoignable');
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1>Créer un compte patient</h1>
      <input name="nom" placeholder="Nom" value={form.nom} onChange={handleChange} required />
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
      <input name="password" type="password" placeholder="Mot de passe (6 min)" minLength={6} value={form.password} onChange={handleChange} required />
      {error && <p role="alert">{error}</p>}
      <button type="submit">S'inscrire</button>
    </form>
  );
}