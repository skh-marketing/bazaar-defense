export type ShopType = 'chai' | 'mirchi' | 'lohar' | 'mithaas';

export type EnemyType = 'pickpocket' | 'runner' | 'big_robber' | 'cart_thief' | 'boss_robber';

export type TileType = 'ground' | 'road' | 'decor' | 'goal';

export interface ShopSpec {
  type: ShopType;
  name: string;
  shortHint: string;
  cost: number;
  upgradeCosts: [number, number]; // cost to Lv2, cost to Lv3
  awningPrimary: string;
  awningSecondary: string;
  accentColor: string;
  signText: string;
  levels: [ShopLevelStats, ShopLevelStats, ShopLevelStats];
}

export interface ShopLevelStats {
  damage: number;
  range: number;
  fireInterval: number; // seconds between shots
  splashRadius?: number;
  slowFactor?: number; // e.g. 0.62 means 62% speed (38% slow)
  slowDuration?: number; // seconds
}

export interface PlacedShop {
  id: string;
  type: ShopType;
  col: number;
  row: number;
  x: number;
  y: number;
  level: 1 | 2 | 3;
  totalSpent: number;
  cooldown: number;
  recoil: number; // 0..1 animation impulse on fire
  aimAngle: number;
  kills: number;
}

export interface Enemy {
  id: string;
  type: EnemyType;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  baseSpeed: number;
  reward: number;
  livesDamage: number;
  waypointIndex: number;
  distanceTraveled: number;
  slowTimer: number;
  slowFactor: number;
  hitFlash: number;
  walkPhase: number;
  facing: number; // 1 right, -1 left, 0 vertical
  angle: number;
  radius: number;
}

export interface Projectile {
  id: string;
  shopType: ShopType;
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetId: string;
  targetX: number;
  targetY: number;
  speed: number;
  damage: number;
  splashRadius?: number;
  slowFactor?: number;
  slowDuration?: number;
  progress: number;
  arcHeight: number;
  rotation: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
  kind: 'circle' | 'spark' | 'ring' | 'smoke';
  ringMaxRadius?: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  fontSize?: number;
}

export interface RedXMarker {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

export interface WaveSpawnGroup {
  type: EnemyType;
  count: number;
  interval: number;
  hp: number;
  speed: number;
  reward: number;
  delayBefore?: number;
}

export interface WaveDefinition {
  waveNumber: number;
  groups: WaveSpawnGroup[];
  clearBonus: number;
}

export type GameStatus = 'ready' | 'playing' | 'paused' | 'won' | 'lost';

export interface DecorProp {
  col: number;
  row: number;
  kind: 'crates' | 'sacks' | 'pots' | 'rugs' | 'tree' | 'pump';
}

export interface HudSnapshot {
  coins: number;
  lives: number;
  wave: number;
  totalWaves: number;
  enemiesRemaining: number;
  waveActive: boolean;
  nextWaveCountdown: number | null;
  isInitialCountdown: boolean;
  status: GameStatus;
  speedMultiplier: 1 | 2;
  selectedShopToBuild: ShopType | null;
  selectedPlacedShopId: string | null;
  inspectedShopId: string | null;
  hasFiredManually: boolean;
  thievesStopped: number;
  coinsEarned: number;
  shopCount: number;
  hasUpgradableShop: boolean;
}
