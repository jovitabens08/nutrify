import { isSameDay, weekdayShort } from '../utils/dates.js';
import { fmt } from '../utils/nutrition.js';

// Seven bars, one per day. Click a bar to jump to that day.
export default function WeekChart({ days, selected, goal, onSelect }) {
  const max = Math.max(goal, ...days.map((d) => d.kcal), 1) * 1.08;
  return (
    <div className="week" role="group" aria-label="Calories over the last 7 days">
      <div className="week__plot">
        <div className="week__goal" style={{ bottom: `${(goal / max) * 100}%` }}>
          <span>goal</span>
        </div>
      </div>
      {days.map((d) => (
        <button
          key={d.date.toISOString()}
          type="button"
          className={`week__col ${isSameDay(d.date, selected) ? 'is-selected' : ''}`}
          onClick={() => onSelect(d.date)}
          aria-label={`${d.date.toDateString()}: ${fmt(d.kcal, 'kcal')} kcal`}
        >
          <span className="week__val">{d.kcal ? fmt(d.kcal, 'kcal') : ''}</span>
          <span className="week__bar-wrap">
            <span className={`week__bar ${d.kcal > goal ? 'is-over' : ''}`} style={{ height: `${(d.kcal / max) * 100}%` }} />
          </span>
          <span className="week__day">{weekdayShort(d.date).slice(0, 3)}</span>
        </button>
      ))}
    </div>
  );
}
