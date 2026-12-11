// Indian-style veg / non-veg mark: green square for vegetarian, red for non-vegetarian.
export default function FoodTypeDot({ type }) {
  const veg = type === 'Vegetarian';
  return (
    <span className={`type-dot ${veg ? 'type-dot--veg' : 'type-dot--non'}`} title={type} role="img" aria-label={type} />
  );
}
