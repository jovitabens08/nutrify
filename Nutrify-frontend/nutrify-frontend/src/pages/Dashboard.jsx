import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import * as api from '../api/client.js';
import { addDays, greeting, startOfDay, isSameDay } from '../utils/dates.js';
import { totals as sumTotals } from '../utils/nutrition.js';
import { DEFAULT_GOAL_KCAL } from '../config.js';
import DayPicker from '../components/DayPicker.jsx';
import CalorieDial from '../components/CalorieDial.jsx';
import MacroBars from '../components/MacroBars.jsx';
import WeekChart from '../components/WeekChart.jsx';
import EntryList from '../components/EntryList.jsx';

const GOAL_KEY = 'nutrify.goal';

export default function Dashboard() {
  const { user, rememberName } = useAuth();
  const [date, setDate] = useState(startOfDay());
  const [week, setWeek] = useState([]); // [{ date, entries }]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [goal, setGoal] = useState(() => Number(localStorage.getItem(GOAL_KEY)) || DEFAULT_GOAL_KCAL);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    // the selected day plus the six before it, fetched in parallel
    const days = Array.from({ length: 7 }, (_, i) => addDays(date, i - 6));
    const results = await Promise.allSettled(days.map((d) => api.tracksByDate(user.id, d)));
    const rows = days.map((d, i) => ({ date: d, entries: results[i].status === 'fulfilled' ? results[i].value : [] }));
    setWeek(rows);
    if (results[6].status === 'rejected') setError(results[6].reason.message);
    // the backend only returns the person's name inside populated entries
    const named = rows.flatMap((r) => r.entries).find((e) => e.userId?.name);
    if (named) rememberName(named.userId.name);
    setLoading(false);
  }, [date, user.id, rememberName]);

  useEffect(() => {
    load();
  }, [load]);

  const today = week[6]?.entries || [];
  const totals = useMemo(() => sumTotals(today), [today]);
  const chart = useMemo(() => week.map((r) => ({ date: r.date, kcal: sumTotals(r.entries).calories })), [week]);
  const first = (user.name || user.email?.split('@')[0] || '').split(' ')[0];
  const isToday = isSameDay(date, startOfDay());

  const saveGoal = (n) => {
    setGoal(n);
    localStorage.setItem(GOAL_KEY, String(n));
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">
            {greeting()}
            {first ? `, ${first[0].toUpperCase()}${first.slice(1)}` : ''}
          </h1>
          <p className="page-sub">{isToday ? "Here's what you've eaten today." : 'Looking back at a previous day.'}</p>
        </div>
        <DayPicker date={date} onChange={setDate} />
      </div>

      {error && <p className="notice notice--error"><span>{error}</span> <button className="link-btn" onClick={load}>Retry</button></p>}

      <div className="grid-2">
        <section className="card card--pad">
          <h2 className="card__title">Calories</h2>
          <div className="summary">
            <CalorieDial kcal={totals.calories} goal={goal} onGoal={saveGoal} />
            <MacroBars totals={totals} />
          </div>
        </section>

        <section className="card card--pad">
          <h2 className="card__title">Last 7 days</h2>
          <WeekChart days={chart} selected={date} goal={goal} onSelect={setDate} />
        </section>
      </div>

      <section className="card card--pad">
        <div className="card__head">
          <h2 className="card__title">{isToday ? 'Eaten today' : 'Eaten this day'}</h2>
          <Link to="/foods" className="btn-light">Add food</Link>
        </div>
        {loading && !today.length ? (
          <p className="muted">Loading…</p>
        ) : today.length ? (
          <EntryList entries={today} />
        ) : (
          <div className="empty">
            <p className="empty__title">Nothing logged for this day</p>
            <p className="muted">Find a food, enter how much you had, and it shows up here.</p>
            <Link to="/foods" className="btn-dark btn-dark--inline">Browse foods</Link>
          </div>
        )}
      </section>
    </div>
  );
}
