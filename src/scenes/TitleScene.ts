import Phaser from 'phaser';
import { hasSave } from '@/systems/SaveSystem';
import { GameState } from '@/systems/GameState';
import { UIManager } from '@/ui/UIManager';

export class TitleScene extends Phaser.Scene {
  constructor() { super({ key: 'TitleScene' }); }

  create(): void {
    UIManager.hideHUD();

    const { width: W, height: H } = this.cameras.main;

    // ── Background gradient ──────────────────────────────────────────────
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0d0d1a, 0x0d0d1a, 0x1a0a2e, 0x1a0a2e, 1);
    bg.fillRect(0, 0, W, H);

    // ── Stars ────────────────────────────────────────────────────────────
    for (let i = 0; i < 180; i++) {
      const x    = Phaser.Math.Between(0, W);
      const y    = Phaser.Math.Between(0, H);
      const size = Math.random() * 2.5 + 0.5;
      const star = this.add.circle(x, y, size, 0xffffff, Math.random() * 0.8 + 0.2);
      this.tweens.add({
        targets: star, alpha: { from: star.alpha, to: 0.1 },
        duration: Phaser.Math.Between(1500, 4000),
        yoyo: true, repeat: -1,
        delay: Phaser.Math.Between(0, 3000),
        ease: 'Sine.easeInOut',
      });
    }

    // ── Title ────────────────────────────────────────────────────────────
    this.add.text(W / 2, H * 0.25, 'AETHERIA', {
      fontFamily: 'Cinzel, serif',
      fontSize:   Math.min(72, W * 0.1),
      color:      '#ffd700',
      stroke:     '#000',
      strokeThickness: 4,
      shadow: { blur: 30, color: '#ffd70088', fill: true },
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.36, 'MONSTER GALAXY', {
      fontFamily: 'Cinzel, serif',
      fontSize:   Math.min(22, W * 0.028),
      color:      '#00d4aa',
      letterSpacing: 10,
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.46, 'Capture  ·  Battle  ·  Evolve', {
      fontFamily: 'Nunito, sans-serif',
      fontSize:   15,
      color:      '#9999bb',
    }).setOrigin(0.5);

    // ── Buttons ──────────────────────────────────────────────────────────
    const btnY = H * 0.60;
    this._makeBtn(W / 2, btnY,           '▶  New Journey', 0xe94560, () => this._startNew());
    if (hasSave()) {
      this._makeBtn(W / 2, btnY + 64, '⟳  Continue',    0x0f3460, () => this._continue());
    }

    // ── Floating preview monsters ─────────────────────────────────────────
    const previewIds = [0, 17, 32];
    previewIds.forEach((id, i) => {
      const x = W * (0.18 + i * 0.32);
      const y = H * 0.80;
      const key = `mon_${id}`;
      if (this.textures.exists(key)) {
        const img = this.add.image(x, y, key).setDisplaySize(70, 70).setAlpha(0.7);
        this.tweens.add({
          targets: img,
          y: y - 10,
          duration: 2000 + i * 400,
          yoyo: true, repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }
    });

    // ── Version ───────────────────────────────────────────────────────────
    this.add.text(W - 10, H - 10, 'v1.0', {
      fontFamily: 'Nunito, sans-serif', fontSize: 12, color: '#444466',
    }).setOrigin(1, 1);
  }

  private _makeBtn(x: number, y: number, label: string, color: number, cb: () => void): void {
    const btn = this.add.rectangle(x, y, 260, 52, color, 1)
      .setInteractive({ useHandCursor: true })
      .setStrokeStyle(2, 0xffffff, 0.15);

    const txt = this.add.text(x, y, label, {
      fontFamily: 'Nunito, sans-serif',
      fontSize:   18,
      color:      '#ffffff',
      fontStyle:  'bold',
    }).setOrigin(0.5);

    btn.on('pointerover',  () => { btn.setFillStyle(Phaser.Display.Color.IntegerToColor(color).brighten(30).color); });
    btn.on('pointerout',   () => { btn.setFillStyle(color); });
    btn.on('pointerdown',  () => { this.cameras.main.shake(80, 0.004); setTimeout(cb, 100); });
  }

  private _startNew(): void {
    // Name input via browser prompt (simple, avoids building a full text-input scene)
    const name = prompt('Enter your trainer name:', 'Trainer') ?? 'Trainer';
    const trimmed = name.trim().slice(0, 16) || 'Trainer';
    GameState.newGame(trimmed);
    this._launchWorld();
  }

  private _continue(): void {
    const loaded = GameState.loadOrNew();
    if (!loaded) { this._startNew(); return; }
    this._launchWorld();
  }

  private _launchWorld(): void {
    UIManager.updateHUD();
    const bonus = GameState.claimDailyBonus();
    if (bonus.claimed) {
      UIManager.showNotif(`🎁 Daily bonus: +${bonus.gold} gold!`, 'ach');
    }
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('WorldScene');
    });
  }
}
