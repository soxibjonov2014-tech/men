import { CarSkin } from './types';

export const SKINS: CarSkin[] = [
  { id: 'classic-red', name: 'Classic Red', color: '#ef4444', price: 0, speed: 5, driftFactor: 0.1 },
  { id: 'neon-blue', name: 'Neon Blue', color: '#3b82f6', price: 50, speed: 6, driftFactor: 0.12 },
  { id: 'emerald-drift', name: 'Emerald', color: '#10b981', price: 150, speed: 7, driftFactor: 0.15 },
  { id: 'phantom-purple', name: 'Phantom', color: '#a855f7', price: 400, speed: 8, driftFactor: 0.2 },
  { id: 'golden-beast', name: 'Gold', color: '#f59e0b', price: 1000, speed: 9, driftFactor: 0.25 },
];

export const GAME_CONFIG = {
  COIN_SPAWN_RATE: 2000,
  DAY_NIGHT_DURATION: 15000,
  MAX_COINS: 10,
  INITIAL_HEALTH: 100,
  WALL_DAMAGE: 10,
  POLICE_SPEED_RATIO: 0.8,
  DANGER_SPAWN_RATE: 3000,
  UPGRADE_BASE_COST: 100,
};

export const LEVEL_REQUIREMENTS = Array.from({ length: 20 }, (_, i) => (i + 1) * 500);
