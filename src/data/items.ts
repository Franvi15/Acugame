import type { ItemDef } from '@/types';

export const ITEMS: ItemDef[] = [
  { key: 'basicOrb',   name: 'Basic Orb',    icon: '🔵', desc: 'Standard catch orb. 1× catch rate.',             cost: 30,  usable: false },
  { key: 'starOrb',    name: 'Star Orb',     icon: '⭐', desc: 'Better orb. 1.5× catch rate.',                  cost: 80,  usable: false },
  { key: 'cosmicOrb',  name: 'Cosmic Orb',   icon: '🔮', desc: 'Powerful orb. 2.5× catch rate.',                cost: 200, usable: false },
  { key: 'nebulaOrb',  name: 'Nebula Orb',   icon: '🌌', desc: 'Ultimate orb. 4× catch rate.',                  cost: 600, usable: false },
  { key: 'potion',     name: 'Potion',        icon: '🧪', desc: 'Restores 30 HP to one monster.',                cost: 25,  usable: true  },
  { key: 'superPotion',name: 'Super Potion',  icon: '💊', desc: 'Restores 80 HP to one monster.',                cost: 60,  usable: true  },
  { key: 'fullHeal',   name: 'Full Heal',     icon: '💉', desc: 'Fully restores HP, PP and cures status.',       cost: 150, usable: true  },
  { key: 'moonFruit',  name: 'Moon Fruit',    icon: '🍑', desc: 'Raises bond by 20. Chance to trigger evolution.', cost: 120, usable: true },
  { key: 'evoStone',   name: 'Evo Stone',     icon: '💠', desc: 'Forces evolution on a monster that can evolve.', cost: 400, usable: true },
];

export const ITEMS_BY_KEY = new Map(ITEMS.map(i => [i.key, i]));

/** Orb catch multipliers */
export const ORB_MULTIPLIERS: Record<string, number> = {
  basicOrb:  1.0,
  starOrb:   1.5,
  cosmicOrb: 2.5,
  nebulaOrb: 4.0,
};
