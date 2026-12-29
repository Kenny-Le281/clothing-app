/**
 * The choices shown when adding clothes.
 * Categories must match the check constraint on `clothing_items.category`.
 */
export const CATEGORIES = ['top', 'bottom', 'outerwear', 'dress', 'shoes', 'accessory'] as const;

export type Category = (typeof CATEGORIES)[number];

export const TYPES: Record<Category, readonly string[]> = {
  top: ['tee', 'shirt', 'polo', 'tank', 'sweater', 'hoodie'],
  bottom: ['jeans', 'sweats', 'trousers', 'shorts', 'skirt', 'leggings', 'athletic'],
  outerwear: ['jacket', 'coat', 'blazer', 'vest'],
  dress: ['casual', 'formal', 'jumpsuit'],
  shoes: ['sneakers', 'boots', 'sandals', 'heels', 'dress shoes'],
  accessory: ['hat', 'bag', 'belt', 'scarf', 'jewelry', 'sunglasses'],
};

/** An empty list means fit doesn't apply to that category. */
export const FITS: Record<Category, readonly string[]> = {
  top: ['fitted', 'regular', 'oversized'],
  bottom: ['slim', 'regular', 'baggy'],
  outerwear: ['fitted', 'regular', 'oversized'],
  dress: ['fitted', 'regular', 'loose'],
  shoes: [],
  accessory: [],
};

/** Must match the limit on `clothing_items.colors`. */
export const MAX_COLORS = 3;

/** Each color name and the shade used for its dot. */
export const COLOR_SWATCHES: Record<string, string> = {
  black: '#111111',
  white: '#FFFFFF',
  gray: '#8E8E93',
  beige: '#E3D3B4',
  brown: '#7B4F2E',
  navy: '#1F2A52',
  blue: '#2F6FDE',
  green: '#2E8B57',
  red: '#D0312D',
  pink: '#F29BB7',
  purple: '#7D4CC2',
  orange: '#F0822E',
  yellow: '#F4CF3A',
};
