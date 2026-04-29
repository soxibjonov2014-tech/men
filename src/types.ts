export interface CarSkin {
  id: string;
  name: string;
  color: string;
  price: number;
  speed: number;
  driftFactor: number;
}

export interface UpgradeState {
  engine: number; // Speed multiplier
  battery: number; // Health or drift efficiency
}

export type GameStatus = 'START' | 'PLAYING' | 'GAMEOVER';

export interface GameState {
  coins: number;
  unlockedSkins: string[];
  currentSkinId: string;
  isNight: boolean;
  highScore: number;
  health: number;
  level: number;
  status: GameStatus;
  upgrades: UpgradeState;
}

export type Point = { x: number; y: number };
