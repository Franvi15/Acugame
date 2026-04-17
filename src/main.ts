import Phaser from 'phaser';
import { BootScene }   from './scenes/BootScene';
import { TitleScene }  from './scenes/TitleScene';
import { WorldScene }  from './scenes/WorldScene';
import { BattleScene } from './scenes/BattleScene';
import { UIManager }   from './ui/UIManager';

// ── Expose UIManager globally for inline onclick handlers ─────────────────
(window as any).UIManager = UIManager;

// ── Phaser Game Config ────────────────────────────────────────────────────
const config: Phaser.Types.Core.GameConfig = {
  type:            Phaser.AUTO,
  width:           window.innerWidth,
  height:          window.innerHeight,
  backgroundColor: '#0d0d1a',
  parent:          'game-container',
  scene:           [BootScene, TitleScene, WorldScene, BattleScene],
  scale: {
    mode:       Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  dom: { createContainer: false },
  render: {
    antialias:     true,
    pixelArt:      false,
    roundPixels:   false,
  },
};

const game = new Phaser.Game(config);

// Re-export so UIManager can fire events on the game if needed
(window as any).phaserGame = game;

export default game;
