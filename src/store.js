// Saves everything in this browser on this device (IndexedDB). Nothing is sent anywhere.
// A backup file is the only way data leaves the device, and only when a parent taps it.

import { validState } from './logic.js';

const DB = 'family-garden';
const STORE = 'kv';
const KEY = 'state';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function load() {
  try {
    const db = await openDB();
    const val = await new Promise((resolve, reject) => {
      const g = db.transaction(STORE, 'readonly').objectStore(STORE).get(KEY);
      g.onsuccess = () => resolve(g.result || null);
      g.onerror = () => reject(g.error);
    });
    if (val) return JSON.parse(val);
  } catch (e) {
    console.warn('IndexedDB not available, using localStorage', e);
  }
  try {
    const raw = localStorage.getItem('family-garden-state');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

let timer = null;
let pending = null;

async function write(state) {
  const json = JSON.stringify(state);
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(json, KEY);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    try { localStorage.setItem('family-garden-state', json); } catch (e2) { console.error('Could not save', e2); }
  }
}

export function save(state) {
  pending = state;
  clearTimeout(timer);
  timer = setTimeout(() => { const s = pending; pending = null; write(s); }, 120);
}

export function flush() {
  if (!pending) return;
  clearTimeout(timer);
  const s = pending; pending = null;
  return write(s);
}

export async function wipe() {
  clearTimeout(timer); pending = null;
  try {
    const db = await openDB();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(KEY);
      tx.oncomplete = resolve; tx.onerror = resolve;
    });
  } catch { /* ignore */ }
  try { localStorage.removeItem('family-garden-state'); } catch { /* ignore */ }
}

// Ask the browser not to clear our data when the device is low on space.
export async function askToKeep() {
  try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); } catch { /* ignore */ }
  return false;
}

export function backupBlob(state) {
  const body = { app: 'family-garden', exportedAt: new Date().toISOString(), state };
  return new Blob([JSON.stringify(body, null, 1)], { type: 'application/json' });
}

export function readBackup(text) {
  let x;
  try { x = JSON.parse(text); } catch { return { ok: false, why: 'That file is not a backup from this app.' }; }
  const st = x && x.app === 'family-garden' ? x.state : null;
  if (!validState(st)) return { ok: false, why: 'That file is not a backup from this app.' };
  return { ok: true, state: st, exportedAt: x.exportedAt };
}

// ---------- parent PIN ----------
const hex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');

export function newSalt() {
  const a = new Uint8Array(16);
  crypto.getRandomValues(a);
  return hex(a);
}

export async function hashPin(pin, salt) {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  if (crypto.subtle) return hex(await crypto.subtle.digest('SHA-256', data));
  // Fallback for pages not served over https (should not happen on GitHub Pages)
  let h = 2166136261;
  for (const b of data) { h ^= b; h = Math.imul(h, 16777619) >>> 0; }
  return 'f' + h.toString(16);
}
