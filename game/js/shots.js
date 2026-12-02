// shots.js — deterministic staged states for the 4 screenshots (?shot=).
// Each preset builds on a fresh seeded game and plays a fixed script of
// actions, so every render of the same shot is identical.
import { newGame, plantSeed, waterPlot, fertilizePlot, harvestPlot, endDay, buyDecor, sellCrop } from './state.js';
import { CROPS } from './data.js';

function plantAt(st, plot, crop) {
  st.selSeed = crop;
  st.plots[plot].tilled = true; st.plots[plot].moisture = 2;
  plantSeed(st, plot);
}
function growTo(st, plot, frac) {
  const p = st.plots[plot];
  if (!p.crop) return;
  p.growth = CROPS[p.crop].grow * frac;
}

export function applyShot(st, name) {
  st.phase = 'play';
  if (name === 'garden') {
    // Spring day 3: lush mixed garden, several growth stages, watered.
    st.day = 3;
    st.level = 4; st.xp = 30; st.coins = 128;
    const plan = [
      [0, 'tomat', 0.9], [1, 'wortel', 0.5], [2, 'bayam', 1], [3, 'cabai', 0.3],
      [6, 'jagung', 0.7], [7, 'tomat', 1], [8, 'bayam', 0.4], [9, 'wortel', 1],
      [12, 'stroberi', 0.6], [13, 'marigold', 1], [14, 'bawang', 0.8], [15, 'terong', 0.2],
      [18, 'labu', 0.5], [19, 'tomat', 0.7], [20, 'bayam', 1], [21, 'jagung', 0.4],
    ];
    st.seeds = { tomat: 5, wortel: 4, bayam: 6, cabai: 2, jagung: 3, bawang: 2, terong: 2, stroberi: 2, labu: 1, melon: 0, marigold: 3 };
    for (const [plot, crop, frac] of plan) { plantAt(st, plot, crop); growTo(st, plot, frac); st.plots[plot].moisture = 2; }
    st.plots[7].pest = 'kutu';
    st.decorSlots[0] = 'flowers'; st.decorSlots[1] = 'beehive';
    st.tool = 'water'; st.tab = 'benih'; st.selSeed = 'tomat';
    st.messages.push('H3 — Kebun mulai menghijau. Siram yang masih kering!');
  } else if (name === 'planting') {
    // Planting in progress: watering can in hand, seed panel, fresh sprouts.
    st.day = 2;
    st.level = 2; st.xp = 5;
    st.seeds = { tomat: 6, wortel: 5, bayam: 8, cabai: 3, jagung: 2, bawang: 2, terong: 1, stroberi: 1, labu: 1, melon: 0, marigold: 4 };
    const plan = [[7, 'bayam', 0.3], [8, 'tomat', 0.1], [13, 'wortel', 0.2], [14, 'marigold', 0.5]];
    for (const [plot, crop, frac] of plan) { plantAt(st, plot, crop); growTo(st, plot, frac); }
    for (const i of [0, 1, 2, 6, 12, 19, 20]) st.plots[i].tilled = true;
    st.plots[7].moisture = 2; st.plots[8].moisture = 2;
    st.coins = 84; st.tool = 'plant'; st.tab = 'benih'; st.selSeed = 'cabai';
    st.messages.push('H2 — Pilih benih Cabai, lalu klik bedeng yang sudah dicangkul.');
  } else if (name === 'harvest') {
    // Autumn day 17: golden harvest, full basket, orders waiting.
    st.day = 17;
    st.level = 4; st.xp = 30; st.coins = 342; st.fert = 3; st.compost = 2;
    st.seeds = { tomat: 2, wortel: 3, bayam: 2, cabai: 1, jagung: 2, bawang: 4, terong: 2, stroberi: 0, labu: 3, melon: 1, marigold: 2 };
    const plan = [
      [0, 'labu', 1], [1, 'jagung', 1], [2, 'tomat', 1], [3, 'wortel', 1],
      [6, 'bawang', 1], [7, 'terong', 1], [8, 'labu', 0.8], [9, 'wortel', 1],
      [12, 'tomat', 1], [13, 'marigold', 1], [14, 'jagung', 0.9], [15, 'bawang', 1],
      [18, 'wortel', 1], [19, 'labu', 1], [20, 'tomat', 0.6], [21, 'terong', 1],
    ];
    for (const [plot, crop, frac] of plan) { plantAt(st, plot, crop); growTo(st, plot, frac); st.plots[plot].moisture = 1; }
    st.basket = { tomat: 6, wortel: 9, labu: 4, jagung: 4, bawang: 3 };
    st.decorSlots[0] = 'scarecrow'; st.decorSlots[1] = 'flowers'; st.decorSlots[2] = 'pond'; st.decorSlots[5] = 'fence';
    st.tool = 'harvest'; st.tab = 'pasar';
    st.messages.push('H17 — Musim gugur: labu dan jagung matang serentak!');
  } else if (name === 'market') {
    // Summer day 11: market tab open, orders board, rich garden.
    st.day = 11;
    st.level = 5; st.xp = 10; st.coins = 486;
    st.seeds = { tomat: 4, wortel: 2, bayam: 3, cabai: 4, jagung: 3, bawang: 2, terong: 3, stroberi: 2, labu: 1, melon: 1, marigold: 2 };
    const plan = [
      [0, 'cabai', 0.8], [1, 'jagung', 1], [2, 'tomat', 0.7], [3, 'melon', 0.4],
      [6, 'stroberi', 0.9], [7, 'terong', 1], [8, 'cabai', 0.5], [9, 'tomat', 1],
      [12, 'jagung', 0.6], [13, 'marigold', 1], [14, 'bayam', 1], [15, 'wortel', 0.8],
      [18, 'tomat', 0.5], [19, 'cabai', 1], [20, 'jagung', 0.7], [21, 'stroberi', 0.6],
    ];
    for (const [plot, crop, frac] of plan) { plantAt(st, plot, crop); growTo(st, plot, frac); st.plots[plot].moisture = 2; }
    st.basket = { cabai: 4, tomat: 8, jagung: 2, stroberi: 3 };
    st.decorSlots[0] = 'beehive'; st.decorSlots[1] = 'flowers'; st.decorSlots[3] = 'lamp';
    st.tool = 'harvest'; st.tab = 'pesanan';
    st.messages.push('H11 — Pesanan Bu Sari menunggu. Antar sebelum musim berganti!');
  }
  return st;
}
