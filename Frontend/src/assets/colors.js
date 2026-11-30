// Swatch colours for the colour names stored on products (Product.colors).
export const COLOR_HEX = {
  Black: '#1c1c1c',
  White: '#ffffff',
  Grey: '#9a9a9a',
  Charcoal: '#4a4a4f',
  Navy: '#22304f',
  Blue: '#3b6db3',
  'Sky Blue': '#a9cbe9',
  Teal: '#1f7a7a',
  Green: '#2e7d4f',
  Olive: '#6b6b35',
  Mint: '#a8d5ba',
  Beige: '#d8c6a5',
  Cream: '#efe6d2',
  Brown: '#6b4428',
  Maroon: '#6d1a2a',
  Red: '#c0282d',
  Pink: '#f1a7b9',
  Peach: '#f4c2a8',
  Orange: '#e07b2e',
  Yellow: '#efc63f',
  Mustard: '#c9a227',
  Lavender: '#c3b3e0',
  Purple: '#6a4c93',
};

// Hex for a colour name; falls back to the name itself (works for plain CSS colour names).
export const colorHex = (name = '') => COLOR_HEX[name] || name.toLowerCase().replace(/\s+/g, '');

// True when a swatch is light enough that it needs a dark tick / border.
export const isLightColor = (name) => {
  const hex = colorHex(name);
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return true;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) > 170;
};
