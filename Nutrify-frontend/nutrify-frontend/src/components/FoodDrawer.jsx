import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import * as api from '../api/client.js';
import { NUTRIENTS, scaled, fmt } from '../utils/nutrition.js';
import { startOfDay, toKey, fromKey, toTrackDate, relativeLabel } from '../utils/dates.js';
import FoodImage from './FoodImage.jsx';
import FoodTypeDot from './FoodTypeDot.jsx';
import { Close } from './Icons.jsx';

export default function FoodDrawer({ food, onClose }) {
  const { user } = useAuth();
  const toast = useToast();
  const size = Number(food.servingSize) || 100;
  const [qty, setQty] = useState(String(size));
  const [day, setDay] = useState(toKey(startOfDay()));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const qtyRef = useRef();

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    qtyRef.current?.select();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const amount = Number(qty) || 0;
  const preview = scaled(food, amount);

  async function add(e) {
    e.preventDefault();
    if (amount <= 0) return setError('Enter an amount greater than 0.');
    setBusy(true);
    setError('');
    try {
      const d = fromKey(day);
      await api.addToTrack({ userId: user.id, foodId: food._id, quantity: amount, date: toTrackDate(d) });
      toast(`Added ${food.name} to ${relativeLabel(d).toLowerCase()}`);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return createPortal(
    <div className="drawer-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={food.name}>
        <button type="button" className="icon-btn drawer__close" onClick={onClose} aria-label="Close">
          <Close width={16} height={16} />
        </button>

        <FoodImage src={food.image} alt={food.name} className="drawer__img" />

        <div className="drawer__body">
          <p className="drawer__cat">{food.category}</p>
          <h2 className="drawer__title">
            {food.name} <FoodTypeDot type={food.foodType} />
          </h2>
          <p className="muted">Nutrition per {size} {food.servingUnit}</p>

          <dl className="facts">
            {NUTRIENTS.map((n) => (
              <div key={n.key} className={`facts__row ${n.indent ? 'is-indent' : ''} ${n.key === 'calories' ? 'is-strong' : ''}`}>
                <dt>{n.label}</dt>
                <dd>{fmt(food[n.key], n.unit)} {n.unit}</dd>
              </div>
            ))}
          </dl>
        </div>

        <form className="drawer__form" onSubmit={add}>
          <div className="field-row field-row--2">
            <div className="field">
              <label htmlFor="qty">Amount ({food.servingUnit})</label>
              <input id="qty" ref={qtyRef} type="number" min="1" step="any" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="day">Date</label>
              <input id="day" type="date" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} />
            </div>
          </div>
          <p className="drawer__preview">
            <strong>{fmt(preview.calories, 'kcal')} kcal</strong>
            <span>P {fmt(preview.protein, 'g')} g · C {fmt(preview.carbs, 'g')} g · F {fmt(preview.fats, 'g')} g</span>
          </p>
          {error && <p className="notice notice--error" role="alert">{error}</p>}
          <button className="btn-dark" type="submit" disabled={busy}>
            {busy ? 'Adding…' : 'Add to journal'}
          </button>
        </form>
      </aside>
    </div>,
    document.body,
  );
}
