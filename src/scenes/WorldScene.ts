import Phaser from 'phaser';
import { GameState } from '@/systems/GameState';
import { UIManager } from '@/ui/UIManager';
import { MONSTERS, SPAWN_TABLES } from '@/data/monsters';
import type { MonsterBase } from '@/types';

// ── Island config ─────────────────────────────────────────────────────────
const ISLANDS = [
  { name: '🌿 Verdania',  bgTop: 0x0a2e1a, bgBot: 0x0a0a14, accent: 0x22c55e },
  { name: '🌋 Ignaroth',  bgTop: 0x2e0a0a, bgBot: 0x0a0a14, accent: 0xef4444 },
  { name: '⭐ Celestara', bgTop: 0x0a0a2e, bgBot: 0x0a0a14, accent: 0x06b6d4 },
];

const NODES_PER_ISLAND = 20;
const NODE_R           = 20;

interface NodePos { x: number; y: number }

let nodePosCache: NodePos[][] = [];

function genNodePositions(W: number, H: number): NodePos[][] {
  return ISLANDS.map((_, islandIdx) => {
    const positions: NodePos[] = [];
    const cols = 5;
    const usableW = W - 120;
    const usableH = H - 120;
    for (let i = 0; i < NODES_PER_ISLAND; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 80 + (col / (cols - 1)) * usableW + (row % 2) * 30;
      const y = 70 + (row / (Math.ceil(NODES_PER_ISLAND / cols) - 1)) * usableH
                   + Math.sin(i * 1.3 + islandIdx) * 18;
      positions.push({ x: Math.min(W - 40, Math.max(40, x)), y: Math.min(H - 40, Math.max(40, y)) });
    }
    return positions;
  });
}

export class WorldScene extends Phaser.Scene {
  private mapGfx!: Phaser.GameObjects.Graphics;
  private nodeGfx!: Phaser.GameObjects.Graphics;
  private nodeLabels: Phaser.GameObjects.Text[] = [];
  private infoText!: Phaser.GameObjects.Text;
  private islandBtns: Phaser.GameObjects.Text[] = [];
  private currentIsland = 0;

  constructor() { super({ key: 'WorldScene' }); }

  create(): void {
    const { width: W, height: H } = this.cameras.main;

    nodePosCache = genNodePositions(W, H - 54); // 54 = HUD height approx

    UIManager.updateHUD();
    UIManager.closePanel();

    this.mapGfx  = this.add.graphics();
    this.nodeGfx = this.add.graphics();

    // Island selector buttons (DOM-style using Phaser text)
    const islandNames = ['🌿 Verdania', '🌋 Ignaroth', '⭐ Celestara'];
    islandNames.forEach((name, i) => {
      const btn = this.add.text(
        W / 2 - 200 + i * 200, 70, name,
        { fontFamily: 'Nunito, sans-serif', fontSize: 14, color: '#9999bb',
          backgroundColor: '#1e1e35', padding: { x: 12, y: 6 } }
      ).setOrigin(0.5).setInteractive({ useHandCursor: true });

      btn.on('pointerover',  () => btn.setColor('#ffffff'));
      btn.on('pointerout',   () => btn.setColor(i === this.currentIsland ? '#ffd700' : '#9999bb'));
      btn.on('pointerdown',  () => this._switchIsland(i));
      this.islandBtns.push(btn);
    });

    // Info text at bottom
    this.infoText = this.add.text(W / 2, H - 20, 'Click a node to battle!', {
      fontFamily: 'Nunito, sans-serif', fontSize: 13, color: '#9999bb',
      backgroundColor: '#1e1e3599', padding: { x: 12, y: 5 },
    }).setOrigin(0.5);

    this._renderIsland();

    // Interactive click on canvas for nodes
    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (ptr.y < 54) return; // HUD area
      this._handleClick(ptr.x, ptr.y - 54);
    });

    this.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      this._handleHover(ptr.x, ptr.y - 54);
    });

    // Listen for "showMap" event from UIManager
    this.game.events.on('showMap', () => {
      this._renderIsland();
      UIManager.updateHUD();
    });

    this.cameras.main.fadeIn(400, 0, 0, 0);
  }

  private _switchIsland(idx: number): void {
    const s = GameState.get();
    const req = [0, 10, 10];
    if (idx > 0) {
      const prevCompleted = s.islandProgress[idx - 1]?.nodes.filter(n => n === 2).length ?? 0;
      if (prevCompleted < req[idx]) {
        UIManager.showNotif(`Complete ${req[idx]} levels in the previous island first!`, '');
        return;
      }
    }
    this.currentIsland = idx;
    s.currentIsland    = idx;
    this.islandBtns.forEach((b, i) => b.setColor(i === idx ? '#ffd700' : '#9999bb'));
    this._renderIsland();
  }

  private _renderIsland(): void {
    const { width: W, height: H } = this.cameras.main;
    const s       = GameState.get();
    const island  = ISLANDS[this.currentIsland];
    const prog    = s.islandProgress[this.currentIsland];
    const nodes   = nodePosCache[this.currentIsland];

    // Clear old labels
    this.nodeLabels.forEach(l => l.destroy());
    this.nodeLabels = [];

    // Background
    this.mapGfx.clear();
    this.mapGfx.fillGradientStyle(island.bgTop, island.bgTop, island.bgBot, island.bgBot, 1);
    this.mapGfx.fillRect(0, 54, W, H - 54);

    // Decorative circles
    for (let i = 0; i < 18; i++) {
      const x = (i * 137.5 % W);
      const y = 54 + (i * 97.3 % (H - 54));
      this.mapGfx.fillStyle(island.accent, 0.05);
      this.mapGfx.fillCircle(x, y, 30 + (i % 4) * 15);
    }

    // Connection lines
    this.nodeGfx.clear();
    for (let i = 1; i < NODES_PER_ISLAND; i++) {
      const a = nodes[i - 1]; const b = nodes[i];
      const unlocked = prog.nodes[i] > 0;
      this.nodeGfx.lineStyle(2, unlocked ? 0xffffff : 0xffffff, unlocked ? 0.20 : 0.05);
      this.nodeGfx.lineBetween(a.x, a.y + 54, b.x, b.y + 54);
    }

    // Nodes
    nodes.forEach((pos, i) => {
      const state   = prog.nodes[i] ?? 0; // 0=locked, 1=unlocked, 2=completed
      const isBoss  = (i === 9 || i === 19);
      const px = pos.x, py = pos.y + 54;

      // Glow for current node
      if (state === 1) {
        this.nodeGfx.fillStyle(0xffd700, 0.15);
        this.nodeGfx.fillCircle(px, py, NODE_R + 8);
      }

      // Fill
      const fillColor = state === 2 ? 0x22c55e : state === 1 ? (isBoss ? 0xe94560 : 0x3b82f6) : 0x1a1a2e;
      this.nodeGfx.fillStyle(fillColor, 1);
      this.nodeGfx.fillCircle(px, py, NODE_R);

      // Border
      const borderColor = state === 1 ? (isBoss ? 0xff6680 : 0x60a5fa) : state === 2 ? 0x4ade80 : 0x333344;
      this.nodeGfx.lineStyle(2, borderColor, 1);
      this.nodeGfx.strokeCircle(px, py, NODE_R);

      // Label
      const label = state === 0 ? '🔒' : state === 2 ? '✓' : isBoss ? '★' : String(i + 1);
      const lbl = this.add.text(px, py, label, {
        fontFamily: 'Nunito, sans-serif',
        fontSize:   state === 0 ? 10 : 11,
        color:      state === 2 ? '#000' : state === 0 ? '#444455' : '#ffffff',
        fontStyle:  'bold',
      }).setOrigin(0.5);
      this.nodeLabels.push(lbl);
    });

    // Island name watermark
    const islandLabel = this.add.text(20, H - 16, ISLANDS[this.currentIsland].name, {
      fontFamily: 'Cinzel, serif', fontSize: 18, color: '#ffd70066',
    });
    this.nodeLabels.push(islandLabel); // track for cleanup
  }

  private _handleClick(x: number, y: number): void {
    const s    = GameState.get();
    const prog = s.islandProgress[this.currentIsland];
    const nodes = nodePosCache[this.currentIsland];

    for (let i = 0; i < NODES_PER_ISLAND; i++) {
      const p = nodes[i];
      const dx = x - p.x, dy = y - p.y;
      if (dx * dx + dy * dy < NODE_R * NODE_R * 1.5) {
        if (prog.nodes[i] === 0) {
          UIManager.showNotif('Node locked — complete previous levels first!', '');
          return;
        }
        this._startLevel(this.currentIsland, i);
        return;
      }
    }
  }

  private _handleHover(x: number, y: number): void {
    const s    = GameState.get();
    const prog = s.islandProgress[this.currentIsland];
    const nodes = nodePosCache[this.currentIsland];

    for (let i = 0; i < NODES_PER_ISLAND; i++) {
      const p = nodes[i];
      const dx = x - p.x, dy = y - p.y;
      if (dx * dx + dy * dy < NODE_R * NODE_R * 2) {
        const isBoss = (i === 9 || i === 19);
        const st = prog.nodes[i];
        const stTxt = st === 0 ? '🔒 Locked' : st === 2 ? '✓ Cleared' : isBoss ? '★ Boss' : 'Click to explore';
        this.infoText.setText(`Level ${i + 1}  —  ${stTxt}`);
        return;
      }
    }
    this.infoText.setText('Click a node to battle!');
  }

  private _startLevel(islandIdx: number, levelNum: number): void {
    const enemy = this._pickEnemy(islandIdx, levelNum);
    const isBoss = levelNum === 9 || levelNum === 19;

    if (isBoss) UIManager.showNotif('⚠️ Boss Encounter!', 'epic');
    else if (enemy && ['legendary'].includes(enemy.rarity)) UIManager.showNotif('⭐ LEGENDARY appears!', 'legendary');
    else if (enemy && enemy.rarity === 'epic') UIManager.showNotif('✨ EPIC monster!', 'epic');

    this.cameras.main.flash(200, 255, 255, 255);

    this.cameras.main.once('cameraflashcomplete', () => {
      this.scene.start('BattleScene', {
        islandIdx,
        levelNum,
        isBoss,
        enemyBaseId: enemy?.id ?? 0,
        enemyLevel:  this._levelForNode(islandIdx, levelNum),
      });
    });
  }

  private _pickEnemy(islandIdx: number, levelNum: number): MonsterBase | null {
    const table  = SPAWN_TABLES[islandIdx];
    const roll   = Math.random();
    let rarity: MonsterBase['rarity'];

    if      (roll < table.legendary)                                            rarity = 'legendary';
    else if (roll < table.legendary + table.epic)                               rarity = 'epic';
    else if (roll < table.legendary + table.epic + table.rare)                  rarity = 'rare';
    else if (roll < table.legendary + table.epic + table.rare + table.uncommon) rarity = 'uncommon';
    else                                                                        rarity = 'common';

    // Boss nodes always rare+
    if ((levelNum === 9 || levelNum === 19) && ['common','uncommon'].includes(rarity)) rarity = 'rare';

    const pool = MONSTERS.filter(m => m.island === islandIdx && m.rarity === rarity);
    if (!pool.length) return MONSTERS.find(m => m.island === islandIdx) ?? null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private _levelForNode(islandIdx: number, nodeIdx: number): number {
    return Math.max(1, nodeIdx + 1 + islandIdx * 10 + Math.floor(Math.random() * 3));
  }
}
