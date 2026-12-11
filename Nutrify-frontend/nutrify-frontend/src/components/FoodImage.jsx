import { useState } from 'react';
import { Leaf } from './Icons.jsx';

// Shows the food's image URL; falls back to a soft leaf tile if it is missing or broken.
export default function FoodImage({ src, alt = '', className = '' }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`food-img food-img--empty ${className}`} role="img" aria-label={alt}>
        <Leaf width={26} height={26} />
      </div>
    );
  }
  return <img className={`food-img ${className}`} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}
