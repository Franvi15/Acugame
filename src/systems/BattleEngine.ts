import type {
  MonsterInstance, MoveInstance, BattleState, StatusEffect, StatKey,
} from '@/types';
import { getTypeMultiplier, getEffectivenessLabel } from './TypeChart';
import { getMonsterById } from '@/data/monsters';

// ── Stat stage multipliers (−3 … +3) ──────────────────────────────────────
const STAGE_MULT = [0.5, 0.67, 0.75, 1.0, 1.33, 1.5, 2.0];
function stageMult(stage: number): number {
  return STAGE_MULT[Math.max(0, Math.min(6, stage + 3))];
}

function getStatStage(mon: MonsterInstance, stat: StatKey): number {
  return mon.statStages?.[stat] ?? 0;
}

function applyStatStage(mon: MonsterInstance, stat: StatKey, delta: number): void {
  if (!mon.statStages) mon.statStages = { atk: 0, def: 0, spd: 0, spc: 0 };
  mon.statStages[stat] = Math.max(-3, Math.min(3, mon.statStages[stat] + delta));
}

// ── Core stat getters with stage multiplier ───────────────────────────────
function effectiveAtk(mon: MonsterInstance, useSpecial: boolean): number {
  const raw = useSpecial ? mon.spc : mon.atk;
  const key: StatKey = useSpecial ? 'spc' : 'atk';
  return Math.floor(raw * stageMult(getStatStage(mon, key)));
}
function effectiveDef(mon: MonsterInstance, useSpecial: boolean): number {
  const raw = mon.def;
  return Math.floor(raw * stageMult(getStatStage(mon, 'def')));
}
function effectiveSpd(mon: MonsterInstance): number {
  return Math.floor(mon.spd * stageMult(getStatStage(mon, 'spd')));
}

// ── Damage formula ────────────────────────────────────────────────────────
export function calcDamage(
  attacker: MonsterInstance,
  defender: MonsterInstance,
  move: MoveInstance,
): { damage: number; typeMult: number; isCrit: boolean } {
  if (move.power === 0) return { damage: 0, typeMult: 1, isCrit: false };

  const isSpecial = move.category === 'special';
  const atk       = effectiveAtk(attacker, isSpecial);
  const def       = effectiveDef(defender, isSpecial);

  const base      = getMonsterById(attacker.baseId);
  const typeMult  = getTypeMultiplier(move.type, getMonsterById(defender.baseId).type);

  // Passive: Overgrow / Dragon Heart etc. applied externally via event
  const isCrit    = Math.random() < 0.0625; // 6.25% crit
  const critMult  = isCrit ? 1.5 : 1.0;
  const randMult  = 0.85 + Math.random() * 0.15;

  // Burn halves physical attack
  const burnPenalty = attacker.status === 'burn' && !isSpecial ? 0.5 : 1.0;

  const raw = ((attacker.level * 2 / 5 + 2) * move.power * (atk / Math.max(1, def)) / 50 + 2)
              * typeMult * critMult * randMult * burnPenalty;

  return { damage: Math.max(1, Math.floor(raw)), typeMult, isCrit };
}

// ── Catch probability ─────────────────────────────────────────────────────
export function calcCatchRate(
  enemy: MonsterInstance,
  orbMult: number,
): number {
  const base = getMonsterById(enemy.baseId);
  const hpFactor = 1 - (enemy.currentHp / enemy.maxHp) * 0.6;
  const raw  = (base.catchRate / 255) * orbMult * hpFactor + (base.catchRate / 255) * 0.3;
  return Math.min(0.97, raw);
}

// ── Status application ────────────────────────────────────────────────────
export function applyStatus(mon: MonsterInstance, status: StatusEffect): boolean {
  if (mon.status !== null) return false; // already has a status
  if (status === 'freeze' && mon.status === 'burn') return false;
  mon.status = status;
  if (status === 'sleep') mon.sleepTurns = 1 + Math.floor(Math.random() * 3);
  return true;
}

// ── End-of-turn status tick ───────────────────────────────────────────────
export function tickStatus(mon: MonsterInstance): { msg: string; fainted: boolean } {
  let msg = '';
  if (mon.status === 'burn') {
    const dmg = Math.max(1, Math.floor(mon.maxHp * 0.08));
    mon.currentHp = Math.max(0, mon.currentHp - dmg);
    msg = `🔥 ${_name(mon)} is hurt by its burn! (${dmg} dmg)`;
  } else if (mon.status === 'poison') {
    const dmg = Math.max(1, Math.floor(mon.maxHp * 0.06));
    mon.currentHp = Math.max(0, mon.currentHp - dmg);
    msg = `☠️ ${_name(mon)} is hurt by poison! (${dmg} dmg)`;
  } else if (mon.status === 'sleep') {
    mon.sleepTurns = Math.max(0, mon.sleepTurns - 1);
    if (mon.sleepTurns === 0) {
      mon.status = null;
      msg = `💤 ${_name(mon)} woke up!`;
    }
  }
  return { msg, fainted: mon.currentHp <= 0 };
}

// ── Pre-move status check (returns true if move is blocked) ───────────────
export function checkPreMoveStatus(mon: MonsterInstance): { blocked: boolean; msg: string } {
  if (mon.status === 'sleep') {
    return { blocked: true, msg: `💤 ${_name(mon)} is fast asleep!` };
  }
  if (mon.status === 'freeze') {
    if (Math.random() < 0.2) {
      mon.status = null;
      return { blocked: false, msg: `❄️ ${_name(mon)} thawed out!` };
    }
    return { blocked: true, msg: `❄️ ${_name(mon)} is frozen solid!` };
  }
  if (mon.status === 'stun') {
    if (Math.random() < 0.5) {
      return { blocked: true, msg: `⚡ ${_name(mon)} is fully stunned!` };
    }
  }
  if (mon.status === 'confuse') {
    if (Math.random() < 0.5) {
      const dmg = Math.max(1, Math.floor(mon.maxHp * 0.06));
      mon.currentHp = Math.max(0, mon.currentHp - dmg);
      return { blocked: true, msg: `😵 ${_name(mon)} hurt itself in confusion! (${dmg} dmg)` };
    }
  }
  return { blocked: false, msg: '' };
}

// ── Execute a move (full resolution) ─────────────────────────────────────
export interface MoveResult {
  log: string[];
  faintedDefender: boolean;
  faintedAttacker: boolean;
  healed: number;
  newStatus: StatusEffect | null;
  typeMult: number;
  isCrit: boolean;
}

export function executeMove(
  attacker: MonsterInstance,
  defender: MonsterInstance,
  move: MoveInstance,
): MoveResult {
  const log: string[] = [];
  let healed = 0;
  let newStatus: StatusEffect | null = null;

  // Deduct PP
  move.currentPP = Math.max(0, move.currentPP - 1);

  // Accuracy check
  const accuracyMod = move.accuracy / 100;
  if (Math.random() > accuracyMod) {
    log.push(`💨 ${_name(attacker)} used ${move.name} — but it missed!`);
    return { log, faintedDefender: false, faintedAttacker: false, healed, newStatus, typeMult: 1, isCrit: false };
  }

  const baseName = getMonsterById(attacker.baseId).name;
  const typeMult = move.power > 0
    ? getTypeMultiplier(move.type, getMonsterById(defender.baseId).type)
    : 1;
  const effLabel = getEffectivenessLabel(typeMult);

  if (move.power > 0) {
    const { damage, typeMult: tm, isCrit } = calcDamage(attacker, defender, move);

    // Drain — attacker heals % of damage dealt
    if (move.effect?.kind === 'drain') {
      const restore = Math.floor(damage * (move.effect.amount ?? 0.5));
      attacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + restore);
      healed = restore;
    }

    defender.currentHp = Math.max(0, defender.currentHp - damage);

    let msg = `${_name(attacker)} used ${move.name}!`;
    if (isCrit) msg += ' ⚡ Critical hit!';
    if (effLabel) msg += ` ${effLabel}`;
    msg += ` (${damage} dmg)`;
    if (healed > 0) msg += ` — restored ${healed} HP.`;
    log.push(msg);
  } else {
    // Status move
    log.push(`${_name(attacker)} used ${move.name}!`);
  }

  // Apply move effect
  if (move.effect && Math.random() < move.effect.chance) {
    const target = move.effect.target === 'self' ? attacker : defender;

    if (move.effect.kind === 'status' && move.effect.status) {
      if (applyStatus(target, move.effect.status)) {
        newStatus = move.effect.status;
        const icons: Record<string, string> = {
          burn: '🔥', poison: '☠️', sleep: '💤', stun: '⚡', freeze: '❄️', confuse: '😵'
        };
        log.push(`${icons[move.effect.status] ?? ''} ${_name(target)} was inflicted with ${move.effect.status}!`);
      }
    }

    if (move.effect.kind === 'statChange' && move.effect.stat && move.effect.stages) {
      applyStatStage(target, move.effect.stat, move.effect.stages);
      const dir  = move.effect.stages > 0 ? 'rose' : 'fell';
      const whom = target === attacker ? _name(attacker) + '\'s' : _name(defender) + '\'s';
      log.push(`${whom} ${move.effect.stat.toUpperCase()} ${dir}!`);
    }

    if (move.effect.kind === 'heal' && move.effect.amount) {
      const restore = move.effect.amount;
      attacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + restore);
      log.push(`${_name(attacker)} restored ${restore} HP!`);
      healed += restore;
    }
  }

  return {
    log,
    faintedDefender: defender.currentHp <= 0,
    faintedAttacker: attacker.currentHp <= 0,
    healed,
    newStatus,
    typeMult,
    isCrit: false,
  };
}

// ── Enemy AI ──────────────────────────────────────────────────────────────
export function pickEnemyMove(
  enemy: MonsterInstance,
  player: MonsterInstance,
): MoveInstance {
  const available = enemy.moves.filter(m => m.currentPP > 0);
  if (available.length === 0) {
    // Struggle
    return { ...enemy.moves[0], currentPP: 1, power: 40, accuracy: 100, effect: null };
  }

  // Score moves: prefer super-effective, then highest power
  let best    = available[0];
  let bestScore = -1;

  for (const m of available) {
    const playerBase = getMonsterById(player.baseId);
    const mult = getTypeMultiplier(m.type, playerBase.type);
    const score = (m.power * mult) + (m.effect ? 10 : 0);
    if (score > bestScore) { bestScore = score; best = m; }
  }

  // 30% chance to pick a random move anyway (keeps AI less predictable)
  return Math.random() < 0.3
    ? available[Math.floor(Math.random() * available.length)]
    : best;
}

// ── Rewards ───────────────────────────────────────────────────────────────
export function calcRewards(enemy: MonsterInstance): { xp: number; gold: number } {
  const base      = getMonsterById(enemy.baseId);
  const rarityXP  = { common: 0, uncommon: 10, rare: 25, epic: 55, legendary: 130 };
  const rarityGold = { common: 0, uncommon: 5, rare: 15, epic: 35, legendary: 90 };
  const xp   = 20 + enemy.level * 8 + (rarityXP[base.rarity]   ?? 0);
  const gold = 10 + enemy.level * 5 + (rarityGold[base.rarity] ?? 0);
  return { xp, gold };
}

// ── Helpers ───────────────────────────────────────────────────────────────
function _name(mon: MonsterInstance): string {
  return mon.nickname ?? getMonsterById(mon.baseId).name;
}

export function monName(mon: MonsterInstance): string {
  return mon.nickname ?? getMonsterById(mon.baseId).name;
}
