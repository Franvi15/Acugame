import type { MonsterBase } from '@/types';

export const MONSTERS: MonsterBase[] = [

  // ══════════════════════════════════════════════════════════════
  //  ISLAND 0 — VERDANIA  (lush forest, ruins, streams)
  // ══════════════════════════════════════════════════════════════

  {
    id: 0, name: 'Fernling', type: 'earth', sign: 'Stoneheart', rarity: 'common', island: 0,
    stats: { hp: 44, atk: 13, def: 10, spd: 15, spc: 10 },
    moveIds: [0, 1, 5, 6], passive: 'Overgrow', passiveDesc: 'Earth moves gain 20% power below 33% HP.',
    catchRate: 200, evolves: 1, evolveLv: 14,
    desc: 'A tiny leaf creature born from ancient fern spores. Its body absorbs sunlight through its leaf crest.',
    shape: 'round', color1: '#16a34a', color2: '#86efac',
  },
  {
    id: 1, name: 'Thornbrute', type: 'earth', sign: 'Stoneheart', rarity: 'uncommon', island: 0,
    stats: { hp: 78, atk: 24, def: 20, spd: 13, spc: 16 },
    moveIds: [2, 3, 7, 5], passive: 'Iron Thorns', passiveDesc: 'Attackers take 8 damage when hitting physically.',
    catchRate: 100, evolves: null, evolveLv: null,
    desc: 'Fernling evolved into a hulking thorn-armored guardian. Its spikes can pierce steel.',
    shape: 'spiky', color1: '#15803d', color2: '#4ade80',
  },
  {
    id: 2, name: 'Drifpuff', type: 'wind', sign: 'Skydancer', rarity: 'common', island: 0,
    stats: { hp: 36, atk: 11, def: 7, spd: 22, spc: 14 },
    moveIds: [21, 22, 25, 23], passive: 'Tailwind', passiveDesc: 'Speed is 15% higher at the start of battle.',
    catchRate: 210, evolves: 3, evolveLv: 16,
    desc: 'A cotton-cloud sprite that drifts through forest canopies. It sneezes miniature tornadoes.',
    shape: 'cloud', color1: '#e0f2fe', color2: '#7dd3fc',
  },
  {
    id: 3, name: 'Galewing', type: 'wind', sign: 'Skydancer', rarity: 'rare', island: 0,
    stats: { hp: 68, atk: 20, def: 13, spd: 30, spc: 24 },
    moveIds: [25, 23, 24, 26], passive: 'Swift Wing', passiveDesc: 'Has a 20% chance to dodge physical attacks.',
    catchRate: 80, evolves: null, evolveLv: null,
    desc: 'Drifpuff reborn as a tempest-bird. Its wingspan generates gales that flatten trees.',
    shape: 'bird', color1: '#0284c7', color2: '#7dd3fc',
  },
  {
    id: 4, name: 'Murkrat', type: 'shadow', sign: 'Shadowmeld', rarity: 'common', island: 0,
    stats: { hp: 40, atk: 16, def: 8, spd: 18, spc: 11 },
    moveIds: [27, 28, 29, 31], passive: 'Night Shroud', passiveDesc: 'Shadow moves have +10% accuracy.',
    catchRate: 195, evolves: 5, evolveLv: 15,
    desc: 'A shadowy rodent lurking in dark hollow logs. Its tail phases through solid walls.',
    shape: 'rat', color1: '#581c87', color2: '#c084fc',
  },
  {
    id: 5, name: 'Shadowfang', type: 'shadow', sign: 'Shadowmeld', rarity: 'uncommon', island: 0,
    stats: { hp: 73, atk: 26, def: 15, spd: 24, spc: 19 },
    moveIds: [32, 33, 30, 31], passive: 'Void Step', passiveDesc: 'First move each battle is guaranteed to hit.',
    catchRate: 95, evolves: null, evolveLv: null,
    desc: 'Murkrat empowered by shadow crystals. It howls in frequencies only darkness can hear.',
    shape: 'wolf', color1: '#4c1d95', color2: '#a78bfa',
  },
  {
    id: 6, name: 'Aquibble', type: 'water', sign: 'Tideborn', rarity: 'common', island: 0,
    stats: { hp: 46, atk: 12, def: 12, spd: 16, spc: 13 },
    moveIds: [15, 16, 20, 17], passive: 'Rain Veil', passiveDesc: 'Restores 5 HP per turn when HP is below 50%.',
    catchRate: 200, evolves: 7, evolveLv: 17,
    desc: 'A bubbly water sprite found in forest streams. Its body is 90% enchanted water.',
    shape: 'blob', color1: '#0369a1', color2: '#38bdf8',
  },
  {
    id: 7, name: 'Tidalark', type: 'water', sign: 'Tideborn', rarity: 'rare', island: 0,
    stats: { hp: 80, atk: 21, def: 18, spd: 20, spc: 26 },
    moveIds: [17, 18, 19, 16], passive: 'Deep Current', passiveDesc: 'Water special moves deal 15% more damage.',
    catchRate: 75, evolves: null, evolveLv: null,
    desc: 'Aquibble evolved into a sea serpent of majestic grace. Its roar causes flash floods.',
    shape: 'serpent', color1: '#0c4a6e', color2: '#0ea5e9',
  },
  {
    id: 8, name: 'Zappix', type: 'lightning', sign: 'Thunderclaw', rarity: 'uncommon', island: 0,
    stats: { hp: 48, atk: 21, def: 7, spd: 28, spc: 22 },
    moveIds: [40, 41, 42, 44], passive: 'Static Coat', passiveDesc: '25% chance to stun attackers on contact.',
    catchRate: 105, evolves: null, evolveLv: null,
    desc: 'A sparking fox made of pure electricity. It runs so fast it leaves light-trails.',
    shape: 'fox', color1: '#a16207', color2: '#fde047',
  },
  {
    id: 9, name: 'Glimmite', type: 'crystal', sign: 'Crystalveil', rarity: 'uncommon', island: 0,
    stats: { hp: 53, atk: 17, def: 22, spd: 11, spc: 18 },
    moveIds: [46, 47, 51, 48], passive: 'Prism Skin', passiveDesc: 'Reduces all incoming special damage by 10%.',
    catchRate: 105, evolves: null, evolveLv: null,
    desc: 'A mineral creature that refracts light into rainbows. Its body is harder than diamond.',
    shape: 'crystal', color1: '#a21caf', color2: '#f0abfc',
  },
  {
    id: 10, name: 'Frostpup', type: 'water', sign: 'Frostweave', rarity: 'common', island: 0,
    stats: { hp: 42, atk: 12, def: 13, spd: 15, spc: 11 },
    moveIds: [20, 15, 16, 7], passive: 'Ice Body', passiveDesc: 'Takes 5 less damage from physical hits.',
    catchRate: 205, evolves: null, evolveLv: null,
    desc: 'An icy pup from mountain streams. Its fur is permanently frosted.',
    shape: 'dog', color1: '#0ea5e9', color2: '#bae6fd',
  },
  {
    id: 11, name: 'Sparkmoth', type: 'lightning', sign: 'Thunderclaw', rarity: 'common', island: 0,
    stats: { hp: 34, atk: 13, def: 6, spd: 25, spc: 16 },
    moveIds: [40, 41, 44, 25], passive: 'Compound Eyes', passiveDesc: 'Accuracy of all moves +10%.',
    catchRate: 210, evolves: null, evolveLv: null,
    desc: 'A moth that generates static electricity with every wing beat.',
    shape: 'moth', color1: '#ca8a04', color2: '#fef08a',
  },
  {
    id: 12, name: 'Gloomcap', type: 'shadow', sign: 'Voidseeker', rarity: 'common', island: 0,
    stats: { hp: 38, atk: 14, def: 10, spd: 13, spc: 12 },
    moveIds: [28, 27, 6, 32], passive: 'Spore Cloud', passiveDesc: '20% chance to poison attackers on contact.',
    catchRate: 205, evolves: null, evolveLv: null,
    desc: 'A shadowy mushroom spirit of the dark forest. Inhaling its spores causes vivid nightmares.',
    shape: 'mushroom', color1: '#44403c', color2: '#a8a29e',
  },
  {
    id: 13, name: 'Windspire', type: 'wind', sign: 'Skydancer', rarity: 'rare', island: 0,
    stats: { hp: 72, atk: 25, def: 17, spd: 34, spc: 22 },
    moveIds: [26, 24, 23, 25], passive: 'Gale Force', passiveDesc: 'Wind moves always go first regardless of speed.',
    catchRate: 78, evolves: null, evolveLv: null,
    desc: 'A spiraling wind elemental born in the treetops. It speaks only in howling gusts.',
    shape: 'spiral', color1: '#065f46', color2: '#34d399',
  },
  {
    id: 14, name: 'Verdara', type: 'earth', sign: 'Stoneheart', rarity: 'rare', island: 0,
    stats: { hp: 88, atk: 24, def: 28, spd: 9, spc: 17 },
    moveIds: [4, 3, 7, 5], passive: 'Ancient Bark', passiveDesc: 'Immune to poison status.',
    catchRate: 72, evolves: null, evolveLv: null,
    desc: 'An ancient tree guardian whose roots reach the deepest aquifers. Millenia old.',
    shape: 'tree', color1: '#166534', color2: '#4ade80',
  },
  {
    id: 15, name: 'Crystalux', type: 'crystal', sign: 'Crystalveil', rarity: 'epic', island: 0,
    stats: { hp: 108, atk: 34, def: 30, spd: 21, spc: 38 },
    moveIds: [50, 49, 48, 52], passive: 'Diamond Aura', passiveDesc: 'Defense stat cannot be lowered by foes.',
    catchRate: 25, evolves: null, evolveLv: null,
    desc: 'A radiant being of pure crystalline energy. Its touch turns air into gemstones.',
    shape: 'angel', color1: '#7e22ce', color2: '#e879f9',
  },
  {
    id: 16, name: 'Aetherion', type: 'cosmic', sign: 'Starborn', rarity: 'legendary', island: 0,
    stats: { hp: 155, atk: 53, def: 38, spd: 34, spc: 58 },
    moveIds: [38, 37, 36, 39], passive: 'Cosmic Presence', passiveDesc: 'All stats are raised by one stage on entry.',
    catchRate: 5, evolves: null, evolveLv: null,
    desc: 'A mythical cosmic entity said to appear once a generation in Verdania\'s oldest grove.',
    shape: 'cosmic', color1: '#0891b2', color2: '#67e8f9',
  },

  // ══════════════════════════════════════════════════════════════
  //  ISLAND 1 — IGNAROTH  (volcanoes, ash plains, dark caverns)
  // ══════════════════════════════════════════════════════════════

  {
    id: 17, name: 'Cinderling', type: 'fire', sign: 'Emberstrike', rarity: 'common', island: 1,
    stats: { hp: 48, atk: 17, def: 11, spd: 17, spc: 15 },
    moveIds: [8, 9, 13, 10], passive: 'Flame Body', passiveDesc: '25% chance to burn attackers on contact.',
    catchRate: 195, evolves: 18, evolveLv: 14,
    desc: 'A baby fire lizard that hatches from volcanic rock. Sneezes embers when startled.',
    shape: 'lizard', color1: '#dc2626', color2: '#fca5a5',
  },
  {
    id: 18, name: 'Magmarak', type: 'fire', sign: 'Emberstrike', rarity: 'uncommon', island: 1,
    stats: { hp: 88, atk: 29, def: 21, spd: 15, spc: 23 },
    moveIds: [11, 12, 14, 10], passive: 'Lava Core', passiveDesc: 'Burns last 2 additional turns.',
    catchRate: 98, evolves: null, evolveLv: null,
    desc: 'Cinderling evolved into a towering lava beast. Its footprints stay molten for days.',
    shape: 'beast', color1: '#991b1b', color2: '#ef4444',
  },
  {
    id: 19, name: 'Ashwhip', type: 'fire', sign: 'Sunbrand', rarity: 'common', island: 1,
    stats: { hp: 43, atk: 19, def: 8, spd: 21, spc: 14 },
    moveIds: [8, 13, 9, 10], passive: 'Ash Cloud', passiveDesc: 'Foe\'s accuracy drops 10% when entering battle.',
    catchRate: 200, evolves: null, evolveLv: null,
    desc: 'A fire snake that slithers through ash clouds. Its hiss ignites the air.',
    shape: 'serpent', color1: '#78350f', color2: '#fed7aa',
  },
  {
    id: 20, name: 'Duskbat', type: 'shadow', sign: 'Voidseeker', rarity: 'common', island: 1,
    stats: { hp: 46, atk: 18, def: 10, spd: 26, spc: 13 },
    moveIds: [27, 28, 31, 32], passive: 'Echolocation', passiveDesc: 'Never misses in battle.',
    catchRate: 198, evolves: 21, evolveLv: 16,
    desc: 'A shadow bat born in Ignaroth\'s deepest caverns. It drinks the darkness.',
    shape: 'bat', color1: '#3b0764', color2: '#d8b4fe',
  },
  {
    id: 21, name: 'Voidwing', type: 'shadow', sign: 'Voidseeker', rarity: 'rare', island: 1,
    stats: { hp: 85, atk: 31, def: 19, spd: 29, spc: 24 },
    moveIds: [33, 30, 32, 31], passive: 'Umbra Strike', passiveDesc: 'Shadow moves deal +20% damage at night (odd turns).',
    catchRate: 72, evolves: null, evolveLv: null,
    desc: 'Duskbat reborn as a demon of the void. Its wings erase light wherever they pass.',
    shape: 'demon', color1: '#1e1b4b', color2: '#818cf8',
  },
  {
    id: 22, name: 'Scorchback', type: 'fire', sign: 'Emberstrike', rarity: 'uncommon', island: 1,
    stats: { hp: 70, atk: 26, def: 17, spd: 14, spc: 18 },
    moveIds: [11, 10, 13, 9], passive: 'Shell Furnace', passiveDesc: 'Defense raises by 1 stage when burned.',
    catchRate: 102, evolves: null, evolveLv: null,
    desc: 'A turtle with a smoldering volcanic shell. Its shell is used as forge material.',
    shape: 'turtle', color1: '#b45309', color2: '#fbbf24',
  },
  {
    id: 23, name: 'Tremblor', type: 'earth', sign: 'Stoneheart', rarity: 'uncommon', island: 1,
    stats: { hp: 98, atk: 27, def: 29, spd: 7, spc: 14 },
    moveIds: [3, 7, 6, 4], passive: 'Seismic Body', passiveDesc: 'Ground-shaking moves deal 25% more damage.',
    catchRate: 100, evolves: null, evolveLv: null,
    desc: 'A rock golem awakened by volcanic activity. Each step measures 4.5 on the Richter scale.',
    shape: 'golem', color1: '#44403c', color2: '#a8a29e',
  },
  {
    id: 24, name: 'Stormcrest', type: 'lightning', sign: 'Thunderclaw', rarity: 'rare', island: 1,
    stats: { hp: 78, atk: 37, def: 13, spd: 31, spc: 30 },
    moveIds: [43, 45, 44, 42], passive: 'Surge Charge', passiveDesc: 'Gains +1 speed every time it stuns a foe.',
    catchRate: 75, evolves: null, evolveLv: null,
    desc: 'A lightning bird nesting in Ignaroth\'s highest peaks. A single feather powers a city.',
    shape: 'bird', color1: '#713f12', color2: '#fef08a',
  },
  {
    id: 25, name: 'Pyreling', type: 'fire', sign: 'Sunbrand', rarity: 'common', island: 1,
    stats: { hp: 40, atk: 16, def: 7, spd: 18, spc: 15 },
    moveIds: [8, 9, 13, 6], passive: 'Mischief Fire', passiveDesc: 'Doubles XP gained from battles.',
    catchRate: 205, evolves: null, evolveLv: null,
    desc: 'A fire imp that loves playing with flames. Responsible for half of Ignaroth\'s wildfires.',
    shape: 'imp', color1: '#dc2626', color2: '#fca5a5',
  },
  {
    id: 26, name: 'Ironhide', type: 'earth', sign: 'Stoneheart', rarity: 'common', island: 1,
    stats: { hp: 58, atk: 14, def: 24, spd: 7, spc: 9 },
    moveIds: [7, 6, 3, 1], passive: 'Iron Plating', passiveDesc: 'Takes 15% less damage from physical moves.',
    catchRate: 200, evolves: null, evolveLv: null,
    desc: 'A tortoise with an iron-reinforced volcanic shell. It can survive lava flows.',
    shape: 'turtle', color1: '#57534e', color2: '#d6d3d1',
  },
  {
    id: 27, name: 'Grimscythe', type: 'shadow', sign: 'Moonwhisper', rarity: 'rare', island: 1,
    stats: { hp: 83, atk: 34, def: 16, spd: 23, spc: 27 },
    moveIds: [33, 30, 32, 29], passive: 'Reaper\'s Edge', passiveDesc: 'Moves that would KO deal 10% extra damage.',
    catchRate: 70, evolves: null, evolveLv: null,
    desc: 'A spectral reaper from Ignaroth\'s dark plains. Its scythe harvests the life energy of the fallen.',
    shape: 'reaper', color1: '#312e81', color2: '#a5b4fc',
  },
  {
    id: 28, name: 'Bouldrak', type: 'earth', sign: 'Stoneheart', rarity: 'epic', island: 1,
    stats: { hp: 128, atk: 41, def: 39, spd: 9, spc: 20 },
    moveIds: [3, 4, 7, 6], passive: 'Titan Force', passiveDesc: 'Physical moves deal 25% more damage.',
    catchRate: 22, evolves: null, evolveLv: null,
    desc: 'An ancient earth titan compressed from volcanic rock over eons. It breathes dust storms.',
    shape: 'titan', color1: '#1c1917', color2: '#78716c',
  },
  {
    id: 29, name: 'Pyrodrake', type: 'fire', sign: 'Emberstrike', rarity: 'epic', island: 1,
    stats: { hp: 118, atk: 44, def: 27, spd: 25, spc: 40 },
    moveIds: [14, 12, 11, 13], passive: 'Dragon Heart', passiveDesc: 'Fire moves gain 30% power when below 50% HP.',
    catchRate: 20, evolves: null, evolveLv: null,
    desc: 'A rare fire dragon that breathes liquid magma. Its roar melts nearby rock faces.',
    shape: 'dragon', color1: '#7f1d1d', color2: '#fca5a5',
  },
  {
    id: 30, name: 'Ignisar', type: 'fire', sign: 'Sunbrand', rarity: 'legendary', island: 1,
    stats: { hp: 178, atk: 60, def: 41, spd: 33, spc: 62 },
    moveIds: [14, 12, 11, 9], passive: 'Primarch\'s Will', passiveDesc: 'Cannot be stunned or frozen.',
    catchRate: 3, evolves: null, evolveLv: null,
    desc: 'The legendary Fire Primarch. Once per epoch, a volcano erupts in its name.',
    shape: 'primarch', color1: '#7f1d1d', color2: '#fbbf24',
  },
  {
    id: 31, name: 'Shadowlord', type: 'shadow', sign: 'Voidseeker', rarity: 'legendary', island: 1,
    stats: { hp: 172, atk: 58, def: 44, spd: 37, spc: 55 },
    moveIds: [33, 30, 32, 31], passive: 'Dark Sovereign', passiveDesc: 'All shadow moves bypass resistances.',
    catchRate: 3, evolves: null, evolveLv: null,
    desc: 'The legendary ruler of all shadows. Said to eclipse the sun when enraged.',
    shape: 'lord', color1: '#0f0f1a', color2: '#7c3aed',
  },

  // ══════════════════════════════════════════════════════════════
  //  ISLAND 2 — CELESTARA  (cosmic rifts, floating islands, starfields)
  // ══════════════════════════════════════════════════════════════

  {
    id: 32, name: 'Nebulite', type: 'cosmic', sign: 'Starborn', rarity: 'common', island: 2,
    stats: { hp: 58, atk: 19, def: 15, spd: 21, spc: 20 },
    moveIds: [34, 35, 36, 39], passive: 'Stardust Veil', passiveDesc: 'Special defense +15% at full HP.',
    catchRate: 185, evolves: 33, evolveLv: 15,
    desc: 'A tiny cosmic being born from a dying star\'s final pulse.',
    shape: 'star', color1: '#0369a1', color2: '#67e8f9',
  },
  {
    id: 33, name: 'Starweaver', type: 'cosmic', sign: 'Starborn', rarity: 'uncommon', island: 2,
    stats: { hp: 93, atk: 29, def: 23, spd: 27, spc: 34 },
    moveIds: [37, 36, 35, 38], passive: 'Cosmic Loom', passiveDesc: 'Cosmic moves restore 5 HP on use.',
    catchRate: 95, evolves: null, evolveLv: null,
    desc: 'Nebulite evolved into a tapestry weaver of cosmic constellations.',
    shape: 'cosmic', color1: '#0c4a6e', color2: '#22d3ee',
  },
  {
    id: 34, name: 'Vortexon', type: 'cosmic', sign: 'Starborn', rarity: 'rare', island: 2,
    stats: { hp: 98, atk: 37, def: 24, spd: 29, spc: 36 },
    moveIds: [38, 37, 39, 34], passive: 'Singularity', passiveDesc: 'Has a 15% chance to pull foe\'s stat boost away.',
    catchRate: 68, evolves: null, evolveLv: null,
    desc: 'A living vortex that pulls foes and debris into its gravitational core.',
    shape: 'vortex', color1: '#1e3a5f', color2: '#3b82f6',
  },
  {
    id: 35, name: 'Lunashade', type: 'shadow', sign: 'Moonwhisper', rarity: 'uncommon', island: 2,
    stats: { hp: 83, atk: 31, def: 21, spd: 27, spc: 26 },
    moveIds: [32, 33, 29, 30], passive: 'Lunar Curse', passiveDesc: 'Foe\'s attack drops 1 stage on entry.',
    catchRate: 93, evolves: null, evolveLv: null,
    desc: 'A moon-born shadow creature woven from lunar eclipse energy.',
    shape: 'moon', color1: '#2e1065', color2: '#c4b5fd',
  },
  {
    id: 36, name: 'Crystalith', type: 'crystal', sign: 'Crystalveil', rarity: 'rare', island: 2,
    stats: { hp: 103, atk: 33, def: 37, spd: 17, spc: 28 },
    moveIds: [49, 47, 50, 51], passive: 'Fortress Crystal', passiveDesc: 'Takes half damage from status-effect turns.',
    catchRate: 65, evolves: null, evolveLv: null,
    desc: 'A massive floating crystal fortress that drifts through Celestara\'s sky.',
    shape: 'fortress', color1: '#701a75', color2: '#f0abfc',
  },
  {
    id: 37, name: 'Thundercrown', type: 'lightning', sign: 'Thunderclaw', rarity: 'rare', island: 2,
    stats: { hp: 90, atk: 41, def: 19, spd: 35, spc: 38 },
    moveIds: [45, 43, 44, 42], passive: 'God Thunder', passiveDesc: 'Lightning moves ignore defense bonuses.',
    catchRate: 62, evolves: null, evolveLv: null,
    desc: 'A celestial thunder god reborn as a crowned beast. Its crown is pure plasma.',
    shape: 'crown', color1: '#713f12', color2: '#fde047',
  },
  {
    id: 38, name: 'Frostbane', type: 'water', sign: 'Frostweave', rarity: 'epic', island: 2,
    stats: { hp: 123, atk: 39, def: 33, spd: 23, spc: 42 },
    moveIds: [20, 19, 18, 16], passive: 'Absolute Cold', passiveDesc: 'Freeze chance on all water moves +15%.',
    catchRate: 18, evolves: null, evolveLv: null,
    desc: 'A cosmic ice dragon from the outer reaches of space. Its breath is absolute zero.',
    shape: 'icedragon', color1: '#0369a1', color2: '#bae6fd',
  },
  {
    id: 39, name: 'Solarius', type: 'fire', sign: 'Sunbrand', rarity: 'epic', island: 2,
    stats: { hp: 128, atk: 47, def: 31, spd: 27, spc: 46 },
    moveIds: [14, 12, 11, 13], passive: 'Solar Core', passiveDesc: 'Gains +1 special attack every 3 turns.',
    catchRate: 16, evolves: null, evolveLv: null,
    desc: 'Born from the core of a supernova, Solarius burns with the light of a thousand suns.',
    shape: 'sunbeast', color1: '#b45309', color2: '#fcd34d',
  },
  {
    id: 40, name: 'Cosmara', type: 'cosmic', sign: 'Starborn', rarity: 'epic', island: 2,
    stats: { hp: 133, atk: 44, def: 35, spd: 29, spc: 48 },
    moveIds: [38, 37, 36, 39], passive: 'Empress\'s Decree', passiveDesc: 'All status moves have 100% accuracy.',
    catchRate: 15, evolves: null, evolveLv: null,
    desc: 'A cosmic empress who shaped the very constellations. She judges galaxies.',
    shape: 'empress', color1: '#0f172a', color2: '#818cf8',
  },
  {
    id: 41, name: 'Zeraphon', type: 'wind', sign: 'Skydancer', rarity: 'epic', island: 2,
    stats: { hp: 118, atk: 43, def: 27, spd: 39, spc: 40 },
    moveIds: [26, 24, 23, 25], passive: 'Dimensional Rift', passiveDesc: 'Moves that miss create a shockwave for half damage.',
    catchRate: 16, evolves: null, evolveLv: null,
    desc: 'A wind dragon that can shred dimensional barriers. Its roar warps space.',
    shape: 'winddragon', color1: '#064e3b', color2: '#6ee7b7',
  },
  {
    id: 42, name: 'Voidmaw', type: 'shadow', sign: 'Voidseeker', rarity: 'epic', island: 2,
    stats: { hp: 138, atk: 49, def: 37, spd: 33, spc: 44 },
    moveIds: [33, 30, 32, 29], passive: 'Abyss Hunger', passiveDesc: 'Heals 10 HP when defeating a foe.',
    catchRate: 14, evolves: null, evolveLv: null,
    desc: 'A monstrous jaw that emerged from a dimensional rift. It devours star systems.',
    shape: 'jaw', color1: '#1e1b4b', color2: '#6d28d9',
  },
  {
    id: 43, name: 'Blitzeon', type: 'lightning', sign: 'Thunderclaw', rarity: 'epic', island: 2,
    stats: { hp: 113, atk: 51, def: 21, spd: 43, spc: 48 },
    moveIds: [45, 43, 44, 40], passive: 'Speed of Light', passiveDesc: 'Always acts first in its speed tier.',
    catchRate: 15, evolves: null, evolveLv: null,
    desc: 'The fastest creature in Aetheria. It strikes before the foe sees it move.',
    shape: 'lightning', color1: '#92400e', color2: '#fde047',
  },
  {
    id: 44, name: 'Omniveil', type: 'cosmic', sign: 'Starborn', rarity: 'legendary', island: 2,
    stats: { hp: 198, atk: 63, def: 49, spd: 41, spc: 66 },
    moveIds: [38, 37, 36, 39], passive: 'Omniversal', passiveDesc: 'Immune to all status effects.',
    catchRate: 3, evolves: null, evolveLv: null,
    desc: 'The Eternal Veil. It exists between dimensions and created the islands themselves.',
    shape: 'omniveil', color1: '#1e1b4b', color2: '#a5b4fc',
  },
  {
    id: 45, name: 'Celestrix', type: 'crystal', sign: 'Crystalveil', rarity: 'legendary', island: 2,
    stats: { hp: 183, atk: 56, def: 54, spd: 31, spc: 58 },
    moveIds: [52, 49, 50, 47], passive: 'Divine Crystal', passiveDesc: 'Heals 10% max HP at the start of each turn.',
    catchRate: 3, evolves: null, evolveLv: null,
    desc: 'A celestial crystal goddess. One sighting per century. Her touch crystallizes reality.',
    shape: 'goddess', color1: '#581c87', color2: '#f0abfc',
  },
  {
    id: 46, name: 'Aurorix', type: 'cosmic', sign: 'Starborn', rarity: 'legendary', island: 2,
    stats: { hp: 188, atk: 60, def: 47, spd: 44, spc: 62 },
    moveIds: [38, 37, 36, 35], passive: 'Aurora Sovereign', passiveDesc: 'Controls time — gets two actions on first turn.',
    catchRate: 3, evolves: null, evolveLv: null,
    desc: 'The Aurora Sovereign. Controls time and space. Its appearance rewrites the stars.',
    shape: 'aurora', color1: '#0c4a6e', color2: '#22d3ee',
  },
];

/** Quick lookup by id */
export const MONSTERS_BY_ID = new Map<number, MonsterBase>(
  MONSTERS.map(m => [m.id, m])
);

export function getMonsterById(id: number): MonsterBase {
  const m = MONSTERS_BY_ID.get(id);
  if (!m) throw new Error(`Monster id ${id} not found`);
  return m;
}

// Spawn probability tables per island
export const SPAWN_TABLES = [
  // Island 0 — Verdania
  { common: 0.54, uncommon: 0.29, rare: 0.12, epic: 0.04, legendary: 0.01 },
  // Island 1 — Ignaroth
  { common: 0.28, uncommon: 0.37, rare: 0.23, epic: 0.09, legendary: 0.03 },
  // Island 2 — Celestara
  { common: 0.10, uncommon: 0.20, rare: 0.34, epic: 0.26, legendary: 0.10 },
];
