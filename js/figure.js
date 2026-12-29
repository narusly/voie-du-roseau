// Personnage articulé dessiné en SVG. Une posture = des angles (degrés, 0 = droite, 90 = haut)
// et, si besoin, des cibles pour les mains et les pieds (résolues par cinématique inverse).
//
// Vue « cote » : le personnage regarde vers la droite. p = membre proche, l = membre lointain.
// Vue « face »  : p = côté gauche de l'écran, l = côté droit (comme dans un miroir).
// Vue « dessus » : allongé, vu du dessus (même squelette que « face », sans sol).

import { estMain, poseMain, dessinerMain } from './mains.js';

const LONG = { t1: 27, t2: 29, cou: 7, tete: 17, bras: 27, avant: 26, cuisse: 41, tibia: 41, pied: 14 };
const EPAULE = 17, HANCHE = 9; // demi-largeurs en vue de face
const RAD = Math.PI / 180;
const pt = (o, a, l) => [o[0] + Math.cos(a * RAD) * l, o[1] - Math.sin(a * RAD) * l];
const angle = (a, b) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]) / RAD;
const mix = (a, b, t) => a + (b - a) * t;
const f1 = (n) => Math.round(n * 10) / 10;

const NEUTRE = { v: 'cote', t: [90, 90], h: 90, bp: [-93, -82], bl: [-87, -76], jp: [-90, -90, 0], jl: [-90, -90, 0] };
const NEUTRE_FACE = { v: 'face', t: [90, 90], h: 90, bp: [-105, -98], bl: [-75, -82], jp: [-94, -90, -145], jl: [-86, -90, -35] };
export const DEBOUT = { cote: NEUTRE, face: NEUTRE_FACE, dessus: NEUTRE_FACE };

/** Deux segments pour aller de o à c ; sens = +1 ou -1 selon le côté du pli. */
function pli(o, c, l1, l2, sens) {
  const d = Math.min(Math.hypot(c[0] - o[0], c[1] - o[1]), l1 + l2 - 0.01);
  const base = angle(o, c);
  const cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * Math.max(d, 0.01));
  const a1 = base + sens * Math.acos(Math.max(-1, Math.min(1, cos))) / RAD;
  const m = pt(o, a1, l1);
  return [a1, angle(m, c)];
}

const echelle = (n, cle) => LONG[cle] * ((n.ech && n.ech[cle]) || 1);

function origines(n, hanche) {
  const face = n.v !== 'cote';
  const mid = pt(hanche, n.t[0], echelle(n, 't1'));
  const ep = pt(mid, n.t[1], echelle(n, 't2'));
  const large = (c, a, w) => (face ? pt(c, a + 90, w) : c);
  return {
    mid, ep,
    epP: large(ep, n.t[1], EPAULE), epL: large(ep, n.t[1], -EPAULE),
    haP: large(hanche, n.t[0], HANCHE), haL: large(hanche, n.t[0], -HANCHE),
  };
}

/** Coordonnées de toutes les articulations, hanche en (0,0). */
function articulations(n) {
  const h = [0, 0];
  const o = origines(n, h);
  const L = (c) => echelle(n, c);
  const jambe = (dep, a, s) => {
    const g = pt(dep, a[0], L('cuisse') * ((n.ech && n.ech['cuisse' + s]) || 1));
    const c = pt(g, a[1], L('tibia') * ((n.ech && n.ech['tibia' + s]) || 1));
    return [dep, g, c, pt(c, a[2], L('pied'))];
  };
  const bras = (dep, a, s) => {
    const c = pt(dep, a[0], L('bras') * ((n.ech && n.ech['bras' + s]) || 1));
    return [dep, c, pt(c, a[1], L('avant') * ((n.ech && n.ech['avant' + s]) || 1))];
  };
  return {
    h, ...o,
    tete: pt(o.ep, n.h, L('cou') + L('tete')),
    jp: jambe(o.haP, n.jp, 'P'), jl: jambe(o.haL, n.jl, 'L'),
    bp: bras(o.epP, n.bp, 'P'), bl: bras(o.epL, n.bl, 'L'),
  };
}

const RAYON = { h: 12, ep: 12, tete: 17, genou: 8, cheville: 6, orteil: 4.5, main: 5 };
/** Point le plus bas du corps (le sol), les mains étant ignorées si demandé. */
function plusBas(j, mains = true) {
  const ys = [j.h[1] + RAYON.h, j.ep[1] + RAYON.ep, j.tete[1] + RAYON.tete];
  for (const m of [j.jp, j.jl]) ys.push(m[1][1] + RAYON.genou, m[2][1] + RAYON.cheville, m[3][1] + RAYON.orteil);
  if (mains) for (const m of [j.bp, j.bl]) ys.push(m[2][1] + RAYON.main, m[1][1] + 6);
  return Math.max(...ys);
}

/** Transforme une posture « auteur » en posture numérique (angles seulement). */
export function resoudre(brut) {
  const base = DEBOUT[brut.v || 'cote'];
  const n = { ...base, ...brut };
  for (const k of ['bp', 'bl', 'jp', 'jl']) n[k] = [...(Array.isArray(n[k]) ? n[k] : base[k])];
  const h = [0, 0];
  const o = origines(n, h);
  const L = (c) => echelle(n, c);
  // Pieds : cible { x, y } depuis la hanche, y = hauteur au-dessus du sol (il faut alors « hy »).
  if (n.hy != null) {
    for (const [k, dep] of [['jp', o.haP], ['jl', o.haL]]) {
      const c = brut[k];
      if (c && !Array.isArray(c)) {
        const [a1, a2] = pli(dep, [c.x, n.hy - (c.y ?? RAYON.cheville)], L('cuisse'), L('tibia'), c.s ?? 1);
        n[k] = [a1, a2, c.p ?? 0];
      }
    }
  }
  const j = articulations(n);
  const sol = n.hy != null ? n.hy : plusBas(j, false);
  for (const [k, dep] of [['bp', o.epP], ['bl', o.epL]]) {
    const c = brut[k];
    if (!c || Array.isArray(c)) continue;
    let cible;
    if (c.a) { // vers une articulation : ['jp', 2] = cheville proche
      const q = Array.isArray(c.a) ? j[c.a[0]][c.a[1]] : j[c.a];
      cible = [q[0] + (c.dx || 0), q[1] + (c.dy || 0)];
    } else cible = [c.x, sol - (c.y ?? RAYON.main)];
    n[k] = pli(dep, cible, L('bras'), L('avant'), c.s ?? -1);
  }
  return n;
}

/** Interpolation des angles par le plus court chemin. */
export function entre(a, b, t) {
  const ang = (x, y) => { let d = (y - x) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return x + d * t; };
  const liste = (x, y) => x.map((v, i) => ang(v, y[i]));
  const ech = {};
  for (const k of new Set([...Object.keys(a.ech || {}), ...Object.keys(b.ech || {})])) ech[k] = mix(a.ech?.[k] ?? 1, b.ech?.[k] ?? 1, t);
  return { ...b, regard: mix(a.regard || 0, b.regard || 0, t), t: liste(a.t, b.t), h: ang(a.h, b.h), bp: liste(a.bp, b.bp), bl: liste(a.bl, b.bl), jp: liste(a.jp, b.jp), jl: liste(a.jl, b.jl), ech };
}

/* ---------- Dessin ---------- */

export const TENUES = {
  blanc: { nom: 'Gi blanc', gi: '#f7f5ee', ombre: '#cfd3cf' },
  roseau: { nom: 'Gi du roseau', gi: '#3fae7c', ombre: '#2a7f5a' },
  indigo: { nom: 'Gi indigo', gi: '#5560d0', ombre: '#3b4299' },
  mer: { nom: 'Gi de la tortue', gi: '#2a9fd0', ombre: '#1a7299' },
  braise: { nom: 'Gi de la grue', gi: '#e2445c', ombre: '#a82a42' },
  nuit: { nom: 'Gi du grand chêne', gi: '#2f3440', ombre: '#1c2029' },
  singe: { nom: 'Gi du singe', gi: '#e58a3a', ombre: '#b0621c' },
  lune: { nom: 'Gi de la lune', gi: '#8c7ae6', ombre: '#6653b8' },
  chamois: { nom: 'Gi du chamois', gi: '#a9b84a', ombre: '#7d8a2c' },
  serpent: { nom: 'Gi du serpent', gi: '#d05ab8', ombre: '#9a3a86' },
};
const PEAU = '#f2b98c', PEAU_OMBRE = '#cf9067', ENCRE = '#14201f', BANDEAU = '#ef4a2c', CHEVEUX = '#2b2233';

const chemin = (pts) => 'M' + pts.map((p) => f1(p[0]) + ' ' + f1(p[1])).join('L');
const trait = (d, w, c, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" ${x}/>`;
const cerne = (d, w, c) => trait(d, w + 5, ENCRE) + trait(d, w, c);

function jambeSvg(m, gi, peau, face) {
  const [h, g, c, o] = m;
  const bas = [mix(g[0], c[0], 0.8), mix(g[1], c[1], 0.8)];
  const pied = face ? [mix(c[0], o[0], 0.62), mix(c[1], o[1], 0.62)] : o;
  const d1 = chemin([bas, c, pied]);
  const d2 = chemin([h, g, bas]);
  return trait(d1, 14, ENCRE) + trait(d2, 21, ENCRE) + trait(d1, 9, peau) + trait(d2, 16, gi);
}
function brasSvg(m, gi, peau) {
  const [e, c, p] = m;
  const manche = [mix(e[0], c[0], 0.92), mix(e[1], c[1], 0.92)];
  const d1 = chemin([manche, c, p]);
  const d2 = chemin([e, manche]);
  return trait(d1, 13, ENCRE) + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="7.5" fill="${ENCRE}"/>` + trait(d2, 18, ENCRE)
    + trait(d1, 8, peau) + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="5" fill="${peau}"/>` + trait(d2, 13, gi);
}

function teteSvg(j, n, opt) {
  const [x, y] = j.tete;
  const rot = f1(90 - n.h);
  const tour = n.regard; // vue de face, tête tournée
  const vent = Math.sin((opt.temps || 0) * 2.2) * 3;
  const cote = n.v === 'cote';
  // Pans du bandeau : ils tombent vers le bas, quelle que soit l'inclinaison de la tête.
  const att = cote ? pt([x, y], n.h + 78, 16) : pt([x, y], n.h - 68, 16);
  const s = cote ? -1 : 1;
  const libre = Math.max(0.2, Math.min(1, (opt.sol - att[1]) / 24)); // place avant le sol
  const pans = opt.simple || n.v === 'dessus' ? '' : [[13, 15], [7, 21]].map(([dx, dy], i) => {
    const d = `M${f1(att[0])} ${f1(att[1])}q${f1(s * dx * 0.7)} ${f1(2 + vent * 0.4)} ${f1(s * dx + vent * (i ? 0.6 : 1))} ${f1(dy * libre)}`;
    return trait(d, 8, ENCRE) + trait(d, 4, BANDEAU);
  }).join('');
  let visage;
  const ferme = opt.calme;
  if (cote) {
    visage = `<path d="M15 -2q6 3 1 7" fill="${PEAU}" stroke="${ENCRE}" stroke-width="2.2"/>`
      + (ferme ? `<path d="M6 2q3 3 6 0" stroke="${ENCRE}" stroke-width="2.4"/>` : `<ellipse cx="9" cy="2" rx="2" ry="3.4" fill="${ENCRE}"/>`)
      + `<path d="M8 10q3 1.5 6 0" stroke="${ENCRE}" stroke-width="2"/>`
      + `<path d="M-5 1q-5 -1 -4 4q1 3 4 2" fill="${PEAU_OMBRE}" stroke="${ENCRE}" stroke-width="2"/>`;
  } else {
    const d = tour ? tour * 6 : 0;
    visage = (ferme
      ? `<path d="M${-9 + d} 3q3 3 6 0M${3 + d} 3q3 3 6 0" stroke="${ENCRE}" stroke-width="2.4"/>`
      : `<ellipse cx="${-6 + d}" cy="3" rx="2.1" ry="3.5" fill="${ENCRE}"/><ellipse cx="${6 + d}" cy="3" rx="2.1" ry="3.5" fill="${ENCRE}"/>`)
      + `<path d="M${-3 + d} 11q3 2 6 0" stroke="${ENCRE}" stroke-width="2"/>`;
  }
  const cheveux = cote
    ? 'M15 -7L21 -17L12 -15L13 -29L3 -19L-4 -30L-8 -18L-21 -23L-17 -11L-29 -8L-18 -1L-24 8L-14 7L-11 13L-8 3L-3 -4Z'
    : 'M-17 3L-24 -4L-18 -8L-23 -19L-12 -16L-9 -29L-1 -19L8 -30L11 -17L23 -20L18 -9L24 -4L17 3L14 -6L-14 -6Z';
  if (n.dosvu) visage = `<path d="M-15 -4Q-16 16 0 17Q16 16 15 -4Z" fill="${CHEVEUX}"/>`;
  const bandeau = cote ? 'M-15 -6L15.5 -6.5' : 'M-15.5 -6L15.5 -6';
  return pans + `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})">`
    + `<circle r="17" fill="${PEAU}" stroke="${ENCRE}" stroke-width="2.6"/>${visage}`
    + `<path d="${cheveux}" fill="${CHEVEUX}" stroke="${ENCRE}" stroke-width="2.4"/>`
    + trait(bandeau, 8.5, ENCRE, 'stroke-linecap="butt"') + trait(bandeau, 5, BANDEAU, 'stroke-linecap="butt"')
    + '</g>';
}

function torseSvg(j, n, t, ceinture, vent, sol) {
  const face = n.v !== 'cote';
  const { h, mid, ep } = j;
  const ctrl = [2 * mid[0] - (h[0] + ep[0]) / 2, 2 * mid[1] - (h[1] + ep[1]) / 2];
  const d = `M${f1(h[0])} ${f1(h[1])}Q${f1(ctrl[0])} ${f1(ctrl[1])} ${f1(ep[0])} ${f1(ep[1])}`;
  const w = face ? 33 : 25;
  let s;
  const cou = chemin([ep, pt(ep, n.h, 12)]);
  const nuque = trait(cou, 14, ENCRE) + trait(cou, 9, PEAU_OMBRE);
  if (face) {
    const haut = chemin([pt(ep, n.t[1] + 90, 10), pt(ep, n.t[1] - 90, 10)]);
    s = nuque + trait(d, w + 5, ENCRE) + trait(haut, 23, ENCRE) + trait(d, w, t.gi) + trait(haut, 18, t.gi);
    if (!n.dosvu) {
      const c = pt(ep, n.t[1] + 180, 20);
      const g = pt(pt(ep, n.t[1], 7), n.t[1] + 90, 9), dr = pt(pt(ep, n.t[1], 7), n.t[1] - 90, 9);
      s += `<path d="${chemin([g, c, dr])}Z" fill="${PEAU}" stroke="${ENCRE}" stroke-width="2.2"/>`;
    }
  } else {
    s = nuque + cerne(d, w, t.gi);
    const p = pt(pt(ep, n.t[1], 6), n.t[1] - 90, 5), q = pt(pt(ep, n.t[1] + 180, 17), n.t[1] - 90, 10);
    s += trait(chemin([p, q]), 2.4, ENCRE);
  }
  // Ceinture : bande perpendiculaire au dos, nœud devant, deux pans qui tombent.
  const c = pt(h, n.t[0], echelle(n, 't1') * 0.42);
  const demi = w / 2 + 0.5;
  const b = chemin([pt(c, n.t[0] + 90, demi), pt(c, n.t[0] - 90, demi)]);
  const noeud = face ? c : pt(c, n.t[0] - 90, 9);
  const libre = Math.max(0.25, Math.min(1, (sol - noeud[1] - 4) / 15));
  const pan = (dx, dy0, dy = f1(dy0 * libre)) => `M${f1(noeud[0])} ${f1(noeud[1])}q${dx * 0.2} ${dy * 0.6} ${f1(dx + vent * 0.5)} ${dy}`;
  const bout = trait(pan(-5, 15), 8, ENCRE) + trait(pan(6, 14), 8, ENCRE) + trait(pan(-5, 15), 4.4, ceinture) + trait(pan(6, 14), 4.4, ceinture);
  s += trait(b, 11, ENCRE, 'stroke-linecap="butt"') + trait(b, 7, ceinture, 'stroke-linecap="butt"') + bout
    + `<circle cx="${f1(noeud[0])}" cy="${f1(noeud[1])}" r="4.4" fill="${ceinture}" stroke="${ENCRE}" stroke-width="2"/>`;
  return s;
}

// Zones étirées : [segment, décalage perpendiculaire]. Affichées en rouge translucide.
function zonesSvg(j, zones, force) {
  if (!zones || !force) return '';
  const seg = {
    cuisseP: [j.jp[0], j.jp[1]], cuisseL: [j.jl[0], j.jl[1]], tibiaP: [j.jp[1], j.jp[2]], tibiaL: [j.jl[1], j.jl[2]],
    brasP: [j.bp[0], j.bp[1]], brasL: [j.bl[0], j.bl[1]], avantP: [j.bp[1], j.bp[2]], avantL: [j.bl[1], j.bl[2]],
    bas: [j.h, j.mid], haut: [j.mid, j.ep], cou: [j.ep, j.tete],
  };
  return zones.map(([s, dec = 0, l = 9]) => {
    const [a, b] = seg[s];
    const n = angle(a, b) + 90;
    const p = [mix(a[0], b[0], 0.14), mix(a[1], b[1], 0.14)], q = [mix(a[0], b[0], 0.86), mix(a[1], b[1], 0.86)];
    return trait(chemin([pt(p, n, dec), pt(q, n, dec)]), l, '#ff3b1f', `opacity="${f1(force * 10) / 10}"`);
  }).join('');
}

/**
 * Dessine la figure. posture : { a, b, v, dyn, props, z, pin } déjà résolue par prepare().
 * t : 0 = départ, 1 = étirement complet.
 */
export function dessiner(p, t, opt = {}) {
  const tenue = TENUES[opt.tenue] || TENUES.blanc;
  if (estMain(p.v)) return `<g fill="none" stroke-linecap="round" stroke-linejoin="round" ${opt.miroir ? 'transform="translate(320 0) scale(-1 1)"' : ''}>${dessinerMain(p, t, tenue, opt.zones)}</g>`;
  const n = entre(p.a, p.b, t);
  const j = articulations(n);
  const ceinture = opt.ceinture || '#ffffff';
  const vent = Math.sin((opt.temps || 0) * 1.7) * 3;
  const face = n.v !== 'cote';
  const ech = p.zoom || 1;
  const X0 = 160, SOL = 214;
  const xy = (cle) => (Array.isArray(cle) ? j[cle[0]][cle[1]] : j[cle]);
  // Placement : le sol est au point le plus bas, un appui reste fixe pendant le mouvement.
  const pin = xy(p.pin || 'h')[0];
  const dx = X0 - pin * ech + (p.dx || 0);
  const dy = (n.v === 'dessus' ? 118 : SOL - plusBas(j, !p.sansMains) * ech) + (p.dy || 0);

  const sol = n.v === 'dessus' ? 999 : plusBas(j, !p.sansMains);
  const loin = jambeSvg(j.jl, face ? tenue.gi : tenue.ombre, face ? PEAU : PEAU_OMBRE, face);
  const pres = jambeSvg(j.jp, tenue.gi, PEAU, face);
  const bl = brasSvg(j.bl, face ? tenue.gi : tenue.ombre, face ? PEAU : PEAU_OMBRE);
  const bp = brasSvg(j.bp, tenue.gi, PEAU);
  const torse = torseSvg(j, n, tenue, ceinture, vent, sol);
  const tete = teteSvg(j, n, { ...opt, sol });
  const z = zonesSvg(j, p.z, (opt.zones ?? 0) * Math.max(0, Math.min(1, (t - 0.35) / 0.65)));
  const ordre = p.ordreDessin || (face ? 'dos jl jp torse tete bl bp' : 'bl jl torse tete jp bp');
  const pieces = { jl: loin, jp: pres, bl, bp, torse, tete, dos: '' };
  const corps = ordre.split(' ').map((k) => pieces[k] || '').join('');

  const props = (p.props || []).map((q) => propSvg(q, j, xy)).join('');
  const devant = (p.devant || []).map((q) => propSvg(q, j, xy)).join('');
  let decor = '';
  if (n.v === 'dessus') {
    decor = `<rect x="58" y="6" width="204" height="226" rx="14" fill="#2f8f83" stroke="${ENCRE}" stroke-width="3"/><rect x="68" y="16" width="184" height="206" rx="8" fill="none" stroke="#57b3a5" stroke-width="2.5"/>`;
  } else if (p.sansSol) {
    decor = '';
  } else if (p.tapis) {
    decor = `<path d="M22 ${SOL - 2}H298L312 ${SOL + 14}H8Z" fill="#2f8f83" stroke="${ENCRE}" stroke-width="3"/>`;
  } else {
    decor = `<ellipse cx="160" cy="${SOL + 3}" rx="104" ry="9" fill="${ENCRE}" opacity=".18"/>`;
  }
  const murs = (p.props || []).filter((q) => q.t === 'mur').map((q) => `<path d="M${q.x} 12V${SOL + 4}H${q.x + 16}V12Z" fill="#8d6b52" stroke="${ENCRE}" stroke-width="3"/><path d="M${q.x + 2} 62h12M${q.x + 2} 118h12M${q.x + 2} 170h12" stroke="${ENCRE}" stroke-width="2" opacity=".45"/>`).join('');
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">`
    + `<g ${opt.miroir ? 'transform="translate(320 0) scale(-1 1)"' : ''}>${decor}${murs}`
    + `<g transform="translate(${f1(dx)} ${f1(dy)}) scale(${ech})">${props}${corps}${z}${devant}</g></g></g>`;
}

function propSvg(q, j, xy) {
  if (q.t === 'sangle') {
    const a = xy(q.de), b = xy(q.a), c = q.et ? xy(q.et) : null;
    const d = chemin(c ? [a, b, c] : [a, b]);
    return trait(d, 7, ENCRE) + trait(d, 3.6, '#ffd23f');
  }
  if (q.t === 'jointes') { // paumes (sens 1) ou dos des mains (sens -1) l'un contre l'autre
    const [a, b] = [j.bp[2], j.bl[2]], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 + 3 * q.sens, h = 21 * q.sens;
    const main = (s, c) => `<path d="M${f1(x)} ${f1(y - h)}Q${f1(x + s * 8)} ${f1(y - h * 0.5)} ${f1(x + s * 8)} ${f1(y + 3 * q.sens)}L${f1(x)} ${f1(y + 6 * q.sens)}Z" fill="${c}" stroke="${ENCRE}" stroke-width="2.4"/>`;
    return main(-1, PEAU) + main(1, PEAU_OMBRE);
  }
  if (q.t === 'bloc') {
    const a = xy(q.sous);
    return `<rect x="${f1(a[0] + (q.dx || 0) - q.l / 2)}" y="${f1(a[1] + (q.dy || 5))}" width="${q.l}" height="${q.h}" rx="5" fill="#ffd23f" stroke="${ENCRE}" stroke-width="2.6"/>`;
  }
  return '';
}

/** Résout les deux poses clés d'une posture (à faire une seule fois). */
export function prepare(p) {
  const v = p.v || 'cote';
  if (estMain(v)) return { ...p, a: poseMain(v, p.a), b: poseMain(v, p.b) };
  const b = resoudre({ v, ...p.b });
  const a = p.a ? resoudre({ v, ...p.a }) : resoudre({ v });
  return { ...p, v, a, b };
}

/** SVG complet, image fixe. */
export function vignette(p, opt = {}) {
  return `<svg viewBox="0 0 320 240" class="fig" aria-hidden="true">${dessiner(p, opt.t ?? 1, { simple: true, ...opt })}</svg>`;
}
