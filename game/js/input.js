// input.js — mouse + keyboard for Kebun Lestari. Hit-testing reuses the
// geometry exported by render.js so clicks land exactly where things draw.
import { CROPS, CROP_ORDER, DECOR, DECOR_ORDER, TOOLS, FERT_PRICE } from './data.js';
import { plotRect, decorSlotRect, toolRect, tabRect, END_DAY, SOUND_BTN, HELP_BTN, SIDEBAR } from './render.js';
import { applyTool, buySeed, buyFert, convertCompost, sellCrop, sellAll, deliverOrder, buyDecor, endDay, priceOf } from './state.js';
import { sfx, toggleMute, isMuted, startMusic, startRain, stopRain } from './audio.js';

function inRect(mx, my, r) { return mx >= r.x && mx < r.x + r.w && my >= r.y && my < r.y + r.h; }

export function attachInput(canvas, st, ui, hooks) {
  function pos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * (canvas.width / rect.width), y: (e.clientY - rect.top) * (canvas.height / rect.height) };
  }
  canvas.addEventListener('mousemove', (e) => { const p = pos(e); ui.mouse.x = p.x; ui.mouse.y = p.y; });
  canvas.addEventListener('click', (e) => {
    const p = pos(e);
    startMusic();
    if (ui.help) { ui.help = false; return; }
    if (st.phase === 'title') { st.phase = 'play'; sfx.day(); return; }
    if (st.phase === 'won' || st.phase === 'lost') { hooks.restart(); return; }
    // Top bar buttons.
    if (inRect(p.x, p.y, SOUND_BTN)) { ui.muted = toggleMute(); return; }
    if (inRect(p.x, p.y, HELP_BTN)) { ui.help = true; return; }
    if (inRect(p.x, p.y, END_DAY)) { doEndDay(st); return; }
    // Tools.
    for (let i = 0; i < TOOLS.length; i += 1) {
      if (inRect(p.x, p.y, toolRect(i))) { st.tool = TOOLS[i].id; st.selectedPlot = -1; sfx.click(); return; }
    }
    // Decor slots (click empty slot with decor tool = quick-buy selected decor).
    for (let i = 0; i < 6; i += 1) {
      if (inRect(p.x, p.y, decorSlotRect(i))) {
        if (!st.decorSlots[i] && st.tool === 'decor') {
          if (buyDecor(st, st.selDecor)) sfx.coin(); else sfx.error();
        }
        return;
      }
    }
    // Garden plots.
    for (let i = 0; i < 24; i += 1) {
      if (inRect(p.x, p.y, plotRect(i))) {
        const before = JSON.stringify([st.coins, st.fert, st.plots[i].crop, st.plots[i].growth, st.plots[i].moisture]);
        const ok = applyTool(st, i);
        if (ok) {
          if (st.tool === 'water') sfx.water();
          else if (st.tool === 'harvest') sfx.harvest();
          else if (st.tool === 'plant') sfx.plant();
          else if (st.tool === 'spray') sfx.spray();
          else if (st.tool === 'hoe') sfx.hoe();
          else sfx.click();
          if (st.tool === 'inspect') st.inspect = null;
        } else sfx.error();
        return;
      }
    }
    // Sidebar tabs.
    for (let i = 0; i < 4; i += 1) {
      if (inRect(p.x, p.y, tabRect(i))) { st.tab = ['benih', 'pasar', 'pesanan', 'decor'][i]; sfx.click(); return; }
    }
    // Sidebar content clicks.
    if (p.x >= SIDEBAR.x && p.x < SIDEBAR.x + SIDEBAR.w && p.y >= SIDEBAR.y + 40) {
      sidebarClick(st, p, ui);
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'h' || e.key === 'H') { ui.help = !ui.help; return; }
    if (e.key === 'm' || e.key === 'M') { ui.muted = toggleMute(); return; }
    if (st.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) { st.phase = 'play'; sfx.day(); return; }
    if ((st.phase === 'won' || st.phase === 'lost') && (e.key === 'r' || e.key === 'R' || e.key === 'Enter')) { hooks.restart(); return; }
    if (st.phase !== 'play') return;
    if (e.key === ' ') { e.preventDefault(); doEndDay(st); return; }
    const tool = TOOLS.find((t) => t.key === e.key);
    if (tool) { st.tool = tool.id; sfx.click(); }
  });
  function doEndDay(st2) {
    const prevLevel = st2.level;
    endDay(st2);
    sfx.day();
    if (st2.level > prevLevel) sfx.levelup();
    const w = st2.weather[Math.min(st2.day - 1, 27)];
    if (w === 'hujan' || w === 'badai') startRain(); else stopRain();
  }
}

function sidebarClick(st, p, ui) {
  const box = { x: SIDEBAR.x + 10, y: SIDEBAR.y + 40, w: SIDEBAR.w - 20, h: SIDEBAR.h - 50 };
  if (st.tab === 'benih') {
    let y = box.y + 30;
    for (const id of CROP_ORDER) {
      if (p.y >= y && p.y < y + 34) {
        if (p.x > box.x + box.w - 70) { // buy seed
          if (buySeed(st, id, 1)) sfx.coin(); else sfx.error();
        } else { st.selSeed = id; st.tool = 'plant'; sfx.click(); }
        return;
      }
      y += 38;
      if (y > box.y + box.h - 40) break;
    }
    const fy = box.y + box.h - 34;
    if (p.y >= fy && p.y < fy + 30) {
      if (p.x > box.x + box.w - 130) { if (buyFert(st, 1)) sfx.coin(); else sfx.error(); }
      else if (convertCompost(st)) sfx.coin();
    }
  } else if (st.tab === 'pasar') {
    const fy = box.y + box.h - 34;
    if (p.y >= fy && p.y < fy + 30) { if (sellAll(st) > 0) sfx.coin(); else sfx.error(); return; }
    let y = box.y + 44;
    for (const id of CROP_ORDER) {
      if (p.y >= y && p.y < y + 30) {
        if ((st.basket[id] || 0) > 0) { const g = sellCrop(st, id, st.basket[id]); if (g) sfx.coin(); }
        return;
      }
      y += 34;
      if (y > box.y + box.h - 40) break;
    }
  } else if (st.tab === 'pesanan') {
    let y = box.y + 30;
    for (const o of st.orders) {
      if (p.y >= y && p.y < y + 62) {
        if (deliverOrder(st, o.id)) sfx.coin(); else sfx.error();
        return;
      }
      y += 70;
    }
  } else if (st.tab === 'dekor') {
    let y = box.y + 30;
    for (const id of DECOR_ORDER) {
      if (p.y >= y && p.y < y + 52) {
        st.selDecor = id; st.tool = 'decor';
        if (buyDecor(st, id)) sfx.coin(); else sfx.error();
        return;
      }
      y += 58;
    }
  }
}
