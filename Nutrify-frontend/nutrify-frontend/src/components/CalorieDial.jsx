import { useState } from 'react';
import { fmt } from '../utils/nutrition.js';
import { Pencil } from './Icons.jsx';

// Ring showing calories eaten against the daily goal. The goal is stored in this browser.
export default function CalorieDial({ kcal, goal, onGoal }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(goal);
  const R = 76;
  const C = 2 * Math.PI * R;
  const ratio = goal > 0 ? kcal / goal : 0;
  const over = kcal > goal;
  const left = Math.round(goal - kcal);

  const save = () => {
    const n = Math.round(Number(draft));
    if (n >= 500 && n <= 10000) onGoal(n);
    else setDraft(goal);
    setEditing(false);
  };

  return (
    <div className="dial">
      <div className="dial__ring">
        <svg viewBox="0 0 190 190" role="img" aria-label={`${fmt(kcal, 'kcal')} of ${goal} calories`}>
          <circle cx="95" cy="95" r={R} className="dial__track" />
          <circle
            cx="95"
            cy="95"
            r={R}
            className={`dial__bar ${over ? 'is-over' : ''}`}
            strokeDasharray={C}
            strokeDashoffset={C * (1 - Math.min(ratio, 1))}
            transform="rotate(-90 95 95)"
          />
        </svg>
        <div className="dial__center">
          <strong>{fmt(kcal, 'kcal')}</strong>
          <span>kcal eaten</span>
        </div>
      </div>
      <div className="dial__meta">
        <p className={`dial__left ${over ? 'is-over' : ''}`}>
          {kcal === 0 ? 'Nothing logged yet' : over ? `${Math.abs(left).toLocaleString('en-IN')} kcal over` : `${left.toLocaleString('en-IN')} kcal left`}
        </p>
        {editing ? (
          <form
            className="dial__edit"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <input type="number" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={save} autoFocus aria-label="Daily calorie goal" />
            <span>kcal goal</span>
          </form>
        ) : (
          <button type="button" className="link-btn" onClick={() => { setDraft(goal); setEditing(true); }}>
            Goal {goal.toLocaleString('en-IN')} kcal <Pencil width={13} height={13} />
          </button>
        )}
      </div>
    </div>
  );
}
