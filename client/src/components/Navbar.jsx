import { BookOpen, CalendarDays, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { clearSession, getToken, isLibrarian } from '../utils/auth.js';

export default function Navbar() {
  const { readingListCount } = useReadingList();
  const navigate = useNavigate();
  const token = getToken();
  const librarian = isLibrarian();

  function logout() {
    clearSession();
    navigate('/login', { replace: true });
  }

  return (
    <header className="site-header app-navbar">
      <Link className="brand" to="/" aria-label="Stacks home">
        <span className="brand-icon"><BookOpen size={21} /></span>
        <span>stacks<span className="brand-period">.</span></span>
      </Link>
      <nav className="navbar-links" aria-label="Main navigation">
        <Link to="/">Explore</Link>
        <Link to="/space-booking"><CalendarDays size={15} /> Book a space</Link>
        <Link to="/reading-list" className="reading-list-link">
          Reading list <span className="reading-count">{readingListCount}</span>
        </Link>
        {token && <Link to="/my-borrowings">My borrowings</Link>}
        {librarian && <Link to="/admin/borrow-requests">Admin</Link>}
        {token ? (
          <button className="nav-auth-button" type="button" onClick={logout}>
            <LogOut size={15} /> Sign out
          </button>
        ) : (
          <Link to="/login" className="nav-login-link">Sign in</Link>
        )}
      </nav>
    </header>
  );
}
