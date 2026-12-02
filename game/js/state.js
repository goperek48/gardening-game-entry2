// state.js — rules of Kebun Lestari. Pure logic over a plain state object;
// all randomness flows through state.rng (seeded at newGame), so a given
// seed + action sequence always replays identically.
import { mulberry32, rollInt, rollPick, rollChance, nextId } from './random.js';
import { CROPS, CROP_ORDER, SEASONS, WEATHER, DECOR, ORDER_NAMES, YEAR_DAYS, WIN_COINS, FERT_PRICE, SPRAY_PRICE } from './data.js';

export const PLOTS = 24; // 4 rows x 6 cols
export const DECOR_SLOTS = 6;

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / 7) % 4];
}
export function seasonDay(day) {
  return ((day - 1) % 7) + 1;
}

function blankPlot() {
  return { tilled: false, crop: null, growth: 0, moisture: 0, pest: null, dryDays: 0, fertBoost: false, withered: false, yieldLeft: 0 };
}

export function newGame(seed) {
  const rng = mulberry32(seed);
  const weather = [];
  const keys = Object.keys(WEATHER);
  for (let d = 0; d < YEAR_DAYS; d += 1) {
    // Rainy season really rains; dry season almost never does.
    const s = SEASONS[Math.floor(d / 7) % 4].id;
    let w = 'cerah';
    const r = rng();
    if (s === 'hujan') w = r < 0.45 ? 'hujan' : r < 0.6 ? 'badai' : r < 0.8 ? 'berawan' : 'cerah';
    else if (s === 'kemarau') w = r < 0.75 ? 'cerah' : r < 0.9 ? 'berawan' : 'hujan';
    else if (s === 'gugur') w = r < 0.5 ? 'berawan' : r < 0.7 ? 'cerah' : r < 0.9 ? 'hujan' : 'badai';
    else w = r < 0.55 ? 'cerah' : r < 0.8 ? 'berawan' : 'hujan';
    weather.push(w);
  }
  const st = {
    seed, rng, _idc: 0,
    day: 1, weather, coins: 60, xp: 0, level: 1,
    fert: 1, compost: 0, beauty: 0,
    plots: Array.from({ length: PLOTS }, blankPlot),
    seeds: { tomat: 3, wortel: 3, bayam: 4 },
    basket: {}, prices: {},
    orders: [], decorSlots: Array(DECOR_SLOTS).fill(null),
    tool: 'plant', selSeed: 'tomat', selDecor: 'flowers', tab: 'benih',
    phase: 'title', messages: [], tick: 0,
    stats: { planted: 0, harvested: 0, earned: 0, watered: 0, pestsCleared: 0 },
    selectedPlot: -1, inspect: null,
  };
  rollPrices(st, true);
  for (let i = 0; i < 3; i += 1) st.orders.push(makeOrder(st));
  // Starter garden so the first screen already lives: 3 tilled plots, 1 sprouting.
  st.plots[7].tilled = true; st.plots[7].crop = 'bayam'; st.plots[7].growth = 1; st.plots[7].moisture = 2; st.plots[7].yieldLeft = 4;
  st.plots[8].tilled = true; st.plots[8].crop = 'tomat'; st.plots[8].growth = 0; st.plots[8].moisture = 1; st.plots[8].yieldLeft = 3;
  st.plots[13].tilled = true;
  log(st, 'Selamat datang di Kebun Lestari! Tanam, siram, panen.');
  log(st, 'Target: kumpulkan 1000 koin sebelum akhir tahun (28 hari).');
  return st;
}

export function log(st, msg) {
  st.messages.push(`H${st.day} — ${msg}`);
  if (st.messages.length > 6) st.messages.shift();
}

export function beautyOf(st) {
  return st.decorSlots.reduce((s, d) => s + (d ? DECOR[d].beauty : 0), 0);
}
export function marketPremium(st) {
  return Math.min(0.2, beautyOf(st) * 0.01);
}
export function priceOf(st, cropId) {
  return Math.max(1, Math.round(st.prices[cropId] * (1 + marketPremium(st))));
}
export function xpNeed(level) { return level * 40; }

export function addXp(st, n) {
  st.xp += n;
  while (st.xp >= xpNeed(st.level) && st.level < 6) {
    st.xp -= xpNeed(st.level);
    st.level += 1;
    const unlocked = CROP_ORDER.filter((c) => CROPS[c].unlock === st.level).map((c) => CROPS[c].name);
    log(st, `Naik ke Level ${st.level}!${unlocked.length ? ` Buka: ${unlocked.join(', ')}.` : ''}`);
  }
}

function rollPrices(st, first) {
  for (const id of CROP_ORDER) {
    const base = CROPS[id].price;
    st.prices[id] = Math.max(1, Math.round(base * (0.7 + st.rng() * 0.6)));
  }
  if (!first) log(st, 'Harga pasar berubah hari ini.');
}

function makeOrder(st) {
  const unlocked = CROP_ORDER.filter((c) => CROPS[c].unlock <= st.level && c !== 'marigold');
  const crop = rollPick(st.rng, unlocked);
  const qty = rollInt(st.rng, 2, 5);
  return {
    id: nextId(st), name: rollPick(st.rng, ORDER_NAMES), crop, qty,
    reward: Math.round(qty * CROPS[crop].price * 1.6), xp: 15, done: false,
  };
}

export function neighbors(i) {
  const r = Math.floor(i / 6), c = i % 6;
  const out = [];
  for (let dr = -1; dr <= 1; dr += 1) for (let dc = -1; dc <= 1; dc += 1) {
    if (!dr && !dc) continue;
    const rr = r + dr, cc = c + dc;
    if (rr >= 0 && rr < 4 && cc >= 0 && cc < 6) out.push(rr * 6 + cc);
  }
  return out;
}
function hasBeeBoost(st, i) {
  return st.decorSlots.some((d, s) => d === 'beehive' && beeCovers(s, i));
}
function beeCovers(slot, plot) {
  // Beehive slots sit around the garden; slot k covers plots near its corner.
  const anchors = [0, 5, 6, 11, 18, 23];
  const a = anchors[slot];
  const ar = Math.floor(a / 6), ac = a % 6;
  const r = Math.floor(plot / 6), c = plot % 6;
  return Math.abs(r - ar) + Math.abs(c - ac) <= 2;
}
function scarecrowNear(st, i) {
  return st.decorSlots.some((d, s) => d === 'scarecrow' && beeCovers(s, i));
}
function marigoldNear(st, i) {
  return neighbors(i).some((n) => st.plots[n].crop === 'marigold' && !st.plots[n].withered);
}

// ---- player actions (return true when something happened) ----
export function tillPlot(st, i) {
  const p = st.plots[i];
  if (p.tilled) return false;
  p.tilled = true; p.moisture = 1;
  log(st, `Bedeng ${i + 1} dicangkul, siap tanam.`);
  return true;
}
export function plantSeed(st, i) {
  const p = st.plots[i];
  const id = st.selSeed;
  if (!p.tilled || p.crop || (st.seeds[id] || 0) <= 0) return false;
  if (CROPS[id].unlock > st.level) { log(st, `${CROPS[id].name} butuh Level ${CROPS[id].unlock}.`); return false; }
  st.seeds[id] -= 1;
  p.crop = id; p.growth = 0; p.moisture = Math.max(p.moisture, 1); p.dryDays = 0; p.yieldLeft = CROPS[id].yield;
  st.stats.planted += 1;
  addXp(st, 2);
  log(st, `${CROPS[id].name} ditanam di bedeng ${i + 1}.`);
  return true;
}
export function waterPlot(st, i) {
  const p = st.plots[i];
  if (!p.tilled) return false;
  if (p.moisture >= 2) return false;
  p.moisture = 2; p.dryDays = 0;
  st.stats.watered += 1;
  return true;
}
export function fertilizePlot(st, i) {
  const p = st.plots[i];
  if (!p.crop || p.withered || st.fert <= 0 || p.fertBoost) return false;
  st.fert -= 1; p.fertBoost = true; p.growth = Math.min(CROPS[p.crop].grow, p.growth + 1);
  log(st, `Pupuk diberikan ke ${CROPS[p.crop].name}.`);
  return true;
}
export function sprayPlot(st, i) {
  const p = st.plots[i];
  if (!p.pest || st.coins < SPRAY_PRICE) return false;
  st.coins -= SPRAY_PRICE;
  log(st, `${p.pest === 'kutu' ? 'Kutu daun' : p.pest === 'keong' ? 'Keong' : 'Burung'} diusir dari bedeng ${i + 1}.`);
  p.pest = null; st.stats.pestsCleared += 1;
  return true;
}
export function harvestPlot(st, i) {
  const p = st.plots[i];
  if (!p.crop || p.withered || p.growth < CROPS[p.crop].grow) return false;
  const id = p.crop;
  const n = p.yieldLeft;
  st.basket[id] = (st.basket[id] || 0) + n;
  st.stats.harvested += n;
  addXp(st, CROPS[id].xp);
  log(st, `Panen ${n} ${CROPS[id].name} dari bedeng ${i + 1}.`);
  p.crop = null; p.growth = 0; p.pest = null; p.yieldLeft = 0; p.moisture = 1;
  return true;
}
export function hoePlot(st, i) {
  const p = st.plots[i];
  if (!p.crop && !p.tilled) return false;
  if (p.withered) { st.compost += 1; log(st, 'Tanaman layu jadi 1 kompos.'); }
  p.crop = null; p.growth = 0; p.pest = null; p.withered = false; p.yieldLeft = 0; p.tilled = false; p.moisture = 0;
  return true;
}
export function applyTool(st, i) {
  if (st.phase !== 'play') return false;
  const p = st.plots[i];
  switch (st.tool) {
    case 'plant': return !p.tilled ? tillPlot(st, i) : plantSeed(st, i);
    case 'water': return waterPlot(st, i);
    case 'fert': return fertilizePlot(st, i);
    case 'spray': return sprayPlot(st, i);
    case 'harvest': return harvestPlot(st, i);
    case 'hoe': return hoePlot(st, i);
    case 'inspect': st.selectedPlot = i; st.inspect = describePlot(st, i); return true;
    default: return false;
  }
}
export function describePlot(st, i) {
  const p = st.plots[i];
  if (!p.tilled) return `Bedeng ${i + 1}: tanah kosong. Cangkul dulu (alat Tanam).`;
  if (!p.crop) return `Bedeng ${i + 1}: siap tanam. Air: ${p.moisture}/2.`;
  const c = CROPS[p.crop];
  if (p.withered) return `${c.name}: LAYU. Cangkul untuk kompos.`;
  const stage = p.growth >= c.grow ? 'MATANG — siap panen!' : `tumbuh ${Math.floor((p.growth / c.grow) * 100)}%`;
  return `${c.name}: ${stage}. Air ${p.moisture}/2${p.pest ? `, hama: ${p.pest}` : ''}${p.fertBoost ? ', dipupuk' : ''}.`;
}

// ---- economy ----
export function buySeed(st, id, n = 1) {
  const cost = CROPS[id].seed * n;
  if (CROPS[id].unlock > st.level || st.coins < cost) return false;
  st.coins -= cost;
  st.seeds[id] = (st.seeds[id] || 0) + n;
  return true;
}
export function buyFert(st, n = 1) {
  if (st.coins < FERT_PRICE * n) return false;
  st.coins -= FERT_PRICE * n; st.fert += n;
  return true;
}
export function convertCompost(st) {
  if (st.compost < 3) return false;
  st.compost -= 3; st.fert += 1;
  log(st, '3 kompos diolah jadi 1 pupuk.');
  return true;
}
export function sellCrop(st, id, n = 1) {
  const have = st.basket[id] || 0;
  if (have < n) return false;
  const gain = priceOf(st, id) * n;
  st.basket[id] -= n; st.coins += gain; st.stats.earned += gain;
  addXp(st, 1);
  return gain;
}
export function sellAll(st) {
  let gain = 0;
  for (const id of Object.keys(st.basket)) gain += sellCrop(st, id, st.basket[id]) || 0;
  if (gain > 0) log(st, `Jual semua panen: +${gain} koin.`);
  return gain;
}
export function deliverOrder(st, orderId) {
  const o = st.orders.find((x) => x.id === orderId && !x.done);
  if (!o || (st.basket[o.crop] || 0) < o.qty) return false;
  st.basket[o.crop] -= o.qty;
  st.coins += o.reward; st.stats.earned += o.reward;
  addXp(st, o.xp);
  o.done = true;
  log(st, `Pesanan ${o.name} terpenuhi: +${o.reward} koin, +${o.xp} XP.`);
  return true;
}
export function buyDecor(st, id) {
  if (st.coins < DECOR[id].price) return false;
  const slot = st.decorSlots.indexOf(null);
  if (slot < 0) { log(st, 'Slot dekorasi penuh.'); return false; }
  st.coins -= DECOR[id].price;
  st.decorSlots[slot] = id;
  log(st, `${DECOR[id].name} dipasang. Keindahan kebun +${DECOR[id].beauty}.`);
  return true;
}

// ---- day advance ----
export function endDay(st) {
  if (st.phase !== 'play') return;
  const w = WEATHER[st.weather[st.day - 1]];
  const season = seasonOf(st.day);
  const hasFence = st.decorSlots.includes('fence');
  for (let i = 0; i < PLOTS; i += 1) {
    const p = st.plots[i];
    if (!p.crop || p.withered) continue;
    const c = CROPS[p.crop];
    // Weather water first.
    if (w.rain) p.moisture = 2;
    // Growth.
    let rate = p.moisture >= c.water ? 1 : p.moisture > 0 ? 0.5 : 0.15;
    rate *= c.seasons.includes(season.id) ? 1.25 : 0.6;
    if (p.fertBoost) { rate += 0.5; p.fertBoost = false; }
    if (hasBeeBoost(st, i)) rate += 0.25;
    if (p.pest === 'kutu') rate *= 0.5;
    if (p.pest === 'keong') rate -= 0.3;
    p.growth = Math.max(0, Math.min(c.grow, p.growth + rate));
    // Birds eat mature fruit.
    if (p.pest === 'burung' && p.growth >= c.grow && rollChance(st.rng, 0.5)) {
      p.yieldLeft = Math.max(0, p.yieldLeft - 1);
      if (p.yieldLeft === 0) { p.crop = null; p.growth = 0; p.pest = null; log(st, `Burung menghabiskan ${c.name} di bedeng ${i + 1}!`); continue; }
    }
    // Dryness / wither.
    if (p.moisture === 0) { p.dryDays += 1; if (p.dryDays >= 3) { p.withered = true; log(st, `${c.name} di bedeng ${i + 1} layu karena kekeringan.`); } }
    else p.dryDays = 0;
    // Moisture decay (cloud slows drying).
    p.moisture = Math.max(0, p.moisture - (st.weather[st.day - 1] === 'berawan' ? 0 : 1) - (season.id === 'kemarau' && p.moisture > 0 ? 0 : 0));
    if (season.id === 'kemarau') p.moisture = Math.max(0, p.moisture - 0); // kemarau: no extra penalty beyond normal decay
    // Pest spawn on living crops.
    if (!p.pest) {
      const r = st.rng();
      if (p.growth >= c.grow && r < 0.03 && !scarecrowNear(st, i)) { p.pest = 'burung'; log(st, `Burung hinggap di bedeng ${i + 1}!`); }
      else if (r < 0.07 && !marigoldNear(st, i)) { p.pest = 'kutu'; log(st, `Kutu daun muncul di bedeng ${i + 1}.`); }
      else if (r < 0.11) { p.pest = 'keong'; log(st, `Keong merayap ke bedeng ${i + 1}.`); }
    }
  }
  // Storm damage: one random crop plot, unless a fence stands.
  if (st.weather[st.day - 1] === 'badai' && !hasFence) {
    const grown = st.plots.map((p, i) => (p.crop && !p.withered ? i : -1)).filter((i) => i >= 0);
    if (grown.length) {
      const victim = rollPick(st.rng, grown);
      const c = CROPS[st.plots[victim].crop];
      st.plots[victim].growth = Math.max(0, st.plots[victim].growth - 2);
      log(st, `Badai merusak ${c.name} di bedeng ${victim + 1}! (Pagar kayu melindungi.)`);
    }
  }
  // Rain also wets empty tilled plots.
  if (w.rain) for (const p of st.plots) if (p.tilled && !p.crop) p.moisture = 2;
  st.day += 1;
  rollPrices(st);
  // Refresh orders: replace done ones, add one every 2 days.
  st.orders = st.orders.filter((o) => !o.done);
  while (st.orders.length < 3) st.orders.push(makeOrder(st));
  if (st.day > YEAR_DAYS) {
    st.phase = st.coins >= WIN_COINS ? 'won' : 'lost';
    log(st, st.phase === 'won' ? 'PANEN RAYA! Target 1000 koin tercapai!' : 'Tahun berakhir. Target 1000 koin belum tercapai.');
    return;
  }
  if (st.coins >= WIN_COINS && st.phase === 'play') {
    st.phase = 'won';
    log(st, 'PANEN RAYA! Target 1000 koin tercapai!');
  }
}
