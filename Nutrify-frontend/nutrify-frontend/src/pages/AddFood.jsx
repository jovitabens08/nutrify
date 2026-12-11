import { useState } from 'react';
import * as api from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { CATEGORIES, FOOD_TYPES } from '../config.js';
import Field from '../components/Field.jsx';
import FoodImage from '../components/FoodImage.jsx';

const GROUPS = [
  { title: 'Macros', fields: [['calories', 'Calories (kcal)'], ['protein', 'Protein (g)'], ['carbs', 'Carbs (g)'], ['fats', 'Fat (g)'], ['fiber', 'Fibre (g)'], ['sugar', 'Sugar (g)']] },
  { title: 'Fats & minerals', fields: [['saturatedFat', 'Saturated fat (g)'], ['cholesterol', 'Cholesterol (mg)'], ['sodium', 'Sodium (mg)'], ['potassium', 'Potassium (mg)'], ['vitaminC', 'Vitamin C (mg)'], ['calcium', 'Calcium (mg)'], ['iron', 'Iron (mg)']] },
];
const NUM_KEYS = GROUPS.flatMap((g) => g.fields.map(([k]) => k));

const blank = () => ({
  name: '', category: CATEGORIES[0], foodType: FOOD_TYPES[0], image: '', servingSize: '100', servingUnit: 'g',
  ...Object.fromEntries(NUM_KEYS.map((k) => [k, ''])),
});

export default function AddFood() {
  const toast = useToast();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    const found = {};
    if (form.name.trim().length < 3) found.name = 'At least 3 characters';
    if (!form.image.trim()) found.image = 'Add an image URL';
    if (!form.servingUnit.trim()) found.servingUnit = 'Required';
    if (!(Number(form.servingSize) > 0)) found.servingSize = 'Must be above 0';
    NUM_KEYS.forEach((k) => {
      if (form[k] === '' || Number(form[k]) < 0) found[k] = 'Required';
    });
    setErrors(found);
    if (Object.keys(found).length) return setError('Fill in the highlighted fields. Every nutrient is required.');

    setBusy(true);
    setError('');
    try {
      const payload = { ...form, name: form.name.trim(), image: form.image.trim(), servingSize: Number(form.servingSize) };
      NUM_KEYS.forEach((k) => (payload[k] = Number(form[k])));
      await api.addNewFood(payload);
      toast(`${payload.name} added to the database`);
      setForm(blank());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.status === 401 ? 'Only admins can add foods.' : 'The server rejected this food. Check the values and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page page--narrow">
      <div className="page-head">
        <div>
          <h1 className="page-title">Add a food</h1>
          <p className="page-sub">Enter the nutrition for one serving. Members will see it in Foods straight away.</p>
        </div>
      </div>

      <form className="stack" onSubmit={submit} noValidate>
        <section className="card card--pad">
          <h2 className="card__title">Basics</h2>
          <div className="addfood-basics">
            <div>
              <Field label="Food name" value={form.name} onChange={set('name')} error={errors.name} />
              <div className="field-row field-row--2">
                <Field as="select" label="Category" value={form.category} onChange={set('category')}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </Field>
                <Field as="select" label="Diet" value={form.foodType} onChange={set('foodType')}>
                  {FOOD_TYPES.map((c) => <option key={c}>{c}</option>)}
                </Field>
              </div>
              <Field label="Image URL" type="url" placeholder="https://" value={form.image} onChange={set('image')} error={errors.image} />
              <div className="field-row field-row--2">
                <Field label="Serving size" type="number" min="0" step="any" value={form.servingSize} onChange={set('servingSize')} error={errors.servingSize} />
                <Field label="Serving unit" placeholder="g, ml, piece" value={form.servingUnit} onChange={set('servingUnit')} error={errors.servingUnit} />
              </div>
            </div>
            <FoodImage key={form.image} src={form.image} alt="Preview" className="addfood-preview" />
          </div>
        </section>

        {GROUPS.map((g) => (
          <section key={g.title} className="card card--pad">
            <h2 className="card__title">{g.title}</h2>
            <div className="field-grid">
              {g.fields.map(([k, label]) => (
                <Field key={k} label={label} type="number" min="0" step="any" inputMode="decimal" value={form[k]} onChange={set(k)} error={errors[k]} />
              ))}
            </div>
          </section>
        ))}

        {error && <p className="notice notice--error" role="alert">{error}</p>}
        <div className="form-actions">
          <button className="btn-dark btn-dark--inline" type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save food'}
          </button>
        </div>
      </form>
    </div>
  );
}
