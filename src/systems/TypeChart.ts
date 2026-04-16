import type { MonsterType } from '@/types';

/**
 * TYPE_CHART[attacker][defender] = damage multiplier
 * Missing entries default to 1.0 (neutral)
 */
export const TYPE_CHART: Record<MonsterType, Partial<Record<MonsterType, number>>> = {
  fire: {
    earth:     2.0,
    crystal:   2.0,
    wind:      0.75,
    water:     0.5,
    fire:      0.5,
  },
  water: {
    fire:      2.0,
    earth:     1.5,
    lightning: 0.5,
    water:     0.5,
  },
  earth: {
    lightning: 2.0,
    fire:      0.5,
    earth:     0.5,
    wind:      0.5,
    water:     0.75,
  },
  wind: {
    earth:     2.0,
    shadow:    1.5,
    lightning: 0.5,
    fire:      0.75,
    wind:      0.5,
  },
  shadow: {
    cosmic:    2.0,
    crystal:   1.5,
    fire:      0.5,
    shadow:    0.5,
  },
  cosmic: {
    shadow:    2.0,
    wind:      1.5,
    crystal:   0.5,
    cosmic:    0.5,
  },
  lightning: {
    water:     2.0,
    wind:      1.5,
    earth:     0.5,
    lightning: 0.5,
  },
  crystal: {
    shadow:    2.0,
    wind:      2.0,
    earth:     0.5,
    cosmic:    0.5,
    crystal:   0.5,
  },
};

export function getTypeMultiplier(
  attackType: MonsterType,
  defenderType: MonsterType
): number {
  return TYPE_CHART[attackType]?.[defenderType] ?? 1.0;
}

export function getEffectivenessLabel(mult: number): string {
  if (mult >= 2.0) return 'Super effective!';
  if (mult >= 1.5) return 'Effective!';
  if (mult <= 0.5) return 'Not very effective...';
  if (mult < 1.0)  return 'Resisted...';
  return '';
}

export const TYPE_COLORS: Record<MonsterType, string> = {
  fire:      '#ef4444',
  water:     '#3b82f6',
  earth:     '#f59e0b',
  wind:      '#10b981',
  shadow:    '#8b5cf6',
  cosmic:    '#06b6d4',
  lightning: '#eab308',
  crystal:   '#d946ef',
};

export const TYPE_BG: Record<MonsterType, string> = {
  fire:      '#7f1d1d',
  water:     '#1e3a5f',
  earth:     '#3d2c00',
  wind:      '#064e3b',
  shadow:    '#1e1b4b',
  cosmic:    '#0c4a6e',
  lightning: '#713f12',
  crystal:   '#4c1d95',
};
