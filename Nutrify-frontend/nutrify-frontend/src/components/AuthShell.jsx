import { useNavigate } from 'react-router-dom';
import Logo from './Logo.jsx';
import Scene from './Scene.jsx';
import { ArrowLeft } from './Icons.jsx';
import { SUPPORT_EMAIL } from '../config.js';

// Header (Back | logo | Contact support) + centred card over the landscape.
export default function AuthShell({ children, backTo }) {
  const navigate = useNavigate();
  const goBack = () => (backTo ? navigate(backTo) : window.history.length > 1 ? navigate(-1) : navigate('/login'));

  return (
    <div className="auth-page">
      <Scene />
      <header className="auth-header">
        <button type="button" className="auth-header__back" onClick={goBack}>
          <ArrowLeft width={14} height={14} />
          Back
        </button>
        <Logo to="/login" />
        <a className="auth-header__support" href={`mailto:${SUPPORT_EMAIL}`}>
          Contact support
        </a>
      </header>
      <main className="auth-main">{children}</main>
    </div>
  );
}
