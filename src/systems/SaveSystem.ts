import type { GameSave, Inventory, IslandProgress } from '@/types';

const SAVE_KEY = 'aetheria_save';
const VERSION  = 1;

export function defaultSave(playerName = 'Trainer'): GameSave {
  const nodes20 = Array(20).fill(0) as number[];
  nodes20[0] = 1; // first node unlocked

  return {
    version: VERSION,
    playerName,
    trainerLevel: 1,
    gold: 500,
    wins: 0,
    losses: 0,
    currentIsland: 0,
    party: [],
    caught: [],
    activeMonIdx: 0,
    inventory: {
      basicOrb: 10,
      starOrb: 3,
      cosmicOrb: 1,
      nebulaOrb: 0,
      potion: 5,
      superPotion: 2,
      fullHeal: 1,
      moonFruit: 0,
      evoStone: 0,
    } satisfies Inventory,
    islandProgress: [
      { nodes: [...nodes20] },
      { nodes: Array(20).fill(0) },
      { nodes: Array(20).fill(0) },
    ] satisfies IslandProgress[],
    unlockedAchievements: [],
    dailyBonusClaimed: '',
  };
}

export function saveGame(state: GameSave): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    console.warn('Save failed — localStorage may be full.');
  }
}

export function loadGame(): GameSave | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameSave;
    if (parsed.version !== VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function deleteSave(): void {
  localStorage.removeItem(SAVE_KEY);
}

export function hasSave(): boolean {
  return localStorage.getItem(SAVE_KEY) !== null;
}
