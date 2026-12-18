import { WaveDefinition } from './types';

export const TOTAL_WAVES = 15;

// Final balance before publishing:
// - Kill coin rewards reduced by 25% so coins stay below 300 as players build & upgrade
// - Smooth wave-by-wave progression from Wave 5 through Wave 15 (no sudden spike)
// - Wave 8+ enemies arrive in spaced-out squads with breathing gaps
export const WAVES: WaveDefinition[] = [
  // Wave 1: 10 Pickpockets (1 Chai shot) + 2 Runners (2 Chai shots)
  {
    waveNumber: 1,
    clearBonus: 10,
    groups: [
      { type: 'pickpocket', count: 10, interval: 0.95, hp: 24, speed: 55, reward: 2 },
      { type: 'runner', count: 2, interval: 0.9, hp: 42, speed: 95, reward: 3, delayBefore: 0.6 },
    ],
  },
  // Wave 2
  {
    waveNumber: 2,
    clearBonus: 12,
    groups: [
      { type: 'pickpocket', count: 8, interval: 0.88, hp: 32, speed: 57, reward: 2 },
      { type: 'runner', count: 4, interval: 0.78, hp: 46, speed: 98, reward: 3, delayBefore: 0.5 },
      { type: 'pickpocket', count: 4, interval: 0.82, hp: 34, speed: 59, reward: 2, delayBefore: 0.5 },
    ],
  },
  // Wave 3
  {
    waveNumber: 3,
    clearBonus: 14,
    groups: [
      { type: 'pickpocket', count: 10, interval: 0.75, hp: 50, speed: 62, reward: 2 },
      { type: 'runner', count: 5, interval: 0.66, hp: 62, speed: 105, reward: 3, delayBefore: 0.4 },
      { type: 'cart_thief', count: 1, interval: 1.0, hp: 125, speed: 50, reward: 6, delayBefore: 0.7 },
    ],
  },
  // Wave 4
  {
    waveNumber: 4,
    clearBonus: 16,
    groups: [
      { type: 'runner', count: 7, interval: 0.46, hp: 68, speed: 130, reward: 3 },
      { type: 'pickpocket', count: 8, interval: 0.5, hp: 74, speed: 80, reward: 2, delayBefore: 0.35 },
      { type: 'cart_thief', count: 2, interval: 1.15, hp: 210, speed: 64, reward: 6, delayBefore: 0.4 },
      { type: 'runner', count: 7, interval: 0.44, hp: 70, speed: 132, reward: 3, delayBefore: 0.4 },
    ],
  },
  // Wave 5
  {
    waveNumber: 5,
    clearBonus: 18,
    groups: [
      { type: 'big_robber', count: 1, interval: 1.0, hp: 660, speed: 44, reward: 11 },
      { type: 'pickpocket', count: 8, interval: 0.72, hp: 66, speed: 78, reward: 3, delayBefore: 1.1 },
      { type: 'runner', count: 6, interval: 0.64, hp: 54, speed: 125, reward: 3, delayBefore: 0.6 },
      { type: 'cart_thief', count: 2, interval: 1.5, hp: 195, speed: 62, reward: 7, delayBefore: 0.7 },
    ],
  },
  // Wave 6: Gradual rise with mixed fast & slow squads
  {
    waveNumber: 6,
    clearBonus: 20,
    groups: [
      { type: 'cart_thief', count: 2, interval: 1.2, hp: 220, speed: 64, reward: 7 },
      { type: 'runner', count: 5, interval: 0.55, hp: 62, speed: 132, reward: 3, delayBefore: 0.6 },
      { type: 'pickpocket', count: 9, interval: 0.58, hp: 74, speed: 82, reward: 3, delayBefore: 0.7 },
      { type: 'cart_thief', count: 1, interval: 1.0, hp: 230, speed: 65, reward: 7, delayBefore: 0.9 },
      { type: 'runner', count: 4, interval: 0.52, hp: 65, speed: 134, reward: 3, delayBefore: 0.6 },
    ],
  },
  // Wave 7: Gentle step up (+20% feel)
  {
    waveNumber: 7,
    clearBonus: 22,
    groups: [
      { type: 'big_robber', count: 1, interval: 1.0, hp: 780, speed: 45, reward: 11 },
      { type: 'runner', count: 5, interval: 0.55, hp: 70, speed: 136, reward: 3, delayBefore: 0.9 },
      { type: 'cart_thief', count: 2, interval: 1.3, hp: 255, speed: 65, reward: 7, delayBefore: 0.8 },
      { type: 'pickpocket', count: 10, interval: 0.56, hp: 84, speed: 84, reward: 3, delayBefore: 0.8 },
      { type: 'runner', count: 4, interval: 0.52, hp: 72, speed: 138, reward: 3, delayBefore: 0.8 },
    ],
  },
  // Wave 8: Spread out in spaced squads with clear gaps (no giant clumped dump)
  {
    waveNumber: 8,
    clearBonus: 24,
    groups: [
      { type: 'cart_thief', count: 1, interval: 1.0, hp: 280, speed: 66, reward: 7 },
      { type: 'pickpocket', count: 5, interval: 0.66, hp: 92, speed: 86, reward: 3, delayBefore: 0.7 },
      { type: 'runner', count: 5, interval: 0.58, hp: 78, speed: 140, reward: 3, delayBefore: 1.4 },
      { type: 'big_robber', count: 1, interval: 1.0, hp: 880, speed: 46, reward: 12, delayBefore: 1.5 },
      { type: 'pickpocket', count: 5, interval: 0.66, hp: 94, speed: 86, reward: 3, delayBefore: 1.1 },
      { type: 'cart_thief', count: 1, interval: 1.0, hp: 290, speed: 67, reward: 7, delayBefore: 1.4 },
      { type: 'runner', count: 4, interval: 0.58, hp: 80, speed: 142, reward: 3, delayBefore: 0.9 },
    ],
  },
  // Wave 9: Slightly harder than Wave 8, still well spaced
  {
    waveNumber: 9,
    clearBonus: 26,
    groups: [
      { type: 'big_robber', count: 1, interval: 1.0, hp: 980, speed: 46, reward: 13 },
      { type: 'pickpocket', count: 6, interval: 0.6, hp: 102, speed: 88, reward: 3, delayBefore: 1.1 },
      { type: 'runner', count: 5, interval: 0.54, hp: 86, speed: 143, reward: 3, delayBefore: 1.3 },
      { type: 'cart_thief', count: 2, interval: 1.35, hp: 320, speed: 68, reward: 8, delayBefore: 1.3 },
      { type: 'pickpocket', count: 5, interval: 0.6, hp: 106, speed: 89, reward: 3, delayBefore: 1.1 },
      { type: 'runner', count: 5, interval: 0.52, hp: 88, speed: 144, reward: 3, delayBefore: 1.0 },
    ],
  },
  // Wave 10: Two separated Big Robbers + spaced squads
  {
    waveNumber: 10,
    clearBonus: 30,
    groups: [
      { type: 'big_robber', count: 1, interval: 1.0, hp: 1080, speed: 47, reward: 14 },
      { type: 'runner', count: 5, interval: 0.52, hp: 94, speed: 146, reward: 3, delayBefore: 1.1 },
      { type: 'cart_thief', count: 2, interval: 1.3, hp: 355, speed: 69, reward: 8, delayBefore: 1.4 },
      { type: 'pickpocket', count: 9, interval: 0.54, hp: 114, speed: 90, reward: 3, delayBefore: 1.0 },
      { type: 'big_robber', count: 1, interval: 1.0, hp: 1120, speed: 47, reward: 14, delayBefore: 1.6 },
      { type: 'runner', count: 5, interval: 0.5, hp: 96, speed: 147, reward: 3, delayBefore: 1.0 },
    ],
  },
  // Wave 11
  {
    waveNumber: 11,
    clearBonus: 34,
    groups: [
      { type: 'cart_thief', count: 2, interval: 1.2, hp: 390, speed: 70, reward: 8 },
      { type: 'runner', count: 6, interval: 0.48, hp: 106, speed: 148, reward: 3, delayBefore: 1.1 },
      { type: 'big_robber', count: 1, interval: 1.0, hp: 1260, speed: 48, reward: 15, delayBefore: 1.4 },
      { type: 'pickpocket', count: 10, interval: 0.5, hp: 128, speed: 92, reward: 3, delayBefore: 1.1 },
      { type: 'big_robber', count: 1, interval: 1.0, hp: 1280, speed: 48, reward: 15, delayBefore: 1.5 },
      { type: 'runner', count: 6, interval: 0.48, hp: 110, speed: 150, reward: 3, delayBefore: 1.0 },
    ],
  },
  // Wave 12
  {
    waveNumber: 12,
    clearBonus: 38,
    groups: [
      { type: 'big_robber', count: 2, interval: 2.2, hp: 1420, speed: 48, reward: 16 },
      { type: 'runner', count: 7, interval: 0.45, hp: 120, speed: 152, reward: 3, delayBefore: 1.3 },
      { type: 'cart_thief', count: 3, interval: 1.15, hp: 440, speed: 71, reward: 9, delayBefore: 1.2 },
      { type: 'pickpocket', count: 12, interval: 0.46, hp: 142, speed: 94, reward: 3, delayBefore: 1.1 },
      { type: 'runner', count: 6, interval: 0.44, hp: 124, speed: 152, reward: 3, delayBefore: 1.1 },
    ],
  },
  // Wave 13
  {
    waveNumber: 13,
    clearBonus: 42,
    groups: [
      { type: 'cart_thief', count: 2, interval: 1.1, hp: 500, speed: 72, reward: 9 },
      { type: 'runner', count: 8, interval: 0.42, hp: 136, speed: 154, reward: 4, delayBefore: 1.1 },
      { type: 'big_robber', count: 2, interval: 2.0, hp: 1620, speed: 49, reward: 17, delayBefore: 1.4 },
      { type: 'pickpocket', count: 12, interval: 0.44, hp: 158, speed: 96, reward: 3, delayBefore: 1.1 },
      { type: 'cart_thief', count: 2, interval: 1.1, hp: 520, speed: 72, reward: 9, delayBefore: 1.3 },
    ],
  },
  // Wave 14
  {
    waveNumber: 14,
    clearBonus: 46,
    groups: [
      { type: 'big_robber', count: 2, interval: 1.9, hp: 1850, speed: 50, reward: 18 },
      { type: 'runner', count: 8, interval: 0.4, hp: 150, speed: 157, reward: 4, delayBefore: 1.2 },
      { type: 'cart_thief', count: 3, interval: 1.05, hp: 580, speed: 74, reward: 10, delayBefore: 1.2 },
      { type: 'big_robber', count: 1, interval: 1.0, hp: 1920, speed: 50, reward: 18, delayBefore: 1.5 },
      { type: 'runner', count: 8, interval: 0.38, hp: 155, speed: 158, reward: 4, delayBefore: 1.0 },
    ],
  },
  // Wave 15: Final Wave with spaced escort and Giant Robber Boss
  {
    waveNumber: 15,
    clearBonus: 60,
    groups: [
      { type: 'big_robber', count: 2, interval: 1.9, hp: 2050, speed: 50, reward: 19 },
      { type: 'runner', count: 8, interval: 0.4, hp: 168, speed: 160, reward: 4, delayBefore: 1.2 },
      { type: 'cart_thief', count: 3, interval: 1.05, hp: 650, speed: 75, reward: 11, delayBefore: 1.2 },
      { type: 'boss_robber', count: 1, interval: 1.0, hp: 4200, speed: 37, reward: 45, delayBefore: 1.6 },
      { type: 'runner', count: 6, interval: 0.4, hp: 172, speed: 160, reward: 4, delayBefore: 1.3 },
    ],
  },
];
