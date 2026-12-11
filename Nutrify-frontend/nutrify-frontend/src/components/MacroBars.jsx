import { MACROS, fmt } from '../utils/nutrition.js';

// Protein / carbs / fat / fibre as quiet horizontal bars. Widths are relative to each other.
export default function MacroBars({ totals }) {
  const max = Math.max(...MACROS.map((m) => totals[m.key] || 0), 1);
  return (
    <ul className="macros">
      {MACROS.map((m) => (
        <li key={m.key}>
          <div className="macros__head">
            <span>{m.label}</span>
            <strong>{fmt(totals[m.key], 'g')} g</strong>
          </div>
          <div className="macros__track">
            <span style={{ width: `${((totals[m.key] || 0) / max) * 100}%`, background: m.color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
