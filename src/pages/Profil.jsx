import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Profil() {
  const [form, setForm] = useState({ telephone: '', adresse: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/profiles/me')
      .then(({ data }) => setForm({ telephone: data.telephone || '', adresse: data.adresse || '' }))
      .catch(() => setMessage('Complétez votre profil'));
  }, []);

  const enregistrer = async (e) => {
    e.preventDefault();
    try { await api.put('/profiles/me', form); setMessage('Profil enregistré'); }
    catch (err) { setMessage(err.response?.data?.message || 'Erreur'); }
  };

  return (
    <form className="form" onSubmit={enregistrer}>
      <h1>Mon profil</h1>
      <input placeholder="Téléphone (8 chiffres)" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
      <input placeholder="Adresse" value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} />
      <button type="submit">Enregistrer</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}