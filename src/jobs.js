// The same jobs for every kid. Little ones see a short title and a big picture.
// Paths: Helper (helping people), Tidy (looking after things),
// Garden (caring for living things), Maker (making and learning).

export const PATH_INFO = {
  helper: { name: 'Helper', color: '#C2412D', icon: 'heart',  item: 'an apron' },
  tidy:   { name: 'Tidy',   color: '#2F6FC4', icon: 'broom',  item: 'a broom' },
  garden: { name: 'Garden', color: '#2E8B4E', icon: 'sprout', item: 'a watering can' },
  maker:  { name: 'Maker',  color: '#7A4CC2', icon: 'star',   item: 'a tool belt' },
};

export const JOBS = [
  { id: 'toys',     path: 'tidy',   icon: 'blocks', title: 'Put your toys away',            short: 'Toys away',          groups: ['little', 'big'] },
  { id: 'shoes',    path: 'tidy',   icon: 'shoe',   title: 'Line up your shoes at the door', short: 'Shoes in a line',    groups: ['little', 'big'] },
  { id: 'hamper',   path: 'tidy',   icon: 'shirt',  title: 'Dirty clothes in the hamper',    short: 'Clothes in the basket', groups: ['little', 'big'] },
  { id: 'dish',     path: 'helper', icon: 'plate',  title: 'Carry your dish to the sink',    short: 'Dish to the sink',   groups: ['little', 'big'] },
  { id: 'settable', path: 'helper', icon: 'fork',   title: 'Help set the table',             short: 'Help set the table', groups: ['little', 'big'] },
  { id: 'helpone',  path: 'helper', icon: 'heart',  title: 'Help someone at home',           short: 'Help someone',       groups: ['little', 'big'] },
  { id: 'water',    path: 'garden', icon: 'can',    title: 'Water the plants',               short: 'Water a plant',      groups: ['little', 'big'] },
  { id: 'feed',     path: 'garden', icon: 'paw',    title: 'Feed the pet',                   short: 'Feed the pet',       groups: ['little', 'big'] },
  { id: 'draw',     path: 'maker',  icon: 'pencil', title: 'Make a drawing for someone',     short: 'Draw for someone',   groups: ['little', 'big'] },
  { id: 'bed',      path: 'tidy',   icon: 'bed',    title: 'Make your bed',                  short: 'Make your bed',      groups: ['big'] },
  { id: 'bag',      path: 'tidy',   icon: 'bag',    title: 'Pack your school bag',           short: 'Pack your bag',      groups: ['big'] },
  { id: 'fold',     path: 'tidy',   icon: 'shirt',  title: 'Fold and put away your clothes', short: 'Fold your clothes',  groups: ['big'] },
  { id: 'wipe',     path: 'helper', icon: 'sponge', title: 'Clear and wipe the table',       short: 'Wipe the table',     groups: ['big'] },
  { id: 'trash',    path: 'helper', icon: 'bin',    title: 'Take out the trash',             short: 'Trash out',          groups: ['big'] },
  { id: 'read',     path: 'maker',  icon: 'book',   title: 'Read for 20 minutes',            short: 'Read a book',        groups: ['big'] },
  { id: 'build',    path: 'maker',  icon: 'spark',  title: 'Build or make something',        short: 'Make something',     groups: ['little', 'big'] },
];

export const DEFAULT_JOBS = {
  little: ['toys', 'shoes'],
  big: ['bed', 'bag', 'settable', 'water', 'read'],
};

export const jobById = (id) => JOBS.find((j) => j.id === id);

// 24x24 stroke icons (drawn with currentColor)
const P = {
  blocks: '<rect x="3" y="12" width="8" height="8" rx="1.5"></rect><rect x="13" y="12" width="8" height="8" rx="1.5"></rect><rect x="8" y="3" width="8" height="8" rx="1.5"></rect>',
  shoe:   '<path d="M3 17c0-4 1-8 2.5-10h4c0 2 1.2 3.2 3 3.6l5.5 1.4c2 .5 3 1.8 3 3.4V17z"></path><path d="M3 17v2.5h18V17"></path>',
  shirt:  '<path d="M8.5 3L3 6l2 4.2 2-.9V21h10V9.3l2 .9L21 6l-5.5-3c-.6 1.6-2 2.6-3.5 2.6S9.1 4.6 8.5 3z"></path>',
  plate:  '<circle cx="12" cy="12" r="8.5"></circle><circle cx="12" cy="12" r="4.5"></circle>',
  fork:   '<path d="M5 3v5.5a2.5 2.5 0 0 0 5 0V3"></path><path d="M7.5 3v18"></path><ellipse cx="17" cy="7" rx="3" ry="4"></ellipse><path d="M17 11v10"></path>',
  heart:  '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"></path>',
  can:    '<path d="M5 9h10v10a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 5 19z"></path><path d="M15 12.5L20 8"></path><path d="M18.5 6.5l3 3"></path><path d="M7.5 9V7.5a2.5 2.5 0 0 1 5 0V9"></path>',
  paw:    '<circle cx="6.5" cy="10.5" r="2"></circle><circle cx="17.5" cy="10.5" r="2"></circle><circle cx="9.5" cy="6" r="2"></circle><circle cx="14.5" cy="6" r="2"></circle><path d="M12 12.5c-3 0-5 3-5 5.5 0 1.6 1.5 2.5 3 2l2-.6 2 .6c1.5.5 3-.4 3-2 0-2.5-2-5.5-5-5.5z"></path>',
  pencil: '<path d="M4 20l1.2-4.8L16 4.4l3.6 3.6L8.8 18.8z"></path><path d="M13.8 6.6l3.6 3.6"></path>',
  bed:    '<path d="M3 18V6"></path><path d="M3 13h18v5"></path><path d="M21 13a3 3 0 0 0-3-3h-7v3"></path><rect x="5" y="9" width="4" height="3" rx="1"></rect>',
  bag:    '<rect x="5" y="7" width="14" height="14" rx="3"></rect><path d="M9 7V5.5a3 3 0 0 1 6 0V7"></path><path d="M9 14h6"></path>',
  sponge: '<rect x="4" y="10" width="16" height="9" rx="2"></rect><path d="M7 6.5c1.2-1.5 3.3-1.5 4.5 0s3.3 1.5 4.5 0"></path>',
  bin:    '<path d="M4.5 7h15"></path><path d="M10 7V4h4v3"></path><path d="M6.5 7l1 13h9l1-13"></path><path d="M10.5 11v5M13.5 11v5"></path>',
  book:   '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"></path><path d="M4 20.5V5.5"></path><path d="M8 7.5h7"></path>',
  spark:  '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.8 5.8l2.6 2.6M15.6 15.6l2.6 2.6M5.8 18.2l2.6-2.6M15.6 8.4l2.6-2.6"></path>',
  broom:  '<path d="M15 3l-4 8.5"></path><path d="M7 11.5h8l2 9.5H5z"></path><path d="M9 15.5V21M13 15.5V21"></path>',
  sprout: '<path d="M12 21v-9"></path><path d="M12 12c0-4-3-6.5-7.5-6.5 0 4 3 6.5 7.5 6.5z"></path><path d="M12 10c0-4 3-6.5 7.5-6.5 0 4-3 6.5-7.5 6.5z"></path>',
  star:   '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"></path>',
  check:  '<path d="M5 12.5l4.5 4.5L19 7.5"></path>',
  lock:   '<rect x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path>',
  back:   '<path d="M15 5l-7 7 7 7"></path>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"></path>',
  clock:  '<circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5V12l3 2"></path>',
  undo:   '<path d="M9 7L4 12l5 5"></path><path d="M4 12h10a6 6 0 0 1 0 12"></path>',
  download: '<path d="M12 4v11"></path><path d="M7 10l5 5 5-5"></path><path d="M5 20h14"></path>',
  upload: '<path d="M12 20V9"></path><path d="M7 14l5-5 5 5"></path><path d="M5 4h14"></path>',
  plus:   '<path d="M12 5v14M5 12h14"></path>',
  sun:    '<circle cx="12" cy="12" r="4"></circle><path d="M12 2.5v2.5M12 19v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12H5M19 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"></path>',
  flower: '<circle cx="12" cy="9" r="2.5"></circle><path d="M12 6.5c0-2 1-3.5 2.2-3.5S16 4.6 15 6.3M14.4 9.8c1.9.6 3.1 1.7 2.8 2.9s-2 1.5-3.6.6M9.6 9.8c-1.9.6-3.1 1.7-2.8 2.9s2 1.5 3.6.6M12 6.5c0-2-1-3.5-2.2-3.5S8 4.6 9 6.3"></path><path d="M12 11.5V21"></path>',
  moon:   '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"></path>',
  triangle: '<path d="M12 4l9 16H3z"></path>',
};

export function icon(name, size = 24, extra = '') {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${P[name] || P.star}</svg>`;
}

// Filled shapes for the big kid's secret-shape lock and for stickers
export const SHAPES = {
  star:     { name: 'Star',     d: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z', color: '#F2B630' },
  heart:    { name: 'Heart',    d: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', color: '#E5677A' },
  moon:     { name: 'Moon',     d: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z', color: '#6C8FE0' },
  triangle: { name: 'Triangle', d: 'M12 4l9 16H3z', color: '#4FB07A' },
};
export function shapeSVG(id, size = 48) {
  const s = SHAPES[id];
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${s.d}" fill="${s.color}" stroke="#1F2D3A" stroke-width="1.4" stroke-linejoin="round"></path></svg>`;
}
