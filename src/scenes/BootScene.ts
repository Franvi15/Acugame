import Phaser from 'phaser';
import { getSpriteDataURI } from '@/utils/MonsterSprite';
import { MONSTERS } from '@/data/monsters';

export class BootScene extends Phaser.Scene {
  constructor() { super({ key: 'BootScene' }); }

  preload(): void {
    // Generate all monster textures from SVG
    MONSTERS.forEach(base => {
      const key = `mon_${base.id}`;
      if (this.textures.exists(key)) return;
      const uri = getSpriteDataURI(base.id);
      this.load.image(key, uri);
    });

    // Minimal loading bar
    const bar = this.add.graphics();
    this.load.on('progress', (v: number) => {
      bar.clear();
      bar.fillStyle(0xe94560, 1);
      bar.fillRect(
        this.cameras.main.width / 2 - 150,
        this.cameras.main.height / 2,
        300 * v, 6,
      );
    });
  }

  create(): void {
    this.scene.start('TitleScene');
  }
}
