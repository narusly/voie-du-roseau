// Bruitages et musique synthétisés, voix du maître enregistrée (voir doublage.js).
import { S } from './etat.js';
import { LISTE } from './voix-liste.js';

let ctx = null, sortie = null, musique = null, voixPrete = false;

/** À appeler pendant un appui : iOS n'autorise le son qu'à ce moment-là. */
export function reveiller() {
  try { if (navigator.audioSession) navigator.audioSession.type = S.reglages.musique ? 'playback' : 'ambient'; } catch (e) { /* non géré */ }
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      sortie = ctx.createGain(); sortie.gain.value = 0.8; sortie.connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch (e) { ctx = null; }
  if (!voixPrete && S.reglages.voix && window.speechSynthesis) { // phrase muette : débloque la voix sur iOS
    voixPrete = true;
    const u = new SpeechSynthesisUtterance(' '); u.volume = 0; window.speechSynthesis.speak(u);
  }
}

function note(f, quand = 0, duree = 0.4, vol = 0.2, type = 'sine', glisse = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + quand, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (glisse) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * glisse), t + duree);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g); g.connect(sortie); o.start(t); o.stop(t + duree + 0.05);
}
function bruit(quand, duree, vol, freq) {
  if (!ctx) return;
  const t = ctx.currentTime + quand, n = Math.floor(ctx.sampleRate * duree), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(sortie); s.start(t);
}
const si = (f) => (...a) => { if (S.reglages.sons) f(...a); };

export const son = {
  gong: si(() => [[98, 2.6, 0.28], [147, 2.1, 0.14], [233, 1.6, 0.09], [311, 1.1, 0.06]].forEach(([f, d, v]) => note(f, 0, d, v))),
  tic: si(() => note(880, 0, 0.07, 0.09, 'triangle')),
  coup: si(() => { bruit(0, 0.12, 0.3, 900); note(150, 0, 0.18, 0.3, 'sine', 0.4); }),
  final: si(() => { bruit(0, 0.35, 0.5, 500); note(110, 0, 0.5, 0.4, 'sine', 0.3); note(660, 0.02, 0.3, 0.1, 'sawtooth', 0.5); }),
  change: si(() => { note(587, 0, 0.35, 0.14, 'triangle'); note(880, 0.12, 0.5, 0.14, 'triangle'); }),
  victoire: si(() => [440, 523, 659, 880, 784, 880, 1175].forEach((f, i) => { note(f, i * 0.13, 0.6, 0.15, 'triangle'); note(f / 2, i * 0.13, 0.6, 0.08); })),
  toc: si(() => note(520, 0, 0.05, 0.06, 'triangle')),
};

/* Koto lent, en gamme pentatonique, joué au hasard pendant les étirements. */
const GAMME = [220, 246.9, 261.6, 329.6, 349.2, 440, 493.9, 523.3, 659.3];
export function jouerMusique() {
  arreterMusique();
  if (!S.reglages.musique || !ctx) return;
  let i = 4;
  const pas = () => {
    i = Math.max(0, Math.min(GAMME.length - 1, i + Math.floor(Math.random() * 5) - 2));
    const f = GAMME[i];
    note(f, 0, 2.4, 0.07, 'triangle'); note(f * 2, 0, 0.9, 0.018); note(f, 0.36, 1.8, 0.02, 'triangle');
    if (Math.random() < 0.3) note(GAMME[Math.max(0, i - 3)] / 2, 0.02, 3, 0.05);
    musique = setTimeout(pas, [700, 1050, 1400, 2100][Math.floor(Math.random() * 4)]);
  };
  pas();
}
export function arreterMusique() { clearTimeout(musique); musique = null; }

/* ---------- Voix ---------- */
let voixFr = null;
function choisirVoix() {
  const l = (window.speechSynthesis?.getVoices() || []).filter((v) => v.lang?.toLowerCase().startsWith('fr'));
  voixFr = l.find((v) => /premium|enhanced|améliorée/i.test(v.name)) || l.find((v) => /audrey|aur[ée]lie|thomas|marie|am[ée]lie/i.test(v.name) && v.lang.toLowerCase().startsWith('fr-fr')) || l.find((v) => v.lang.toLowerCase() === 'fr-fr') || l[0] || null;
}
if (window.speechSynthesis) { choisirVoix(); window.speechSynthesis.addEventListener?.('voiceschanged', choisirVoix); }

/** Voix du téléphone : secours si un enregistrement manque. */
function synthese(texte, coupe) {
  if (!window.speechSynthesis) return;
  try {
    if (coupe) window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texte);
    u.lang = 'fr-FR'; u.rate = 0.98; if (voixFr) u.voice = voixFr;
    setTimeout(() => window.speechSynthesis.speak(u), coupe ? 60 : 0);
  } catch (e) { /* pas de voix */ }
}

const adresse = (cle) => `./voix/${cle}.mp3?${LISTE[cle]}`;
const pretes = new Map(); // dernières répliques décodées
function charger({ cle }) {
  if (!ctx || !LISTE[cle]) return Promise.reject(new Error(cle));
  if (!pretes.has(cle)) {
    const p = fetch(adresse(cle)).then((x) => { if (!x.ok) throw new Error(cle); return x.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b));
    p.catch(() => pretes.delete(cle));
    pretes.set(cle, p);
    if (pretes.size > 14) pretes.delete(pretes.keys().next().value);
  }
  return pretes.get(cle);
}
/** Charge des répliques à l'avance, pour qu'elles partent sans attendre. */
export function preparer(...repliques) { if (S.reglages.voix) repliques.forEach((x) => charger(x).catch(() => {})); }

let tour = 0, finVoix = 0, sources = [];
/** Dit une ou plusieurs répliques à la suite. coupe = false : après celle qui est en cours. */
export async function dire(repliques, coupe = true) {
  if (!S.reglages.voix) return;
  const l = [].concat(repliques);
  if (coupe) taire();
  const moi = tour;
  let sons = null;
  try { sons = await Promise.all(l.map(charger)); } catch (e) { /* enregistrement absent */ }
  if (moi !== tour) return; // une autre réplique a pris la parole
  if (!sons) { synthese(l.map((x) => x.texte).join(' '), coupe); return; }
  let t = Math.max(ctx.currentTime + 0.03, finVoix);
  for (const b of sons) {
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = b; g.gain.value = 1; s.connect(g); g.connect(ctx.destination); s.start(t);
    s.onended = () => { sources = sources.filter((x) => x !== s); };
    sources.push(s); t += b.duration + 0.18;
  }
  finVoix = t;
}
export function taire() {
  tour++; finVoix = 0;
  sources.forEach((s) => { try { s.stop(); } catch (e) { /* déjà finie */ } }); sources = [];
  try { window.speechSynthesis?.cancel(); } catch (e) { /* rien */ }
}

/** Range toutes les voix sur le téléphone, tranquillement, pour les séances sans réseau. */
export async function garderVoix() {
  if (!S.reglages.voix || !window.caches) return;
  try {
    const c = await caches.open('voix-roseau'), voulues = Object.keys(LISTE).map((k) => new URL(adresse(k), location.href).href);
    const la = new Set((await c.keys()).map((x) => x.url)), utiles = new Set(voulues);
    for (const u of la) if (!utiles.has(u)) await c.delete(u);
    const manque = voulues.filter((u) => !la.has(u));
    while (manque.length) await Promise.all(manque.splice(0, 6).map(async (u) => { const x = await fetch(u); if (x.ok) await c.put(u, x); }));
  } catch (e) { /* hors ligne ou stockage plein : on réessaiera à la prochaine ouverture */ }
}
