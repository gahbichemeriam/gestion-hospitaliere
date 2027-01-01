import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTheme } from '../context/ThemeContext';
import { logout } from '../redux/authSlice';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const roleLabel = { patient: '🧑‍⚕️ Patient', medecin: '👨‍⚕️ Médecin', admin: '🛡️ Admin' };

  return (
    <header className="navbar">
      <NavLink to="/" className="navbar-brand" style={{ textDecoration: 'none' }}>
        🏥 Hôpital
      </NavLink>
      <nav>
        <NavLink to="/" end>Accueil</NavLink>
        {user ? (
          <>
            <NavLink to={`/${user.role}`}>{roleLabel[user.role] || 'Mon espace'}</NavLink>
            <NavLink to="/profil">Profil</NavLink>
            <button className="btn-ghost" onClick={handleLogout}>
              Déconnexion ({user.nom})
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Connexion</NavLink>
            <NavLink to="/register">Inscription</NavLink>
          </>
        )}
        <button className="btn-ghost" onClick={toggleTheme} title="Changer le thème">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </nav>
    </header>
  );
}
