// État du joueur : sauvegarde sur le téléphone, ceintures, flamme, combats, composition des séances.
import { POSTURES, PAR_ID } from './postures.js';
import { VOIES, ORDRE_VOIES, QUETES, ENNEMIS, suite, CEINTURES, MAITRISES, EPREUVES, TROPHEES } from './donnees.js';
import { TENUES } from './figure.js';

const CLE = 'voie-du-roseau';

export const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dateDe = (j) => { const [a, m, d] = j.split('-').map(Number); return new Date(a, m - 1, d, 12); };
export const plus = (j, n) => { const d = dateDe(j); d.setDate(d.getDate() + n); return jour(d); };
export const ecartJours = (a, b) => Math.round((dateDe(b) - dateDe(a)) / 864e5);

const vierge = () => ({
  v: 1, cree: jour(), xp: 0, tenue: 'blanc', tenues: ['blanc'], ancre: '', duree: 10, tenir: 30,
  exclus: [], maitrise: {}, derniere: {}, combats: {}, cycle: 1, victoires: [], seances: [],
  flamme: 0, flammeJour: null, record: 0, reserve: 1, versReserve: 0, repos: [],
  mesures: {}, trophees: {}, reglages: { voix: true, sons: true, musique: true }, intro: false, encours: null,
});

const nb = (x, min, max, def) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(min, Math.min(max, x)) : def);
const a = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); // clé connue, héritage exclu
const estJour = (x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

/** Relit une sauvegarde en ne gardant que ce qui est connu et bien formé. */
export function normaliser(o) {
  const S = vierge();
  if (!o || typeof o !== 'object' || o.v !== 1) return null;
  if (estJour(o.cree)) S.cree = o.cree;
  S.xp = nb(o.xp, 0, 1e7, 0);
  S.tenues = Object.keys(TENUES).filter((t) => t === 'blanc' || (Array.isArray(o.tenues) && o.tenues.includes(t)));
  if (S.tenues.includes(o.tenue)) S.tenue = o.tenue;
  if (typeof o.ancre === 'string') S.ancre = o.ancre.slice(0, 80);
  S.duree = [5, 10, 15].includes(o.duree) ? o.duree : 10;
  S.tenir = nb(o.tenir, 20, 60, 30);
  S.exclus = Array.isArray(o.exclus) ? o.exclus.filter((i) => a(PAR_ID, i)) : [];
  for (const p of POSTURES) {
    if (o.maitrise?.[p.id]) S.maitrise[p.id] = nb(o.maitrise[p.id], 0, 1e7, 0);
    if (estJour(o.derniere?.[p.id])) S.derniere[p.id] = o.derniere[p.id];
  }
  for (const e of Object.keys(ENNEMIS)) {
    const c = o.combats?.[e];
    if (c) { const f = nb(c.f, 1, ENNEMIS[e].pv.length, 1) | 0; S.combats[e] = { f, pv: nb(c.pv, 0, 1e6, 0) }; }
  }
  S.cycle = nb(o.cycle, 1, 99, 1) | 0;
  if (Array.isArray(o.victoires)) S.victoires = o.victoires.filter((v) => a(ENNEMIS, v?.e) && estJour(v.d)).map((v) => ({ e: v.e, f: nb(v.f, 1, 3, 1) | 0, d: v.d, c: nb(v.c, 1, 99, 1) }));
  if (Array.isArray(o.seances)) S.seances = o.seances.filter((s) => estJour(s?.d)).map((s) => ({ d: s.d, voie: a(VOIES, s.voie) ? s.voie : 'r', sec: nb(s.sec, 0, 7200, 0), min: nb(s.min, 0, 60, 10), xp: nb(s.xp, 0, 1e4, 0) }));
  S.flamme = nb(o.flamme, 0, 1e5, 0) | 0;
  S.flammeJour = estJour(o.flammeJour) ? o.flammeJour : null;
  S.record = Math.max(S.flamme, nb(o.record, 0, 1e5, 0) | 0);
  S.reserve = nb(o.reserve, 0, 2, 0) | 0;
  S.versReserve = nb(o.versReserve, 0, 4, 0) | 0;
  if (Array.isArray(o.repos)) S.repos = o.repos.filter(estJour).slice(-120);
  for (const e of EPREUVES) {
    const m = o.mesures?.[e.id];
    if (Array.isArray(m)) S.mesures[e.id] = m.filter((x) => estJour(x?.d) && Number.isFinite(x.v)).map((x) => ({ d: x.d, v: nb(x.v, e.min, e.max, 0) }));
  }
  for (const t of TROPHEES) if (estJour(o.trophees?.[t.id])) S.trophees[t.id] = o.trophees[t.id];
  for (const k of Object.keys(S.reglages)) if (typeof o.reglages?.[k] === 'boolean') S.reglages[k] = o.reglages[k];
  S.intro = !!o.intro;
  const c = o.encours;
  if (c && estJour(c.d) && a(VOIES, c.voie) && Array.isArray(c.faits)) S.encours = { d: c.d, voie: c.voie, min: nb(c.min, 0, 60, 10), degats: nb(c.degats, 0, 1e5, 0), faits: c.faits.filter((f) => a(PAR_ID, f?.id)).map((f) => ({ id: f.id, sec: nb(f.sec, 0, 600, 0) })) };
  return S;
}

export let S = vierge();
export function charger() {
  try { S = normaliser(JSON.parse(localStorage.getItem(CLE))) || vierge(); } catch (e) { S = vierge(); }
  return S;
}
export function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(S)); return true; } catch (e) { return false; }
}
export function remplacer(o) { const n = normaliser(o); if (!n) return false; S = n; sauver(); return true; }
export function effacer() { S = vierge(); sauver(); }

/* ---------- Ceintures et maîtrise ---------- */
export const ceinture = (xp = S.xp) => { let i = 0; while (CEINTURES[i + 1] && xp >= CEINTURES[i + 1].xp) i++; return i; };
export const dan = (xp = S.xp) => (xp < 10000 ? 0 : 1 + Math.floor((xp - 10000) / 4000));
export function nomRang(xp = S.xp) { const c = CEINTURES[ceinture(xp)].nom, d = dan(xp); return d ? `${c}, ${d}${d === 1 ? 'er' : 'e'} dan` : c; }
export function versSuivant(xp = S.xp) {
  const i = ceinture(xp);
  if (CEINTURES[i + 1]) { const a = CEINTURES[i].xp, b = CEINTURES[i + 1].xp; return { part: (xp - a) / (b - a), reste: b - xp, nom: `la ${CEINTURES[i + 1].nom.toLowerCase()}` }; }
  const r = (xp - 10000) % 4000;
  return { part: r / 4000, reste: 4000 - r, nom: `le ${dan(xp) + 1}e dan` };
}
export const niveau = (id) => { const s = S.maitrise[id] || 0; let n = 0; while (MAITRISES[n + 1] && s >= MAITRISES[n + 1].s) n++; return n; };
export const debloquee = (p) => ceinture() >= p.rang;

/* ---------- Flamme ---------- */
/** À l'ouverture : les jours manqués consomment les jours de repos en réserve, sinon la flamme s'éteint. */
export function veillerFlamme(auj = jour()) {
  if (!S.flammeJour || !S.flamme) return null;
  const manques = ecartJours(S.flammeJour, auj) - 1;
  if (manques <= 0) return null;
  if (S.reserve >= manques) {
    for (let i = 1; i <= manques; i++) S.repos.push(plus(S.flammeJour, i));
    S.reserve -= manques; S.flammeJour = plus(S.flammeJour, manques);
    sauver();
    return { type: 'repos', n: manques };
  }
  const avant = S.flamme;
  S.flamme = 0; S.flammeJour = null; S.versReserve = 0; S.reserve = Math.max(S.reserve, 1);
  sauver();
  return { type: 'eteinte', n: avant };
}
function nourrirFlamme(auj) {
  if (S.flammeJour === auj) return false;
  S.flamme++; S.flammeJour = auj; S.record = Math.max(S.record, S.flamme);
  if (++S.versReserve >= 5) { S.versReserve = 0; S.reserve = Math.min(2, S.reserve + 1); }
  return true;
}

/* ---------- Combats ---------- */
export const pvMax = (e, f) => Math.round(ENNEMIS[e].pv[f] * (1 + 0.2 * (S.cycle - 1)));
const derniereForme = (e) => ENNEMIS[e].pv.length - 1;
function combat(e) {
  const c = S.combats[e] || (S.combats[e] = { f: 1, pv: pvMax(e, 1) });
  if (c.f <= derniereForme(e)) c.pv = Math.min(c.pv, pvMax(e, c.f)); // sauvegarde d'avant un réglage des points de vie
  return c;
}
/** Le prochain combat d'une voie, [ennemi, forme], ou null quand tout le monde y est à terre. */
const prochain = (v) => suite(v).find(([e, f]) => combat(e).f <= f) || null;
export const voieFinie = (v) => !prochain(v);
export const quatreVaincus = () => ORDRE_VOIES.every(voieFinie);

/** Les cinq combats d'une voie, avec leur état : à terre, en cours ou à venir. */
export function parcoursVoie(v) {
  const p = prochain(v);
  return suite(v).map(([e, f]) => {
    const c = combat(e);
    return { e, f, etat: c.f > f ? 'ko' : p[0] === e && p[1] === f ? 'la' : 'loin', part: c.pv / pvMax(e, f) };
  });
}

/** L'adversaire d'une voie : le sien, sinon celui d'une autre voie (le plus en forme), sinon le Grand Chêne. */
export function adversaire(voie) {
  let p = prochain(voie);
  if (!p) p = ORDRE_VOIES.map(prochain).filter(Boolean).sort((a, b) => combat(b[0]).pv - combat(a[0]).pv)[0];
  const e = p ? p[0] : 'chene', c = combat(e);
  return { e, f: c.f, pv: c.pv, max: pvMax(e, c.f) };
}

/** Inflige des dégâts. Renvoie la liste des événements (chute, relève qui arrive, tenue gagnée, nouveau cycle). */
export function frapper(voie, degats) {
  const ev = [];
  let reste = Math.round(degats);
  while (reste > 0) {
    const { e } = adversaire(voie);
    const c = combat(e);
    if (c.pv > reste) { c.pv -= reste; break; }
    reste -= c.pv;
    S.victoires.push({ e, f: c.f, d: jour(), c: S.cycle });
    S.xp += 30;
    ev.push({ e, f: c.f });
    const chezLui = Object.keys(VOIES).find((v) => VOIES[v].ennemi === (ENNEMIS[e].chef || e)); // rien pour le Grand Chêne
    if (c.f === 1 && !ENNEMIS[e].chef) {
      const t = chezLui && VOIES[chezLui].tenue;
      if (t && !S.tenues.includes(t)) { S.tenues.push(t); ev.at(-1).tenue = t; }
    }
    c.f++;
    if (c.f <= derniereForme(e)) c.pv = pvMax(e, c.f);
    else {
      c.pv = 0;
      if (e === 'chene') {
        if (!S.tenues.includes('nuit')) { S.tenues.push('nuit'); ev.at(-1).tenue = 'nuit'; }
        // Nouveau cycle : tout le monde se relève, sauf dans les quêtes en cours, qui gardent leur avancement.
        const encours = QUETES.filter((v) => !voieFinie(v)).flatMap((v) => suite(v).map(([x]) => x)).filter((x) => S.combats[x] && (S.combats[x].f > 1 || S.combats[x].pv < pvMax(x, 1)));
        S.combats = Object.fromEntries(encours.map((x) => [x, S.combats[x]]));
        S.cycle++; ev.at(-1).cycle = S.cycle;
        break;
      }
    }
    if (chezLui) ev.at(-1).releve = prochain(chezLui);
  }
  return ev;
}

/* ---------- Séance ---------- */
/** La voie du jour : celle pratiquée il y a le plus longtemps. */
export function voieDuJour() {
  const dernier = (v) => { for (let i = S.seances.length - 1; i >= 0; i--) if (S.seances[i].voie === v) return i; return -1; };
  return [...ORDRE_VOIES].sort((a, b) => dernier(a) - dernier(b))[0];
}

const PREP = 8, CHANGE = 5, PREP_SOL = 11;
/** Compose une séance : échauffement, étirements de la voie, retour au calme, pour tomber sur la durée voulue. */
export function composer(voie, minutes, hasard = Math.random) {
  const auj = jour();
  const total = minutes * 60;
  const permises = POSTURES.filter((p) => debloquee(p) && !S.exclus.includes(p.id));
  const anciennete = (p) => (S.derniere[p.id] ? Math.min(12, Math.max(0, ecartJours(S.derniere[p.id], auj))) : 14);
  const note = (p) => anciennete(p) + hasard() * 4;
  const trier = (l) => l.map((p) => [note(p), p]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);

  const chauds = trier(permises.filter((p) => p.echauffement && p.voies.includes(voie))).slice(0, minutes <= 5 ? 1 : minutes <= 10 ? 2 : 3);
  const quete = QUETES.includes(voie), grandes = (p) => ORDRE_VOIES.some((v) => p.voies.includes(v));
  const fin = permises.find((p) => p.retour && p.voies.includes(voie));
  const tFin = fin ? (minutes <= 3 ? 20 : 40) : 0;
  const base = Math.min(S.tenir, minutes <= 3 ? 25 : quete && minutes <= 5 ? 40 : 60);
  const duree = (p) => (p.echauffement ? (p.bi ? 20 : 30) : p.dyn ? 40 : p.bi ? base : Math.round(base * 1.4));
  const cout = (p) => (p.bi ? 2 * duree(p) + CHANGE : duree(p)) + PREP;

  let reste = total - tFin - PREP - chauds.reduce((n, p) => n + cout(p), 0);
  const siennes = trier(permises.filter((p) => !p.echauffement && !p.retour && p.voies.includes(voie)));
  const autres = trier(permises.filter((p) => !p.echauffement && !p.retour && !p.voies.includes(voie) && grandes(p)));
  const choix = [];
  const file = quete ? siennes : minutes >= 10 ? [...siennes.slice(0, 5), ...autres.slice(0, 1), ...siennes.slice(5), ...autres.slice(1)] : [...siennes, ...autres];
  const remplir = (l) => { for (const p of l) if (cout(p) <= reste + 6) { choix.push(p); reste -= cout(p); } };
  remplir(file);
  if (quete && (!choix.length || reste > total * 0.4)) remplir(autres); // presque tout est mis de côté : on complète
  choix.sort((a, b) => a.ordre - b.ordre);
  chauds.sort((a, b) => a.ordre - b.ordre);

  const etapes = [];
  const pousser = (p, type) => {
    const avant = etapes.at(-1);
    const change = avant && Math.min(1, PAR_ID[avant.id].ordre) !== Math.min(1, p.ordre);
    const prep = change ? PREP_SOL : PREP;
    for (const cote of p.bi ? ['G', 'D'] : [null]) etapes.push({ id: p.id, cote, type, prep: cote === 'D' ? CHANGE : prep, dur: type === 'retour' ? tFin : duree(p) });
  };
  chauds.forEach((p) => pousser(p, 'echauffement'));
  choix.forEach((p) => pousser(p, 'etirement'));
  if (fin) pousser(fin, 'retour');

  // Ajustement : on répartit l'écart restant sur les étirements tenus, puis sur la respiration.
  const somme = () => etapes.reduce((n, e) => n + e.prep + e.dur, 0);
  const souples = etapes.filter((e) => e.type === 'etirement');
  if (souples.length) {
    const delta = Math.trunc((total - somme()) / souples.length);
    souples.forEach((e) => { e.dur = Math.max(15, Math.min(e.dur + delta, e.dur + 20, 90)); });
  }
  if (etapes.length) etapes.at(-1).dur = Math.max(15, etapes.at(-1).dur + (total - somme()));
  return etapes;
}

/** Enregistre une séance (complète ou non). Renvoie le bilan à afficher. */
export function terminer({ voie, min, faits, complete }, auj = jour()) {
  const sec = Math.round(faits.reduce((n, f) => n + f.sec, 0));
  const b = { sec, xp: 0, avant: S.xp, montees: [], flamme: false, rang: null, techniques: [], trophees: [], reserve: S.reserve };
  S.encours = null;
  if (sec < 20) { sauver(); return b; }
  const rang = ceinture();
  const nivs = Object.fromEntries(faits.map((f) => [f.id, niveau(f.id)]));
  for (const f of faits) { S.maitrise[f.id] = Math.round((S.maitrise[f.id] || 0) + f.sec); S.derniere[f.id] = auj; }
  b.montees = Object.keys(nivs).filter((id) => niveau(id) > nivs[id]).map((id) => ({ id, n: niveau(id) }));
  b.xp = Math.round(sec / 5) + (complete ? 20 : 0);
  S.xp += b.xp;
  S.seances.push({ d: auj, voie, sec, min, xp: b.xp });
  if (sec >= 60) b.flamme = nourrirFlamme(auj);
  b.reserve = S.reserve > b.reserve;
  if (ceinture() > rang) { b.rang = ceinture(); b.techniques = POSTURES.filter((p) => p.rang > rang && p.rang <= b.rang).map((p) => p.id); }
  b.trophees = verifierTrophees(auj);
  sauver();
  return b;
}

/** Ressenti de fin de séance : ajuste la durée de tenue des prochaines. */
export function ressenti(r) { S.tenir = Math.max(20, Math.min(60, S.tenir + { facile: 5, bien: 0, dur: -5 }[r])); sauver(); }

export function verifierTrophees(auj = jour()) {
  const gagnes = [];
  for (const t of TROPHEES) if (!S.trophees[t.id] && t.ok(S)) { S.trophees[t.id] = auj; gagnes.push(t.id); }
  if (gagnes.length) sauver();
  return gagnes;
}

/* ---------- Épreuves ---------- */
export function mesurer(id, v, auj = jour()) {
  const l = S.mesures[id] || (S.mesures[id] = []);
  const deja = l.find((m) => m.d === auj);
  if (deja) deja.v = v; else l.push({ d: auj, v });
  l.sort((a, b) => a.d.localeCompare(b.d));
  sauver();
}
export function epreuvesDues(auj = jour()) {
  return EPREUVES.filter((e) => { const l = S.mesures[e.id]; return !l?.length || ecartJours(l.at(-1).d, auj) >= 14; });
}
