// Every nutrient stored on a food, with its label and unit.
export const NUTRIENTS = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Carbohydrates', unit: 'g' },
  { key: 'fats', label: 'Fat', unit: 'g' },
  { key: 'saturatedFat', label: 'Saturated fat', unit: 'g', indent: true },
  { key: 'fiber', label: 'Fibre', unit: 'g' },
  { key: 'sugar', label: 'Sugar', unit: 'g' },
  { key: 'cholesterol', label: 'Cholesterol', unit: 'mg' },
  { key: 'sodium', label: 'Sodium', unit: 'mg' },
  { key: 'potassium', label: 'Potassium', unit: 'mg' },
  { key: 'vitaminC', label: 'Vitamin C', unit: 'mg' },
  { key: 'calcium', label: 'Calcium', unit: 'mg' },
  { key: 'iron', label: 'Iron', unit: 'mg' },
];

export const MACROS = [
  { key: 'protein', label: 'Protein', color: 'var(--c-protein)' },
  { key: 'carbs', label: 'Carbs', color: 'var(--c-carbs)' },
  { key: 'fats', label: 'Fat', color: 'var(--c-fat)' },
  { key: 'fiber', label: 'Fibre', color: 'var(--c-fiber)' },
];

/**
 * A food's numbers are for ONE serving (servingSize + servingUnit, default 100 g).
 * "quantity" in a track entry is the amount eaten in that same unit, so
 * 150 g of a 100 g food = 1.5 x every number.
 */
export const factorFor = (food, quantity) => Number(quantity) / (Number(food?.servingSize) || 100);

export function scaled(food, quantity) {
  const out = {};
  if (!food) return out;
  const k = factorFor(food, quantity);
  NUTRIENTS.forEach(({ key }) => {
    out[key] = (Number(food[key]) || 0) * k;
  });
  return out;
}

export function totals(entries) {
  const sum = {};
  NUTRIENTS.forEach(({ key }) => (sum[key] = 0));
  entries.forEach((e) => {
    const s = scaled(e.foodId, e.quantity);
    NUTRIENTS.forEach(({ key }) => (sum[key] += s[key] || 0));
  });
  return sum;
}

export function fmt(n, unit) {
  const v = Number(n) || 0;
  const digits = unit === 'kcal' || v >= 100 ? 0 : v >= 10 ? 1 : v === 0 ? 0 : 1;
  const s = v.toLocaleString('en-IN', { maximumFractionDigits: digits });
  return s;
}
