import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authErrorMessage, registerUser } from '../services/authService.js';
import Navbar from '../components/Navbar.jsx';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await registerUser(form);
      if (!result?.access_token) throw new Error('The API did not return an access token.');
      localStorage.setItem('access_token', result.access_token);
      if (result.user) localStorage.setItem('auth_user', JSON.stringify(result.user));
      navigate('/', { replace: true });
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
          <span className="section-kicker">JOIN THE COMMUNITY</span>
          <h1>Create your account</h1>
          <p className="form-intro">Save books and access library services in one place.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <label>Full name
            <input name="name" type="text" autoComplete="name" value={form.name}
              onChange={handleChange} required />
          </label>
          <label>Email address
            <input name="email" type="email" autoComplete="email" value={form.email}
              onChange={handleChange} required />
          </label>
          <label>Password
            <input name="password" type="password" autoComplete="new-password"
              minLength={8} maxLength={72} value={form.password}
              onChange={handleChange} required />
            <small>Use at least 8 characters.</small>
          </label>
          <button className="button button-primary form-submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
          <p className="form-switch">Already registered? <Link to="/login">Sign in</Link></p>
          <Link className="form-back-link" to="/">Back to the library</Link>
        </form>
      </main>
    </div>
  );
}
