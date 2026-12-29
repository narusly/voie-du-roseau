// Les mains en gros plan, pour les étirements des doigts et des poignets.
// Vue « paume »  : main de face, doigts vers le haut. w = inclinaison du poignet, e = écart des doigts (0 à 1),
//                  c = pli de chaque doigt (pouce, index, majeur, annulaire, auriculaire), p = angle du pouce, tour = 1 paume, -1 dos.
// Vue « profil » : main de côté. bras = direction de l'avant-bras, w = angle du poignet (positif vers le dos de la main),
//                  c = pli des trois articulations des doigts en degrés, p = angles du pouce par rapport à la main.
import { E, L, P } from './traits.js';

const PEAU = '#f2b98c', OMBRE = '#cf9067', RAD = Math.PI / 180;
const pt = (o, a, l) => [o[0] + Math.cos(a * RAD) * l, o[1] - Math.sin(a * RAD) * l];
const n1 = (n) => Math.round(n * 10) / 10;
const ligne = (...pts) => 'M' + pts.map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L');
const mele = (x, y, t) => (Array.isArray(x) ? x.map((k, i) => k + (y[i] - k) * t) : x + (y - x) * t);

const REPOS = {
  paume: { w: 0, e: 0.4, c: [0.1, 0.08, 0.05, 0.08, 0.1], p: 128, tour: 1 },
  profil: { bras: 0, w: 0, c: [8, 10, 6], p: [-40, -18] },
};
export const estMain = (v) => v === 'paume' || v === 'profil';
export const poseMain = (v, brut) => ({ ...REPOS[v], ...brut });

function paume(n, tenue) {
  const dos = n.tour < 0;
  const bases = [[132, 124], [151, 117], [170, 119], [188, 128]], longs = [62, 70, 65, 50], ecarts = [15, 5, -5, -17];
  let cernes = '', fonds = '', dessus = '', ongles = '';
  bases.forEach((b, i) => {
    const a = 90 + ecarts[i] * n.e, c = n.c[i + 1];
    const s = [0.46, 0.31, 0.23].map((q, k) => q * longs[i] * Math.cos([80, 175, 230][k] * c * RAD)); // longueurs vues de face
    const p1 = pt(b, a, s[0]), p2 = pt(p1, a, s[1]), p3 = pt(p2, a, s[2]);
    const droit = c < 0.45 ? ligne(b, p1, p2, p3) : ligne(b, p1);
    cernes += L(droit, E, 24); fonds += L(droit, PEAU, 17);
    if (c >= 0.45 && !dos) dessus += L(ligne(p1, p2, p3), E, 23) + L(ligne(p1, p2, p3), PEAU, 16);
    if (dos && c < 0.45) ongles += L(ligne(p3, pt(p3, a, 3)), '#fbe3d0', 8);
  });
  const o = [130, 172], q1 = pt(o, n.p, 36), q2 = pt(q1, n.p - 40 * n.c[0], 26), pouce = ligne(o, q1, q2);
  if (n.p > 78 || dos) { cernes += L(pouce, E, 26); fonds += L(pouce, PEAU, 19); } else dessus += L(pouce, E, 25) + L(pouce, PEAU, 18);
  const forme = 'M138 196Q118 160 121 124Q160 100 199 128Q200 164 182 196Z';
  return L('M160 262V206', E, 47) + L('M160 250V190', PEAU, 40) + L('M160 270V232', E, 61) + L('M160 270V232', tenue.gi, 54)
    + `<g transform="translate(160 188) rotate(${n1(-n.w)}) scale(${n1(Math.max(0.25, Math.abs(n.tour)) * 10) / 10} 1) translate(-160 -188)">`
    + cernes + P(forme, PEAU, 6) + fonds + P(forme, PEAU, 0, 'stroke="none"')
    + (dos ? L('M133 138L138 156M152 132L154 152M171 133L169 153', OMBRE, 3) + ongles : L('M128 152Q150 136 190 146M134 178Q148 160 146 142', OMBRE, 3))
    + dessus + '</g>';
}

function profil(n, tenue, p, force) {
  const W = p.o || [140, 122], d = n.bras + n.w;
  const coude = pt(W, n.bras + 180, 190), manche = pt(W, n.bras + 180, 74), M = pt(W, d, 50);
  const chaine = (dep, ec) => {
    const a = pt(dep, d - n.c[0] + ec, 34), b = pt(a, d - n.c[0] - n.c[1] + ec, 25);
    return ligne(dep, a, b, pt(b, d - n.c[0] - n.c[1] - n.c[2] + ec, 17));
  };
  const loin = chaine(pt(M, d + 90, 5), 6), pres = chaine(pt(M, d - 90, 2), 0), corps = ligne(pt(W, d, 6), M);
  const b = pt(pt(W, d, 18), d - 90, 9), b1 = pt(b, d + n.p[0], 30), pouce = ligne(b, b1, pt(b1, d + n.p[1], 22));
  let tire = '', prise = '';
  if (p.tire) { // l'autre main, qui accompagne l'étirement : p.tire = côté d'où elle vient
    const c = pt(M, d, p.tireA ?? 8), cote = d + 90 * p.tire, poing = pt(c, cote, 26), loinB = pt(poing, cote + (p.tireAngle || 0), 190);
    tire = L(ligne(loinB, poing), E, 41) + L(ligne(loinB, poing), OMBRE, 34) + L(ligne(loinB, pt(poing, cote + (p.tireAngle || 0), 60)), E, 55) + L(ligne(loinB, pt(poing, cote + (p.tireAngle || 0), 60)), tenue.ombre, 48);
    prise = [-20, -7, 6, 19].map((k) => { const s = ligne(pt(pt(c, d, k), cote, 24), pt(pt(c, d, k), cote, -8)); return L(s, E, 19) + L(s, OMBRE, 12.5); }).join('');
  }
  const zone = force && p.z ? p.z.map((dec) => L(ligne(pt(pt(W, n.bras + 180, 6), n.bras + 90, dec), pt(pt(W, n.bras + 180, 66), n.bras + 90, dec)), '#ff3b1f', 13, `opacity="${n1(force)}"`)).join('') : '';
  return tire + L(ligne(coude, W), E, 42) + L(ligne(coude, W), PEAU, 35) + L(loin, E, 22) + L(loin, OMBRE, 15)
    + L(corps, E, 45) + L(pres, E, 24) + L(corps, PEAU, 38) + L(ligne(W, pt(W, d, 8)), PEAU, 35) + L(pres, PEAU, 17)
    + L(ligne(coude, manche), E, 58) + L(ligne(coude, manche), tenue.gi, 51)
    + L(pouce, E, 23) + L(pouce, PEAU, 16) + zone + prise;
}

/** Dessine la main entre ses deux poses clés. */
export function dessinerMain(p, t, tenue, zones = 0) {
  const n = Object.fromEntries(Object.keys(p.a).map((k) => [k, mele(p.a[k], p.b[k], t)]));
  const dessin = p.v === 'paume' ? paume(n, tenue) : profil(n, tenue, p, zones * Math.max(0, Math.min(1, (t - 0.35) / 0.65)));
  const [vers, de] = p.v === 'paume' || p.a.bras ? [270, 244] : [110, 110]; // main levée : le bas de l'avant-bras sort du cadre
  return `<g transform="translate(160 ${vers}) scale(1.2) translate(-160 ${-de})">${dessin}</g>`;
}
