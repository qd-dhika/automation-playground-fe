const COLORS: Record<string, [string, string]> = {
  Electronics: ['#e3eef9', '#1e4f7a'],
  Clothing: ['#f7e6de', '#8a3f28'],
  Books: ['#e5eedf', '#3f5f32'],
  'Home & Kitchen': ['#f8eecb', '#7a5a0a'],
  Sports: ['#ece6f6', '#533f85'],
};

/** Soft background and readable text colour for a category; unknown ones get a neutral pair. */
export function categoryStyle(name: string) {
  const [backgroundColor, color] = Object.hasOwn(COLORS, name) ? COLORS[name] : ['#eeebe5', '#4a4f4c'];
  return { backgroundColor, color };
}
