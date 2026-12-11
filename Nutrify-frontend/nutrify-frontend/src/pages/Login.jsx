import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import Field from '../components/Field.jsx';
import SocialRow from '../components/SocialRow.jsx';
import { Alert } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Turns what your backend says into something a person can act on.
function friendly(message = '', status) {
  if (status === 429 || /try after/i.test(message)) return { text: 'Too many attempts. Please wait 5 minutes and try again.' };
  if (/not found/i.test(message)) return { text: "We couldn't find an account with that email.", field: 'email' };
  if (/incorrect password/i.test(message)) return { text: "That password doesn't match. Try again.", field: 'password' };
  return { text: message || 'Something went wrong. Please try again.' };
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: location.state?.email || '', password: '' });
  const [notice, setNotice] = useState(location.state?.registered ? { tone: 'ok', text: 'Account created. Log in to continue.' } : null);
  const [errField, setErrField] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errField === k) setErrField(null);
  };

  async function submit(e) {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setNotice({ tone: 'error', text: 'Enter your email and password.' });
      setErrField(!form.email.trim() ? 'email' : 'password');
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await login(form.email.trim(), form.password);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      const { text, field } = friendly(err.message, err.status);
      setNotice({ tone: 'error', text });
      setErrField(field || null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <section className="auth-card" aria-labelledby="login-title">
        <h1 id="login-title" className="auth-card__title">Log in to Nutrify</h1>
        <p className="auth-card__sub">Your healthy plate starts here</p>

        <SocialRow onUnavailable={(n) => setNotice({ tone: 'info', text: `${n} sign-in isn't available yet. Use your email below.` })} />

        <div className="divider"><span>or</span></div>

        <form onSubmit={submit} noValidate>
          <Field label="Email address" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errField === 'email'} autoFocus />
          <Field label="Password" type="password" autoComplete="current-password" value={form.password} onChange={set('password')} error={errField === 'password'} />

          {notice && (
            <p className={`notice notice--${notice.tone}`} role={notice.tone === 'error' ? 'alert' : 'status'}>
              <Alert width={15} height={15} />
              {notice.text}
            </p>
          )}

          <button className="btn-dark" type="submit" disabled={busy}>
            {busy ? 'Logging in…' : 'Continue with Email'}
          </button>
        </form>

        <p className="auth-card__switch">
          Don't have an account? <Link to="/register">Sign up</Link>
        </p>
      </section>
    </AuthShell>
  );
}
