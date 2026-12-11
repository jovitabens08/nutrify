import FoodImage from './FoodImage.jsx';
import FoodTypeDot from './FoodTypeDot.jsx';
import { scaled, fmt } from '../utils/nutrition.js';

export default function EntryList({ entries }) {
  return (
    <ul className="entries">
      {entries.map((e) => {
        const food = e.foodId;
        const s = scaled(food, e.quantity);
        return (
          <li key={e._id} className="entry">
            <FoodImage src={food?.image} alt="" className="entry__img" />
            <div className="entry__main">
              <p className="entry__name">
                {food?.name || 'Removed food'} {food && <FoodTypeDot type={food.foodType} />}
              </p>
              <p className="entry__sub">
                {fmt(e.quantity, 'g')} {food?.servingUnit || 'g'} · P {fmt(s.protein, 'g')} · C {fmt(s.carbs, 'g')} · F {fmt(s.fats, 'g')}
              </p>
            </div>
            <p className="entry__kcal">
              {fmt(s.calories, 'kcal')} <span>kcal</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
