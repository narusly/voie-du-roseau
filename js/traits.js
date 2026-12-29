// Petits outils de dessin partagés par les adversaires et les mains en gros plan.
export const E = '#14201f';
export const P = (d, f, w = 4, x = '') => `<path d="${d}" fill="${f}" stroke="${E}" stroke-width="${w}" ${x}/>`;
export const L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`;
export const T = (d, c, w) => L(d, E, w + 7) + L(d, c, w); // trait cerné
export const rond = (x, y, r, f, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${E}" stroke-width="${w}"/>`;

export const aura = (c1, c2) => `<g class="aura"><path d="M100 2L112 30L134 8L138 40L166 26L160 58L192 58L172 84L198 104L172 118L188 148L158 148L160 178L132 164L118 194L100 170L82 194L68 164L40 178L42 148L12 148L28 118L2 104L28 84L8 58L40 58L34 26L62 40L66 8L88 30Z" fill="${c1}"/><path d="M100 26L110 48L128 32L130 58L152 48L147 74L172 78L155 96L174 114L150 122L158 146L134 142L130 164L112 150L100 172L88 150L70 164L66 142L42 146L50 122L26 114L45 96L28 78L53 74L48 48L70 58L72 32L90 48Z" fill="${c2}"/></g>`;

export const yeux = (x1, x2, y, f, couleur, r = 7) => {
  const c = f === 3 ? '#ffffff' : couleur;
  const s = f >= 2 ? 6 : 2; // sourcils de plus en plus froncés
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${c}" stroke="${E}" stroke-width="3"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${c}" stroke="${E}" stroke-width="3"/>`
    + (f === 3 ? '' : `<circle cx="${x1 + 1}" cy="${y + 1}" r="2.6" fill="${E}"/><circle cx="${x2 - 1}" cy="${y + 1}" r="2.6" fill="${E}"/>`)
    + L(`M${x1 - r - 3} ${y - r - s}L${x1 + r + 1} ${y - r + s - 3}M${x2 + r + 3} ${y - r - s}L${x2 - r - 1} ${y - r + s - 3}`, E, 5);
};
/** Rangée de dents pointues, vers le bas (h > 0) ou vers le haut (h < 0). */
export const dents = (xs, y, h, l = 9) => xs.map((x) => `M${x} ${y}h${l}l${-l / 2} ${h}Z`).join('');
