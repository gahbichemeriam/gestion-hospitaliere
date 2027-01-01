import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '80px 20px' }}>
      <div style={{ fontSize: '5rem', marginBottom: 16 }}>🏥</div>
      <h1 style={{ fontSize: '2.5rem', marginBottom: 8 }}>404</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 28 }}>
        Cette page n'existe pas ou a été déplacée.
      </p>
      <Link to="/" className="btn btn-primary">← Retour à l'accueil</Link>
    </div>
  );
}
