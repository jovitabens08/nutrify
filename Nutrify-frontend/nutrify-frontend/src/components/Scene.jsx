import Landscape from './Landscape.jsx';

// Fixed backdrop shared by every page, so the whole app lives in the same picture.
export default function Scene({ quiet = false }) {
  return (
    <div className={`scene ${quiet ? 'scene--quiet' : ''}`} aria-hidden="true">
      <Landscape />
    </div>
  );
}
