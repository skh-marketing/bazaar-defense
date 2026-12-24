import { WaveDefinition } from './types';

export const TOTAL_WAVES = 15;

// Balanced progression for one-tap manual fire:
// - Waves 1-3: fewer, slower enemies so new players can learn comfortably
// - Higher kill rewards so players can afford a new shop by end of Wave 2
// - Waves 4-7: gradual increase in enemy count, speed, and health
// - Waves 8-14: genuinely challenging mixed assaults
// - Wave 15: toughest finale with Big Robbers, fast swarms, and Boss Robber
export const WAVES: WaveDefinition[] = [
  // Wave 1: 6 Pickpockets (1 Chai shot) + 1 Runner (2 Chai shots) — slow & forgiving
  {
    waveNumber: 1,
    clearBonus: 16,
    groups: [
      { type: 'pickpocket', count: 6, interval: 1.35, hp: 24, speed: 42, reward: 6 },
      { type: 'runner', count: 1, interval: 1.1, hp: 40, speed: 68, reward: 9, delayBefore: 1.1 },
    ],
  },
  // Wave 2: Gentle step up; by end of Wave 2 player has earned ~147 extra coins (enough for any new shop)
  {
    waveNumber: 2,
    clearBonus: 20,
    groups: [
      { type: 'pickpocket', count: 6, interval: 1.2, hp: 24, speed: 45, reward: 6 },
      { type: 'runner', count: 2, interval: 1.2, hp: 42, speed: 72, reward: 9, delayBefore: 1.0 },
      { type: 'pickpocket', count: 2, interval: 1.15, hp: 25, speed: 46, reward: 6, delayBefore: 0.9 },
    ],
  },
  // Wave 3: Still approachable, introduces 1 slow Cart Thief
  {
    waveNumber: 3,
    clearBonus: 24,
    groups: [
      { type: 'pickpocket', count: 7, interval: 1.05, hp: 30, speed: 50, reward: 6 },
      { type: 'runner', count: 3, interval: 1.0, hp: 46, speed: 78, reward: 9, delayBefore: 0.85 },
      { type: 'cart_thief', count: 1, interval: 1.0, hp: 110, speed: 40, reward: 16, delayBefore: 1.0 },
    ],
  },
  // Wave 4: Gradual ramp begins
  {
    waveNumber: 4,
    clearBonus: 26,
    groups: [
      { type: 'runner', count: 5, interval: 0.78, hp: 52, speed: 92, reward: 8 },
      { type: 'pickpocket', count: 7, interval: 0.76, hp: 40, speed: 58, reward: 6, delayBefore: 0.7 },
      { type: 'cart_thief', count: 1, interval: 1.2, hp: 155, speed: 48, reward: 15, delayBefore: 0.75 },
      { type: 'runner', count: 4, interval: 0.74, hp: 54, speed: 96, reward: 8, delayBefore: 0.7 },
    ],
  },
  // Wave 5: First Big Robber (manageable with steady tapping + newly built shops)
  {
    waveNumber: 5,
    clearBonus: 30,
    groups: [
      { type: 'big_robber', count: 1, interval: 1.0, hp: 520, speed: 38, reward: 26 },
      { type: 'pickpocket', count: 8, interval: 0.72, hp: 50, speed: 64, reward: 6, delayBefore: 1.2 },
      { type: 'runner', count: 5, interval: 0.68, hp: 56, speed: 106, reward: 8, delayBefore: 0.85 },
      { type: 'cart_thief', count: 2, interval: 1.5, hp: 185, speed: 52, reward: 15, delayBefore: 0.9 },
    ],
  },
  // Wave 6: Smooth increase in count & speed
  {
    waveNumber: 6,
    clearBonus: 32,
    groups: [
      { type: 'cart_thief', count: 2, interval: 1.25, hp: 220, speed: 56, reward: 15 },
      { type: 'runner', count: 5, interval: 0.6, hp: 64, speed: 116, reward: 8, delayBefore: 0.7 },
      { type: 'pickpocket', count: 9, interval: 0.6, hp: 62, speed: 72, reward: 6, delayBefore: 0.7 },
      { type: 'cart_thief', count: 1, interval: 1.0, hp: 230, speed: 58, reward: 15, delayBefore: 0.85 },
      { type: 'runner', count: 4, interval: 0.58, hp: 66, speed: 120, reward: 8, delayBefore: 0.7 },
    ],
  },
  // Wave 7: Preparing for Wave 8's challenge
  {
    waveNumber: 7,
    clearBonus: 34,
    groups: [
      { type: 'big_robber', count: 1, interval: 1.0, hp: 720, speed: 42, reward: 28 },
      { type: 'runner', count: 6, interval: 0.54, hp: 72, speed: 126, reward: 8, delayBefore: 0.85 },
      { type: 'cart_thief', count: 2, interval: 1.25, hp: 265, speed: 62, reward: 16, delayBefore: 0.8 },
      { type: 'pickpocket', count: 10, interval: 0.54, hp: 78, speed: 80, reward: 6, delayBefore: 0.75 },
      { type: 'runner', count: 5, interval: 0.5, hp: 76, speed: 130, reward: 8, delayBefore: 0.75 },
    ],
  },
  // Wave 8: Real challenge starts here — fast & tough mixed squads
  {
    waveNumber: 8,
    clearBonus: 38,
    groups: [
      { type: 'cart_thief', count: 2, interval: 1.1, hp: 310, speed: 66, reward: 16 },
      { type: 'runner', count: 6, interval: 0.48, hp: 88, speed: 138, reward: 8, delayBefore: 0.65 },
      { type: 'big_robber', count: 1, interval: 1.0, hp: 980, speed: 46, reward: 30, delayBefore: 0.9 },
      { type: 'pickpocket', count: 10, interval: 0.48, hp: 96, speed: 88, reward: 7, delayBefore: 0.75 },
      { type: 'cart_thief', count: 2, interval: 1.1, hp: 325, speed: 68, reward: 16, delayBefore: 0.8 },
      { type: 'runner', count: 5, interval: 0.46, hp: 92, speed: 142, reward: 8, delayBefore: 0.65 },
    ],
  },
  // Wave 9: Tougher armor & brisk pace
  {
    waveNumber: 9,
    clearBonus: 42,
    groups: [
      { type: 'big_robber', count: 1, interval: 1.0, hp: 1180, speed: 48, reward: 32 },
      { type: 'pickpocket', count: 8, interval: 0.46, hp: 112, speed: 92, reward: 7, delayBefore: 0.8 },
      { type: 'runner', count: 7, interval: 0.42, hp: 104, speed: 146, reward: 8, delayBefore: 0.75 },
      { type: 'cart_thief', count: 3, interval: 1.05, hp: 365, speed: 70, reward: 17, delayBefore: 0.8 },
      { type: 'pickpocket', count: 8, interval: 0.44, hp: 118, speed: 94, reward: 7, delayBefore: 0.7 },
      { type: 'runner', count: 6, interval: 0.42, hp: 108, speed: 148, reward: 8, delayBefore: 0.65 },
    ],
  },
  // Wave 10: Two Big Robbers with fast escorts
  {
    waveNumber: 10,
    clearBonus: 46,
    groups: [
      { type: 'big_robber', count: 1, interval: 1.0, hp: 1320, speed: 49, reward: 34 },
      { type: 'runner', count: 7, interval: 0.4, hp: 118, speed: 150, reward: 8, delayBefore: 0.75 },
      { type: 'cart_thief', count: 3, interval: 1.0, hp: 410, speed: 72, reward: 18, delayBefore: 0.85 },
      { type: 'pickpocket', count: 10, interval: 0.42, hp: 132, speed: 96, reward: 7, delayBefore: 0.7 },
      { type: 'big_robber', count: 1, interval: 1.0, hp: 1380, speed: 49, reward: 34, delayBefore: 1.0 },
      { type: 'runner', count: 7, interval: 0.38, hp: 122, speed: 152, reward: 8, delayBefore: 0.65 },
    ],
  },
  // Wave 11: Heavy dual-threat push
  {
    waveNumber: 11,
    clearBonus: 50,
    groups: [
      { type: 'cart_thief', count: 3, interval: 0.95, hp: 460, speed: 74, reward: 18 },
      { type: 'runner', count: 8, interval: 0.38, hp: 132, speed: 154, reward: 8, delayBefore: 0.7 },
      { type: 'big_robber', count: 1, interval: 1.0, hp: 1550, speed: 50, reward: 36, delayBefore: 0.9 },
      { type: 'pickpocket', count: 12, interval: 0.4, hp: 148, speed: 98, reward: 7, delayBefore: 0.7 },
      { type: 'big_robber', count: 1, interval: 1.0, hp: 1600, speed: 50, reward: 36, delayBefore: 1.0 },
      { type: 'runner', count: 8, interval: 0.36, hp: 136, speed: 156, reward: 8, delayBefore: 0.65 },
    ],
  },
  // Wave 12: Armored convoy & fast flankers
  {
    waveNumber: 12,
    clearBonus: 54,
    groups: [
      { type: 'big_robber', count: 2, interval: 1.8, hp: 1780, speed: 51, reward: 38 },
      { type: 'runner', count: 9, interval: 0.36, hp: 148, speed: 158, reward: 9, delayBefore: 0.8 },
      { type: 'cart_thief', count: 4, interval: 0.95, hp: 520, speed: 76, reward: 19, delayBefore: 0.75 },
      { type: 'pickpocket', count: 14, interval: 0.36, hp: 165, speed: 100, reward: 8, delayBefore: 0.7 },
      { type: 'runner', count: 8, interval: 0.34, hp: 154, speed: 160, reward: 9, delayBefore: 0.65 },
    ],
  },
  // Wave 13: Three Big Robbers & dense swarms
  {
    waveNumber: 13,
    clearBonus: 60,
    groups: [
      { type: 'cart_thief', count: 3, interval: 0.9, hp: 590, speed: 78, reward: 20 },
      { type: 'runner', count: 10, interval: 0.34, hp: 166, speed: 162, reward: 9, delayBefore: 0.7 },
      { type: 'big_robber', count: 3, interval: 1.65, hp: 2000, speed: 52, reward: 40, delayBefore: 0.85 },
      { type: 'pickpocket', count: 15, interval: 0.34, hp: 185, speed: 102, reward: 8, delayBefore: 0.65 },
      { type: 'cart_thief', count: 3, interval: 0.9, hp: 610, speed: 78, reward: 20, delayBefore: 0.75 },
    ],
  },
  // Wave 14: Near-boss onslaught (HP and speed reduced by 15%)
  {
    waveNumber: 14,
    clearBonus: 68,
    groups: [
      { type: 'big_robber', count: 2, interval: 1.55, hp: 1913, speed: 45, reward: 42 },
      { type: 'runner', count: 11, interval: 0.32, hp: 155, speed: 141, reward: 9, delayBefore: 0.7 },
      { type: 'cart_thief', count: 4, interval: 0.85, hp: 561, speed: 68, reward: 21, delayBefore: 0.75 },
      { type: 'big_robber', count: 2, interval: 1.5, hp: 1998, speed: 45, reward: 42, delayBefore: 0.85 },
      { type: 'runner', count: 10, interval: 0.3, hp: 160, speed: 143, reward: 9, delayBefore: 0.6 },
    ],
  },
  // Wave 15: Hardest final wave — Big Robbers, fast swarms, heavy carts & Boss Robber
  {
    waveNumber: 15,
    clearBonus: 90,
    groups: [
      { type: 'big_robber', count: 3, interval: 1.5, hp: 2500, speed: 54, reward: 44 },
      { type: 'runner', count: 11, interval: 0.3, hp: 205, speed: 170, reward: 10, delayBefore: 0.7 },
      { type: 'cart_thief', count: 4, interval: 0.82, hp: 740, speed: 82, reward: 22, delayBefore: 0.75 },
      { type: 'boss_robber', count: 1, interval: 1.0, hp: 5400, speed: 40, reward: 90, delayBefore: 1.1 },
      { type: 'runner', count: 10, interval: 0.28, hp: 215, speed: 175, reward: 10, delayBefore: 0.75 },
    ],
  },
];
