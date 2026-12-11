import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import Field from '../components/Field.jsx';
import SocialRow from '../components/SocialRow.jsx';
import { Alert } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import * as api from '../api/client.js';
import { ALLOW_ADMIN_SIGNUP } from '../config.js';

// Same rules as your userSchema, checked before we bother the server.
function validate(f) {
  const e = {};
  if (f.name.trim().length < 3) e.name = 'At least 3 characters';
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter a valid email';
  if (f.password.length < 8) e.password = 'At least 8 characters';
  if (!f.age || Number(f.age) < 16) e.age = 'Min. 16';
  if (!f.height || Number(f.height) <= 0) e.height = 'Required';
  if (!f.weight || Number(f.weight) <= 0) e.weight = 'Required';
  return e;
}

export default function Register() {
  const { login, rememberName } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', age: '', height: '', weight: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      setNotice({ tone: 'error', text: 'Check the highlighted fields.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    const email = form.email.trim();
    try {
      await api.register({
        name: form.name.trim(),
        email,
        password: form.password,
        age: Number(form.age),
        height: Number(form.height),
        weight: Number(form.weight),
        role: form.role,
      });
    } catch (err) {
      setBusy(false);
      // Your Register controller doesn't answer when MongoDB rejects the data
      // (most often a duplicate email), so a timeout is the likely cause.
      const silent = err.status === 0;
      setNotice({
        tone: 'error',
        text: silent
          ? "The server didn't confirm the sign-up. That email may already be registered, so try logging in."
          : err.message,
      });
      return;
    }
    // Registered. Sign straight in so the person lands on their dashboard.
    try {
      await login(email, form.password);
      rememberName(form.name.trim());
      navigate('/', { replace: true });
    } catch {
      navigate('/login', { replace: true, state: { registered: true, email } });
    }
  }

  return (
    <AuthShell backTo="/login">
      <section className="auth-card auth-card--wide" aria-labelledby="reg-title">
        <h1 id="reg-title" className="auth-card__title">Create your account</h1>
        <p className="auth-card__sub">Track every meal, one plate at a time</p>

        <SocialRow onUnavailable={(n) => setNotice({ tone: 'info', text: `${n} sign-up isn't available yet. Use your email below.` })} />

        <div className="divider"><span>or</span></div>

        <form onSubmit={submit} noValidate>
          <Field label="Full name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} autoFocus />
          <Field label="Email address" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
          <Field label="Password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} hint={!errors.password ? 'At least 8 characters' : undefined} />

          <div className="field-row field-row--3">
            <Field label="Age" type="number" inputMode="numeric" min="16" value={form.age} onChange={set('age')} error={errors.age} />
            <Field label="Height (cm)" type="number" inputMode="decimal" min="1" value={form.height} onChange={set('height')} error={errors.height} />
            <Field label="Weight (kg)" type="number" inputMode="decimal" min="1" value={form.weight} onChange={set('weight')} error={errors.weight} />
          </div>

          {ALLOW_ADMIN_SIGNUP && (
            <Field as="select" label="Account type" value={form.role} onChange={set('role')}>
              <option value="user">Member</option>
              <option value="admin">Admin (can add foods)</option>
            </Field>
          )}

          {notice && (
            <p className={`notice notice--${notice.tone}`} role={notice.tone === 'error' ? 'alert' : 'status'}>
              <Alert width={15} height={15} />
              {notice.text}
            </p>
          )}

          <button className="btn-dark" type="submit" disabled={busy}>
            {busy ? 'Creating account…' : 'Continue with Email'}
          </button>
        </form>

        <p className="auth-card__switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </AuthShell>
  );
}
