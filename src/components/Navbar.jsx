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

  return (
    <header className="navbar">
      <strong>Hôpital</strong>
      <nav>
        <NavLink to="/" end>Accueil</NavLink>
        {user ? (
          <>
            <NavLink to={`/${user.role}`}>Mon espace</NavLink>
            <NavLink to="/profil">Profil</NavLink>
            <button onClick={handleLogout}>Déconnexion ({user.nom})</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Connexion</NavLink>
            <NavLink to="/register">Inscription</NavLink>
          </>
        )}
        <button onClick={toggleTheme}>{theme === 'light' ? 'Mode sombre' : 'Mode clair'}</button>
      </nav>
    </header>
  );
}