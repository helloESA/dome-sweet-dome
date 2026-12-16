// Dome Sweet Dome — asset loading: logo, biome plates, prop sprites.
// Everything is a local file under game/assets; no network at play time.

import { BIOMES, ALL_PROPS } from './data.js?v=9b937c9';

export const images = new Map();
let loaded = false;

function load(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function loadAssets(onProgress) {
  const jobs = [
    ['logo', 'assets/logo.webp'],
    ['wordmark', 'assets/wordmark.webp'],
    ...BIOMES.map((b) => [`plate:${b.id}`, b.plate]),
    ...ALL_PROPS.map((p) => [`prop:${p}`, `assets/props/${p}.webp`]),
  ];
  let done = 0;
  await Promise.all(jobs.map(async ([key, src]) => {
    images.set(key, await load(src));
    onProgress?.(++done / jobs.length);
  }));
  loaded = true;
}

export const img = (key) => images.get(key) || null;
export const assetsReady = () => loaded;
