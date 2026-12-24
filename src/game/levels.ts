import { DecorProp, ShopSpec, ShopType, TileType } from './types';

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;
export const TILE_SIZE = 80;
export const GRID_COLS = 16;
export const GRID_ROWS = 9;

export const INITIAL_COINS = 350;
export const INITIAL_LIVES = 20;

export const SHOP_SPECS: Record<ShopType, ShopSpec> = {
  chai: {
    type: 'chai',
    name: 'Chai Stall',
    shortHint: 'Fast shot',
    cost: 50,
    upgradeCosts: [75, 125],
    awningPrimary: '#0D9488',
    awningSecondary: '#FDE68A',
    accentColor: '#14B8A6',
    signText: 'CHAI',
    levels: [
      { damage: 25, range: 165, fireInterval: 0.25, slowFactor: 0.78, slowDuration: 1.0 },
      { damage: 40, range: 190, fireInterval: 0.25, slowFactor: 0.76, slowDuration: 1.0 },
      { damage: 56, range: 220, fireInterval: 0.18, slowFactor: 0.74, slowDuration: 1.0 },
    ],
  },
  mirchi: {
    type: 'mirchi',
    name: 'Mirchi Shop',
    shortHint: 'Area slow',
    cost: 80,
    upgradeCosts: [120, 200],
    awningPrimary: '#DC2626',
    awningSecondary: '#FEF08A',
    accentColor: '#EF4444',
    signText: 'MIRCHI',
    levels: [
      { damage: 20, range: 155, fireInterval: 0.6, splashRadius: 74, slowFactor: 0.6, slowDuration: 2.5 },
      { damage: 32, range: 180, fireInterval: 0.6, splashRadius: 90, slowFactor: 0.52, slowDuration: 2.9 },
      { damage: 48, range: 205, fireInterval: 0.42, splashRadius: 108, slowFactor: 0.44, slowDuration: 3.3 },
    ],
  },
  lohar: {
    type: 'lohar',
    name: 'Lohar Blacksmith',
    shortHint: 'Heavy hit',
    cost: 120,
    upgradeCosts: [180, 300],
    awningPrimary: '#334155',
    awningSecondary: '#EA580C',
    accentColor: '#F97316',
    signText: 'LOHAR',
    levels: [
      { damage: 90, range: 190, fireInterval: 1.2 },
      { damage: 144, range: 220, fireInterval: 1.2 },
      { damage: 225, range: 250, fireInterval: 0.85 },
    ],
  },
  mithaas: {
    type: 'mithaas',
    name: 'Mithaas Shop',
    shortHint: 'Area splash',
    cost: 150,
    upgradeCosts: [225, 375],
    awningPrimary: '#7E22CE',
    awningSecondary: '#F472B6',
    accentColor: '#EC4899',
    signText: 'MITHAAS',
    levels: [
      { damage: 46, range: 175, fireInterval: 0.9, splashRadius: 96 },
      { damage: 74, range: 200, fireInterval: 0.9, splashRadius: 114 },
      { damage: 115, range: 230, fireInterval: 0.62, splashRadius: 134 },
    ],
  },
};

export const SHOP_ORDER: ShopType[] = ['chai', 'mirchi', 'lohar', 'mithaas'];

// Grid coordinates of the road tiles in order from entry to Main Shop
const ROAD_SEGMENTS: Array<[number, number]> = [
  [0, 2], [1, 2], [2, 2],
  [2, 3], [2, 4], [2, 5], [2, 6],
  [3, 6], [4, 6], [5, 6], [6, 6],
  [6, 5], [6, 4], [6, 3], [6, 2],
  [7, 2], [8, 2], [9, 2], [10, 2],
  [10, 3], [10, 4], [10, 5], [10, 6],
  [11, 6], [12, 6], [13, 6],
];

// Decorative corner & open-middle props (kept away from prime roadside build spots)
export const DECOR_PROPS: DecorProp[] = [
  { col: 0, row: 0, kind: 'crates' },
  { col: 1, row: 0, kind: 'sacks' },
  { col: 14, row: 0, kind: 'pots' },
  { col: 15, row: 0, kind: 'crates' },
  { col: 0, row: 8, kind: 'sacks' },
  { col: 1, row: 8, kind: 'pots' },
  { col: 14, row: 8, kind: 'rugs' },
  { col: 15, row: 8, kind: 'crates' },
  { col: 15, row: 1, kind: 'pots' },
  { col: 15, row: 4, kind: 'sacks' },
  { col: 0, row: 5, kind: 'pots' },
  // Open middle pockets
  { col: 4, row: 4, kind: 'tree' },
  { col: 8, row: 4, kind: 'pump' },
  { col: 13, row: 3, kind: 'crates' },
  { col: 13, row: 1, kind: 'tree' },
  { col: 0, row: 7, kind: 'sacks' },
  { col: 4, row: 8, kind: 'pots' },
  { col: 8, row: 8, kind: 'crates' },
];

export const GOAL_TILE = { col: 14, row: 6 };

export function createTileGrid(): TileType[][] {
  const grid: TileType[][] = Array.from({ length: GRID_ROWS }, () =>
    Array.from({ length: GRID_COLS }, () => 'ground' as TileType)
  );

  // Top festival overhang row (row 0) is non-buildable decor border so hanging lanterns & bunting stay clear
  for (let c = 0; c < GRID_COLS; c++) {
    grid[0][c] = 'decor';
  }

  for (const [c, r] of ROAD_SEGMENTS) {
    grid[r][c] = 'road';
  }

  for (const prop of DECOR_PROPS) {
    grid[prop.row][prop.col] = 'decor';
  }

  // Main Shop occupies (14,6) and (15,6) plus decorative awning flank (15,5) & (14,5)? No, keep (14,5) buildable, (14,6) & (15,6) goal!
  grid[6][14] = 'goal';
  grid[6][15] = 'goal';

  return grid;
}

export const WAYPOINTS: Array<{ x: number; y: number }> = [
  { x: -32, y: 2 * TILE_SIZE + TILE_SIZE / 2 },
  { x: 2 * TILE_SIZE + TILE_SIZE / 2, y: 2 * TILE_SIZE + TILE_SIZE / 2 },
  { x: 2 * TILE_SIZE + TILE_SIZE / 2, y: 6 * TILE_SIZE + TILE_SIZE / 2 },
  { x: 6 * TILE_SIZE + TILE_SIZE / 2, y: 6 * TILE_SIZE + TILE_SIZE / 2 },
  { x: 6 * TILE_SIZE + TILE_SIZE / 2, y: 2 * TILE_SIZE + TILE_SIZE / 2 },
  { x: 10 * TILE_SIZE + TILE_SIZE / 2, y: 2 * TILE_SIZE + TILE_SIZE / 2 },
  { x: 10 * TILE_SIZE + TILE_SIZE / 2, y: 6 * TILE_SIZE + TILE_SIZE / 2 },
  { x: 14 * TILE_SIZE + 28, y: 6 * TILE_SIZE + TILE_SIZE / 2 },
];
