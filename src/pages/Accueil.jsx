import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function Accueil() {
  const user = useSelector((state) => state.auth.user);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverOk, setServerOk] = useState(null);

  useEffect(() => {
    api.get('/health')
      .then(() => setServerOk(true))
      .catch(() => setServerOk(false));

    api.get('/services')
      .then((res) => setServices(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <h1>Bienvenue à l'Hôpital</h1>
        <p>Prenez rendez-vous en ligne avec nos médecins spécialistes rapidement et facilement.</p>
        <div className="hero-btns">
          {user ? (
            <Link to={`/${user.role}`} className="btn btn-white">Mon espace</Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-white">Créer un compte</Link>
              <Link to="/login" className="btn btn-outline" style={{ borderColor: 'white', color: 'white' }}>
                Se connecter
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Server status */}
      {serverOk === false && (
        <div className="alert alert-error">⚠️ Serveur injoignable — certaines fonctionnalités peuvent être indisponibles.</div>
      )}

      {/* Services */}
      <section>
        <h2>Nos services médicaux</h2>
        {loading ? (
          <div className="spinner" />
        ) : services.length === 0 ? (
          <p className="empty">Aucun service disponible pour le moment.</p>
        ) : (
          <div className="services-grid">
            {services.map((s) => (
              <div className="service-card" key={s._id}>
                <h3>🏥 {s.nom}</h3>
                <p>
                  {s.medecins?.length > 0
                    ? s.medecins.map((m) => m.nom).join(', ')
                    : 'Aucun médecin assigné'}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CTA bottom */}
      {!user && (
        <section style={{ textAlign: 'center', marginTop: 48 }}>
          <h2>Prêt à prendre rendez-vous ?</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
            Créez un compte patient gratuitement pour accéder à tous nos services.
          </p>
          <Link to="/register" className="btn btn-primary">Commencer maintenant →</Link>
        </section>
      )}
    </>
  );
}
