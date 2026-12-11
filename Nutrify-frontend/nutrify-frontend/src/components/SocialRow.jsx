import { XMark, AppleMark, GoogleMark } from './Icons.jsx';

// Same three buttons as the reference. Your backend has no OAuth routes yet,
// so they tell the person to use email instead of failing silently.
export default function SocialRow({ onUnavailable }) {
  const items = [
    { name: 'X', icon: <XMark /> },
    { name: 'Apple', icon: <AppleMark /> },
    { name: 'Google', icon: <GoogleMark /> },
  ];
  return (
    <div className="social-row">
      {items.map(({ name, icon }) => (
        <button key={name} type="button" className="social-btn" aria-label={`Continue with ${name}`} onClick={() => onUnavailable(name)}>
          {icon}
        </button>
      ))}
    </div>
  );
}
