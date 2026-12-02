// main.js — bootstrap for Kebun Lestari. Fixed 1280x720 canvas, seeded game,
// ?seed=N picks the world, ?shot=<name> stages a screenshot scene.
import { newGame } from './state.js';
import { render, W, H } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed') || '7', 10) || 7;
const shot = params.get('shot') || '';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');

let st = newGame(seed);
if (shot) applyShot(st, shot);

const ui = { mouse: { x: -1, y: -1 }, help: false, muted: false };

attachInput(canvas, st, ui, {
  restart() { st = newGame(seed); if (shot) applyShot(st, shot); },
});

// Playtest handle: state transitions a driver can assert on.
window.__garden = {
  get phase() { return st.phase; },
  get day() { return st.day; },
  get coins() { return st.coins; },
  get level() { return st.level; },
  get tool() { return st.tool; },
  get basket() { return { ...st.basket }; },
  get seeds() { return { ...st.seeds }; },
  get orders() { return st.orders.map((o) => ({ ...o })); },
  get plots() { return st.plots.map((p) => ({ ...p })); },
  get messages() { return [...st.messages]; },
  get weather() { return st.weather[st.day - 1]; },
  state: () => st,
};

function frame() {
  st.tick += 1;
  render(ctx, st, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
