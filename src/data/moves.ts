import type { MoveBase } from '@/types';

export const MOVES: MoveBase[] = [
  // ── EARTH ──────────────────────────────────────────────────────────────
  { id: 0,  name: 'Leaf Toss',     type: 'earth',     category: 'physical', power: 40,  accuracy: 100, pp: 15, priority: 0,
    effect: null, desc: 'Hurls a flurry of razor-sharp leaves.' },
  { id: 1,  name: 'Mud Splash',    type: 'earth',     category: 'physical', power: 55,  accuracy: 90,  pp: 10, priority: 0,
    effect: { kind: 'statChange', target: 'enemy', stat: 'spd', stages: -1, chance: 0.30 }, desc: 'Thick mud slows the foe.' },
  { id: 2,  name: 'Thorn Slash',   type: 'earth',     category: 'physical', power: 65,  accuracy: 90,  pp: 8,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'poison', chance: 0.20 }, desc: 'Poisonous thorns rip through the foe.' },
  { id: 3,  name: 'Quake Stomp',   type: 'earth',     category: 'physical', power: 80,  accuracy: 85,  pp: 6,  priority: 0,
    effect: { kind: 'statChange', target: 'enemy', stat: 'def', stages: -1, chance: 0.50 }, desc: 'A powerful stomp that cracks the ground.' },
  { id: 4,  name: 'Ancient Roots', type: 'earth',     category: 'special',  power: 85,  accuracy: 85,  pp: 5,  priority: 0,
    effect: { kind: 'heal', target: 'self', chance: 1.0, amount: 25 }, desc: 'Ancient roots drain earth energy and restore HP.' },
  { id: 5,  name: 'Seed Bomb',     type: 'earth',     category: 'special',  power: 60,  accuracy: 95,  pp: 10, priority: 0,
    effect: null, desc: 'Launches an explosive seed that detonates on impact.' },
  { id: 6,  name: 'Root Bind',     type: 'earth',     category: 'status',   power: 0,   accuracy: 90,  pp: 10, priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'stun', chance: 1.0 }, desc: 'Thick roots entangle the foe, stunning them.' },
  { id: 7,  name: 'Iron Defense',  type: 'earth',     category: 'status',   power: 0,   accuracy: 100, pp: 10, priority: 0,
    effect: { kind: 'statChange', target: 'self', stat: 'def', stages: 2, chance: 1.0 }, desc: 'Hardens the body with iron-like earth.' },

  // ── FIRE ───────────────────────────────────────────────────────────────
  { id: 8,  name: 'Ember',         type: 'fire',      category: 'special',  power: 40,  accuracy: 100, pp: 15, priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'burn', chance: 0.10 }, desc: 'Small flames that may burn the foe.' },
  { id: 9,  name: 'Flame Charge',  type: 'fire',      category: 'physical', power: 50,  accuracy: 100, pp: 10, priority: 0,
    effect: { kind: 'statChange', target: 'self', stat: 'spd', stages: 1, chance: 1.0 }, desc: 'Charges with flames, raising own speed.' },
  { id: 10, name: 'Heat Wave',     type: 'fire',      category: 'special',  power: 65,  accuracy: 90,  pp: 8,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'burn', chance: 0.30 }, desc: 'A blasting wave of fierce heat.' },
  { id: 11, name: 'Flamethrower',  type: 'fire',      category: 'special',  power: 80,  accuracy: 95,  pp: 8,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'burn', chance: 0.20 }, desc: 'The classic continuous fire stream.' },
  { id: 12, name: 'Inferno',       type: 'fire',      category: 'special',  power: 100, accuracy: 80,  pp: 5,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'burn', chance: 0.50 }, desc: 'Catastrophic eruption of all-consuming fire.' },
  { id: 13, name: 'Lava Spit',     type: 'fire',      category: 'special',  power: 55,  accuracy: 90,  pp: 10, priority: 0,
    effect: { kind: 'statChange', target: 'enemy', stat: 'def', stages: -1, chance: 0.40 }, desc: 'Molten lava corrodes the foe\'s armor.' },
  { id: 14, name: 'Dragon Fire',   type: 'fire',      category: 'special',  power: 90,  accuracy: 85,  pp: 5,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'burn', chance: 0.40 }, desc: 'Ancient dragonfire that burns eternally.' },

  // ── WATER ──────────────────────────────────────────────────────────────
  { id: 15, name: 'Water Gun',     type: 'water',     category: 'special',  power: 40,  accuracy: 100, pp: 15, priority: 0,
    effect: null, desc: 'Shoots a concentrated stream of water.' },
  { id: 16, name: 'Bubble',        type: 'water',     category: 'special',  power: 50,  accuracy: 100, pp: 10, priority: 0,
    effect: { kind: 'statChange', target: 'enemy', stat: 'spd', stages: -1, chance: 0.30 }, desc: 'Slowing bubbles that reduce speed.' },
  { id: 17, name: 'Hydro Crush',   type: 'water',     category: 'physical', power: 70,  accuracy: 90,  pp: 8,  priority: 0,
    effect: null, desc: 'Crushes the foe with immense water pressure.' },
  { id: 18, name: 'Torrent',       type: 'water',     category: 'special',  power: 85,  accuracy: 85,  pp: 6,  priority: 0,
    effect: { kind: 'statChange', target: 'enemy', stat: 'spd', stages: -1, chance: 0.60 }, desc: 'A powerful torrent of rushing water.' },
  { id: 19, name: 'Ocean Fury',    type: 'water',     category: 'special',  power: 95,  accuracy: 80,  pp: 5,  priority: 0,
    effect: null, desc: 'Channels the raw fury of the ocean.' },
  { id: 20, name: 'Ice Bite',      type: 'water',     category: 'physical', power: 55,  accuracy: 95,  pp: 10, priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'freeze', chance: 0.15 }, desc: 'A biting strike of icy water.' },

  // ── WIND ───────────────────────────────────────────────────────────────
  { id: 21, name: 'Gust',          type: 'wind',      category: 'special',  power: 40,  accuracy: 100, pp: 15, priority: 0,
    effect: null, desc: 'A burst of forceful wind.' },
  { id: 22, name: 'Puff Blast',    type: 'wind',      category: 'physical', power: 50,  accuracy: 95,  pp: 10, priority: 0,
    effect: null, desc: 'An explosive burst of compressed air.' },
  { id: 23, name: 'Cyclone',       type: 'wind',      category: 'special',  power: 70,  accuracy: 85,  pp: 8,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'confuse', chance: 0.30 }, desc: 'A spinning vortex that confuses.' },
  { id: 24, name: 'Hurricane',     type: 'wind',      category: 'special',  power: 85,  accuracy: 80,  pp: 5,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'confuse', chance: 0.50 }, desc: 'Devastating hurricane force.' },
  { id: 25, name: 'Wing Slash',    type: 'wind',      category: 'physical', power: 60,  accuracy: 95,  pp: 10, priority: 0,
    effect: { kind: 'statChange', target: 'enemy', stat: 'atk', stages: -1, chance: 0.30 }, desc: 'A slashing wing that weakens the foe.' },
  { id: 26, name: 'Space Slash',   type: 'wind',      category: 'special',  power: 90,  accuracy: 85,  pp: 5,  priority: 0,
    effect: null, desc: 'Shreds space itself with wind blades.' },

  // ── SHADOW ─────────────────────────────────────────────────────────────
  { id: 27, name: 'Shadow Bite',   type: 'shadow',    category: 'physical', power: 50,  accuracy: 100, pp: 10, priority: 0,
    effect: null, desc: 'Bites with shadowy fangs.' },
  { id: 28, name: 'Dark Scratch',  type: 'shadow',    category: 'physical', power: 40,  accuracy: 100, pp: 15, priority: 0,
    effect: null, desc: 'Scratches with void-infused claws.' },
  { id: 29, name: 'Phantom Rush',  type: 'shadow',    category: 'physical', power: 70,  accuracy: 90,  pp: 8,  priority: 1,
    effect: { kind: 'statChange', target: 'enemy', stat: 'def', stages: -1, chance: 0.30 }, desc: 'Swift phantom strike, always goes first.' },
  { id: 30, name: 'Void Rend',     type: 'shadow',    category: 'special',  power: 80,  accuracy: 85,  pp: 6,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'stun', chance: 0.30 }, desc: 'Tears through the void, stunning the foe.' },
  { id: 31, name: 'Soul Drain',    type: 'shadow',    category: 'special',  power: 65,  accuracy: 95,  pp: 8,  priority: 0,
    effect: { kind: 'drain', target: 'self', chance: 1.0, amount: 0.5 }, desc: 'Drains the foe\'s life force — restores 50% of damage dealt.' },
  { id: 32, name: 'Dark Pulse',    type: 'shadow',    category: 'special',  power: 75,  accuracy: 90,  pp: 8,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'stun', chance: 0.20 }, desc: 'A pulsing wave of dark energy.' },
  { id: 33, name: 'Shadow Claw',   type: 'shadow',    category: 'physical', power: 70,  accuracy: 95,  pp: 8,  priority: 0,
    effect: { kind: 'statChange', target: 'enemy', stat: 'def', stages: -1, chance: 0.50 }, desc: 'Shadow claws shred the foe\'s defenses.' },

  // ── COSMIC ─────────────────────────────────────────────────────────────
  { id: 34, name: 'Stardust',      type: 'cosmic',    category: 'special',  power: 40,  accuracy: 100, pp: 15, priority: 0,
    effect: null, desc: 'Showers the foe in cosmic dust.' },
  { id: 35, name: 'Nova Spark',    type: 'cosmic',    category: 'special',  power: 55,  accuracy: 100, pp: 10, priority: 0,
    effect: { kind: 'statChange', target: 'self', stat: 'spc', stages: 1, chance: 0.50 }, desc: 'A nova spark may boost own special attack.' },
  { id: 36, name: 'Constellation', type: 'cosmic',    category: 'special',  power: 70,  accuracy: 90,  pp: 8,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'sleep', chance: 0.25 }, desc: 'Celestial stars lull the foe to sleep.' },
  { id: 37, name: 'Galaxy Surge',  type: 'cosmic',    category: 'special',  power: 85,  accuracy: 85,  pp: 5,  priority: 0,
    effect: null, desc: 'Channels the full power of a galaxy.' },
  { id: 38, name: 'Void Beam',     type: 'cosmic',    category: 'special',  power: 95,  accuracy: 80,  pp: 5,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'freeze', chance: 0.20 }, desc: 'A beam from the void that can freeze.' },
  { id: 39, name: 'Cosmic Ray',    type: 'cosmic',    category: 'special',  power: 75,  accuracy: 90,  pp: 6,  priority: 0,
    effect: { kind: 'statChange', target: 'enemy', stat: 'def', stages: -1, chance: 0.40 }, desc: 'A penetrating cosmic ray.' },

  // ── LIGHTNING ──────────────────────────────────────────────────────────
  { id: 40, name: 'Static',        type: 'lightning', category: 'special',  power: 40,  accuracy: 100, pp: 15, priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'stun', chance: 0.30 }, desc: 'Static charge that may paralyse.' },
  { id: 41, name: 'Shock Bite',    type: 'lightning', category: 'physical', power: 50,  accuracy: 100, pp: 10, priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'stun', chance: 0.15 }, desc: 'An electrified bite.' },
  { id: 42, name: 'Thunder Fang',  type: 'lightning', category: 'physical', power: 65,  accuracy: 90,  pp: 8,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'stun', chance: 0.30 }, desc: 'Bites with thunder force.' },
  { id: 43, name: 'Thunder Strike',type: 'lightning', category: 'special',  power: 85,  accuracy: 85,  pp: 5,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'stun', chance: 0.40 }, desc: 'A direct lightning bolt.' },
  { id: 44, name: 'Plasma Bolt',   type: 'lightning', category: 'special',  power: 75,  accuracy: 90,  pp: 6,  priority: 0,
    effect: null, desc: 'A bolt of pure plasma energy.' },
  { id: 45, name: 'Thunderstorm',  type: 'lightning', category: 'special',  power: 95,  accuracy: 80,  pp: 4,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'stun', chance: 0.50 }, desc: 'A raging thunderstorm.' },

  // ── CRYSTAL ────────────────────────────────────────────────────────────
  { id: 46, name: 'Crystal Shard', type: 'crystal',   category: 'physical', power: 40,  accuracy: 100, pp: 15, priority: 0,
    effect: null, desc: 'Fires razor-sharp crystal shards.' },
  { id: 47, name: 'Reflect',       type: 'crystal',   category: 'status',   power: 0,   accuracy: 100, pp: 10, priority: 0,
    effect: { kind: 'statChange', target: 'self', stat: 'def', stages: 2, chance: 1.0 }, desc: 'A crystal barrier greatly raises defense.' },
  { id: 48, name: 'Prism Burst',   type: 'crystal',   category: 'special',  power: 70,  accuracy: 90,  pp: 8,  priority: 0,
    effect: { kind: 'statChange', target: 'enemy', stat: 'spc', stages: -1, chance: 0.50 }, desc: 'Prism scatter reduces foe\'s special attack.' },
  { id: 49, name: 'Diamond Storm', type: 'crystal',   category: 'special',  power: 85,  accuracy: 85,  pp: 5,  priority: 0,
    effect: { kind: 'statChange', target: 'enemy', stat: 'def', stages: -1, chance: 1.0 }, desc: 'Diamond shards always shred defense.' },
  { id: 50, name: 'Crystal Lance', type: 'crystal',   category: 'physical', power: 80,  accuracy: 90,  pp: 6,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'freeze', chance: 0.20 }, desc: 'A crystal spear that may freeze.' },
  { id: 51, name: 'Refraction',    type: 'crystal',   category: 'special',  power: 60,  accuracy: 95,  pp: 8,  priority: 0,
    effect: { kind: 'heal', target: 'self', chance: 1.0, amount: 20 }, desc: 'Light refraction restores HP.' },
  { id: 52, name: 'Holy Prism',    type: 'crystal',   category: 'special',  power: 100, accuracy: 80,  pp: 4,  priority: 0,
    effect: { kind: 'status', target: 'enemy', status: 'freeze', chance: 0.40 }, desc: 'Sacred prismatic light freezes foes.' },
];

/** Quick lookup map */
export const MOVES_BY_ID = new Map<number, MoveBase>(MOVES.map(m => [m.id, m]));

export function getMoveById(id: number): MoveBase {
  const m = MOVES_BY_ID.get(id);
  if (!m) throw new Error(`Move id ${id} not found`);
  return m;
}
