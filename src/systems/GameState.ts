import type { GameSave, MonsterInstance, ItemKey } from '@/types';
import { defaultSave, saveGame, loadGame } from './SaveSystem';
import { MONSTERS_BY_ID, getMonsterById } from '@/data/monsters';
import { getMoveById } from '@/data/moves';
import { ACHIEVEMENTS } from '@/data/achievements';
import { nanoid } from '../utils/nanoid';

// ── Singleton game-state -------------------------------------------------

let _state: GameSave = defaultSave();

export const GameState = {

  // ── Access ──────────────────────────────────────────────────────────────

  get(): GameSave { return _state; },

  // ── Init ────────────────────────────────────────────────────────────────

  newGame(playerName: string): void {
    _state = defaultSave(playerName);
    // Starter monster: Fernling (id 0) at level 1
    const starter = GameState.createInstance(0, 1);
    _state.party.push(starter);
    _state.caught.push(starter);
    saveGame(_state);
  },

  loadOrNew(playerName = 'Trainer'): boolean {
    const loaded = loadGame();
    if (loaded) { _state = loaded; return true; }
    GameState.newGame(playerName);
    return false;
  },

  save(): void { saveGame(_state); },

  // ── Monster factory ─────────────────────────────────────────────────────

  createInstance(baseId: number, level: number): MonsterInstance {
    const base = getMonsterById(baseId);
    const scale = 1 + (level - 1) * 0.08;

    const maxHp  = Math.floor(base.stats.hp  * scale);
    const atk    = Math.floor(base.stats.atk * scale);
    const def    = Math.floor(base.stats.def * scale);
    const spd    = Math.floor(base.stats.spd * scale);
    const spc    = Math.floor(base.stats.spc * scale);

    const moves = base.moveIds.map(id => {
      const m = getMoveById(id);
      return { ...m, currentPP: m.pp };
    });

    return {
      baseId,
      instanceId:  nanoid(),
      nickname:    null,
      level,
      xp:          0,
      xpNeeded:    level * 30 + 50,
      currentHp:   maxHp,
      maxHp,
      atk, def, spd, spc,
      bond:        0,
      moves,
      status:      null,
      sleepTurns:  0,
      evolved:     false,
    };
  },

  // ── Scaled instance for wild encounter ─────────────────────────────────

  createWild(baseId: number, levelNum: number): MonsterInstance {
    const level = Math.max(1, levelNum + Math.floor(Math.random() * 3) - 1);
    return GameState.createInstance(baseId, level);
  },

  // ── Party / Caught helpers ───────────────────────────────────────────────

  addCaught(inst: MonsterInstance): void {
    _state.caught.push(inst);
    if (_state.party.length < 3) {
      _state.party.push(inst);
    }
    GameState.save();
  },

  getParty(): MonsterInstance[] { return _state.party; },

  getLead(): MonsterInstance | null {
    return _state.party[_state.activeMonIdx] ?? _state.party[0] ?? null;
  },

  setLead(instanceId: string): void {
    const idx = _state.party.findIndex(m => m.instanceId === instanceId);
    if (idx >= 0) _state.activeMonIdx = idx;
  },

  addToParty(instanceId: string): boolean {
    if (_state.party.length >= 3) return false;
    const mon = _state.caught.find(m => m.instanceId === instanceId);
    if (!mon || _state.party.includes(mon)) return false;
    _state.party.push(mon);
    return true;
  },

  removeFromParty(instanceId: string): void {
    _state.party = _state.party.filter(m => m.instanceId !== instanceId);
    _state.activeMonIdx = 0;
  },

  // ── Inventory ───────────────────────────────────────────────────────────

  hasItem(key: ItemKey): boolean {
    return (_state.inventory[key] ?? 0) > 0;
  },

  useItem(key: ItemKey): void {
    if (_state.inventory[key] > 0) _state.inventory[key]--;
  },

  addItem(key: ItemKey, qty = 1): void {
    _state.inventory[key] = (_state.inventory[key] ?? 0) + qty;
  },

  buyItem(key: ItemKey, cost: number): boolean {
    if (_state.gold < cost) return false;
    _state.gold -= cost;
    GameState.addItem(key);
    GameState.save();
    return true;
  },

  // ── Progress ────────────────────────────────────────────────────────────

  completeLevel(islandIdx: number, levelNum: number): void {
    const prog = _state.islandProgress[islandIdx];
    if (!prog) return;
    prog.nodes[levelNum] = 2;
    const next = levelNum + 1;
    if (next < prog.nodes.length && prog.nodes[next] === 0) prog.nodes[next] = 1;
    // Unlock next island
    if (islandIdx === 0 && prog.nodes.filter(n => n === 2).length >= 10) {
      if (_state.islandProgress[1]) _state.islandProgress[1].nodes[0] = 1;
    }
    if (islandIdx === 1 && prog.nodes.filter(n => n === 2).length >= 10) {
      if (_state.islandProgress[2]) _state.islandProgress[2].nodes[0] = 1;
    }
    GameState.save();
  },

  // ── XP & Level ──────────────────────────────────────────────────────────

  grantXP(inst: MonsterInstance, amount: number): { leveled: boolean; evolved: boolean } {
    inst.xp += amount;
    let leveled  = false;
    let evolved  = false;

    while (inst.xp >= inst.xpNeeded) {
      inst.xp     -= inst.xpNeeded;
      inst.level  += 1;
      inst.xpNeeded = inst.level * 30 + 50;
      leveled       = true;

      // Recalculate stats
      const base  = getMonsterById(inst.baseId);
      const scale = 1 + (inst.level - 1) * 0.08;
      inst.maxHp  = Math.floor(base.stats.hp  * scale);
      inst.atk    = Math.floor(base.stats.atk * scale);
      inst.def    = Math.floor(base.stats.def * scale);
      inst.spd    = Math.floor(base.stats.spd * scale);
      inst.spc    = Math.floor(base.stats.spc * scale);
      inst.currentHp = Math.min(inst.currentHp + Math.floor(inst.maxHp * 0.2), inst.maxHp);

      // Check evolution
      if (!inst.evolved && base.evolves !== null && base.evolveLv !== null && inst.level >= base.evolveLv) {
        evolved = true;
      }
    }

    // Bond gain from battle
    inst.bond = Math.min(100, inst.bond + 2);

    return { leveled, evolved };
  },

  evolve(inst: MonsterInstance): MonsterInstance | null {
    const base = getMonsterById(inst.baseId);
    if (base.evolves === null) return null;

    const evoBase = MONSTERS_BY_ID.get(base.evolves);
    if (!evoBase) return null;

    const scale   = 1 + (inst.level - 1) * 0.08;
    inst.baseId   = evoBase.id;
    inst.evolved  = true;
    inst.maxHp    = Math.floor(evoBase.stats.hp  * scale);
    inst.atk      = Math.floor(evoBase.stats.atk * scale);
    inst.def      = Math.floor(evoBase.stats.def * scale);
    inst.spd      = Math.floor(evoBase.stats.spd * scale);
    inst.spc      = Math.floor(evoBase.stats.spc * scale);
    inst.currentHp = Math.min(inst.currentHp, inst.maxHp);
    inst.moves    = evoBase.moveIds.map(id => {
      const m = getMoveById(id);
      return { ...m, currentPP: m.pp };
    });

    GameState.save();
    return inst;
  },

  // ── Achievements ────────────────────────────────────────────────────────

  checkAchievements(): string[] {
    const newUnlocks: string[] = [];
    for (const ach of ACHIEVEMENTS) {
      if (!_state.unlockedAchievements.includes(ach.id) && ach.condition(_state)) {
        _state.unlockedAchievements.push(ach.id);
        newUnlocks.push(ach.id);
      }
    }
    if (newUnlocks.length) GameState.save();
    return newUnlocks;
  },

  // ── Trainer level ───────────────────────────────────────────────────────

  recalcTrainerLevel(): void {
    _state.trainerLevel = 1 + Math.floor(_state.wins / 5) + Math.floor(_state.caught.length / 3);
  },

  // ── Daily bonus ─────────────────────────────────────────────────────────

  claimDailyBonus(): { claimed: boolean; gold: number } {
    const today = new Date().toISOString().slice(0, 10);
    if (_state.dailyBonusClaimed === today) return { claimed: false, gold: 0 };
    const gold = 100 + _state.trainerLevel * 20;
    _state.gold += gold;
    _state.dailyBonusClaimed = today;
    GameState.save();
    return { claimed: true, gold };
  },
};
