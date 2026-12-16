// Dome Sweet Dome — game state, difference generation, input, main loop.
// Two generated moon-greenhouse domes; click every difference before the
// oxygen gauge empties. Finds grow the bloom vine; a full bloom pays +15s.

import { LEVELS, SLOTS, PROP_GROUPS, MUTATIONS, MUTATION_LABEL, PROP_NAME, FIND_VERB } from './data.js';
import { loadAssets } from './assets.js';
import { drawTitle, drawMenu, drawPlay, drawEnd, drawGallery, drawRules, drawIntro, W, H, PANEL } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const G = {
  screen: 'loading', reduced, menuFocus: 0, menuSeason: 0,
  unlocked: +(localStorage.getItem('dsd-unlocked') || 0),
  stars: JSON.parse(localStorage.getItem('dsd-stars') || '{}'),
  level: LEVELS[0], diffs: [], fillers: [], found: 0, score: 0, misses: 0,
  timeLeft: 0, hints: 3, bloom: 0, streak: 0, paused: false,
  particles: [], toast: null, toastUntil: 0, hintFx: null, cursor: null, findLog: [], popup: null, galleryTab: 'domes', collection: JSON.parse(localStorage.getItem('dsd-collection') || '[]'),
  winStars: 0, mode: 'campaign', endlessRound: 0, loadFrac: 0,
};

// seeded RNG so every dome's differences are stable and fair
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const shuffled = (arr, rand) => arr.map((v) => [rand(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

// tier view: Bloom mirrors the dome (astronaut right), Eclipse mirrors + zooms
function viewSlot(slot, tier) {
  const z = tier.zoom || 1;
  let x = 0.5 + (slot.x - 0.5) * z;
  const y = 0.5 + (slot.y - 0.55) * z;
  if (tier.flip) x = 1 - x;
  return { ...slot, x, y, w: slot.w * z };
}

function buildDiffs(level, seed) {
  const rand = rng(seed);
  const slots = shuffled(SLOTS.map((s) => viewSlot(s, level.tier)), rand);
  const types = shuffled(MUTATIONS, rand);
  const diffs = [], used = new Set();
  slots.slice(0, level.tier.diffs).forEach((slot, i) => {
    used.add(slot.id);
    const group = PROP_GROUPS[slot.group];
    const base = group[Math.floor(rand() * group.length)];
    const other = group.find((p) => p !== base) || base;
    let type = types[i % types.length];
    if (type === 'swap' && other === base) type = 'recolor';
    if (type === 'lit' && slot.group !== 'hang') type = 'recolor';
    const a = { slot, prop: base }, b = { slot, prop: base };
    if (type === 'swap') b.prop = other;
    else if (type === 'missing') b.prop = null;
    else if (type === 'extra') a.prop = null;
    else if (type === 'recolor') b.hue = 65 + Math.floor(rand() * 60);
    else if (type === 'moved') b.dx = (rand() > 0.5 ? 1 : -1) * 0.05;
    else if (type === 'mirrored') b.mirror = true;
    else if (type === 'resized') b.scale = rand() > 0.5 ? 1.38 : 0.68;
    else if (type === 'lit') b.lit = true;
    diffs.push({ slot, type, a, b, found: false });
  });
  // remaining slots hold identical props in both domes (or stay empty)
  const fillers = slots.filter((s) => !used.has(s.id) && rand() > 0.35).map((slot) => {
    const group = PROP_GROUPS[slot.group];
    return { slot, prop: group[Math.floor(rand() * group.length)] };
  });
  return { diffs, fillers };
}

function startLevel(level, mode = 'campaign', seed = level.seed) {
  G.level = level; G.mode = mode;
  const { diffs, fillers } = buildDiffs(level, seed);
  Object.assign(G, {
    screen: 'play', diffs, fillers, found: 0, score: 0, misses: 0,
    timeLeft: level.tier.seconds, hints: 3, bloom: 0, streak: 0,
    paused: false, intro: true, particles: [], toast: null, hintFx: null, cursor: null, findLog: [], popup: null,
  });
  status.textContent = `${level.title}. Find ${diffs.length} differences.`;
}

function toast(msg, now) { G.toast = msg; G.toastUntil = now + 1900; }

function burst(x, y, color, n = 16) {
  if (reduced) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, r: 3 + Math.random() * 4, life: 1, color });
  }
}

function panelPoint(mx, my) {
  for (const [side, px] of [['A', PANEL.ax], ['B', PANEL.bx]]) {
    if (mx >= px && mx <= px + PANEL.w && my >= PANEL.y && my <= PANEL.y + PANEL.h)
      return { side, x: (mx - px) / PANEL.w, y: (my - PANEL.y) / PANEL.h, px };
  }
  return null;
}

function guess(mx, my, now) {
  const p = panelPoint(mx, my);
  if (!p) return;
  const hit = G.diffs.find((d) => !d.found &&
    Math.hypot(p.x - d.slot.x, (p.y - (d.slot.y - 0.07)) * (PANEL.h / PANEL.w)) <
    Math.max(d.slot.w / 2, 0.062));
  if (hit) {
    hit.found = true; G.found++; G.streak++;
    const pts = 100 + G.streak * 10;
    G.score += pts;
    G.bloom = Math.min(6, G.bloom + 1);
    burst(mx, my, '#7fe3b1'); sfx('find');
    const propId = hit.b.prop || hit.a.prop;
    const propName = PROP_NAME[propId] || 'Prop';
    if (propId && !G.collection.includes(propId)) {
      G.collection.push(propId);
      localStorage.setItem('dsd-collection', JSON.stringify(G.collection));
    }
    const entry = `${propName} ${FIND_VERB[hit.type]}`;
    G.findLog.push(entry);
    G.popup = { text: `${entry} · +${pts}`, x: mx, y: my, until: now + 2100 };
    toast(`${entry}! ${G.diffs.length - G.found} to go`, now);
    if (G.bloom >= 6) {
      G.bloom = 0; G.timeLeft += 15; G.score += 150;
      burst(W / 2, 360, '#ff6b57', 30); sfx('bloom');
      toast('FULL BLOOM! +15s oxygen', now);
    }
    if (G.found === G.diffs.length) win();
  } else {
    G.misses++; G.streak = 0; G.bloom = Math.max(0, G.bloom - 1);
    G.timeLeft = Math.max(0, G.timeLeft - 5);
    burst(mx, my, '#cbbfa3', 10); sfx('miss');
    toast('Moon dust! −5s oxygen', now);
    if (G.timeLeft <= 0) lose();
  }
}

function win() {
  G.screen = 'win'; G.winAt = performance.now(); sfx('win');
  G.winStars = G.misses === 0 && G.timeLeft > 25 ? 3 : G.misses <= 3 ? 2 : 1;
  if (G.mode === 'campaign') {
    const i = G.level.index;
    G.stars[i] = Math.max(G.stars[i] || 0, G.winStars);
    G.unlocked = Math.max(G.unlocked, Math.min(LEVELS.length - 1, i + 1));
    localStorage.setItem('dsd-stars', JSON.stringify(G.stars));
    localStorage.setItem('dsd-unlocked', String(G.unlocked));
  }
}
function lose() { G.screen = 'lose'; sfx('lose'); }

function useHint(now) {
  if (G.hints <= 0 || G.screen !== 'play') return;
  const open = G.diffs.filter((d) => !d.found);
  if (!open.length) return;
  const d = open[Math.floor(Math.random() * open.length)];
  G.hints--; sfx('hint');
  G.hintFx = { side: Math.random() > 0.5 ? 'A' : 'B', qx: d.slot.x > 0.5 ? 1 : 0, qy: d.slot.y > 0.5 ? 1 : 0, until: now + 2600 };
  toast('Solar mirror sweeps a quadrant…', now);
}

// ---- input ---------------------------------------------------------------
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  return {
    x: (e.clientX - r.left - (r.width - W * scale) / 2) / scale,
    y: (e.clientY - r.top - (r.height - H * scale) / 2) / scale,
  };
}
const inRect = (p, x, y, w, h) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;

canvas.addEventListener('pointerdown', (e) => {
  const p = toGame(e), now = performance.now();
  sfx('click');
  if (G.screen === 'title') {
    if (inRect(p, 355, 578, 270, 60)) G.screen = 'menu';
    else if (inRect(p, 655, 578, 270, 60)) dailyOrEndless(p);
    else if (inRect(p, W / 2 - 110, 650, 220, 44)) G.screen = 'rules';
    return;
  }
  if (G.screen === 'menu') {
    for (let s = 0; s < 4; s++)
      if (inRect(p, 46 + s * 298, 108, 282, 46)) { G.menuSeason = s; G.menuFocus = s * 6; return; }
    for (let i = 0; i < LEVELS.length; i++) {
      if (Math.floor(i / 6) !== (G.menuSeason || 0)) continue;
      const j = i % 6, x = 46 + (j % 3) * 404, y = 172 + Math.floor(j / 3) * 214;
      if (inRect(p, x, y, 380, 196) && i <= G.unlocked) { G.menuFocus = i; startLevel(LEVELS[i]); return; }
    }
    if (inRect(p, 270, 616, 220, 52)) startDaily();
    else if (inRect(p, 530, 616, 220, 52)) startEndless();
    else if (inRect(p, 790, 616, 220, 52)) G.screen = 'gallery';
    return;
  }
  if (G.screen === 'play') {
    if (G.intro) {
      if (inRect(p, W / 2 - 140, 520, 280, 62)) G.intro = false;
      return;
    }
    if (G.paused) {
      const bw = 240, x0 = W / 2 - (2 * bw + 24) / 2;
      if (inRect(p, x0 + bw + 24, 392, bw, 58)) { G.paused = false; G.screen = 'menu'; }
      else G.paused = false;
      return;
    }
    if (inRect(p, 922, 16, 210, 48)) { useHint(now); return; }
    if (inRect(p, 1046, 548, 180, 52)) { G.paused = true; return; }
    guess(p.x, p.y, now);
    return;
  }
  if (G.screen === 'rules') {
    if (inRect(p, W / 2 - 110, 636, 220, 52)) G.screen = 'title';
    return;
  }
  if (G.screen === 'gallery') {
    if (inRect(p, 430, 104, 200, 44)) G.galleryTab = 'domes';
    else if (inRect(p, 650, 104, 200, 44)) G.galleryTab = 'finds';
    else if (inRect(p, W / 2 - 110, 636, 220, 52)) G.screen = 'menu';
    return;
  }
  if (G.screen === 'win' || G.screen === 'lose') {
    const bw = 240, x0 = W / 2 - (2 * bw + 24) / 2, by = G.screen === 'win' ? 440 : 392;
    if (inRect(p, x0, by, bw, 58)) {
      if (G.screen === 'win' && G.mode === 'campaign' && G.level.index < LEVELS.length - 1)
        startLevel(LEVELS[G.level.index + 1]);
      else if (G.mode === 'endless') startEndless();
      else startLevel(G.level, G.mode);
    } else if (inRect(p, x0 + bw + 24, by, bw, 58)) G.screen = 'menu';
  }
});

function dailyOrEndless() { startDaily(); }
function startDaily() {
  const day = Math.floor(Date.now() / 86400000);
  startLevel(LEVELS[day % LEVELS.length], 'daily', day * 7919);
}
function startEndless() {
  G.endlessRound++;
  const lv = LEVELS[Math.floor(Math.random() * LEVELS.length)];
  startLevel(lv, 'endless', (Math.random() * 1e9) | 0);
}

addEventListener('keydown', (e) => {
  const now = performance.now();
  if (e.key === 'm' || e.key === 'M') setMuted(!isMuted());
  if (G.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) G.screen = 'menu';
  else if (G.screen === 'gallery') {
    if (e.key === 'Escape' || e.key === 'g' || e.key === 'G') G.screen = 'menu';
  }
  else if (G.screen === 'menu') {
    if (e.key === 'g' || e.key === 'G') { G.screen = 'gallery'; return; }
    if (e.key === 'ArrowRight') { G.menuSeason = Math.min(3, (G.menuSeason || 0) + 1); G.menuFocus = G.menuSeason * 6; }
    if (e.key === 'ArrowLeft') { G.menuSeason = Math.max(0, (G.menuSeason || 0) - 1); G.menuFocus = G.menuSeason * 6; }
    if (e.key === 'ArrowDown') G.menuFocus = Math.min((G.menuSeason || 0) * 6 + 5, G.menuFocus + 3);
    if (e.key === 'ArrowUp') G.menuFocus = Math.max((G.menuSeason || 0) * 6, G.menuFocus - 3);
    if (e.key === 'Tab') { e.preventDefault(); G.menuFocus = (G.menuSeason || 0) * 6 + ((G.menuFocus % 6) + 1) % 6; }
    if (e.key === 'Enter' && G.menuFocus <= G.unlocked) startLevel(LEVELS[G.menuFocus]);
  } else if (G.screen === 'play') {
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') G.paused = !G.paused;
    if (e.key === 'h' || e.key === 'H') useHint(now);
    if (!G.cursor) G.cursor = { side: 'A', x: 0.5, y: 0.5 };
    const step = 0.045;
    if (e.key === 'ArrowLeft') G.cursor.x = Math.max(0.03, G.cursor.x - step);
    if (e.key === 'ArrowRight') G.cursor.x = Math.min(0.97, G.cursor.x + step);
    if (e.key === 'ArrowUp') G.cursor.y = Math.max(0.03, G.cursor.y - step);
    if (e.key === 'ArrowDown') G.cursor.y = Math.min(0.97, G.cursor.y + step);
    if (e.key === 'Tab') { e.preventDefault(); G.cursor.side = G.cursor.side === 'A' ? 'B' : 'A'; }
    if (e.key === 'Enter' || e.key === ' ') {
      const px = G.cursor.side === 'A' ? PANEL.ax : PANEL.bx;
      guess(px + G.cursor.x * PANEL.w, PANEL.y + G.cursor.y * PANEL.h, now);
    }
  } else if ((G.screen === 'win' || G.screen === 'lose') && e.key === 'Enter') {
    G.screen = 'menu';
  }
});

// ---- loop ----------------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(r.width * dpr)) { canvas.width = r.width * dpr; canvas.height = r.height * dpr; }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  ctx.fillStyle = '#141830'; ctx.fillRect(-W, -H, W * 3, H * 3);

  if (G.screen === 'play' && !G.paused && !G.intro && !params.has('shot')) {
    G.timeLeft -= dt;
    if (G.timeLeft <= 0) { G.timeLeft = 0; lose(); }
  }
  if (G.toast && now > G.toastUntil) G.toast = null;
  if (G.hintFx && now > G.hintFx.until) G.hintFx = null;
  G.particles = G.particles.filter((p) => (p.life -= dt * 1.4) > 0);
  for (const p of G.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; }

  if (G.screen === 'loading') {
    ctx.fillStyle = '#1b1f3b'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff3d6'; ctx.font = '600 40px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('Growing the domes…', W / 2, 330);
    ctx.fillStyle = '#2fae72'; ctx.fillRect(W / 2 - 220, 370, 440 * G.loadFrac, 18);
  }
  else if (G.screen === 'title') drawTitle(ctx, G, now);
  else if (G.screen === 'menu') drawMenu(ctx, G, now);
  else if (G.screen === 'gallery') drawGallery(ctx, G, now);
  else if (G.screen === 'rules') drawRules(ctx, G, now);
  else if (G.screen === 'play') { drawPlay(ctx, G, now); if (G.intro) drawIntro(ctx, G, now); }
  else drawEnd(ctx, G, now);

  if (innerHeight > innerWidth && innerWidth < 700) {
    ctx.fillStyle = 'rgba(16,19,40,0.88)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff3d6'; ctx.font = '600 44px Fredoka, Nunito, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('↻ Rotate your phone', W / 2, H / 2 - 20);
    ctx.font = '800 22px Nunito, sans-serif'; ctx.fillStyle = '#aeb6e8';
    ctx.fillText('The twin domes need a wide sky.', W / 2, H / 2 + 30);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

loadAssets((f) => { G.loadFrac = f; }).then(() => {
  const shot = params.get('shot');
  if (shot === 'cover' || shot === 'play') {
    startLevel(LEVELS[4]); G.intro = false; // Mushroom Hollow · Bloom
    G.diffs.slice(0, 5).forEach((d) => { d.found = true; });
    G.found = 5; G.bloom = 5; G.streak = 5; G.score = 580; G.timeLeft = 86;
    G.findLog = G.diffs.slice(0, 5).map((d) => `${PROP_NAME[(d.b.prop || d.a.prop)] || 'Prop'} ${FIND_VERB[d.type]}`);
    const last = G.diffs[4];
    G.popup = { text: `${G.findLog[4]} · +150`, x: 658 + last.slot.x * 596, y: 108 + last.slot.y * 400 - 60, until: Infinity };
    G.toast = `${G.findLog[4]}! 5 to go`; G.toastUntil = Infinity;
  } else if (shot === 'menu' || shot === 'menu-locked') { G.screen = 'menu'; G.unlocked = shot === 'menu-locked' ? 2 : 23; G.stars = { 0: 3, 1: 2, 2: 2, 3: 3, 4: 1 }; }
  else if (shot === 'win') {
    startLevel(LEVELS[1]); G.intro = false;
    G.diffs.forEach((d) => { d.found = true; });
    G.found = G.diffs.length; G.score = 1240; G.timeLeft = 38; G.bloom = 3;
    G.screen = 'win'; G.winStars = 3; G.winAt = performance.now() - 1600;
  } else if (shot === 'rules') { G.screen = 'rules'; }
  else if (shot === 'hard') { startLevel(LEVELS[23]); }
  else if (shot === 'gallery' || shot === 'gallery-finds') { G.screen = 'gallery'; G.galleryTab = shot === 'gallery-finds' ? 'finds' : 'domes'; G.stars = { 0: 3, 1: 2, 2: 2, 3: 3, 4: 1, 18: 2 }; G.collection = ['fruit-coral','flower-pink','mushroom-red','can-coral','flag-coral','crate-star','pumpkin','lantern-warm','signpost','beehive','sunflower','cat-plush']; }
  else if (shot === 'menu-s4') { G.screen = 'menu'; G.menuSeason = 3; G.unlocked = 20; G.stars = { 18: 3, 19: 2 }; }
  else G.screen = 'title';
});
