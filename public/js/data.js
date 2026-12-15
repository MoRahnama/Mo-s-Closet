// Mo's wardrobe. Edit this file to add or remove pieces.
// f = formality (1 casual .. 3 dressy). Colours are approximations.

export const SLOTS = ['jacket', 'top', 'under', 'pants', 'shoes', 'watch'];

// Slots you can leave empty on purpose ("No jacket"). Every other slot needs a piece.
export const OPTIONAL = ['jacket', 'under'];

export const SLOT_NAMES = {
  jacket: 'Jacket',
  top: 'Top',
  under: 'Shirt underneath',
  pants: 'Pants',
  shoes: 'Shoes',
  watch: 'Watch',
};

export const ITEMS = {
  // Jackets. warmth: 1 light .. 4 warmest. wet: fine in snow and slush.
  camel:  { slot: 'jacket', name: 'Camel suede bomber', hex: '#a8742f', f: 2,   warmth: 2, wet: false },
  coat:   { slot: 'jacket', name: 'Black overcoat',     hex: '#151515', f: 2.6, warmth: 3, wet: true },
  puffer: { slot: 'jacket', name: 'Navy puffer',        hex: '#1d2a4a', f: 1,   warmth: 4, wet: true },
  denimj: { slot: 'jacket', name: 'Denim jacket',       hex: '#1d2c4a', f: 1.2, warmth: 1, wet: false, denim: true },

  // Tops. kind: sweater | hoodie | shirt. short: short sleeves
  green:  { slot: 'top', name: 'Green Scotch & Soda',  hex: '#7e9a5a', f: 1.8, kind: 'sweater' },
  tan:    { slot: 'top', name: 'Tan Scotch & Soda',    hex: '#d6cbb3', f: 1.8, kind: 'sweater' },
  red:    { slot: 'top', name: 'Red Tommy Hilfiger',   hex: '#a3242b', f: 1.8, kind: 'sweater' },
  hoodie: { slot: 'top', name: 'Green Puma hoodie',    hex: '#1f5a52', f: 1,   kind: 'hoodie' },
  dshirt: { slot: 'top', name: 'Denim shirt',          hex: '#22304a', f: 1.6, kind: 'shirt', denim: true },
  ging:   { slot: 'top', name: 'Gingham shirt',        hex: '#b9a7b8', f: 1.5, kind: 'shirt', pattern: true, short: true },
  white:  { slot: 'top', name: 'White shirt',          hex: '#f4f4f2', f: 2.6, kind: 'shirt' },
  lblue:  { slot: 'top', name: 'Light blue shirt',     hex: '#bcd6e6', f: 1.8, kind: 'shirt', short: true },
  aqua:   { slot: 'top', name: 'Aqua short-sleeve',    hex: '#cfe8e6', f: 1.3, kind: 'shirt', short: true },

  // Shirts worn under a sweater, collar tucked inside the neckline. over: sweaters it suits.
  u_white:  { slot: 'under', name: 'White shirt',          hex: '#f4f4f2', over: ['green', 'tan', 'red'], same: 'white' },
  u_dshirt: { slot: 'under', name: 'Denim shirt',          hex: '#22304a', over: ['tan'], same: 'dshirt' },
  u_ging:   { slot: 'under', name: 'Gingham shirt',        hex: '#b9a7b8', over: ['tan'], same: 'ging', short: true },
  u_lblue:  { slot: 'under', name: 'Light blue shirt',     hex: '#bcd6e6', over: ['green', 'red'], same: 'lblue', short: true },
  u_aqua:   { slot: 'under', name: 'Aqua short-sleeve',    hex: '#cfe8e6', over: ['green', 'red'], same: 'aqua', short: true },

  // Pants
  bj: { slot: 'pants', name: 'Black jeans',      hex: '#1e1e1e', f: 1.6, black: true },
  lj: { slot: 'pants', name: 'Light jeans',      hex: '#a9c1d9', f: 1.1, denim: true },
  np: { slot: 'pants', name: 'Navy dress pants', hex: '#1f2a44', f: 2.8, dress: true },
  bp: { slot: 'pants', name: 'Black dress pants', hex: '#26262a', f: 3,  dress: true, black: true },

  // Shoes. leather: black | brown | null. snow: fine in slush.
  aldo:   { slot: 'shoes', name: 'Black Aldo boots',  hex: '#111111', f: 1.5, leather: 'black', snow: true },
  high:   { slot: 'shoes', name: 'Beige winter boots', hex: '#d9d2c3', f: 1,  leather: null,    snow: true,  casual: true },
  clarks: { slot: 'shoes', name: 'Tan Clarks',        hex: '#b87a3d', f: 2.4, leather: 'brown', snow: false, uncomfortable: true },
  dress:  { slot: 'shoes', name: 'Black dress shoes', hex: '#0e0e0e', f: 3,   leather: 'black', snow: false },

  // Watches. strap: rubber | metal | brown | blue. dial = face colour.
  gb:  { slot: 'watch', name: 'Garmin, black strap',    hex: '#202226', dial: '#0e0e0e', strap: 'rubber', f: 1 },
  gt:  { slot: 'watch', name: 'Garmin, tan croc strap', hex: '#b8a07a', dial: '#151515', strap: 'brown',  f: 2 },
  cit: { slot: 'watch', name: 'Citizen steel',          hex: '#c9cdd2', dial: '#111111', strap: 'metal',  f: 3 },
  fb:  { slot: 'watch', name: 'Fossil, dark brown',     hex: '#4a2f1e', dial: '#1f3a7a', strap: 'brown',  f: 2.5 },
  fu:  { slot: 'watch', name: 'Fossil, blue strap',     hex: '#233a7a', dial: '#1f3a7a', strap: 'blue',   f: 1.5 },
};

export const WEATHER = {
  snow: 'Snow or slush',
  cold: 'Cold and dry',
  mild: 'Mild (spring, fall)',
};

// target = the formality the occasion aims for
export const OCCASIONS = {
  everyday:  { name: 'Everyday',        target: 1.3 },
  date:      { name: 'Date, going out', target: 1.9 },
  smart:     { name: 'Smart event',     target: 2.4 },
  interview: { name: 'Interview, work', target: 2.9 },
};

// The outfits from the winter plan. They get a bonus in suggestions.
export const LOOKS = [
  { name: 'Winter weekend',  o: { jacket: 'camel',  top: 'green',  under: null,       pants: 'bj', shoes: 'aldo',   watch: 'gb'  } },
  { name: 'Date night',      o: { jacket: 'camel',  top: 'tan',    under: 'u_dshirt', pants: 'bj', shoes: 'aldo',   watch: 'cit' } },
  { name: 'Pop of color',    o: { jacket: 'camel',  top: 'red',    under: 'u_white',  pants: 'bj', shoes: 'aldo',   watch: 'gb'  } },
  { name: 'Rugged casual',   o: { jacket: 'camel',  top: 'dshirt', under: null,       pants: 'lj', shoes: 'high',   watch: 'fu'  } },
  { name: 'Easy layers',     o: { jacket: 'camel',  top: 'hoodie', under: null,       pants: 'lj', shoes: 'high',   watch: 'gb'  } },
  { name: 'Signature look',  o: { jacket: 'coat',   top: 'red',    under: null,       pants: 'bj', shoes: 'aldo',   watch: 'gb'  } },
  { name: 'Interview',       o: { jacket: 'coat',   top: 'green',  under: 'u_white',  pants: 'bp', shoes: 'dress',  watch: 'cit' } },
  { name: 'City casual',     o: { jacket: 'coat',   top: 'hoodie', under: null,       pants: 'bj', shoes: 'aldo',   watch: 'gb'  } },
  { name: 'Smart daytime',   o: { jacket: 'coat',   top: 'tan',    under: 'u_ging',   pants: 'np', shoes: 'clarks', watch: 'fb'  } },
  { name: 'Weekend trip',    o: { jacket: 'denimj', top: 'red',    under: null,       pants: 'lj', shoes: 'high',   watch: 'fu'  } },
  { name: 'Casual dinner',   o: { jacket: 'denimj', top: 'ging',   under: null,       pants: 'bj', shoes: 'aldo',   watch: 'cit' } },
];
