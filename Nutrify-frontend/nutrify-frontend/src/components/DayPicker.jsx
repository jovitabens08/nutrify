import { addDays, formatLong, relativeLabel, startOfDay, toKey, fromKey, isSameDay } from '../utils/dates.js';
import { ChevronLeft, ChevronRight } from './Icons.jsx';

export default function DayPicker({ date, onChange }) {
  const today = startOfDay();
  return (
    <div className="daypicker">
      <button type="button" className="icon-btn" onClick={() => onChange(addDays(date, -1))} aria-label="Previous day">
        <ChevronLeft width={16} height={16} />
      </button>
      <label className="daypicker__label">
        <span className="daypicker__rel">{relativeLabel(date)}</span>
        <span className="daypicker__full">{formatLong(date)}</span>
        <input
          type="date"
          value={toKey(date)}
          max={toKey(addDays(today, 365))}
          onChange={(e) => e.target.value && onChange(fromKey(e.target.value))}
          aria-label="Pick a date"
        />
      </label>
      <button type="button" className="icon-btn" onClick={() => onChange(addDays(date, 1))} aria-label="Next day">
        <ChevronRight width={16} height={16} />
      </button>
      {!isSameDay(date, today) && (
        <button type="button" className="link-btn" onClick={() => onChange(today)}>
          Back to today
        </button>
      )}
    </div>
  );
}
