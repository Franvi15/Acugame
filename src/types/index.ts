// ── Enums / Literal Types ──────────────────────────────────────────────────

export type MonsterType =
  | 'fire' | 'water' | 'earth' | 'wind'
  | 'shadow' | 'cosmic' | 'lightning' | 'crystal';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type AetherSign =
  | 'Emberstrike' | 'Tideborn' | 'Stoneheart' | 'Skydancer'
  | 'Voidseeker' | 'Starborn' | 'Thunderclaw' | 'Crystalveil'
  | 'Moonwhisper' | 'Sunbrand' | 'Shadowmeld' | 'Frostweave';

export type StatusEffect =
  | 'burn' | 'poison' | 'sleep' | 'stun' | 'freeze' | 'confuse' | null;

export type MoveCategory = 'physical' | 'special' | 'status';

export type StatKey = 'atk' | 'def' | 'spd' | 'spc';

// ── Move System ────────────────────────────────────────────────────────────

export interface MoveEffect {
  kind: 'status' | 'statChange' | 'heal' | 'drain';
  /** Who gets the status / stat change (default: enemy) */
  target?: 'self' | 'enemy';
  status?: StatusEffect;
  stat?: StatKey;
  stages?: number;       // -3 to +3
  chance: number;        // 0–1
  /** For heal/drain: fixed HP restored (heal) or % of damage drained */
  amount?: number;
}

export interface MoveBase {
  id: number;
  name: string;
  type: MonsterType;
  category: MoveCategory;
  power: number;    // 0 for status moves
  accuracy: number; // 0–100
  pp: number;
  priority: number; // +1 = always first, 0 = normal, -1 = always last
  effect: MoveEffect | null;
  desc: string;
}

// Instance of a move on a live monster (tracks remaining PP)
export interface MoveInstance extends MoveBase {
  currentPP: number;
}

// ── Monster System ─────────────────────────────────────────────────────────

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
  spc: number; // special attack
}

export interface MonsterBase {
  id: number;
  name: string;
  type: MonsterType;
  sign: AetherSign;
  rarity: Rarity;
  island: number;   // 0 = Verdania, 1 = Ignaroth, 2 = Celestara
  stats: BaseStats;
  moveIds: [number, number, number, number];
  passive: string;
  passiveDesc: string;
  catchRate: number;  // 1–255 (255 = easiest)
  evolves: number | null;  // target monster id
  evolveLv: number | null;
  desc: string;
  shape: string;
  color1: string;
  color2: string;
}

// Live instance in party / caught list
export interface MonsterInstance {
  baseId: number;
  instanceId: string;       // uuid
  nickname: string | null;
  level: number;
  xp: number;
  xpNeeded: number;
  currentHp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  spc: number;
  bond: number;             // 0–100
  moves: MoveInstance[];    // 4 moves with current PP
  status: StatusEffect;
  sleepTurns: number;
  evolved: boolean;
  // Battle-only (not persisted)
  statStages?: { atk: number; def: number; spd: number; spc: number };
  starPower?: number;       // 0–100
}

// ── Item System ────────────────────────────────────────────────────────────

export type ItemKey =
  | 'basicOrb' | 'starOrb' | 'cosmicOrb' | 'nebulaOrb'
  | 'potion' | 'superPotion' | 'fullHeal'
  | 'moonFruit' | 'evoStone';

export interface ItemDef {
  key: ItemKey;
  name: string;
  icon: string;
  desc: string;
  cost: number;
  usable: boolean; // can be used from inventory on a monster
}

// ── Achievement System ─────────────────────────────────────────────────────

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string;
  condition: (state: GameSave) => boolean;
}

// ── Game Save (persisted to localStorage) ──────────────────────────────────

export interface Inventory {
  basicOrb: number;
  starOrb: number;
  cosmicOrb: number;
  nebulaOrb: number;
  potion: number;
  superPotion: number;
  fullHeal: number;
  moonFruit: number;
  evoStone: number;
}

export interface IslandProgress {
  /** 0 = locked, 1 = unlocked, 2 = completed */
  nodes: number[];
}

export interface GameSave {
  version: number;
  playerName: string;
  trainerLevel: number;
  gold: number;
  wins: number;
  losses: number;
  currentIsland: number;
  party: MonsterInstance[];        // active battle team (max 3)
  caught: MonsterInstance[];       // full dex collection
  activeMonIdx: number;            // which party slot is lead
  inventory: Inventory;
  islandProgress: IslandProgress[];
  unlockedAchievements: string[];
  dailyBonusClaimed: string;       // ISO date string
}

// ── Battle State ───────────────────────────────────────────────────────────

export type BattlePhase =
  | 'start' | 'playerTurn' | 'enemyTurn' | 'catch' | 'switching'
  | 'animating' | 'win' | 'lose' | 'escaped' | 'caught';

export interface BattleState {
  phase: BattlePhase;
  islandIdx: number;
  levelNum: number;
  isBoss: boolean;
  enemy: MonsterInstance;
  playerMon: MonsterInstance;
  playerParty: MonsterInstance[];
  activePartyIdx: number;
  log: string[];
  turnCount: number;
}

// ── Scene Events (Phaser EventEmitter keys) ────────────────────────────────

export const EV = {
  OPEN_BATTLE:  'openBattle',
  BATTLE_END:   'battleEnd',
  UPDATE_HUD:   'updateHud',
  SHOW_NOTIF:   'showNotif',
  SHOW_POPUP:   'showPopup',
  OPEN_PANEL:   'openPanel',
  CLOSE_PANEL:  'closePanel',
  SHOW_MAP:     'showMap',
  SAVE:         'save',
} as const;
