import { Link } from 'react-router-dom';

// A leaf set in a ring, drawn with the same thin stroke as the wordmark.
export function LogoMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.200C7.300 5.400 5 8.800 5 12.600c0 3.800 2.800 6.700 7 8.400 4.200-1.700 7-4.600 7-8.400 0-3.800-2.300-7.200-7-9.400Z" />
      <path d="M12 9v12" />
      <path d="M12 14.200 8.800 11.500M12 16.800l3.200-2.700" />
    </svg>
  );
}

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="logo" aria-label="Nutrify home">
      <LogoMark />
      <span>Nutrify</span>
    </Link>
  );
}
