// Dome Sweet Dome — canvas rendering: title, dome menu, twin panels, HUD.
// Generated plates/sprites are composited here with contact shadows, glass
// tint and grain so every prop sits in the scene's light, never pasted on.

import { LEVELS, BIOMES, MUTATION_LABEL, PROP_NAME, PROP_LORE, buildDiffs } from './data.js?v=9b937c9';
import { img } from './assets.js?v=9b937c9';

export const W = 1280, H = 720;
export const PANEL = { y: 108, h: 400, w: 596, ax: 26, bx: 658 };
const INK = '#141830', CREAM = '#fff3d6', MINT = '#7fe3b1', GREEN = '#2fae72', CORAL = '#ff6b57';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function text(ctx, s, x, y, font, color, align = 'center') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function fitSize(ctx, s, size, maxW, family = 'Fredoka, Nunito, sans-serif', weight = 600) {
  let px = size;
  ctx.font = `${weight} ${px}px ${family}`;
  while (px > 10 && ctx.measureText(s).width > maxW) {
    px -= 1;
    ctx.font = `${weight} ${px}px ${family}`;
  }
  return px;
}
function pill(ctx, x, y, w, h, fill, label, color = '#fff', size = 24) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  const px = fitSize(ctx, label, size, w - 28);
  text(ctx, label, x + w / 2, y + h / 2 + 1, `600 ${px}px Fredoka, Nunito, sans-serif`, color);
}
function cover(ctx, image, x, y, w, h) {
  if (!image) { ctx.fillStyle = '#232946'; ctx.fillRect(x, y, w, h); return; }
  const s = Math.max(w / image.width, h / image.height);
  const dw = image.width * s, dh = image.height * s;
  ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}
function backdrop(ctx, t, reduced) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b1f3b'); g.addColorStop(1, '#2c3260');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    ctx.globalAlpha = reduced ? 0.5 : 0.3 + 0.35 * (0.5 + 0.5 * Math.sin(t / 700 + i));
    ctx.fillStyle = CREAM;
    ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * 0.7, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function wordmarkBadge(ctx, x, y, w) {
  const e = img('wordmark');
  const h = w * 260 / 424;
  ctx.save(); rr(ctx, x, y, w, h, 16); ctx.clip();
  if (e) ctx.drawImage(e, x, y, w, h);
  ctx.restore();
  rr(ctx, x, y, w, h, 16); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
}

// ---- title ---------------------------------------------------------------
export function drawTitle(ctx, G, t) {
  backdrop(ctx, t, G.reduced);
  const logo = img('logo');
  if (logo) {
    // fade the artwork's edges into the backdrop so no rectangle shows
    ctx.save();
    const lw = 1080, lh = lw * logo.height / logo.width;
    ctx.drawImage(logo, (W - lw) / 2, 26, lw, lh);
    const fade = ctx.createRadialGradient(W / 2, 290, 330, W / 2, 290, 640);
    fade.addColorStop(0, 'rgba(27,31,59,0)'); fade.addColorStop(1, 'rgba(27,31,59,0.92)');
    ctx.fillStyle = fade; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  pill(ctx, 355, 578, 270, 60, GREEN, '▶  ENTER THE DOMES', INK, 25);
  pill(ctx, 655, 578, 270, 60, CREAM, '☀  DAILY DOME', INK, 25);
  pill(ctx, W / 2 - 110, 650, 220, 44, 'rgba(35,41,70,0.95)', '? HOW TO PLAY', CREAM, 19);
  text(ctx, '4 seasons · 24 domes · 288 differences · bloom vine +15s · solar-mirror hints',
    W / 2, 712, '800 17px Nunito, sans-serif', '#aeb6e8');
}

// ---- menu ----------------------------------------------------------------
export const SEASONS = ['Season I · First Thaw', 'Season II · Long Noon', 'Season III · Harvest Eclipse', 'Season IV · Hard Frostfire'];
// Menu preview = the same dome A the player will hunt in: bottom-anchored
// plate crop (soil + gardener, like gameplay) with the seeded props drawn in.
function drawPreview(ctx, lv, x, y, w, h) {
  const plate = img(`plate:${lv.biome.id}`);
  if (!plate) return;
  const tierIdx = lv.index % 3;
  ctx.save();
  if (tierIdx > 0) { ctx.translate(x + w / 2, y); ctx.scale(-1, 1); ctx.translate(-(x + w / 2), -y); }
  const scale = Math.max(w / plate.width, h / plate.height);
  const dw = plate.width * scale, dh = plate.height * scale;
  ctx.drawImage(plate, x + (w - dw) / 2, y + h - dh, dw, dh);
  const { diffs, fillers } = buildDiffs(lv, lv.seed);
  const y0 = 1 - h / dh; // visible plate band, bottom anchored
  const drawProp = (slot, propId) => {
    if (!propId) return;
    const sprite = img(`prop:${propId}`);
    if (!sprite) return;
    const px = x + (0.08 + slot.x * 0.84) * w;
    const py = y + ((slot.y - y0) / (1 - y0)) * h;
    const pw = slot.w * w * 0.84;
    const ph = pw * sprite.height / sprite.width;
    ctx.drawImage(sprite, px - pw / 2, py - ph, pw, ph);
  };
  fillers.forEach((f) => drawProp(f.slot, f.prop));
  diffs.forEach((d) => drawProp(d.slot, d.a.prop));
  ctx.restore();
}

export function drawMenu(ctx, G, t) {
  backdrop(ctx, t, G.reduced);
  wordmarkBadge(ctx, 30, 6, 172);
  text(ctx, 'CHOOSE YOUR DOME', W / 2 + 60, 50, '600 44px Fredoka, Nunito, sans-serif', CREAM);
  text(ctx, 'Find every difference before the oxygen runs out.',
    W / 2 + 60, 88, '800 19px Nunito, sans-serif', '#aeb6e8');
  const season = G.menuSeason || 0;
  SEASONS.forEach((name, s) => {
    const x = 46 + s * 298;
    pill(ctx, x, 108, 282, 46, s === season ? GREEN : 'rgba(35,41,70,0.95)', name,
      s === season ? INK : '#aeb6e8', 18);
  });
  LEVELS.forEach((lv, i) => {
    if (Math.floor(i / 6) !== season) return;
    const j = i % 6, col = j % 3, row = Math.floor(j / 3);
    const x = 46 + col * 404, y = 172 + row * 214, w = 380, h = 196;
    const locked = i > G.unlocked;
    ctx.save(); rr(ctx, x, y, w, h, 20); ctx.clip();
    if (locked) ctx.filter = 'blur(4px) saturate(0.75)';
    drawPreview(ctx, lv, x, y, w, h - 56);
    ctx.filter = 'none';
    ctx.fillStyle = 'rgba(20,24,48,0.92)'; ctx.fillRect(x, y + h - 56, w, 56);
    if (locked) {
      ctx.fillStyle = 'rgba(20,24,48,0.45)'; ctx.fillRect(x, y, w, h - 56);
      const cx = x + w / 2, cy = y + (h - 56) / 2 + 10;
      ctx.strokeStyle = CREAM; ctx.lineWidth = 12; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy - 22, 23, Math.PI, 0); ctx.stroke();
      rr(ctx, cx - 35, cy - 22, 70, 58, 12);
      ctx.fillStyle = '#f2c14e'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(cx, cy + 3, 8, 0, 7); ctx.fill();
      ctx.fillRect(cx - 4, cy + 3, 8, 17);
    }
    ctx.restore();
    rr(ctx, x, y, w, h, 20);
    ctx.lineWidth = i === G.menuFocus ? 6 : 3;
    ctx.strokeStyle = i === G.menuFocus ? CORAL : INK; ctx.stroke();
    text(ctx, lv.biome.name, x + w / 2, y + h - 38, '600 22px Fredoka, Nunito, sans-serif', CREAM);
    const stars = G.stars[i] || 0;
    text(ctx, locked ? 'locked' : `${lv.tier.name} · ${lv.tier.diffs} diffs  ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`,
      x + w / 2, y + h - 14, '800 16px Nunito, sans-serif', locked ? '#8a90b8' : MINT);
  });
  pill(ctx, 270, 616, 220, 52, CREAM, '☀ DAILY DOME', INK, 20);
  pill(ctx, 530, 616, 220, 52, GREEN, '∞ ENDLESS', INK, 20);
  pill(ctx, 790, 616, 220, 52, 'rgba(35,41,70,0.95)', '▦ GALLERY', CREAM, 20);
  text(ctx, '← → switch season', W / 2, 700, '800 15px Nunito, sans-serif', '#8a90b8');
}

// ---- play ----------------------------------------------------------------
function drawProp(ctx, entry, px, py, pw, ph, t, reduced) {
  if (!entry || !entry.prop) return;
  const sprite = img(`prop:${entry.prop}`);
  const w = entry.slot.w * pw * (entry.scale || 1);
  const h = sprite ? w * sprite.height / sprite.width : w;
  const cx = px + (entry.slot.x + (entry.dx || 0)) * pw;
  const baseY = py + entry.slot.y * ph;
  // contact shadow grounds the prop in the scene
  ctx.save();
  ctx.fillStyle = 'rgba(40,30,18,0.38)';
  ctx.beginPath(); ctx.ellipse(cx, baseY + 4, w * 0.42, Math.max(6, w * 0.09), 0, 0, 7); ctx.fill();
  if (entry.lit) {
    const glow = ctx.createRadialGradient(cx, baseY - h / 2, 4, cx, baseY - h / 2, w * 1.15);
    glow.addColorStop(0, 'rgba(255,214,120,0.75)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, baseY - h / 2, w * 1.15, 0, 7); ctx.fill();
  }
  ctx.translate(cx, baseY);
  if (entry.mirror) ctx.scale(-1, 1);
  if (entry.hue) ctx.filter = `hue-rotate(${entry.hue}deg) saturate(1.15)`;
  if (sprite) ctx.drawImage(sprite, -w / 2, -h, w, h);
  else { ctx.fillStyle = CORAL; ctx.beginPath(); ctx.arc(0, -h / 2, w / 3, 0, 7); ctx.fill(); }
  ctx.restore();
}

function drawPanel(ctx, G, side, t) {
  const x = side === 'A' ? PANEL.ax : PANEL.bx, y = PANEL.y, w = PANEL.w, h = PANEL.h;
  ctx.save(); rr(ctx, x, y, w, h, 22); ctx.clip();
  const plate = img(`plate:${G.level.biome.id}`);
  const tier = G.level.tier, z = tier.zoom || 1;
  if (plate) {
    // same view transform as the prop slots: mirror and/or zoom the plate
    const s = Math.max(w / plate.width, h / plate.height) * z;
    const dw = plate.width * s, dh = plate.height * s;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    if (tier.flip) ctx.scale(-1, 1);
    ctx.drawImage(plate, -dw / 2, -0.55 * dh, dw, dh);
    ctx.restore();
  }
  for (const d of G.diffs) drawProp(ctx, side === 'A' ? d.a : d.b, x, y, w, h, t, G.reduced);
  for (const s of G.fillers) drawProp(ctx, s, x, y, w, h, t, G.reduced);
  // glass sheen + grain unify plate and props under one light
  const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
  sheen.addColorStop(0, 'rgba(200,235,255,0.14)'); sheen.addColorStop(0.45, 'rgba(200,235,255,0)');
  sheen.addColorStop(1, 'rgba(20,24,48,0.16)');
  ctx.fillStyle = sheen; ctx.fillRect(x, y, w, h);
  if (G.hintFx && G.hintFx.side === side) {
    const q = G.hintFx;
    ctx.fillStyle = `rgba(255,233,168,${0.28 + 0.14 * Math.sin(t / 140)})`;
    ctx.fillRect(x + q.qx * w / 2, y + q.qy * h / 2, w / 2, h / 2);
  }
  // found markers on both panels
  for (const d of G.diffs) {
    if (!d.found) continue;
    const entry = (side === 'A' ? d.a : d.b).prop ? (side === 'A' ? d.a : d.b) : (side === 'A' ? d.b : d.a);
    const spr = img(`prop:${entry.prop}`);
    const pw2 = d.slot.w * w * (entry.scale || 1);
    const ph2 = spr ? pw2 * spr.height / spr.width : pw2;
    const cx = x + (d.slot.x + (entry.dx || 0)) * w, cy = y + d.slot.y * h - ph2 / 2;
    ctx.strokeStyle = CREAM; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(30, pw2 * 0.52), 0, 7); ctx.stroke();
    ctx.strokeStyle = CORAL; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(30, pw2 * 0.52), 0, 7); ctx.stroke();
    text(ctx, '✓', cx + Math.max(30, pw2 * 0.52) * 0.8, cy - Math.max(30, pw2 * 0.52) * 0.8, '800 22px Nunito, sans-serif', MINT);
  }
  if (G.cursor && G.cursor.side === side) {
    ctx.strokeStyle = CREAM; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(x + G.cursor.x * w, y + G.cursor.y * h, 26, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
  rr(ctx, x, y, w, h, 22); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  pill(ctx, x + 14, y + 12, 118, 38, 'rgba(20,24,48,0.88)', side === 'A' ? 'DOME A' : 'DOME B', CREAM, 19);
}


// oxygen tank = the timer: glass capsule, bubbling liquid, valve wheel,
// tick marks every 15s, a sprout riding the surface, colour warns as it drains
function drawOxygenTank(ctx, G, t) {
  const frac = Math.max(0, Math.min(1, G.timeLeft / G.level.tier.seconds));
  const low = frac < 0.25, mid = frac < 0.5;
  // heartbeat: a thump on every whole second, stronger as oxygen runs out
  const beat = G.reduced ? 0 : Math.exp(-(G.timeLeft % 1) * (low ? 5 : 7));
  const urgency = low ? 1 : mid ? 0.55 : 0.3;
  const liquid = low ? CORAL : mid ? '#ffb84d' : MINT;
  const x = 640, y = 12, w = 268, h = 56, r = h / 2;
  // valve wheel on the left neck
  ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x - 14, y + r, 13, 0, 7); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI / 3 + (G.reduced ? 0 : t / (low ? 260 : 900));
    ctx.beginPath();
    ctx.moveTo(x - 14 - Math.cos(a) * 13, y + r - Math.sin(a) * 13);
    ctx.lineTo(x - 14 + Math.cos(a) * 13, y + r + Math.sin(a) * 13);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffb84d'; ctx.fillRect(x - 4, y + r - 6, 10, 12);
  // glass capsule
  rr(ctx, x, y, w, h, r); ctx.fillStyle = 'rgba(20,24,48,0.95)'; ctx.fill();
  ctx.save(); rr(ctx, x + 3, y + 3, w - 6, h - 6, r - 3); ctx.clip();
  const fillW = (w - 6) * frac;
  if (fillW > 4) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, liquid); grad.addColorStop(1, low ? '#c94a3a' : mid ? '#e08a2e' : GREEN);
    ctx.fillStyle = grad;
    const pulse = low && !G.reduced ? 0.75 + 0.25 * Math.sin(t / 160) : 1;
    ctx.globalAlpha = pulse;
    ctx.fillRect(x + 3, y + 3, fillW, h - 6);
    ctx.globalAlpha = 1;
    // bubbles rising through the liquid
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 14; i++) {
      const bx = x + 12 + ((i * 53) % Math.max(20, fillW - 16));
      const rise = G.reduced ? (i * 17) % 34 : ((t / (low ? 6 : 14) + i * 23) % 38);
      const by = y + h - 10 - rise;
      ctx.beginPath(); ctx.arc(bx, by, 2 + (i % 3), 0, 7); ctx.fill();
    }
    // sprout riding the surface edge
    const sx = x + 3 + fillW, sy = y + 12;
    ctx.strokeStyle = GREEN; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.quadraticCurveTo(sx + 2, sy + 4, sx, sy); ctx.stroke();
    ctx.fillStyle = MINT;
    ctx.beginPath(); ctx.ellipse(sx - 6, sy - 2, 7, 4, -0.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(sx + 6, sy - 2, 7, 4, 0.6, 0, 7); ctx.fill();
  }
  // glass shine
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, x + 14, y + 8, w - 60, 10, 5); ctx.fill();
  ctx.restore();
  // tick marks every 15 seconds
  ctx.strokeStyle = 'rgba(255,243,214,0.75)'; ctx.lineWidth = 3;
  const ticks = Math.floor(G.level.tier.seconds / 15);
  for (let i = 1; i < ticks; i++) {
    const tx = x + 3 + (w - 6) * (i * 15 / G.level.tier.seconds);
    ctx.beginPath(); ctx.moveTo(tx, y + h - 14); ctx.lineTo(tx, y + h - 5); ctx.stroke();
  }
  if (beat > 0.03) { // expanding heartbeat ring around the tank
    rr(ctx, x - 4 - beat * 7, y - 4 - beat * 7, w + 8 + beat * 14, h + 8 + beat * 14, r + 8);
    ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,107,87,${beat * 0.55 * urgency})`; ctx.stroke();
  }
  rr(ctx, x, y, w, h, r); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, 'O₂', x + 30, y + r + 1, '600 24px Fredoka, Nunito, sans-serif', INK);
  ctx.save();
  ctx.translate(x + w - 42, y + r + 1);
  const thump = 1 + beat * 0.28 * urgency;
  ctx.scale(thump, thump);
  text(ctx, `${Math.ceil(G.timeLeft)}s`, 0, 0,
    '600 26px Fredoka, Nunito, sans-serif', low ? CORAL : frac > 0.82 ? INK : CREAM);
  ctx.restore();
}

export function drawPlay(ctx, G, t) {
  backdrop(ctx, t, G.reduced);
  const left = G.diffs.filter((d) => !d.found).length;
  wordmarkBadge(ctx, 18, 2, 172);
  pill(ctx, 262, 16, 196, 48, GREEN, `FOUND ${G.found}/${G.diffs.length}`, INK, 22);
  pill(ctx, 468, 16, 140, 48, CORAL, `${left} LEFT`, INK, 22);
  drawOxygenTank(ctx, G, t);
  pill(ctx, 922, 16, 210, 48, CREAM, `☀ MIRROR ×${G.hints}`, INK, 21);
  pill(ctx, 1146, 16, 108, 48, 'rgba(35,41,70,0.95)', `★ ${G.score}`, CREAM, 21);
  text(ctx, `${G.level.biome.season} — ${G.level.title} · H hint · P pause`,
    W / 2 + 60, 92, '800 18px Nunito, sans-serif', '#aeb6e8');

  drawPanel(ctx, G, 'A', t);
  drawPanel(ctx, G, 'B', t);

  // bottom strip: bloom vine lying along the soil, mutation tray, streak
  rr(ctx, 26, 524, 1228, 122, 22);
  ctx.fillStyle = 'rgba(35,41,70,0.92)'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, 'BLOOM VINE', 150, 552, '600 24px Fredoka, Nunito, sans-serif', MINT);
  text(ctx, 'full bloom = +15s oxygen', 150, 584, '800 16px Nunito, sans-serif', '#aeb6e8');
  ctx.strokeStyle = GREEN; ctx.lineWidth = 7; ctx.beginPath();
  ctx.moveTo(292, 592); ctx.quadraticCurveTo(480, 548, 668, 592); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const fx = 318 + i * 68, fy = 592 - Math.sin(i / 5 * Math.PI) * 26, on = i < G.bloom;
    ctx.fillStyle = on ? CORAL : '#3a4066'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * Math.PI * 2;
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 13, fy + Math.sin(a) * 13, 11, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = on ? '#ffe9a8' : '#232946';
    ctx.beginPath(); ctx.arc(fx, fy, 8, 0, 7); ctx.fill(); ctx.stroke();
  }
  text(ctx, `STREAK ×${G.streak}`, 880, 552, '600 26px Fredoka, Nunito, sans-serif', CREAM);
  const log = G.findLog || [];
  let tray = log.length
    ? (log.length > 2 ? `+${log.length - 2} · ` : '') + log.slice(-2).join(' · ')
    : 'finds will bloom here, by name';
  if (tray.length > 44) tray = `+${log.length - 1} · ${log[log.length - 1]}`;
  const trayPx = fitSize(ctx, tray, 15, 330, 'Nunito, sans-serif', 800);
  text(ctx, tray, 1024, 592, `800 ${trayPx}px Nunito, sans-serif`, '#aeb6e8', 'right');
  pill(ctx, 1046, 548, 180, 52, CREAM, '❚❚ PAUSE', INK, 21);

  for (const p of G.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (!G.reduced && G.timeLeft / G.level.tier.seconds < 0.25 && G.screen === 'play') {
    const beat = Math.exp(-(G.timeLeft % 1) * 5);
    const vg = ctx.createRadialGradient(W / 2, 360, 320, W / 2, 360, 760);
    vg.addColorStop(0, 'rgba(255,80,60,0)');
    vg.addColorStop(1, `rgba(255,80,60,${0.10 + beat * 0.22})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, 720);
  }
  if (G.popup && performance.now() < G.popup.until) {
    const pw = Math.min(430, 40 + G.popup.text.length * 9.5);
    const px = Math.max(30, Math.min(W - pw - 30, G.popup.x - pw / 2));
    const py = Math.max(84, G.popup.y - 58);
    pill(ctx, px, py, pw, 42, 'rgba(20,24,48,0.94)', `✦ ${G.popup.text}`, MINT, 19);
  }
  if (G.toast) pill(ctx, W / 2 - 190, 660, 380, 46, 'rgba(20,24,48,0.92)', G.toast, CREAM, 20);
  if (G.paused) overlay(ctx, 'PAUSED', 'Press P or click to keep hunting', ['▶ RESUME', 'MENU']);
}

export function overlay(ctx, title, sub, buttons, tall = false) {
  ctx.fillStyle = 'rgba(16,19,40,0.72)'; ctx.fillRect(0, 0, W, H);
  rr(ctx, W / 2 - 330, tall ? 168 : 196, 660, tall ? 356 : 300, 26);
  ctx.fillStyle = '#232946'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, title, W / 2, tall ? 234 : 268, '600 54px Fredoka, Nunito, sans-serif', CREAM);
  text(ctx, sub, W / 2, tall ? 362 : 326, '800 21px Nunito, sans-serif', '#aeb6e8');
  buttons.forEach((b, i) => {
    const bw = 240, x = W / 2 - (buttons.length * bw + (buttons.length - 1) * 24) / 2 + i * (bw + 24);
    pill(ctx, x, tall ? 440 : 392, bw, 58, i === 0 ? GREEN : CREAM, b, INK, 23);
  });
}


export function drawRules(ctx, G, t) {
  backdrop(ctx, t, G.reduced);
  wordmarkBadge(ctx, 30, 6, 172);
  text(ctx, 'HOW TO PLAY', W / 2 + 60, 50, '600 44px Fredoka, Nunito, sans-serif', CREAM);
  const rows = [
    ['🔍  Spot the difference', 'Two twin domes, one garden. Click anything that changed — in either dome.'],
    ['🫧  Oxygen is time', 'The glass tank drains as you hunt. Empty tank, dome lost.'],
    ['🌸  Bloom vine', 'Every find grows a flower. Six in a streak = full bloom, +15s oxygen.'],
    ['☀  Solar mirror', 'Three hints per dome: sunlight sweeps the quadrant hiding a difference.'],
    ['💨  Moon dust', 'A wrong click kicks up dust: −5s oxygen and your streak wilts.'],
    ['★★★  Stars', 'No misses + 25s spare = 3 stars. Up to 3 misses = 2. Finish = 1. Best is kept.'],
    ['▦  Gallery', 'Every find joins your FINDS collection with its story. Domes keep your stars.'],
    ['⌨  Keys', 'Arrows + Enter to mark · Tab switch dome · H hint · P pause · G gallery · M mute.'],
  ];
  rows.forEach(([head, body], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 90 + col * 580, y = 104 + row * 118;
    rr(ctx, x, y, 540, 102, 18);
    ctx.fillStyle = 'rgba(35,41,70,0.92)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, head, x + 28, y + 36, '600 23px Fredoka, Nunito, sans-serif', MINT, 'left');
    const words = body.split(' '); let line = '', ly = y + 66;
    for (const word of words) {
      if ((line + ' ' + word).trim().length > 52) { text(ctx, line.trim(), x + 28, ly, '800 16px Nunito, sans-serif', CREAM, 'left'); ly += 21; line = word; }
      else line += ' ' + word;
    }
    if (line.trim()) text(ctx, line.trim(), x + 28, ly, '800 16px Nunito, sans-serif', CREAM, 'left');
  });
  pill(ctx, W / 2 - 110, 636, 220, 52, CREAM, '← BACK', INK, 20);
}

export function drawGallery(ctx, G, t) {
  backdrop(ctx, t, G.reduced);
  wordmarkBadge(ctx, 30, 6, 172);
  text(ctx, 'DOME GALLERY', W / 2 + 60, 50, '600 44px Fredoka, Nunito, sans-serif', CREAM);
  text(ctx, 'Every biome the gardener keeps, and what it remembers.',
    W / 2 + 60, 88, '800 19px Nunito, sans-serif', '#aeb6e8');
  const tab = G.galleryTab || 'domes';
  pill(ctx, 430, 104, 200, 44, tab === 'domes' ? GREEN : 'rgba(35,41,70,0.95)', 'DOMES', tab === 'domes' ? INK : '#aeb6e8', 19);
  pill(ctx, 650, 104, 200, 44, tab === 'finds' ? GREEN : 'rgba(35,41,70,0.95)',
    `FINDS ${G.collection ? G.collection.length : 0}/27`, tab === 'finds' ? INK : '#aeb6e8', 19);
  if (tab === 'finds') { drawFinds(ctx, G); if (G.galleryZoom) drawFindZoom(ctx, G); return; }
  BIOMES.forEach((biome, bi) => {
    const col = bi % 4, row = Math.floor(bi / 4);
    const x = 46 + col * 298, y = 162 + row * 226, w = 282, h = 212;
    const stars = [0, 1, 2].reduce((a, ti) => a + (G.stars[bi * 3 + ti] || 0), 0);
    ctx.save(); rr(ctx, x, y, w, h, 18); ctx.clip();
    cover(ctx, img(`plate:${biome.id}`), x, y, w, 104);
    ctx.fillStyle = 'rgba(20,24,48,0.94)'; ctx.fillRect(x, y + 104, w, h - 104);
    ctx.restore();
    rr(ctx, x, y, w, h, 18); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, biome.name, x + w / 2, y + 128, '600 19px Fredoka, Nunito, sans-serif', CREAM);
    text(ctx, biome.season, x + w / 2, y + 150, '800 13px Nunito, sans-serif', biome.accent);
    // lore wrapped to two lines
    const words = biome.lore.split(' '); let line = '', ly = y + 172;
    for (const word of words) {
      if ((line + ' ' + word).trim().length > 38) { text(ctx, line.trim(), x + w / 2, ly, '800 13px Nunito, sans-serif', '#aeb6e8'); ly += 17; line = word; }
      else line += ' ' + word;
    }
    if (line.trim()) text(ctx, line.trim(), x + w / 2, ly, '800 13px Nunito, sans-serif', '#aeb6e8');
    text(ctx, `★ ${stars}/9`, x + w - 34, y + 24, '600 17px Fredoka, Nunito, sans-serif', '#ffe9a8');
  });
  pill(ctx, W / 2 - 110, 636, 220, 52, CREAM, '← BACK', INK, 20);
}

function drawFinds(ctx, G) {
  const ids = Object.keys(PROP_NAME);
  ids.forEach((id, i) => {
    const col = i % 9, row = Math.floor(i / 9);
    const x = 46 + col * 132, y = 162 + row * 152, w = 120, h = 140;
    const got = G.collection && G.collection.includes(id);
    ctx.save(); rr(ctx, x, y, w, h, 16); ctx.clip();
    ctx.fillStyle = 'rgba(20,24,48,0.94)';
    ctx.fillRect(x, y, w, h);
    if (got) { ctx.fillStyle = 'rgba(255,243,214,0.96)'; rr(ctx, x + 8, y + 8, w - 16, 80, 12); ctx.fill(); }
    const sprite = img(`prop:${id}`);
    if (sprite) {
      if (!got) ctx.filter = 'brightness(0) opacity(0.35)';
      const k = Math.min(88 / sprite.width, 72 / sprite.height);
      const sw = sprite.width * k, sh = sprite.height * k;
      ctx.drawImage(sprite, x + (w - sw) / 2, y + 12 + (72 - sh) / 2, sw, sh);
      ctx.filter = 'none';
    }
    ctx.restore();
    rr(ctx, x, y, w, h, 16); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, got ? PROP_NAME[id] : '???', x + w / 2, y + 104, '600 14px Fredoka, Nunito, sans-serif', got ? CREAM : '#8a90b8');
    if (got) {
      const words = PROP_LORE[id].split(' '); let line = '', ly = y + 118, lines = 0;
      for (const word of words) {
        if ((line + ' ' + word).trim().length > 21 && lines < 2) {
          text(ctx, line.trim(), x + w / 2, ly, '800 10px Nunito, sans-serif', '#aeb6e8');
          ly += 12; lines++; line = word;
        } else line += ' ' + word;
      }
      text(ctx, line.trim().slice(0, 23), x + w / 2, ly, '800 10px Nunito, sans-serif', '#aeb6e8');
    } else {
      text(ctx, 'not found yet', x + w / 2, y + 124, '800 11px Nunito, sans-serif', '#8a90b8');
    }
  });
  pill(ctx, W / 2 - 110, 636, 220, 52, CREAM, '← BACK', INK, 20);
}

function drawFindZoom(ctx, G) {
  const id = G.galleryZoom;
  ctx.fillStyle = 'rgba(16,19,40,0.82)'; ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 300, y = 96, w = 600, h = 500;
  rr(ctx, x, y, w, h, 28);
  ctx.fillStyle = '#232946'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  rr(ctx, x + 40, y + 36, w - 80, 300, 20);
  ctx.fillStyle = 'rgba(255,243,214,0.97)'; ctx.fill();
  const sprite = img(`prop:${id}`);
  if (sprite) {
    const k = Math.min(480 / sprite.width, 272 / sprite.height);
    const sw = sprite.width * k, sh = sprite.height * k;
    ctx.drawImage(sprite, W / 2 - sw / 2, y + 36 + (300 - sh) / 2, sw, sh);
  }
  text(ctx, PROP_NAME[id], W / 2, y + 382, '600 38px Fredoka, Nunito, sans-serif', CREAM);
  const words = PROP_LORE[id].split(' '); let line = '', ly = y + 424;
  for (const word of words) {
    if ((line + ' ' + word).trim().length > 46) { text(ctx, line.trim(), W / 2, ly, '800 19px Nunito, sans-serif', '#aeb6e8'); ly += 25; line = word; }
    else line += ' ' + word;
  }
  if (line.trim()) text(ctx, line.trim(), W / 2, ly, '800 19px Nunito, sans-serif', '#aeb6e8');
  text(ctx, 'click anywhere to close', W / 2, y + h - 24, '800 14px Nunito, sans-serif', '#8a90b8');
}

export function drawIntro(ctx, G, t) {
  drawPlay(ctx, G, t);
  ctx.fillStyle = 'rgba(16,19,40,0.78)'; ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 360, y = 92, w = 720, h = 520;
  rr(ctx, x, y, w, h, 28);
  ctx.fillStyle = '#232946'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, G.level.biome.season.toUpperCase(), W / 2, y + 44, '800 17px Nunito, sans-serif', G.level.biome.accent);
  text(ctx, G.level.title, W / 2, y + 92, '600 42px Fredoka, Nunito, sans-serif', CREAM);
  text(ctx, `“${G.level.biome.lore}”`, W / 2, y + 132, '800 16px Nunito, sans-serif', '#aeb6e8');
  const goals = [
    `🎯  Find all ${G.diffs.length} differences before the oxygen tank empties (${G.level.tier.seconds}s).`,
    '🌸  Six finds in a streak = full bloom, +15s oxygen.',
    '☀  Solar mirror hints ×3 sweep a quadrant. Wrong click = moon dust, −5s.',
    '★★★  No misses + 25s spare for three stars. Every find joins your gallery.',
  ];
  goals.forEach((g, i) => {
    rr(ctx, x + 56, y + 162 + i * 62, w - 112, 50, 14);
    ctx.fillStyle = 'rgba(20,24,48,0.85)'; ctx.fill();
    text(ctx, g, x + 84, y + 187 + i * 62, `800 ${fitSize(ctx, g, 17, w - 196, 'Nunito, sans-serif', 800)}px Nunito, sans-serif`, CREAM, 'left');
  });
  pill(ctx, W / 2 - 140, y + 428, 280, 62, GREEN, '▶  START HUNTING', INK, 24);
}

export function drawEnd(ctx, G, t) {
  drawPlay(ctx, G, t);
  if (G.screen === 'win') {
    overlay(ctx, 'DOME COMPLETE!', `score ${G.score}  ·  ${Math.ceil(G.timeLeft)}s of oxygen to spare`,
      ['NEXT DOME ▶', 'MENU'], true);
    // earned stars pop in one by one with a bounce and sparkle ring
    const elapsed = G.reduced ? 9999 : performance.now() - (G.winAt || 0);
    for (let i = 0; i < 3; i++) {
      const sx = W / 2 + (i - 1) * 86, sy = 304;
      const local = elapsed - i * 420;
      const earned = i < G.winStars;
      let scale = 1;
      if (earned && local < 0) scale = 0;
      else if (earned && local < 380) { const k = local / 380; scale = 1.9 - 0.9 * (1 - Math.pow(1 - k, 3)); }
      if (scale <= 0) continue;
      ctx.save(); ctx.translate(sx, sy); ctx.scale(scale, scale);
      text(ctx, earned ? '★' : '☆', 0, 0, '600 64px Fredoka, Nunito, sans-serif', earned ? '#f2c14e' : '#5a608c');
      ctx.restore();
      if (earned && local > 0 && local < 520) {
        const k = local / 520;
        ctx.strokeStyle = `rgba(242,193,78,${0.75 * (1 - k)})`; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(sx, sy, 34 + k * 30, 0, 7); ctx.stroke();
        for (let s = 0; s < 6; s++) {
          const a = s / 6 * Math.PI * 2 + k;
          text(ctx, '✦', sx + Math.cos(a) * (40 + k * 26), sy + Math.sin(a) * (40 + k * 26),
            '800 16px Nunito, sans-serif', `rgba(255,233,168,${1 - k})`);
        }
      }
    }
    text(ctx, `“${G.level.biome.lore}”`, W / 2, 398, '800 17px Nunito, sans-serif', '#aeb6e8');
  } else {
    overlay(ctx, 'OUT OF OXYGEN', `You found ${G.found} of ${G.diffs.length}. The garden believes in you.`,
      ['↻ TRY AGAIN', 'MENU']);
  }
}

export { MUTATION_LABEL };
