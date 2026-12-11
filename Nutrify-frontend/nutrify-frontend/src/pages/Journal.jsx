import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import * as api from '../api/client.js';
import { startOfDay } from '../utils/dates.js';
import { NUTRIENTS, scaled, totals as sumTotals, fmt } from '../utils/nutrition.js';
import DayPicker from '../components/DayPicker.jsx';
import FoodImage from '../components/FoodImage.jsx';

export default function Journal() {
  const { user } = useAuth();
  const [date, setDate] = useState(startOfDay());
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError('');
    api
      .tracksByDate(user.id, date)
      .then((rows) => live && setEntries(rows))
      .catch((e) => live && (setEntries([]), setError(e.message)))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [date, user.id]);

  const total = useMemo(() => sumTotals(entries), [entries]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Journal</h1>
          <p className="page-sub">Every meal you logged, with the full nutrition breakdown.</p>
        </div>
        <DayPicker date={date} onChange={setDate} />
      </div>

      {error && <p className="notice notice--error">{error}</p>}

      <div className="grid-journal">
        <section className="card card--pad">
          <h2 className="card__title">Meals</h2>
          {loading ? (
            <p className="muted">Loading…</p>
          ) : entries.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Food</th>
                    <th className="num">Amount</th>
                    <th className="num">kcal</th>
                    <th className="num">Protein</th>
                    <th className="num">Carbs</th>
                    <th className="num">Fat</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e) => {
                    const s = scaled(e.foodId, e.quantity);
                    return (
                      <tr key={e._id}>
                        <td>
                          <span className="table__food">
                            <FoodImage src={e.foodId?.image} className="table__img" />
                            {e.foodId?.name || 'Removed food'}
                          </span>
                        </td>
                        <td className="num">{fmt(e.quantity, 'g')} {e.foodId?.servingUnit || 'g'}</td>
                        <td className="num">{fmt(s.calories, 'kcal')}</td>
                        <td className="num">{fmt(s.protein, 'g')} g</td>
                        <td className="num">{fmt(s.carbs, 'g')} g</td>
                        <td className="num">{fmt(s.fats, 'g')} g</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td>Total</td>
                    <td />
                    <td className="num">{fmt(total.calories, 'kcal')}</td>
                    <td className="num">{fmt(total.protein, 'g')} g</td>
                    <td className="num">{fmt(total.carbs, 'g')} g</td>
                    <td className="num">{fmt(total.fats, 'g')} g</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className="empty">
              <p className="empty__title">Nothing logged for this day</p>
              <Link to="/foods" className="btn-dark btn-dark--inline">Browse foods</Link>
            </div>
          )}
        </section>

        <section className="card card--pad">
          <h2 className="card__title">Day totals</h2>
          <dl className="facts">
            {NUTRIENTS.map((n) => (
              <div key={n.key} className={`facts__row ${n.indent ? 'is-indent' : ''} ${n.key === 'calories' ? 'is-strong' : ''}`}>
                <dt>{n.label}</dt>
                <dd>{fmt(total[n.key], n.unit)} {n.unit}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
