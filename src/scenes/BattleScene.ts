import Phaser from 'phaser';
import { GameState } from '@/systems/GameState';
import { UIManager } from '@/ui/UIManager';
import {
  executeMove, pickEnemyMove, calcRewards, calcCatchRate,
  tickStatus, checkPreMoveStatus, monName,
} from '@/systems/BattleEngine';
import { getMonsterById } from '@/data/monsters';
import { ORB_MULTIPLIERS } from '@/data/items';
import { TYPE_COLORS, TYPE_BG } from '@/systems/TypeChart';
import type { MonsterInstance, MoveInstance, ItemKey } from '@/types';
import { ACHIEVEMENTS } from '@/data/achievements';

interface BattleData {
  islandIdx:   number;
  levelNum:    number;
  isBoss:      boolean;
  enemyBaseId: number;
  enemyLevel:  number;
}

type Phase = 'playerTurn' | 'animating' | 'catchPhase' | 'over';

export class BattleScene extends Phaser.Scene {
  // ── Layout refs ──────────────────────────────────────────────────────────
  private gfx!: Phaser.GameObjects.Graphics;

  // Enemy
  private enemySprite!: Phaser.GameObjects.Image;
  private enemyNameTxt!: Phaser.GameObjects.Text;
  private enemyHPBar!: Phaser.GameObjects.Rectangle;
  private enemyHPMax!: Phaser.GameObjects.Rectangle;
  private enemyHPTxt!: Phaser.GameObjects.Text;
  private enemyTypeTxt!: Phaser.GameObjects.Text;
  private enemyStatusTxt!: Phaser.GameObjects.Text;

  // Player
  private playerSprite!: Phaser.GameObjects.Image;
  private playerNameTxt!: Phaser.GameObjects.Text;
  private playerHPBar!: Phaser.GameObjects.Rectangle;
  private playerHPMax!: Phaser.GameObjects.Rectangle;
  private playerHPTxt!: Phaser.GameObjects.Text;
  private playerXPBar!: Phaser.GameObjects.Rectangle;
  private playerXPMax!: Phaser.GameObjects.Rectangle;
  private playerStatusTxt!: Phaser.GameObjects.Text;
  private starPowerBar!: Phaser.GameObjects.Rectangle;
  private starPowerMax!: Phaser.GameObjects.Rectangle;
  private starPowerTxt!: Phaser.GameObjects.Text;

  // Battle log
  private logLines: Phaser.GameObjects.Text[] = [];

  // Action menus
  private actionMenu!: Phaser.GameObjects.Container;
  private moveMenu!: Phaser.GameObjects.Container;
  private switchMenu!: Phaser.GameObjects.Container;
  private catchMenu!: Phaser.GameObjects.Container;
  private orbFloatTxt!: Phaser.GameObjects.Text;

  // State
  private enemy!: MonsterInstance;
  private player!: MonsterInstance;
  private data_!: BattleData;
  private phase: Phase = 'playerTurn';
  private starPower = 0;
  private logBuffer: string[] = [];

  constructor() { super({ key: 'BattleScene' }); }

  init(data: BattleData): void {
    this.data_    = data;
    this.enemy    = GameState.createWild(data.enemyBaseId, data.enemyLevel);
    this.enemy.statStages  = { atk: 0, def: 0, spd: 0, spc: 0 };
    this.enemy.starPower   = 0;

    // Boss: boost enemy stats by 20%
    if (data.isBoss) {
      this.enemy.maxHp    = Math.floor(this.enemy.maxHp    * 1.2);
      this.enemy.currentHp = this.enemy.maxHp;
      this.enemy.atk      = Math.floor(this.enemy.atk      * 1.2);
      this.enemy.def      = Math.floor(this.enemy.def      * 1.2);
    }

    const lead = GameState.getLead();
    if (!lead) { this.scene.start('WorldScene'); return; }
    this.player = lead;
    this.player.statStages = { atk: 0, def: 0, spd: 0, spc: 0 };
    this.starPower = this.player.starPower ?? 0;
  }

  create(): void {
    const { width: W, height: H } = this.cameras.main;
    UIManager.closePanel();

    this.gfx = this.add.graphics();

    this._drawBackground(W, H);
    this._buildArena(W, H);
    this._buildLog(W, H);
    this._buildActionMenu(W, H);
    this._buildMoveMenu(W, H);
    this._buildSwitchMenu(W, H);
    this._buildCatchMenu(W, H);

    this._refreshBattleUI();
    this._pushLog(`A wild ${monName(this.enemy)} [${getMonsterById(this.enemy.baseId).rarity.toUpperCase()}] appeared!`);
    if (this.data_.isBoss) this._pushLog('⚠️ Boss Battle! This foe is powered up!');

    this._showMenu('action');
    this.cameras.main.fadeIn(350, 0, 0, 0);
  }

  // ── Background ────────────────────────────────────────────────────────────
  private _drawBackground(W: number, H: number): void {
    const colors = [
      [0x1a0a2e, 0x0a0a14],  // cosmic/purple
      [0x2e0a0a, 0x140000],  // fire/red
      [0x0a1a2e, 0x000a14],  // water/blue
    ];
    const [top, bot] = colors[this.data_.islandIdx];
    this.gfx.fillGradientStyle(top, top, bot, bot, 1);
    this.gfx.fillRect(0, 0, W, H);

    // Subtle radial glow
    for (let i = 5; i >= 1; i--) {
      this.gfx.fillStyle(0xffffff, 0.01 * i);
      this.gfx.fillCircle(W / 2, H * 0.35, 60 * i);
    }
  }

  // ── Arena layout ─────────────────────────────────────────────────────────
  private _buildArena(W: number, H: number): void {
    const eBase = getMonsterById(this.enemy.baseId);
    const pBase = getMonsterById(this.player.baseId);

    // ── Enemy side (top-right) ──────────────────────────────────────────
    const eX = W * 0.72, eY = H * 0.22;

    const eKey = `mon_${eBase.id}`;
    this.enemySprite = this.textures.exists(eKey)
      ? this.add.image(eX, eY, eKey).setDisplaySize(120, 120).setFlipX(true)
      : this.add.image(eX, eY, '__DEFAULT').setDisplaySize(120, 120);

    this.tweens.add({ targets: this.enemySprite, y: eY - 8, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // Enemy info panel (top-left area)
    const infoX = 16, infoY = 60;
    this.gfx.fillStyle(0x00000055, 1);
    this.gfx.fillRoundedRect(infoX, infoY, 260, 90, 10);

    this.enemyNameTxt = this.add.text(infoX + 10, infoY + 8, '', {
      fontFamily: 'Cinzel, serif', fontSize: 15, color: '#ffd700', fontStyle: 'bold',
    });
    this.enemyTypeTxt = this.add.text(infoX + 10, infoY + 28, '', {
      fontFamily: 'Nunito, sans-serif', fontSize: 11, color: '#9999bb',
    });
    this.enemyStatusTxt = this.add.text(infoX + 170, infoY + 28, '', {
      fontFamily: 'Nunito, sans-serif', fontSize: 12, color: '#ef4444',
    });

    // Enemy HP bar
    this.enemyHPMax = this.add.rectangle(infoX + 10, infoY + 52, 240, 10, 0x1a1a2e).setOrigin(0, 0.5);
    this.enemyHPBar = this.add.rectangle(infoX + 10, infoY + 52, 240, 10, 0x22c55e).setOrigin(0, 0.5);
    this.enemyHPTxt = this.add.text(infoX + 10, infoY + 66, '', {
      fontFamily: 'Nunito, sans-serif', fontSize: 11, color: '#9999bb',
    });

    // ── Player side (bottom-left) ────────────────────────────────────────
    const pX = W * 0.28, pY = H * 0.52;
    const pKey = `mon_${pBase.id}`;
    this.playerSprite = this.textures.exists(pKey)
      ? this.add.image(pX, pY, pKey).setDisplaySize(120, 120)
      : this.add.image(pX, pY, '__DEFAULT').setDisplaySize(120, 120);

    this.tweens.add({ targets: this.playerSprite, y: pY - 8, duration: 1800, yoyo: true, repeat: -1, delay: 500, ease: 'Sine.easeInOut' });

    // Player info panel (bottom-right)
    const piX = W - 276, piY = H * 0.38;
    this.gfx.fillStyle(0x00000055, 1);
    this.gfx.fillRoundedRect(piX, piY, 260, 110, 10);

    this.playerNameTxt = this.add.text(piX + 10, piY + 8, '', {
      fontFamily: 'Cinzel, serif', fontSize: 14, color: '#ffd700', fontStyle: 'bold',
    });
    this.playerStatusTxt = this.add.text(piX + 170, piY + 8, '', {
      fontFamily: 'Nunito, sans-serif', fontSize: 12, color: '#ef4444',
    });

    this.playerHPMax = this.add.rectangle(piX + 10, piY + 38, 240, 10, 0x1a1a2e).setOrigin(0, 0.5);
    this.playerHPBar = this.add.rectangle(piX + 10, piY + 38, 240, 10, 0x22c55e).setOrigin(0, 0.5);
    this.playerHPTxt = this.add.text(piX + 10, piY + 50, '', {
      fontFamily: 'Nunito, sans-serif', fontSize: 11, color: '#9999bb',
    });

    // XP bar
    this.add.text(piX + 10, piY + 68, 'XP', { fontFamily: 'Nunito, sans-serif', fontSize: 10, color: '#9999bb' });
    this.playerXPMax = this.add.rectangle(piX + 30, piY + 72, 220, 6, 0x1a1a2e).setOrigin(0, 0.5);
    this.playerXPBar = this.add.rectangle(piX + 30, piY + 72, 220, 6, 0xa855f7).setOrigin(0, 0.5);

    // Star Power bar
    this.add.text(piX + 10, piY + 85, '⭐', { fontFamily: 'Nunito, sans-serif', fontSize: 11, color: '#ffd700' });
    this.starPowerMax = this.add.rectangle(piX + 30, piY + 89, 220, 7, 0x1a1a2e).setOrigin(0, 0.5);
    this.starPowerBar = this.add.rectangle(piX + 30, piY + 89, 220, 7, 0xffd700).setOrigin(0, 0.5);
    this.starPowerTxt = this.add.text(piX + 255, piY + 89, '0%', {
      fontFamily: 'Nunito, sans-serif', fontSize: 9, color: '#ffd700',
    }).setOrigin(1, 0.5);

    // Orb float text (for catch animation)
    this.orbFloatTxt = this.add.text(W / 2, H * 0.35, '', {
      fontFamily: 'Nunito, sans-serif', fontSize: 60, color: '#ffd700',
    }).setOrigin(0.5).setAlpha(0);
  }

  // ── Battle Log ─────────────────────────────────────────────────────────────
  private _buildLog(W: number, H: number): void {
    const logY = H * 0.64;
    this.gfx.fillStyle(0x0d0d1a, 0.9);
    this.gfx.fillRect(0, logY, W, 72);

    for (let i = 0; i < 3; i++) {
      this.logLines.push(this.add.text(12, logY + 8 + i * 20, '', {
        fontFamily: 'Nunito, sans-serif', fontSize: 13, color: '#9999bb', wordWrap: { width: W - 24 },
      }));
    }
  }

  // ── Action menus ────────────────────────────────────────────────────────────
  private _buildActionMenu(W: number, H: number): void {
    const menuY = H * 0.77;
    this.actionMenu = this.add.container(0, menuY);

    this.gfx.fillStyle(0x0d0d1a, 0.95);
    this.gfx.fillRect(0, menuY, W, H - menuY);

    const actions = [
      { label: '⚔️  Fight',  color: 0xe94560, cb: () => this._showMenu('moves') },
      { label: '🔄  Switch', color: 0x3b82f6, cb: () => this._showMenu('switch') },
      { label: '🔮  Catch',  color: 0xffd700, cb: () => this._showMenu('catch') },
      { label: '🏃  Run',    color: 0x6b7280, cb: () => this._run() },
    ];

    actions.forEach((a, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const bx = col === 0 ? W * 0.25 : W * 0.75;
      const by = row === 0 ? 28 : 74;

      const rect = this.add.rectangle(bx, by, W * 0.44, 40, a.color, 0.25)
        .setStrokeStyle(1, a.color, 0.8)
        .setInteractive({ useHandCursor: true });

      const txt = this.add.text(bx, by, a.label, {
        fontFamily: 'Nunito, sans-serif', fontSize: 15, color: '#ffffff', fontStyle: 'bold',
      }).setOrigin(0.5);

      rect.on('pointerover',  () => rect.setAlpha(0.6));
      rect.on('pointerout',   () => rect.setAlpha(1));
      rect.on('pointerdown',  () => { if (this.phase === 'playerTurn') a.cb(); });

      this.actionMenu.add([rect, txt]);
    });
  }

  private _buildMoveMenu(W: number, H: number): void {
    const menuY = H * 0.77;
    this.moveMenu = this.add.container(0, menuY).setVisible(false);

    const moves = this.player.moves;
    moves.forEach((move, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const bx = col === 0 ? W * 0.25 : W * 0.75;
      const by = row === 0 ? 24 : 68;
      const tColor = TYPE_COLORS[move.type] ?? '#ffffff';
      const tBg    = TYPE_BG[move.type]    ?? '#1e1e35';

      const rect = this.add.rectangle(bx, by, W * 0.44, 36, 0, 1)
        .setStrokeStyle(2, parseInt(tColor.replace('#', ''), 16), 1)
        .setInteractive({ useHandCursor: true });

      const nameTxt = this.add.text(bx - W * 0.18, by - 6, move.name, {
        fontFamily: 'Nunito, sans-serif', fontSize: 13, color: '#ffffff', fontStyle: 'bold',
      }).setOrigin(0, 0.5);

      const typeTxt = this.add.text(bx + W * 0.10, by - 6, move.type.toUpperCase(), {
        fontFamily: 'Nunito, sans-serif', fontSize: 9, color: tColor,
        backgroundColor: tBg, padding: { x: 4, y: 2 },
      }).setOrigin(0.5);

      const ppTxt = this.add.text(bx + W * 0.18, by + 8, `PP ${move.currentPP}/${move.pp}`, {
        fontFamily: 'Nunito, sans-serif', fontSize: 10,
        color: move.currentPP > 0 ? '#9999bb' : '#ef4444',
      }).setOrigin(1, 0.5);

      rect.on('pointerover',  () => rect.setFillStyle(parseInt(tColor.replace('#',''), 16), 0.15));
      rect.on('pointerout',   () => rect.setFillStyle(0, 0));
      rect.on('pointerdown',  () => {
        if (this.phase !== 'playerTurn') return;
        if (move.currentPP <= 0) { this._pushLog('No PP left for that move!'); return; }
        this._playerUsesMove(move, ppTxt);
      });

      this.moveMenu.add([rect, nameTxt, typeTxt, ppTxt]);
    });

    // Back button
    const backBtn = this.add.text(W / 2, 112, '← Back', {
      fontFamily: 'Nunito, sans-serif', fontSize: 13, color: '#9999bb',
      backgroundColor: '#1e1e3588', padding: { x: 12, y: 5 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => this._showMenu('action'));
    this.moveMenu.add(backBtn);
  }

  private _buildSwitchMenu(W: number, H: number): void {
    const menuY = H * 0.77;
    this.switchMenu = this.add.container(0, menuY).setVisible(false);

    const s     = GameState.get();
    const party = s.party;

    party.forEach((mon, i) => {
      if (mon.instanceId === this.player.instanceId) return;
      const base = getMonsterById(mon.baseId);
      const bx   = W / 2;
      const by   = 24 + i * 40;

      const rect = this.add.rectangle(bx, by, W * 0.8, 32, 0x1e1e35, 1)
        .setStrokeStyle(1, 0x3b82f6, 0.7)
        .setInteractive({ useHandCursor: true });

      const info = `${mon.nickname ?? base.name}  Lv.${mon.level}  HP ${mon.currentHp}/${mon.maxHp}`;
      const txt  = this.add.text(bx, by, info, {
        fontFamily: 'Nunito, sans-serif', fontSize: 13, color: mon.currentHp > 0 ? '#ffffff' : '#ef4444',
      }).setOrigin(0.5);

      if (mon.currentHp <= 0) {
        rect.setInteractive(false);
        rect.setAlpha(0.4);
      } else {
        rect.on('pointerdown', () => this._switchMonster(mon));
      }
      this.switchMenu.add([rect, txt]);
    });

    const backBtn = this.add.text(W / 2, 112, '← Back', {
      fontFamily: 'Nunito, sans-serif', fontSize: 13, color: '#9999bb',
      backgroundColor: '#1e1e3588', padding: { x: 12, y: 5 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => this._showMenu('action'));
    this.switchMenu.add(backBtn);
  }

  private _buildCatchMenu(W: number, H: number): void {
    const menuY = H * 0.77;
    this.catchMenu = this.add.container(0, menuY).setVisible(false);

    const orbs: { key: ItemKey; icon: string; label: string; mult: number }[] = [
      { key: 'basicOrb',   icon: '🔵', label: 'Basic Orb',  mult: 1.0 },
      { key: 'starOrb',    icon: '⭐', label: 'Star Orb',   mult: 1.5 },
      { key: 'cosmicOrb',  icon: '🔮', label: 'Cosmic Orb', mult: 2.5 },
      { key: 'nebulaOrb',  icon: '🌌', label: 'Nebula Orb', mult: 4.0 },
    ];

    orbs.forEach((orb, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const bx  = col === 0 ? W * 0.25 : W * 0.75;
      const by  = row === 0 ? 24 : 68;

      const s     = GameState.get();
      const count = s.inventory[orb.key] ?? 0;
      const rate  = Math.round(calcCatchRate(this.enemy, orb.mult) * 100);

      const rect = this.add.rectangle(bx, by, W * 0.44, 36, 0x1e1e35, 1)
        .setStrokeStyle(1, count > 0 ? 0xffd700 : 0x444466, 1)
        .setInteractive({ useHandCursor: count > 0 });

      const lbl = this.add.text(bx, by, `${orb.icon} ${orb.label}  ~${rate}%  ×${count}`, {
        fontFamily: 'Nunito, sans-serif', fontSize: 12,
        color: count > 0 ? '#ffffff' : '#555566',
      }).setOrigin(0.5);

      if (count > 0) {
        rect.on('pointerdown', () => this._throwOrb(orb.key, orb.icon, orb.mult));
      }
      this.catchMenu.add([rect, lbl]);
    });

    const backBtn = this.add.text(W / 2, 112, '← Back', {
      fontFamily: 'Nunito, sans-serif', fontSize: 13, color: '#9999bb',
      backgroundColor: '#1e1e3588', padding: { x: 12, y: 5 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => this._showMenu('action'));
    this.catchMenu.add(backBtn);
  }

  // ── Menu visibility ────────────────────────────────────────────────────────
  private _showMenu(which: 'action' | 'moves' | 'switch' | 'catch' | 'none'): void {
    this.actionMenu.setVisible(which === 'action');
    this.moveMenu.setVisible(which  === 'moves');
    this.switchMenu.setVisible(which === 'switch');
    this.catchMenu.setVisible(which  === 'catch');
  }

  // ── Refresh UI ─────────────────────────────────────────────────────────────
  private _refreshBattleUI(): void {
    const eBase = getMonsterById(this.enemy.baseId);
    const pBase = getMonsterById(this.player.baseId);

    // Enemy
    this.enemyNameTxt.setText(`${monName(this.enemy)}  Lv.${this.enemy.level}`);
    this.enemyTypeTxt.setText(`${eBase.type.toUpperCase()} · ${eBase.rarity.toUpperCase()}`);
    this.enemyStatusTxt.setText(this.enemy.status ? statusIcon(this.enemy.status) : '');

    const ePct = Math.max(0, this.enemy.currentHp / this.enemy.maxHp);
    this.enemyHPBar.setScale(ePct, 1);
    this.enemyHPBar.setFillStyle(ePct < 0.25 ? 0xef4444 : ePct < 0.5 ? 0xf97316 : 0x22c55e);
    this.enemyHPTxt.setText(`${this.enemy.currentHp} / ${this.enemy.maxHp} HP`);

    // Player
    this.playerNameTxt.setText(`${monName(this.player)}  Lv.${this.player.level}`);
    this.playerStatusTxt.setText(this.player.status ? statusIcon(this.player.status) : '');

    const pPct = Math.max(0, this.player.currentHp / this.player.maxHp);
    this.playerHPBar.setScale(pPct, 1);
    this.playerHPBar.setFillStyle(pPct < 0.25 ? 0xef4444 : pPct < 0.5 ? 0xf97316 : 0x22c55e);
    this.playerHPTxt.setText(`${this.player.currentHp} / ${this.player.maxHp} HP`);

    // XP
    const xpPct = this.player.xp / this.player.xpNeeded;
    this.playerXPBar.setScale(Math.min(1, xpPct), 1);

    // Star Power
    const spPct = this.starPower / 100;
    this.starPowerBar.setScale(spPct, 1);
    this.starPowerTxt.setText(`${this.starPower}%`);
    this.starPowerBar.setFillStyle(this.starPower >= 100 ? 0xe94560 : 0xffd700);
  }

  // ── Player move ─────────────────────────────────────────────────────────────
  private _playerUsesMove(move: MoveInstance, ppTxt?: Phaser.GameObjects.Text): void {
    this.phase = 'animating';
    this._showMenu('none');

    // Star Power boost
    const boosted = this.starPower >= 100;
    if (boosted) {
      this.starPower = 0;
      this._pushLog(`⭐ Star Power activated — ${monName(this.player)}'s ${move.name} is supercharged!`);
      if (boosted) move = { ...move, power: Math.floor(move.power * 1.6) };
    }

    // Pre-move status check
    const pre = checkPreMoveStatus(this.player);
    if (pre.blocked) {
      this._pushLog(pre.msg);
      this._refreshBattleUI();
      this.time.delayedCall(800, () => this._enemyTurn());
      return;
    }

    // Sprite shake animation
    this.tweens.add({
      targets: this.playerSprite, x: this.playerSprite.x + 8,
      duration: 60, yoyo: true, repeat: 3,
    });

    const result = executeMove(this.player, this.enemy, move);
    result.log.forEach(l => this._pushLog(l));

    ppTxt?.setText(`PP ${move.currentPP}/${move.pp}`);

    // Build star power from damage dealt
    this.starPower = Math.min(100, this.starPower + 8);

    // Flash enemy sprite if hit
    if (result.typeMult > 0) {
      this.tweens.add({ targets: this.enemySprite, alpha: 0.2, duration: 80, yoyo: true, repeat: 2 });
    }

    this._refreshBattleUI();

    if (result.faintedDefender) {
      this.time.delayedCall(700, () => this._onEnemyFaint());
    } else {
      this.time.delayedCall(900, () => this._enemyTurn());
    }
  }

  // ── Enemy turn ─────────────────────────────────────────────────────────────
  private _enemyTurn(): void {
    // Status tick — enemy
    const eTick = tickStatus(this.enemy);
    if (eTick.msg) this._pushLog(eTick.msg);
    if (eTick.fainted) { this._refreshBattleUI(); this.time.delayedCall(500, () => this._onEnemyFaint()); return; }

    // Status tick — player
    const pTick = tickStatus(this.player);
    if (pTick.msg) this._pushLog(pTick.msg);
    if (pTick.fainted) { this._refreshBattleUI(); this.time.delayedCall(500, () => this._onPlayerFaint()); return; }

    const pre = checkPreMoveStatus(this.enemy);
    if (pre.blocked) {
      this._pushLog(pre.msg);
      this._refreshBattleUI();
      this.time.delayedCall(700, () => this._playerTurn());
      return;
    }

    const move = pickEnemyMove(this.enemy, this.player);
    const result = executeMove(this.enemy, this.player, move);
    result.log.forEach(l => this._pushLog(l));

    // Star power builds from damage taken
    if (result.faintedAttacker === false && this.player.currentHp > 0) {
      this.starPower = Math.min(100, this.starPower + 12);
    }

    this.tweens.add({ targets: this.playerSprite, alpha: 0.2, duration: 80, yoyo: true, repeat: 2 });

    this._refreshBattleUI();

    if (result.faintedAttacker) {
      this.time.delayedCall(700, () => this._onPlayerFaint());
    } else {
      this.time.delayedCall(800, () => this._playerTurn());
    }
  }

  private _playerTurn(): void {
    this.phase = 'playerTurn';
    this._showMenu('action');
    this._refreshBattleUI();
  }

  // ── Switch ─────────────────────────────────────────────────────────────────
  private _switchMonster(mon: MonsterInstance): void {
    this.player.starPower = this.starPower;
    GameState.setLead(mon.instanceId);
    this.player = mon;
    this.player.statStages = { atk: 0, def: 0, spd: 0, spc: 0 };
    this.starPower = this.player.starPower ?? 0;

    const key = `mon_${getMonsterById(mon.baseId).id}`;
    if (this.textures.exists(key)) {
      this.playerSprite.setTexture(key);
    }

    this._pushLog(`Go, ${monName(this.player)}!`);
    this._refreshBattleUI();
    this.time.delayedCall(600, () => this._enemyTurn());
  }

  // ── Catch ──────────────────────────────────────────────────────────────────
  private _throwOrb(key: ItemKey, icon: string, mult: number): void {
    if (!GameState.hasItem(key)) { this._pushLog('No orbs of that type left!'); return; }
    GameState.useItem(key);
    this.phase = 'catchPhase';
    this._showMenu('none');

    this._pushLog(`You threw a ${icon}!`);
    this.orbFloatTxt.setText(icon).setAlpha(1).setY(this.cameras.main.height * 0.35);
    this.tweens.add({
      targets: this.orbFloatTxt,
      y: this.cameras.main.height * 0.22,
      alpha: 0,
      duration: 1200,
      ease: 'Quad.easeOut',
      onComplete: () => {
        const catchRate = calcCatchRate(this.enemy, mult);
        const success   = Math.random() < catchRate;

        if (success) {
          this._pushLog(`🎉 Caught ${monName(this.enemy)}!`);
          this._onCatchSuccess();
        } else {
          this._pushLog(`${monName(this.enemy)} broke free!`);
          this.time.delayedCall(600, () => this._enemyTurn());
        }
      },
    });
  }

  private _onCatchSuccess(): void {
    this.phase = 'over';
    const caught = GameState.createInstance(this.enemy.baseId, this.enemy.level);
    GameState.addCaught(caught);

    const base = getMonsterById(caught.baseId);
    if (['legendary'].includes(base.rarity)) UIManager.showNotif(`⭐ Caught a LEGENDARY ${base.name}!`, 'legendary');
    else if (base.rarity === 'epic')         UIManager.showNotif(`✨ Caught an EPIC ${base.name}!`, 'epic');

    GameState.completeLevel(this.data_.islandIdx, this.data_.levelNum);
    GameState.get().wins++;
    GameState.recalcTrainerLevel();
    const newAchs = GameState.checkAchievements();
    newAchs.forEach(id => {
      const ach = ACHIEVEMENTS.find(a => a.id === id);
      if (ach) UIManager.showNotif(`🏅 Achievement: ${ach.name}!`, 'ach');
    });
    GameState.save();

    UIManager.showPopup(
      `${base.name} Caught!`,
      `A wild ${base.name} [${base.rarity.toUpperCase()}] joined your collection!`,
      base.id,
      'Continue',
      () => this._returnToWorld(),
    );
  }

  // ── Faint handlers ─────────────────────────────────────────────────────────
  private _onEnemyFaint(): void {
    this.phase = 'over';
    this._showMenu('none');

    const { xp, gold } = calcRewards(this.enemy);
    GameState.get().gold += gold;
    GameState.get().wins++;

    const { leveled, evolved } = GameState.grantXP(this.player, xp);
    this._pushLog(`${monName(this.enemy)} fainted! +${xp} XP, +${gold} gold.`);

    if (leveled)  this._pushLog(`⬆️ ${monName(this.player)} leveled up to Lv.${this.player.level}!`);

    GameState.completeLevel(this.data_.islandIdx, this.data_.levelNum);
    GameState.recalcTrainerLevel();
    const newAchs = GameState.checkAchievements();
    newAchs.forEach(id => {
      const ach = ACHIEVEMENTS.find(a => a.id === id);
      if (ach) UIManager.showNotif(`🏅 Achievement: ${ach.name}!`, 'ach');
    });
    GameState.save();
    this._refreshBattleUI();

    if (evolved) {
      this.time.delayedCall(800, () => this._triggerEvolution());
    } else {
      this.time.delayedCall(1000, () => this._showVictory(xp, gold));
    }
  }

  private _onPlayerFaint(): void {
    this.phase = 'over';
    this._showMenu('none');
    this._pushLog(`${monName(this.player)} fainted!`);

    // Try switching
    const s    = GameState.get();
    const next = s.party.find(m => m.instanceId !== this.player.instanceId && m.currentHp > 0);
    if (next) {
      this._pushLog(`${monName(next)} stepped in!`);
      this._switchMonster(next);
      return;
    }

    GameState.get().losses++;
    GameState.save();
    this._refreshBattleUI();

    this.time.delayedCall(800, () => {
      UIManager.showPopup(
        'Defeated!',
        'Your team was wiped out. They have been healed for your next adventure.',
        undefined,
        'Try Again',
        () => {
          // Heal all party
          GameState.get().party.forEach(m => {
            m.currentHp = m.maxHp;
            m.status    = null;
            m.moves.forEach(mv => mv.currentPP = mv.pp);
          });
          GameState.save();
          this._returnToWorld();
        },
      );
    });
  }

  // ── Evolution ─────────────────────────────────────────────────────────────
  private _triggerEvolution(): void {
    const base    = getMonsterById(this.player.baseId);
    const evoBase = base.evolves !== null ? getMonsterById(base.evolves) : null;
    if (!evoBase) { this._showVictory(0, 0); return; }

    UIManager.showPopup(
      'Evolution!',
      `${monName(this.player)} wants to evolve into ${evoBase.name}!\n\nEvolve?`,
      base.id,
      'Evolve!',
      () => {
        const oldName = monName(this.player);
        GameState.evolve(this.player);
        const newBase = getMonsterById(this.player.baseId);
        UIManager.showNotif(`✨ ${oldName} evolved into ${newBase.name}!`, 'ach');
        this._showVictory(0, 0);
      },
    );
  }

  private _showVictory(xp: number, gold: number): void {
    UIManager.showPopup(
      'Victory!',
      `Battle won! ${xp > 0 ? `+${xp} XP` : ''} ${gold > 0 ? `+${gold} gold` : ''}`.trim(),
      undefined,
      'Continue',
      () => this._returnToWorld(),
    );
  }

  // ── Run ────────────────────────────────────────────────────────────────────
  private _run(): void {
    this._pushLog('You ran away safely!');
    this.time.delayedCall(600, () => this._returnToWorld());
  }

  private _returnToWorld(): void {
    UIManager.updateHUD();
    this.player.starPower = this.starPower;
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('WorldScene');
    });
  }

  // ── Log helpers ────────────────────────────────────────────────────────────
  private _pushLog(msg: string): void {
    this.logBuffer.push(msg);
    const last3 = this.logBuffer.slice(-3);
    this.logLines.forEach((line, i) => {
      line.setText(last3[i] ?? '');
      line.setColor(i === last3.length - 1 ? '#e8e8f0' : '#7777aa');
    });
  }
}

function statusIcon(s: string): string {
  return ({ burn: '🔥', poison: '☠️', sleep: '💤', stun: '⚡', freeze: '❄️', confuse: '😵' })[s] ?? s;
}
