// render.js — all drawing for Kebun Lestari on one 1280x720 canvas.
// Vector art only (no images, no emoji in canvas — headless-safe).
import { CROPS, CROP_ORDER, SEASONS, WEATHER, DECOR, DECOR_ORDER, TOOLS, ORDER_NAMES, YEAR_DAYS, WIN_COINS } from './data.js';
import { seasonOf, seasonDay, priceOf, beautyOf, marketPremium, xpNeed, describePlot } from './state.js';

export const W = 1280, H = 720;
// Garden grid: 4 rows x 6 cols, decor strip on the left margin.
export const GX = 72, GY = 102, GW = 808, GH = 452;
export const PW = 128, PH = 105, PGAPX = 8, PGAPY = 10;
export const SIDEBAR = { x: 896, y: 102, w: 368, h: 454 };

export function plotRect(i) {
  const r = Math.floor(i / 6), c = i % 6;
  return { x: GX + c * (PW + PGAPX), y: GY + r * (PH + PGAPY), w: PW, h: PH };
}
export function decorSlotRect(i) {
  return { x: 16, y: 108 + i * 74, w: 44, h: 64 };
}
export function toolRect(i) {
  return { x: 16 + i * 156, y: 566, w: 148, h: 62 };
}
export function tabRect(i) {
  return { x: SIDEBAR.x + i * 92, y: SIDEBAR.y, w: 92, h: 30 };
}
export const END_DAY = { x: 1060, y: 10, w: 204, h: 44 };
export const SOUND_BTN = { x: 956, y: 10, w: 44, h: 44 };
export const HELP_BTN = { x: 1006, y: 10, w: 44, h: 44 };

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
function leaf(c, x, y, len, ang, color) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = color; c.beginPath(); c.ellipse(0, -len / 2, len / 4, len / 2, 0, 0, Math.PI * 2); c.fill();
  c.restore();
}
function text(c, s, x, y, size, color, align = 'left', bold = false) {
  c.fillStyle = color; c.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function inRect(mx, my, r) { return mx >= r.x && mx < r.x + r.w && my >= r.y && my < r.y + r.h; }

// ---- crop plant drawing, stage 0..3 ----
function drawPlant(c, id, stage, x, y, scale, yieldLeft, withered) {
  const crop = CROPS[id];
  const cx = x, base = y;
  if (withered) {
    c.strokeStyle = '#8d7b5a'; c.lineWidth = 3 * scale;
    c.beginPath(); c.moveTo(cx, base); c.quadraticCurveTo(cx - 12 * scale, base - 14 * scale, cx - 18 * scale, base - 6 * scale); c.stroke();
    c.beginPath(); c.moveTo(cx, base); c.quadraticCurveTo(cx + 12 * scale, base - 12 * scale, cx + 16 * scale, base - 4 * scale); c.stroke();
    return;
  }
  if (stage === 0) { // sprout
    c.strokeStyle = '#4caf50'; c.lineWidth = 2.5 * scale;
    c.beginPath(); c.moveTo(cx, base); c.lineTo(cx, base - 12 * scale); c.stroke();
    leaf(c, cx, base - 12 * scale, 10 * scale, -0.7, crop.leaf);
    leaf(c, cx, base - 12 * scale, 10 * scale, 0.7, crop.leaf);
    return;
  }
  const h = stage === 1 ? 22 : stage === 2 ? 34 : 40;
  c.strokeStyle = '#2e7d32'; c.lineWidth = 3.5 * scale;
  c.beginPath(); c.moveTo(cx, base); c.quadraticCurveTo(cx - 4 * scale, base - h * 0.6 * scale, cx, base - h * scale); c.stroke();
  leaf(c, cx - 4 * scale, base - 14 * scale, 14 * scale, -0.9, crop.leaf);
  leaf(c, cx + 4 * scale, base - 20 * scale, 14 * scale, 0.9, crop.leaf);
  leaf(c, cx, base - h * scale, 13 * scale, -0.2, crop.leaf);
  if (stage === 2) leaf(c, cx + 2 * scale, base - 26 * scale, 12 * scale, 0.4, crop.leaf);
  if (stage === 3) {
    const n = Math.max(1, yieldLeft);
    const spots = [[-14, -16], [12, -22], [0, -30], [-6, -12], [14, -10]];
    for (let k = 0; k < Math.min(n, 5); k += 1) {
      circle(c, cx + spots[k][0] * scale, base + spots[k][1] * scale, (id === 'labu' || id === 'melon' ? 11 : 7) * scale);
      c.fillStyle = crop.color; c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)';
      circle(c, cx + spots[k][0] * scale - 2, base + spots[k][1] * scale - 2, 2 * scale); c.fill();
    }
    if (id === 'marigold') {
      for (let k = 0; k < 3; k += 1) {
        circle(c, cx + (k - 1) * 16 * scale, base - 30 * scale, 7 * scale);
        c.fillStyle = '#ffb300'; c.fill();
        circle(c, cx + (k - 1) * 16 * scale, base - 30 * scale, 3 * scale);
        c.fillStyle = '#ff8f00'; c.fill();
      }
    }
  }
}
function drawPest(c, pest, x, y) {
  if (pest === 'kutu') {
    c.fillStyle = '#222';
    for (const [dx, dy] of [[-6, -4], [4, -6], [0, 2], [7, 3], [-3, 6]]) { circle(c, x + dx, y + dy, 2.5); c.fill(); }
  } else if (pest === 'keong') {
    c.fillStyle = '#8d6e63'; circle(c, x, y, 7); c.fill();
    c.strokeStyle = '#5d4037'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 1.5); c.stroke();
    c.strokeStyle = '#8d6e63'; c.beginPath(); c.moveTo(x - 8, y + 5); c.lineTo(x + 8, y + 5); c.stroke();
  } else if (pest === 'burung') {
    c.fillStyle = '#5d4037';
    c.beginPath(); c.ellipse(x, y, 9, 6, 0, 0, Math.PI * 2); c.fill();
    circle(c, x + 8, y - 4, 4); c.fill();
    c.fillStyle = '#ffb300'; c.beginPath(); c.moveTo(x + 11, y - 4); c.lineTo(x + 16, y - 2); c.lineTo(x + 11, y - 1); c.fill();
  }
  text(c, '!', x + 14, y - 12, 16, '#d32f2f', 'center', true);
}
function drawWeatherIcon(c, kind, x, y, s = 1) {
  if (kind === 'cerah') {
    c.fillStyle = '#ffca28'; circle(c, x, y, 9 * s); c.fill();
    c.strokeStyle = '#ffca28'; c.lineWidth = 2;
    for (let a = 0; a < 8; a += 1) {
      const an = (a / 8) * Math.PI * 2;
      c.beginPath(); c.moveTo(x + Math.cos(an) * 12 * s, y + Math.sin(an) * 12 * s);
      c.lineTo(x + Math.cos(an) * 16 * s, y + Math.sin(an) * 16 * s); c.stroke();
    }
  } else if (kind === 'berawan') {
    c.fillStyle = '#eceff1'; circle(c, x - 5 * s, y + 2 * s, 6 * s); c.fill(); circle(c, x + 4 * s, y, 7 * s); c.fill(); circle(c, x + 10 * s, y + 3 * s, 5 * s); c.fill();
  } else {
    c.fillStyle = '#b0bec5'; circle(c, x - 5 * s, y, 6 * s); c.fill(); circle(c, x + 4 * s, y - 2 * s, 7 * s); c.fill(); circle(c, x + 10 * s, y + 1 * s, 5 * s); c.fill();
    c.strokeStyle = kind === 'badai' ? '#ffca28' : '#42a5f5'; c.lineWidth = 2 * s;
    if (kind === 'badai') { c.beginPath(); c.moveTo(x + 2, y + 8); c.lineTo(x - 2, y + 16); c.lineTo(x + 3, y + 16); c.lineTo(x - 1, y + 24); c.stroke(); }
    else for (const dx of [-6, 2, 10]) { c.beginPath(); c.moveTo(x + dx * s, y + 8 * s); c.lineTo(x + (dx - 2) * s, y + 15 * s); c.stroke(); }
  }
}

export function render(c, st, ui) {
  const season = seasonOf(st.day);
  const wToday = st.weather[Math.min(st.day - 1, YEAR_DAYS - 1)];
  const w = WEATHER[wToday];
  // Sky + ground.
  c.fillStyle = season.sky; c.fillRect(0, 0, W, H);
  // Sun / clouds in sky band.
  drawWeatherIcon(c, wToday === 'hujan' || wToday === 'badai' ? 'berawan' : 'cerah', 1200, 40, 1.4);
  c.fillStyle = season.ground; c.fillRect(0, 96, W, 470);
  // Terrace stripes.
  c.fillStyle = 'rgba(0,0,0,0.06)';
  for (let r = 0; r < 4; r += 1) c.fillRect(0, GY + r * (PH + PGAPY) - 4, W, PH + 8);
  // Season tint.
  c.fillStyle = season.tint; c.globalAlpha = 0.10; c.fillRect(0, 96, W, 470); c.globalAlpha = 1;

  drawTopBar(c, st, season, w, ui);
  drawCalendar(c, st, ui);
  drawDecorSlots(c, st, ui);
  drawGarden(c, st, ui);
  drawSidebar(c, st, ui);
  drawToolbar(c, st, ui);
  drawLog(c, st);
  drawWateringCan(c, st, ui);
  if (w.rain) drawRain(c, st);
  if (st.phase === 'title') drawTitle(c, st);
  if (st.phase === 'won' || st.phase === 'lost') drawEnd(c, st);
  if (ui.help) drawHelp(c);
}

function drawTopBar(c, st, season, w, ui) {
  c.fillStyle = '#2e4a2f'; c.fillRect(0, 0, W, 64);
  text(c, 'KEBUN LESTARI', 16, 24, 24, '#fff8e1', 'left', true);
  text(c, 'Tanam • Siram • Panen • Jual', 16, 48, 12, '#c8e6c9');
  text(c, `Koin: ${st.coins}`, 300, 24, 20, '#ffd54f', 'left', true);
  text(c, `Target ${WIN_COINS}`, 300, 46, 11, '#c8e6c9');
  // Level + XP bar.
  text(c, `Lv ${st.level}`, 470, 24, 18, '#ffffff', 'left', true);
  c.fillStyle = '#1b2f1c'; rr(c, 470, 36, 130, 12, 6); c.fill();
  c.fillStyle = '#7ee787'; rr(c, 470, 36, Math.max(4, 130 * (st.xp / xpNeed(st.level))), 12, 6); c.fill();
  text(c, `${st.xp}/${xpNeed(st.level)} XP`, 606, 42, 11, '#c8e6c9');
  // Season + day.
  text(c, `${season.name} • Hari ${st.day}/28`, 640, 24, 16, '#ffffff', 'left', true);
  drawWeatherIcon(c, st.weather[Math.min(st.day - 1, 27)], 660, 46, 0.9);
  text(c, `${w.name} — ${w.desc}`, 680, 46, 12, '#e3f2fd');
  // Buttons.
  c.fillStyle = inRect(ui.mouse.x, ui.mouse.y, SOUND_BTN) ? '#4a6b4d' : '#3a5a3e';
  rr(c, SOUND_BTN.x, SOUND_BTN.y, SOUND_BTN.w, SOUND_BTN.h, 8); c.fill();
  text(c, ui.muted ? 'BisU' : 'Suara', SOUND_BTN.x + 22, SOUND_BTN.y + 22, 11, '#fff', 'center', true);
  c.fillStyle = inRect(ui.mouse.x, ui.mouse.y, HELP_BTN) ? '#4a6b4d' : '#3a5a3e';
  rr(c, HELP_BTN.x, HELP_BTN.y, HELP_BTN.w, HELP_BTN.h, 8); c.fill();
  text(c, '?', HELP_BTN.x + 22, HELP_BTN.y + 22, 20, '#fff', 'center', true);
  c.fillStyle = inRect(ui.mouse.x, ui.mouse.y, END_DAY) ? '#ffb300' : '#ff8f00';
  rr(c, END_DAY.x, END_DAY.y, END_DAY.w, END_DAY.h, 10); c.fill();
  text(c, 'Akhiri Hari  [Space]', END_DAY.x + 102, END_DAY.y + 22, 15, '#3e2700', 'center', true);
}

function drawCalendar(c, st, ui) {
  c.fillStyle = 'rgba(255,255,255,0.75)'; rr(c, 16, 68, 1248, 26, 8); c.fill();
  for (let d = 1; d <= YEAR_DAYS; d += 1) {
    const s = SEASONS[Math.floor((d - 1) / 7) % 4];
    const x = 20 + (d - 1) * 44.4;
    if (d === st.day) { c.fillStyle = '#ff8f00'; rr(c, x - 2, 70, 42, 22, 5); c.fill(); }
    else { c.fillStyle = s.tint; rr(c, x - 2, 70, 42, 22, 5); c.fill(); }
    text(c, `${d}`, x + 12, 81, 11, d === st.day ? '#fff' : '#333', 'center', d === st.day);
    drawWeatherIcon(c, st.weather[d - 1], x + 30, 81, 0.55);
  }
}

function drawDecorSlots(c, st, ui) {
  text(c, 'DEKOR', 16, 104, 10, '#2e4a2f', 'left', true);
  for (let i = 0; i < 6; i += 1) {
    const r = decorSlotRect(i);
    const d = st.decorSlots[i];
    const hov = inRect(ui.mouse.x, ui.mouse.y, r);
    c.fillStyle = d ? '#fff8e1' : hov ? '#e8f5e9' : 'rgba(255,255,255,0.55)';
    rr(c, r.x, r.y, r.w, r.h, 8); c.fill();
    c.strokeStyle = '#8d6e63'; c.lineWidth = 1.5; rr(c, r.x, r.y, r.w, r.h, 8); c.stroke();
    if (d) {
      const label = { scarecrow: 'Orang2an', beehive: 'Lebah', pond: 'Kolam', flowers: 'Bunga', lamp: 'Lampion', fence: 'Pagar' }[d];
      drawDecorIcon(c, d, r.x + 22, r.y + 22, 1);
      text(c, label, r.x + 22, r.y + 50, 9, '#4e342e', 'center', true);
    } else {
      text(c, '+', r.x + 22, r.y + 26, 22, '#a5d6a7', 'center', true);
      text(c, 'slot', r.x + 22, r.y + 50, 9, '#78909c', 'center');
    }
  }
  text(c, `Indah ${beautyOf(st)} (+${Math.round(marketPremium(st) * 100)}%)`, 16, 552, 10, '#2e4a2f', 'left', true);
}

function drawDecorIcon(c, d, x, y, s) {
  if (d === 'scarecrow') {
    c.strokeStyle = '#6d4c41'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x, y + 14); c.stroke();
    c.beginPath(); c.moveTo(x - 12, y - 4); c.lineTo(x + 12, y - 4); c.stroke();
    c.fillStyle = '#ffb300'; circle(c, x, y - 16, 6); c.fill();
    c.fillStyle = '#ef6c00'; c.beginPath(); c.moveTo(x - 12, y - 4); c.lineTo(x, y + 8); c.lineTo(x + 12, y - 4); c.closePath(); c.fill();
  } else if (d === 'beehive') {
    c.fillStyle = '#ffb300';
    for (let k = 0; k < 3; k += 1) { rr(c, x - 12 + k * 3, y - 10 + k * 7, 24 - k * 6, 8, 4); c.fill(); }
  } else if (d === 'pond') {
    c.fillStyle = '#42a5f5'; c.beginPath(); c.ellipse(x, y, 16, 10, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#bbdefb'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, 10, 5, 0, 0, Math.PI * 2); c.stroke();
  } else if (d === 'flowers') {
    for (const [dx, col] of [[-10, '#ff5d8f'], [0, '#ffb300'], [10, '#ab47bc']]) {
      circle(c, x + dx, y - 4, 5); c.fillStyle = col; c.fill();
      circle(c, x + dx, y - 4, 2); c.fillStyle = '#fff'; c.fill();
    }
    c.strokeStyle = '#43a047'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 10, y + 2); c.lineTo(x - 10, y + 12); c.moveTo(x, y + 2); c.lineTo(x, y + 12); c.moveTo(x + 10, y + 2); c.lineTo(x + 10, y + 12); c.stroke();
  } else if (d === 'lamp') {
    c.fillStyle = '#ff7043'; rr(c, x - 7, y - 12, 14, 20, 6); c.fill();
    c.fillStyle = '#fff59d'; circle(c, x, y - 2, 4); c.fill();
    c.strokeStyle = '#5d4037'; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x, y - 18); c.stroke();
  } else if (d === 'fence') {
    c.fillStyle = '#8d6e63';
    for (const dx of [-12, -2, 8]) { rr(c, x + dx, y - 12, 7, 24, 2); c.fill(); }
    c.fillRect(x - 14, y - 6, 30, 4); c.fillRect(x - 14, y + 4, 30, 4);
  }
}

function drawGarden(c, st, ui) {
  for (let i = 0; i < 24; i += 1) {
    const r = plotRect(i);
    const p = st.plots[i];
    const hov = inRect(ui.mouse.x, ui.mouse.y, r);
    // Soil.
    c.fillStyle = p.tilled ? (p.moisture >= 2 ? '#5d4037' : '#6d4c41') : '#8a9a5b';
    rr(c, r.x, r.y, r.w, r.h, 10); c.fill();
    if (p.tilled) {
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2;
      for (let k = 1; k <= 3; k += 1) { c.beginPath(); c.moveTo(r.x + 8, r.y + (k * r.h) / 4); c.lineTo(r.x + r.w - 8, r.y + (k * r.h) / 4); c.stroke(); }
    } else {
      // Grass tufts.
      c.strokeStyle = '#558b2f'; c.lineWidth = 2;
      for (const [dx, dy] of [[20, 20], [60, 60], [100, 30]]) {
        c.beginPath(); c.moveTo(r.x + dx, r.y + dy + 8); c.lineTo(r.x + dx - 3, r.y + dy - 4); c.moveTo(r.x + dx, r.y + dy + 8); c.lineTo(r.x + dx + 3, r.y + dy - 4); c.stroke();
      }
      text(c, 'Cangkul', r.x + r.w / 2, r.y + r.h - 12, 10, '#e8f5e9', 'center');
    }
    if (hov) { c.strokeStyle = '#ffeb3b'; c.lineWidth = 3; rr(c, r.x, r.y, r.w, r.h, 10); c.stroke(); }
    if (st.selectedPlot === i) { c.strokeStyle = '#fff'; c.lineWidth = 3; rr(c, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 8); c.stroke(); }
    // Moisture drops.
    if (p.tilled && p.moisture > 0) {
      c.fillStyle = '#4fc3f7';
      for (let k = 0; k < p.moisture; k += 1) { circle(c, r.x + 14 + k * 12, r.y + 14, 3.5); c.fill(); }
    }
    if (p.crop) {
      const crop = CROPS[p.crop];
      const frac = p.growth / crop.grow;
      const stage = p.withered ? -1 : frac >= 1 ? 3 : frac >= 0.55 ? 2 : frac >= 0.2 ? 1 : 0;
      drawPlant(c, p.crop, stage, r.x + r.w / 2, r.y + r.h - 18, 1.1, p.yieldLeft, p.withered);
      if (p.growth < crop.grow && !p.withered) {
        c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, r.x + 14, r.y + r.h - 12, r.w - 28, 6, 3); c.fill();
        c.fillStyle = '#8bc34a'; rr(c, r.x + 14, r.y + r.h - 12, (r.w - 28) * frac, 6, 3); c.fill();
      }
      if (p.pest) drawPest(c, p.pest, r.x + r.w - 22, r.y + 22);
      if (p.fertBoost) text(c, '+Pupuk', r.x + r.w / 2, r.y + 12, 10, '#fff176', 'center', true);
      if (p.withered) text(c, 'LAYU', r.x + r.w / 2, r.y + 16, 12, '#ffccbc', 'center', true);
      if (stage === 3) text(c, 'PANEN!', r.x + r.w / 2, r.y + 16, 12, '#fff176', 'center', true);
    }
    // Bees over beehive-boosted plots.
    if (st.decorSlots.includes('beehive') && p.crop && !p.withered) {
      const t = st.tick;
      const bx = r.x + 20 + ((t * 0.7 + i * 37) % 80);
      const by = r.y + 30 + Math.sin((t + i * 13) / 12) * 8;
      c.fillStyle = '#ffca28'; circle(c, bx, by, 3); c.fill();
      c.fillStyle = '#333'; c.fillRect(bx - 1, by - 1, 2, 2);
    }
  }
  // Inspect line.
  if (st.selectedPlot >= 0) {
    c.fillStyle = 'rgba(0,0,0,0.55)'; rr(c, GX, GY + GH - 2, GW, 22, 6); c.fill();
    text(c, describePlot(st, st.selectedPlot), GX + 10, GY + GH + 9, 12, '#fff');
  }
}

function drawSidebar(c, st, ui) {
  const sb = SIDEBAR;
  c.fillStyle = '#f5efe0'; rr(c, sb.x, sb.y, sb.w, sb.h, 12); c.fill();
  c.strokeStyle = '#bcaaa4'; c.lineWidth = 1.5; rr(c, sb.x, sb.y, sb.w, sb.h, 12); c.stroke();
  const tabs = ['Benih', 'Pasar', 'Pesanan', 'Dekor'];
  const tabIds = ['benih', 'pasar', 'pesanan', 'dekor'];
  tabs.forEach((t, i) => {
    const r = tabRect(i);
    const active = st.tab === tabIds[i];
    c.fillStyle = active ? '#2e4a2f' : '#d7ccc8';
    rr(c, r.x, r.y, r.w, r.h, 6); c.fill();
    text(c, t, r.x + r.w / 2, r.y + 15, 13, active ? '#fff' : '#4e342e', 'center', true);
  });
  const content = { x: sb.x + 10, y: sb.y + 40, w: sb.w - 20, h: sb.h - 50 };
  if (st.tab === 'benih') drawSeedPanel(c, st, ui, content);
  else if (st.tab === 'pasar') drawMarketPanel(c, st, ui, content);
  else if (st.tab === 'pesanan') drawOrderPanel(c, st, ui, content);
  else drawDecorPanel(c, st, ui, content);
}

function drawSeedPanel(c, st, ui, box) {
  text(c, 'Benih — klik untuk memilih, lalu Tanam', box.x, box.y + 8, 12, '#4e342e', 'left', true);
  let y = box.y + 30;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const locked = crop.unlock > st.level;
    const sel = st.selSeed === id;
    c.fillStyle = sel ? '#c8e6c9' : '#fff';
    rr(c, box.x, y, box.w, 34, 6); c.fill();
    if (sel) { c.strokeStyle = '#2e7d32'; c.lineWidth = 2; rr(c, box.x, y, box.w, 34, 6); c.stroke(); }
    drawPlant(c, id, 3, box.x + 22, y + 30, 0.55, 1, false);
    text(c, `${crop.name}${locked ? ` (Lv ${crop.unlock})` : ''}`, box.x + 42, y + 12, 13, locked ? '#9e9e9e' : '#333', 'left', true);
    text(c, crop.desc, box.x + 42, y + 26, 10, '#78909c');
    text(c, `Benih ${crop.seed} k • punya ${st.seeds[id] || 0}`, box.x + box.w - 8, y + 12, 11, '#6d4c41', 'right', true);
    text(c, `Beli +1`, box.x + box.w - 8, y + 26, 10, st.coins >= crop.seed && !locked ? '#2e7d32' : '#bdbdbd', 'right');
    y += 38;
    if (y > box.y + box.h - 40) break;
  }
  // Pupuk + kompos row.
  y = box.y + box.h - 34;
  c.fillStyle = '#fff3e0'; rr(c, box.x, y, box.w, 30, 6); c.fill();
  text(c, `Pupuk: ${st.fert}  •  Kompos: ${st.compost}/3`, box.x + 8, y + 15, 12, '#4e342e', 'left', true);
  text(c, `Beli pupuk ${5} k  •  Olah kompos`, box.x + box.w - 8, y + 15, 11, st.coins >= 5 ? '#2e7d32' : '#bdbdbd', 'right');
}

function drawMarketPanel(c, st, ui, box) {
  text(c, 'Pasar — jual panen, harga berubah tiap hari', box.x, box.y + 8, 12, '#4e342e', 'left', true);
  text(c, `Keranjang: ${Object.keys(st.basket).length ? '' : '(kosong — panen dulu!)'}` , box.x, box.y + 26, 11, '#78909c');
  let y = box.y + 40;
  for (const id of CROP_ORDER) {
    if (y > box.y + box.h - 66) break;
    const have = st.basket[id] || 0;
    c.fillStyle = '#fff'; rr(c, box.x, y, box.w, 28, 6); c.fill();
    drawPlant(c, id, 3, box.x + 20, y + 24, 0.5, 1, false);
    text(c, CROPS[id].name, box.x + 38, y + 14, 12, '#333', 'left', true);
    text(c, `${priceOf(st, id)} k/satuan`, box.x + 150, y + 14, 12, '#6d4c41', 'left', true);
    text(c, have > 0 ? `Punya ${have} — klik Jual` : '—', box.x + box.w - 8, y + 14, 12, have > 0 ? '#2e7d32' : '#bdbdbd', 'right', true);
    y += 30;
  }
  y = box.y + box.h - 34;
  c.fillStyle = st.coins > 0 ? '#2e7d32' : '#bdbdbd'; rr(c, box.x, y, box.w, 30, 8); c.fill();
  text(c, 'JUAL SEMUA PANEN', box.x + box.w / 2, y + 15, 14, '#fff', 'center', true);
}

function drawOrderPanel(c, st, ui, box) {
  text(c, 'Pesanan warga — antar panen, dapat bonus!', box.x, box.y + 8, 12, '#4e342e', 'left', true);
  let y = box.y + 30;
  for (const o of st.orders) {
    const crop = CROPS[o.crop];
    const have = st.basket[o.crop] || 0;
    const can = have >= o.qty;
    c.fillStyle = can ? '#e8f5e9' : '#fff'; rr(c, box.x, y, box.w, 62, 8); c.fill();
    c.strokeStyle = can ? '#2e7d32' : '#d7ccc8'; c.lineWidth = 1.5; rr(c, box.x, y, box.w, 62, 8); c.stroke();
    drawPlant(c, o.crop, 3, box.x + 24, y + 52, 0.6, 1, false);
    text(c, `${o.name} minta ${o.qty} ${crop.name}`, box.x + 46, y + 14, 13, '#333', 'left', true);
    text(c, `Punya ${have}/${o.qty}  •  Hadiah ${o.reward} koin + ${o.xp} XP`, box.x + 46, y + 32, 11, '#6d4c41');
    text(c, can ? 'ANTAR ✓' : 'Belum cukup', box.x + box.w - 10, y + 48, 12, can ? '#2e7d32' : '#bdbdbd', 'right', true);
    y += 70;
  }
  text(c, 'Pesanan baru muncul tiap hari. Antar tepat waktu!', box.x, box.y + box.h - 12, 11, '#78909c');
}

function drawDecorPanel(c, st, ui, box) {
  text(c, 'Dekorasi — klik beli, pasang otomatis di slot kosong', box.x, box.y + 8, 12, '#4e342e', 'left', true);
  let y = box.y + 30;
  for (const id of DECOR_ORDER) {
    const d = DECOR[id];
    c.fillStyle = '#fff'; rr(c, box.x, y, box.w, 52, 8); c.fill();
    drawDecorIcon(c, id, box.x + 26, y + 26, 1.1);
    text(c, d.name, box.x + 52, y + 14, 13, '#333', 'left', true);
    text(c, d.desc, box.x + 52, y + 32, 10, '#78909c');
    text(c, `${d.price} k • +${d.beauty} indah`, box.x + box.w - 8, y + 14, 11, st.coins >= d.price ? '#2e7d32' : '#bdbdbd', 'right', true);
    y += 58;
  }
  text(c, 'Orang-orangan usir burung • Lebah percepat tumbuh • Pagar tahan badai', box.x, box.y + box.h - 12, 11, '#78909c');
}

function drawToolbar(c, st, ui) {
  TOOLS.forEach((t, i) => {
    const r = toolRect(i);
    const active = st.tool === t.id;
    c.fillStyle = active ? '#2e4a2f' : '#f5efe0';
    rr(c, r.x, r.y, r.w, r.h, 10); c.fill();
    c.strokeStyle = active ? '#ffd54f' : '#bcaaa4'; c.lineWidth = active ? 3 : 1.5;
    rr(c, r.x, r.y, r.w, r.h, 10); c.stroke();
    drawToolIcon(c, t.id, r.x + 24, r.y + 24, active);
    text(c, `${t.key}. ${t.name}`, r.x + 44, r.y + 20, 14, active ? '#fff' : '#333', 'left', true);
    text(c, t.desc, r.x + 44, r.y + 42, 10, active ? '#c8e6c9' : '#78909c');
  });
}

function drawToolIcon(c, id, x, y, active) {
  const col = active ? '#fff' : '#4e342e';
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2;
  if (id === 'plant') { leaf(c, x, y - 4, 12, -0.6, '#43a047'); leaf(c, x, y - 4, 12, 0.6, '#43a047'); c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x, y + 10); c.stroke(); }
  else if (id === 'water') {
    c.fillStyle = '#42a5f5'; rr(c, x - 9, y - 6, 16, 12, 3); c.fill();
    c.strokeStyle = '#42a5f5'; c.beginPath(); c.moveTo(x + 7, y - 2); c.lineTo(x + 14, y + 4); c.stroke();
    c.fillStyle = '#4fc3f7'; for (const [dx, dy] of [[14, 8], [18, 11], [12, 12]]) { circle(c, x + dx, y + dy, 1.8); c.fill(); }
  }
  else if (id === 'fert') { c.fillStyle = '#8d6e63'; rr(c, x - 8, y - 8, 16, 16, 3); c.fill(); text(c, 'P', x, y + 1, 12, '#fff', 'center', true); }
  else if (id === 'spray') {
    c.fillStyle = '#7e57c2'; rr(c, x - 6, y - 4, 12, 14, 3); c.fill();
    c.beginPath(); c.moveTo(x + 6, y - 4); c.lineTo(x + 12, y - 10); c.stroke();
    c.fillStyle = '#b39ddb'; for (const [dx, dy] of [[14, -12], [17, -9], [15, -6]]) { circle(c, x + dx, y + dy, 1.6); c.fill(); }
  }
  else if (id === 'harvest') {
    c.fillStyle = '#e5484d'; circle(c, x - 3, y, 7); c.fill(); circle(c, x + 6, y + 3, 6); c.fill();
    c.strokeStyle = '#2e7d32'; c.beginPath(); c.moveTo(x - 3, y - 7); c.lineTo(x - 3, y - 12); c.stroke();
  }
  else if (id === 'hoe') {
    c.beginPath(); c.moveTo(x - 8, y + 8); c.lineTo(x + 6, y - 8); c.stroke();
    c.fillStyle = '#90a4ae'; c.beginPath(); c.moveTo(x + 6, y - 8); c.lineTo(x + 14, y - 8); c.lineTo(x + 10, y - 1); c.closePath(); c.fill();
  }
  else if (id === 'decor') { c.fillStyle = '#ffb300'; for (let k = 0; k < 5; k += 1) { const a = (k / 5) * Math.PI * 2; circle(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 3); c.fill(); } circle(c, x, y, 3); c.fillStyle = '#ff8f00'; c.fill(); }
  else { circle(c, x, y, 8); c.stroke(); c.beginPath(); c.moveTo(x + 6, y + 6); c.lineTo(x + 12, y + 12); c.stroke(); }
}

function drawLog(c, st) {
  c.fillStyle = 'rgba(0,0,0,0.45)'; rr(c, 16, 644, 1248, 66, 8); c.fill();
  const msgs = st.messages.slice(-3);
  msgs.forEach((m, i) => text(c, m, 28, 658 + i * 20, 12, i === msgs.length - 1 ? '#fff' : '#cfd8dc'));
  if (st.inspect) text(c, st.inspect, 28, 658 + msgs.length * 20, 12, '#ffe082');
}

function drawWateringCan(c, st, ui) {
  if (st.tool !== 'water' || st.phase !== 'play') return;
  const { x, y } = ui.mouse;
  if (x < GX || x > GX + GW || y < GY || y > GY + GH) return;
  c.save(); c.globalAlpha = 0.9;
  c.fillStyle = '#42a5f5'; rr(c, x + 8, y - 26, 20, 14, 3); c.fill();
  c.strokeStyle = '#42a5f5'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(x + 28, y - 20); c.lineTo(x + 38, y - 10); c.stroke();
  c.fillStyle = '#4fc3f7';
  for (const [dx, dy] of [[38, -6], [42, -2], [36, 0]]) { circle(c, x + dx, y + dy, 2); c.fill(); }
  c.restore();
}

function drawRain(c, st) {
  c.strokeStyle = 'rgba(174,213,255,0.7)'; c.lineWidth = 1.5;
  for (let k = 0; k < 60; k += 1) {
    const x = ((k * 97 + st.tick * 9) % 1280);
    const y = ((k * 53 + st.tick * 14) % 720);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 14); c.stroke();
  }
}

function overlay(c) { c.fillStyle = 'rgba(20,30,20,0.72)'; c.fillRect(0, 0, W, H); }
function drawTitle(c, st) {
  overlay(c);
  c.fillStyle = '#fff8e1'; rr(c, 290, 110, 700, 500, 16); c.fill();
  c.strokeStyle = '#2e7d32'; c.lineWidth = 3; rr(c, 290, 110, 700, 500, 16); c.stroke();
  text(c, 'KEBUN LESTARI', 640, 160, 44, '#2e7d32', 'center', true);
  text(c, 'Kebun kecilmu di lereng bukit — tanam, siram, lawan hama,', 640, 210, 16, '#4e342e', 'center');
  text(c, 'jual panen di pasar, dan penuhi pesanan warga.', 640, 234, 16, '#4e342e', 'center');
  text(c, 'Target: kumpulkan 1000 koin sebelum 28 hari berakhir!', 640, 268, 16, '#c62828', 'center', true);
  const lines = [
    '1–8  ganti alat   •   Klik bedeng untuk memakai alat',
    'Space  akhiri hari   •   M  suara   •   H  bantuan',
    'Hujan menyiram gratis — badai merusak tanpa pagar.',
    'Marigold mengusir kutu • Orang-orangan mengusir burung',
    'Lebah mempercepat tumbuh • Keindahan menaikkan harga jual.',
  ];
  lines.forEach((l, i) => text(c, l, 640, 310 + i * 26, 14, '#333', 'center'));
  c.fillStyle = '#2e7d32'; rr(c, 490, 470, 300, 56, 12); c.fill();
  text(c, 'MULAI BERKEBUN  [Enter]', 640, 498, 18, '#fff', 'center', true);
  text(c, 'Klik atau tekan Enter untuk mulai', 640, 560, 12, '#78909c', 'center');
}

function drawEnd(c, st) {
  overlay(c);
  const won = st.phase === 'won';
  c.fillStyle = '#fff8e1'; rr(c, 340, 180, 600, 360, 16); c.fill();
  c.strokeStyle = won ? '#2e7d32' : '#c62828'; c.lineWidth = 3; rr(c, 340, 180, 600, 360, 16); c.stroke();
  text(c, won ? 'PANEN RAYA!' : 'TAHUN BERAKHIR', 640, 240, 40, won ? '#2e7d32' : '#c62828', 'center', true);
  text(c, won ? 'Target 1000 koin tercapai — kebunmu legendaris!' : `Koin akhir ${st.coins} dari target ${WIN_COINS}. Coba lagi!`, 640, 290, 16, '#4e342e', 'center');
  text(c, `Panen: ${st.stats.harvested}  •  Ditanam: ${st.stats.planted}  •  Pendapatan: ${st.stats.earned} koin`, 640, 330, 14, '#333', 'center');
  text(c, `Level ${st.level}  •  Keindahan ${beautyOf(st)}  •  Hama diusir ${st.stats.pestsCleared}`, 640, 360, 14, '#333', 'center');
  c.fillStyle = '#2e7d32'; rr(c, 490, 410, 300, 52, 12); c.fill();
  text(c, 'MAIN LAGI  [R]', 640, 436, 18, '#fff', 'center', true);
}

function drawHelp(c) {
  overlay(c);
  c.fillStyle = '#fff8e1'; rr(c, 300, 90, 680, 540, 16); c.fill();
  text(c, 'CARA BERMAIN', 640, 130, 28, '#2e7d32', 'center', true);
  const lines = [
    ['Tanam', 'Pilih benih di panel Benih, klik bedeng kosong (cangkul dulu bila perlu).'],
    ['Siram', 'Tanaman butuh air tiap hari. Hujan menyiram gratis.'],
    ['Pupuk', 'Percepat tumbuh 1 hari. Beli di panel Benih, olah dari kompos.'],
    ['Hama', 'Kutu (lambat), Keong (makan daun), Burung (makan buah). Semprot 2 koin.'],
    ['Panen', 'Petik saat MATANG. Jual di Pasar atau antar ke Pesanan warga.'],
    ['Musim', 'Tiap tanaman punya musim favorit — tumbuh 25% lebih cepat.'],
    ['Dekor', 'Orang-orangan, lebah, kolam, pagar — cantik + berguna.'],
    ['Target', '1000 koin dalam 28 hari. Akhiri hari dengan Space.'],
  ];
  lines.forEach(([t, d], i) => {
    text(c, t, 340, 175 + i * 44, 15, '#2e7d32', 'left', true);
    text(c, d, 460, 175 + i * 44, 13, '#333');
  });
  text(c, 'Klik di mana saja / tekan H untuk menutup', 640, 590, 13, '#78909c', 'center');
}
