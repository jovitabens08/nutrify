import { useEffect, useMemo, useState } from 'react';
import * as api from '../api/client.js';
import { CATEGORIES, FOOD_TYPES } from '../config.js';
import { fmt } from '../utils/nutrition.js';
import FoodImage from '../components/FoodImage.jsx';
import FoodTypeDot from '../components/FoodTypeDot.jsx';
import FoodDrawer from '../components/FoodDrawer.jsx';
import { Search } from '../components/Icons.jsx';

const PAGE = 24;

export default function Foods() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [type, setType] = useState('All');
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState(null);

  // empty box -> every food; otherwise your /foods/:name search (debounced)
  useEffect(() => {
    let live = true;
    setLoading(true);
    const t = setTimeout(
      () => {
        const q = query.trim();
        (q ? api.searchFoods(q) : api.getFoods())
          .then((rows) => live && (setFoods(Array.isArray(rows) ? rows : []), setError('')))
          .catch((e) => live && (setFoods([]), setError(e.message)))
          .finally(() => live && setLoading(false));
      },
      query ? 300 : 0,
    );
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [query]);

  const shown = useMemo(
    () => foods.filter((f) => (category === 'All' || f.category === category) && (type === 'All' || f.foodType === type)),
    [foods, category, type],
  );
  useEffect(() => setLimit(PAGE), [query, category, type]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Foods</h1>
          <p className="page-sub">Search the database, then add what you ate to your journal.</p>
        </div>
        <label className="searchbox">
          <Search width={16} height={16} />
          <input type="search" placeholder="Search foods" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search foods" />
        </label>
      </div>

      <div className="filters">
        <div className="chips" role="group" aria-label="Category">
          {['All', ...CATEGORIES].map((c) => (
            <button key={c} type="button" className={`chip ${category === c ? 'is-on' : ''}`} onClick={() => setCategory(c)} aria-pressed={category === c}>
              {c}
            </button>
          ))}
        </div>
        <div className="chips" role="group" aria-label="Diet">
          {['All', ...FOOD_TYPES].map((c) => (
            <button key={c} type="button" className={`chip ${type === c ? 'is-on' : ''}`} onClick={() => setType(c)} aria-pressed={type === c}>
              {c !== 'All' && <FoodTypeDot type={c} />}
              {c}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="notice notice--error">{error}</p>}

      {loading ? (
        <div className="food-grid" aria-busy="true">
          {Array.from({ length: 8 }, (_, i) => <div key={i} className="food-card food-card--skeleton" />)}
        </div>
      ) : shown.length ? (
        <>
          <ul className="food-grid">
            {shown.slice(0, limit).map((f) => (
              <li key={f._id}>
                <button type="button" className="food-card" onClick={() => setOpen(f)}>
                  <FoodImage src={f.image} alt="" className="food-card__img" />
                  <span className="food-card__body">
                    <span className="food-card__name">
                      {f.name} <FoodTypeDot type={f.foodType} />
                    </span>
                    <span className="food-card__cat">{f.category}</span>
                    <span className="food-card__kcal">
                      <strong>{fmt(f.calories, 'kcal')}</strong> kcal <em>per {f.servingSize || 100} {f.servingUnit}</em>
                    </span>
                    <span className="food-card__macros">P {fmt(f.protein, 'g')} · C {fmt(f.carbs, 'g')} · F {fmt(f.fats, 'g')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {shown.length > limit && (
            <div className="more">
              <button type="button" className="btn-light" onClick={() => setLimit((l) => l + PAGE)}>
                Show more
              </button>
            </div>
          )}
        </>
      ) : (
        !error && (
          <div className="card card--pad empty">
            <p className="empty__title">{foods.length ? 'No foods match these filters' : query ? `No foods found for “${query}”` : 'The food database is empty'}</p>
            <p className="muted">{foods.length ? 'Try a different category or diet.' : 'An admin can add foods from the Add food page.'}</p>
          </div>
        )
      )}

      {open && <FoodDrawer food={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
