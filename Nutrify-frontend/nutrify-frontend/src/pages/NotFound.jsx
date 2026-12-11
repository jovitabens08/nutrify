import { Link } from 'react-router-dom';
import Scene from '../components/Scene.jsx';

export default function NotFound() {
  return (
    <div className="auth-page">
      <Scene />
      <main className="auth-main">
        <section className="auth-card">
          <h1 className="auth-card__title">Page not found</h1>
          <p className="auth-card__sub">That page isn't on the menu.</p>
          <Link to="/" className="btn-dark btn-dark--link">Go to Today</Link>
        </section>
      </main>
    </div>
  );
}
