import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Accueil() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/health')
      .then((res) => setMessage(res.data.message))
      .catch(() => setError('Serveur injoignable'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h1>Prenez rendez-vous avec votre médecin</h1>
      {loading && <p>Connexion au serveur...</p>}
      {error && <p role="alert">{error}</p>}
      {message && <p>Serveur connecté : {message}</p>}
    </>
  );
}