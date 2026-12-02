import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authErrorMessage, loginUser } from '../services/authService.js';
import Navbar from '../components/Navbar.jsx';
export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await loginUser(form);
      if (!result?.access_token) throw new Error('The API did not return an access token.');
      localStorage.setItem('access_token', result.access_token);
      if (result.user) localStorage.setItem('auth_user', JSON.stringify(result.user));
      const fallback = result.user?.role === 'LIBRARIAN' ? '/admin/borrow-requests' : '/';
      navigate(location.state?.from?.pathname || fallback, { replace: true });
    } catch (requestError) {
      setError(authErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="auth-page">
        <form className="form-panel auth-panel" onSubmit={handleSubmit}>
          <span className="section-kicker">WELCOME BACK</span>
          <h1>Sign in to Stacks</h1>
          <p className="form-intro">Access your reading list and library services.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <label>Email address
            <input name="email" type="email" autoComplete="email" value={form.email}
              onChange={handleChange} required />
          </label>
          <label>Password
            <input name="password" type="password" autoComplete="current-password"
              value={form.password} onChange={handleChange} required />
          </label>
          <button className="button button-primary form-submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="form-switch">New to Stacks? <Link to="/register">Create an account</Link></p>
          <Link className="form-back-link" to="/">Back to the library</Link>
        </form>
      </main>
    </div>
  );
}
