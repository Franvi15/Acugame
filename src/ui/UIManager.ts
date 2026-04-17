import type { MonsterInstance, ItemKey } from '@/types';
import { GameState } from '@/systems/GameState';
import { getMonsterById } from '@/data/monsters';
import { ITEMS } from '@/data/items';
import { ACHIEVEMENTS } from '@/data/achievements';
import { setSprite, getMonsterSVG } from '@/utils/MonsterSprite';
import { TYPE_BG, TYPE_COLORS } from '@/systems/TypeChart';

// ── Panel IDs ──────────────────────────────────────────────────────────────
type PanelId = 'garden' | 'party' | 'inventory' | 'shop' | 'achievements';

let _currentPanel: PanelId | null = null;
let _viewingMonIdx = -1;

// ── Public API (called from onclick in index.html) ─────────────────────────
export const UIManager = {

  // ── HUD ────────────────────────────────────────────────────────────────
  updateHUD(): void {
    const s = GameState.get();
    GameState.recalcTrainerLevel();
    const hud = document.getElementById('hud');
    if (!hud) return;
    hud.classList.add('visible');
    setText('hud-name',    s.playerName);
    setText('hud-tlevel',  String(s.trainerLevel));
    setText('hud-gold',    String(s.gold));
    setText('hud-caught',  String(s.caught.length));
    setText('hud-wins',    String(s.wins));
  },

  hideHUD(): void {
    document.getElementById('hud')?.classList.remove('visible');
  },

  // ── Panels ─────────────────────────────────────────────────────────────
  openPanel(id: PanelId): void {
    closeAllPanels();
    _currentPanel = id;
    const el = document.getElementById(`panel-${id}`);
    if (!el) return;
    el.classList.add('open');

    // Nav button active state
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    const navBtn = document.getElementById(`nav-${id}`);
    navBtn?.classList.add('active');

    if (id === 'garden')       UIManager.renderGarden('all');
    if (id === 'party')        UIManager.renderParty();
    if (id === 'inventory')    UIManager.renderInventory();
    if (id === 'shop')         UIManager.renderShop();
    if (id === 'achievements') UIManager.renderAchievements();
  },

  closePanel(): void {
    closeAllPanels();
    _currentPanel = null;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('nav-map')?.classList.add('active');
  },

  showMap(): void {
    UIManager.closePanel();
    (window as any).phaserGame?.events?.emit('showMap');
  },

  // ── Garden ─────────────────────────────────────────────────────────────
  renderGarden(filter: string): void {
    const s    = GameState.get();
    let list   = [...s.caught];
    if (filter !== 'all') list = list.filter(m => getMonsterById(m.baseId).rarity === filter);

    const grid  = document.getElementById('garden-grid')!;
    const empty = document.getElementById('garden-empty')!;

    if (list.length === 0) {
      grid.innerHTML   = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';

    grid.innerHTML = list.map(mon => {
      const base = getMonsterById(mon.baseId);
      return `
        <div class="garden-card" onclick="UIManager.showMonDetail('${mon.instanceId}')">
          <div class="mon-sprite">${spriteInline(mon.baseId, 80)}</div>
          <div class="mon-name">${mon.nickname ?? base.name}</div>
          <div class="mon-sub">Lv ${mon.level} · ${base.type}</div>
          <span class="rarity-badge r-${base.rarity}">${base.rarity.toUpperCase()}</span>
        </div>`;
    }).join('');
  },

  filterGarden(filter: string, btn: HTMLElement): void {
    document.querySelectorAll('.g-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    UIManager.renderGarden(filter);
  },

  // ── Party ──────────────────────────────────────────────────────────────
  renderParty(): void {
    const s     = GameState.get();
    const slots = document.getElementById('party-slots')!;

    const slotHTML = Array.from({ length: 3 }, (_, i) => {
      const mon = s.party[i];
      if (!mon) {
        return `<div class="party-slot empty">
          <span>Empty Slot</span>
        </div>`;
      }
      const base   = getMonsterById(mon.baseId);
      const hpPct  = Math.round((mon.currentHp / mon.maxHp) * 100);
      const isLead = i === s.activeMonIdx;
      return `
        <div class="party-slot${isLead ? ' active-lead' : ''}"
             onclick="UIManager.showMonDetail('${mon.instanceId}')">
          ${isLead ? '<div style="font-size:.6rem;color:var(--gold);margin-bottom:.2rem">★ LEAD</div>' : ''}
          <div class="slot-sprite">${spriteInline(mon.baseId, 70)}</div>
          <div class="slot-name">${mon.nickname ?? base.name}</div>
          <div class="slot-info">Lv ${mon.level} · ${base.type} · HP ${mon.currentHp}/${mon.maxHp}</div>
          <div class="party-hp-bar">
            <div class="party-hp-fill" style="width:${hpPct}%;background:${hpPct < 25 ? 'var(--red)' : 'linear-gradient(to right,var(--green),var(--teal))'}"></div>
          </div>
        </div>`;
    }).join('');

    slots.innerHTML = slotHTML;

    // Reserve: caught monsters not in party
    const reserve = document.getElementById('reserve-grid')!;
    const inParty = new Set(s.party.map(m => m.instanceId));
    const notIn   = s.caught.filter(m => !inParty.has(m.instanceId));

    reserve.innerHTML = notIn.map(mon => {
      const base = getMonsterById(mon.baseId);
      return `
        <div class="garden-card" onclick="UIManager.toggleParty('${mon.instanceId}')">
          <div class="mon-sprite">${spriteInline(mon.baseId, 70)}</div>
          <div class="mon-name">${mon.nickname ?? base.name}</div>
          <div class="mon-sub">Lv ${mon.level}</div>
          <span class="rarity-badge r-${base.rarity}">${base.rarity.toUpperCase()}</span>
          <div style="margin-top:.4rem;font-size:.7rem;color:var(--teal)">+ Add to party</div>
        </div>`;
    }).join('');
  },

  toggleParty(instanceId: string): void {
    const added = GameState.addToParty(instanceId);
    if (!added) {
      UIManager.showNotif('Party full! Remove a member first.', '');
    } else {
      UIManager.showNotif('Added to party!', 'success');
      GameState.save();
    }
    UIManager.renderParty();
    UIManager.updateHUD();
  },

  // ── Inventory ──────────────────────────────────────────────────────────
  renderInventory(): void {
    const s    = GameState.get();
    const grid = document.getElementById('inv-grid')!;
    grid.innerHTML = ITEMS.map(item => {
      const count = s.inventory[item.key as ItemKey] ?? 0;
      return `
        <div class="inv-item">
          <div class="item-icon">${item.icon}</div>
          <div class="item-name">${item.name}</div>
          <div class="item-count">×${count}</div>
          <div class="item-desc">${item.desc}</div>
          ${item.usable && count > 0 ? `<button class="btn sm" style="margin-top:.5rem" onclick="UIManager.useItemOnLead('${item.key}')">Use</button>` : ''}
        </div>`;
    }).join('');
  },

  useItemOnLead(key: string): void {
    const lead = GameState.getLead();
    if (!lead) { UIManager.showNotif('No lead monster!', ''); return; }
    if (!GameState.hasItem(key as ItemKey)) { UIManager.showNotif('None left!', ''); return; }

    GameState.useItem(key as ItemKey);
    if (key === 'potion')     { lead.currentHp = Math.min(lead.maxHp, lead.currentHp + 30);  UIManager.showNotif(`${leadName(lead)} restored 30 HP!`, 'success'); }
    if (key === 'superPotion'){ lead.currentHp = Math.min(lead.maxHp, lead.currentHp + 80);  UIManager.showNotif(`${leadName(lead)} restored 80 HP!`, 'success'); }
    if (key === 'fullHeal')   {
      lead.currentHp = lead.maxHp;
      lead.status    = null;
      lead.moves.forEach(m => m.currentPP = m.pp);
      UIManager.showNotif(`${leadName(lead)} fully healed!`, 'success');
    }
    if (key === 'moonFruit') {
      lead.bond = Math.min(100, lead.bond + 20);
      UIManager.showNotif(`${leadName(lead)}'s bond increased!`, 'success');
    }
    if (key === 'evoStone') {
      const result = GameState.evolve(lead);
      if (result) {
        const newBase = getMonsterById(result.baseId);
        UIManager.showNotif(`${leadName(lead)} evolved into ${newBase.name}!`, 'ach');
      } else {
        UIManager.showNotif('This monster cannot evolve.', '');
      }
    }

    GameState.save();
    UIManager.renderInventory();
    UIManager.updateHUD();
  },

  // ── Shop ───────────────────────────────────────────────────────────────
  renderShop(): void {
    const s    = GameState.get();
    const grid = document.getElementById('shop-grid')!;
    setText('shop-gold', String(s.gold));
    grid.innerHTML = ITEMS.map(item => `
      <div class="shop-item">
        <div class="item-icon">${item.icon}</div>
        <div class="item-name">${item.name}</div>
        <div class="item-cost">💰 ${item.cost}</div>
        <div class="item-desc">${item.desc}</div>
        <button class="btn sm gold" onclick="UIManager.buyItem('${item.key}',${item.cost})">Buy</button>
      </div>`).join('');
  },

  buyItem(key: string, cost: number): void {
    const ok = GameState.buyItem(key as ItemKey, cost);
    if (!ok) { UIManager.showNotif('Not enough gold!', ''); return; }
    UIManager.showNotif(`Bought ${ITEMS.find(i => i.key === key)?.name}!`, 'success');
    UIManager.renderShop();
    UIManager.updateHUD();
  },

  // ── Achievements ───────────────────────────────────────────────────────
  renderAchievements(): void {
    const s    = GameState.get();
    const list = document.getElementById('ach-list')!;
    list.innerHTML = ACHIEVEMENTS.map(ach => {
      const unlocked = s.unlockedAchievements.includes(ach.id);
      return `
        <div class="ach-item${unlocked ? ' unlocked' : ''}" style="opacity:${unlocked ? 1 : 0.5}">
          <div class="ach-icon">${ach.icon}</div>
          <div class="ach-info">
            <div class="ach-name">${ach.name}</div>
            <div class="ach-desc">${ach.desc}</div>
          </div>
          ${unlocked ? '<div class="ach-badge">DONE</div>' : ''}
        </div>`;
    }).join('');
  },

  // ── Monster Detail ─────────────────────────────────────────────────────
  showMonDetail(instanceId: string): void {
    const s   = GameState.get();
    const mon = s.caught.find(m => m.instanceId === instanceId);
    if (!mon) return;
    _viewingMonIdx = s.caught.indexOf(mon);

    const base = getMonsterById(mon.baseId);
    const detail = document.getElementById('mon-detail')!;

    setSprite(document.getElementById('mdb-sprite'), mon.baseId, 100);
    setText('mdb-name',  mon.nickname ?? base.name);
    setText('mdb-sign',  base.sign);
    setText('mdb-level', String(mon.level));
    setText('mdb-bond',  `${mon.bond}/100`);
    setText('mdb-desc',  base.desc);

    const badges = document.getElementById('mdb-badges')!;
    badges.innerHTML = `
      <span class="type-badge t-${base.type}">${base.type}</span>
      <span class="rarity-badge r-${base.rarity}">${base.rarity.toUpperCase()}</span>`;

    // Stats
    const stats = document.getElementById('mdb-stats')!;
    const maxStat = 250;
    stats.innerHTML = (['hp','atk','def','spd','spc'] as const).map(k => {
      const val = k === 'hp' ? mon.maxHp : mon[k];
      const pct = Math.min(100, Math.round((val / maxStat) * 100));
      return `
        <div class="stat-row">
          <span class="stat-label">${k.toUpperCase()}</span>
          <div class="stat-bar-bg"><div class="stat-bar-fill" style="width:${pct}%"></div></div>
          <span class="stat-val">${val}</span>
        </div>`;
    }).join('');

    // Moves
    const movesEl = document.getElementById('mdb-moves')!;
    movesEl.innerHTML = mon.moves.map(m => {
      const bg = TYPE_BG[m.type] ?? '#1e1e35';
      const fc = TYPE_COLORS[m.type] ?? '#fff';
      return `<span class="mdb-move" style="background:${bg};color:${fc}">${m.name} (${m.type})</span>`;
    }).join('');

    setText('mdb-passive',      base.passive);
    setText('mdb-passive-desc', base.passiveDesc);

    // Evolution info
    const evoEl = document.getElementById('mdb-evo-info')!;
    if (base.evolves !== null && base.evolveLv !== null && !mon.evolved) {
      const evoBase = getMonsterById(base.evolves);
      evoEl.style.display = 'block';
      evoEl.innerHTML = `Evolves into <b style="color:var(--gold)">${evoBase.name}</b> at level ${base.evolveLv}.
        ${mon.level >= base.evolveLv ? ' <span style="color:var(--green)">Ready!</span>' : `(${base.evolveLv - mon.level} levels to go)`}`;
    } else {
      evoEl.style.display = 'none';
    }

    // Set Lead button
    const leadBtn = document.getElementById('mdb-setlead-btn')!;
    const inParty = s.party.some(p => p.instanceId === instanceId);
    leadBtn.textContent = inParty ? 'Set as Lead' : 'Add to Party';

    detail.classList.add('open');
  },

  closeMonDetail(): void {
    document.getElementById('mon-detail')?.classList.remove('open');
    _viewingMonIdx = -1;
  },

  setAsLead(): void {
    const s   = GameState.get();
    const mon = s.caught[_viewingMonIdx];
    if (!mon) return;

    const inParty = s.party.some(p => p.instanceId === mon.instanceId);
    if (inParty) {
      GameState.setLead(mon.instanceId);
      UIManager.showNotif(`${leadName(mon)} is now the lead!`, 'success');
    } else {
      const added = GameState.addToParty(mon.instanceId);
      if (added) UIManager.showNotif(`${leadName(mon)} added to party!`, 'success');
      else       UIManager.showNotif('Party is full (max 3).', '');
    }
    GameState.save();
    UIManager.closeMonDetail();
    UIManager.updateHUD();
  },

  // ── Popup ──────────────────────────────────────────────────────────────
  showPopup(title: string, body: string, spriteBaseId?: number, btnText = 'OK', onOk?: () => void): void {
    const popup = document.getElementById('popup')!;
    setText('popup-title', title);
    setText('popup-body',  body);

    const spriteEl = document.getElementById('popup-sprite')!;
    if (spriteBaseId !== undefined) setSprite(spriteEl, spriteBaseId, 110);
    else spriteEl.innerHTML = '';

    const btn = document.getElementById('popup-ok')!;
    btn.textContent = btnText;
    btn.onclick = () => {
      popup.classList.remove('open');
      onOk?.();
    };
    popup.classList.add('open');
  },

  closePopup(): void {
    document.getElementById('popup')?.classList.remove('open');
  },

  // ── Notifications ──────────────────────────────────────────────────────
  showNotif(msg: string, cls: string): void {
    const stack = document.getElementById('notif-stack')!;
    const el    = document.createElement('div');
    el.className = `notif-toast ${cls}`;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  },
};

// ── Helpers ────────────────────────────────────────────────────────────────
function closeAllPanels(): void {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('open'));
}

function setText(id: string, text: string): void {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function spriteInline(baseId: number, size: number): string {
  return getMonsterSVG(baseId, size);
}

function leadName(mon: MonsterInstance): string {
  return mon.nickname ?? getMonsterById(mon.baseId).name;
}

// Expose to global so inline onclick handlers in index.html work
(window as any).UIManager = UIManager;
