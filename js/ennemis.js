// Les adversaires et le vieux maître, dessinés en SVG (viewBox 0 0 200 200).
// forme : 1 = éveil, 2 = furie (fissures, piques), 3 = forme finale (aura, couronne).

const E = '#14201f';
const P = (d, f, w = 4, x = '') => `<path d="${d}" fill="${f}" stroke="${E}" stroke-width="${w}" ${x}/>`;
const L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`;
const T = (d, c, w) => L(d, E, w + 7) + L(d, c, w); // trait cerné

const aura = (c1, c2) => `<g class="aura"><path d="M100 2L112 30L134 8L138 40L166 26L160 58L192 58L172 84L198 104L172 118L188 148L158 148L160 178L132 164L118 194L100 170L82 194L68 164L40 178L42 148L12 148L28 118L2 104L28 84L8 58L40 58L34 26L62 40L66 8L88 30Z" fill="${c1}"/><path d="M100 26L110 48L128 32L130 58L152 48L147 74L172 78L155 96L174 114L150 122L158 146L134 142L130 164L112 150L100 172L88 150L70 164L66 142L42 146L50 122L26 114L45 96L28 78L53 74L48 48L70 58L72 32L90 48Z" fill="${c2}"/></g>`;

const yeux = (x1, x2, y, f, couleur, r = 7) => {
  const c = f === 3 ? '#ffffff' : couleur;
  const s = f >= 2 ? 6 : 2; // sourcils de plus en plus froncés
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${c}" stroke="${E}" stroke-width="3"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${c}" stroke="${E}" stroke-width="3"/>`
    + (f === 3 ? '' : `<circle cx="${x1 + 1}" cy="${y + 1}" r="2.6" fill="${E}"/><circle cx="${x2 - 1}" cy="${y + 1}" r="2.6" fill="${E}"/>`)
    + L(`M${x1 - r - 3} ${y - r - s}L${x1 + r + 1} ${y - r + s - 3}M${x2 + r + 3} ${y - r - s}L${x2 - r - 1} ${y - r + s - 3}`, E, 5);
};

/* Les Ischios d'Acier : un chevalier fait de câbles tendus à bloc. */
function acier(f) {
  const m = ['#a9b8c4', '#8fa0c9', '#c06a7a'][f - 1], o = ['#7b8c99', '#66769f', '#8c3f55'][f - 1], cable = ['#d5dee4', '#c3cfea', '#f0a6a6'][f - 1];
  const ressort = (x) => T(`M${x} 122L${x - 13} 130L${x + 13} 139L${x - 13} 148L${x + 13} 157L${x - 11} 166L${x} 174`, cable, 7);
  return (f === 3 ? aura('#ff8a5c', '#ffd23f') : '')
    + T('M62 88C30 84 24 112 34 136', cable, 8) + T('M138 88C170 84 176 112 166 136', cable, 8)
    + `<circle cx="35" cy="142" r="14" fill="${m}" stroke="${E}" stroke-width="4"/><circle cx="35" cy="142" r="5" fill="${E}"/><circle cx="165" cy="142" r="14" fill="${m}" stroke="${E}" stroke-width="4"/><circle cx="165" cy="142" r="5" fill="${E}"/>`
    + ressort(80) + ressort(120)
    + P('M58 172H98V186H52Q50 176 58 172ZM102 172H142Q150 176 148 186H102Z', o)
    + P('M60 76H140L132 126H68Z', m) + P('M112 76H140L132 126H108Z', o, 0) + L('M60 76H140L132 126H68Z', E, 4)
    + L('M76 82L80 122M90 82L92 122M106 82V122', E, 2.5, 'opacity=".5"')
    + P('M64 68Q62 22 100 18Q138 22 136 68L126 82H74Z', m) + P('M112 20Q138 26 136 68L126 82H108Q122 52 112 20Z', o, 0) + L('M64 68Q62 22 100 18Q138 22 136 68L126 82H74Z', E, 4)
    + P('M70 44H130L126 62H74Z', E, 0)
    + `<path d="M80 48L96 52L94 58L80 56ZM120 48L104 52L106 58L120 56Z" fill="${f === 3 ? '#fff' : '#ffd23f'}"/>`
    + L('M88 70V80M100 68V80M112 70V80', E, 3)
    + (f >= 2 ? P('M66 46L40 24L72 28ZM134 46L160 24L128 28Z', o) : P('M94 20Q96 2 118 6Q108 12 106 20Z', '#ef4a2c'))
    + (f === 3 ? P('M78 22L76 0L90 12L100 -4L110 12L124 0L122 22Z', '#ffd23f') : '');
}

/* Le Dos de Pierre : un golem voûté sur son écran depuis mille ans. */
function golem(f) {
  const m = ['#a99f92', '#8f86a8', '#6b5a73'][f - 1], o = ['#80766a', '#696083', '#493c52'][f - 1], cl = ['#c9c0b3', '#b5accb', '#93809c'][f - 1];
  return (f === 3 ? aura('#8f7bff', '#c9bcff') : '')
    + P('M58 150L50 186H88L90 152ZM112 152L114 186H152L144 150Z', o)
    + P('M28 124L44 62L84 26L138 28L172 66L176 126L146 160H56Z', m)
    + P('M138 28L172 66L176 126L146 160H110L150 110L134 66Z', o, 0) + P('M44 62L84 26L104 27L70 58L50 86Z', cl, 0)
    + L('M28 124L44 62L84 26L138 28L172 66L176 126L146 160H56Z', E, 4)
    + L('M96 28L104 44L92 54M160 76L148 88L156 100', E, 3)
    + P('M14 112L44 96L56 128L48 172L20 180L6 150Z', cl) + P('M186 112L156 96L144 128L152 172L180 180L194 150Z', m)
    + L('M18 152H44M156 152H182', E, 3)
    + P('M64 78H136L142 118L128 134H72L58 118Z', '#26323a') + P('M70 84H130L135 114L124 128H76L65 114Z', ['#4fd1c5', '#ffb03a', '#ff4d4d'][f - 1], 0)
    + yeux(86, 114, 103, f, '#ffffff', 7) + L('M88 120Q100 114 112 120', E, 4)
    + (f >= 2 ? P('M62 44L52 14L84 30ZM136 30L164 12L156 48Z', cl) + L('M118 140L126 150L120 158M74 142L66 152', E, 3) : P('M56 56Q62 38 84 34Q78 48 62 64Z', '#5fae5b', 3))
    + (f === 3 ? P('M98 28L92 -2L108 14L122 0L120 28Z', '#c9bcff') : '');
}

/* Rouillard : un automate que plus personne ne fait bouger. */
function rouille(f) {
  const m = ['#c98b5a', '#b8683f', '#8c3b2a'][f - 1], o = ['#9a623a', '#884526', '#5f2219'][f - 1], cl = ['#e3b488', '#d89268', '#c4654a'][f - 1];
  const boulon = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cl}" stroke="${E}" stroke-width="3"/>`;
  return (f === 3 ? aura('#ff6a3d', '#ffb03a') : '')
    + T('M50 96L26 112L32 146', o, 13) + T('M150 96L176 84L170 50', o, 13)
    + `<circle cx="26" cy="112" r="11" fill="${m}" stroke="${E}" stroke-width="4"/><circle cx="176" cy="84" r="11" fill="${m}" stroke="${E}" stroke-width="4"/>`
    + P('M20 142H44L46 156L36 168L34 156H30L26 168L16 156Z', cl) + P('M158 52L156 36L166 24L168 38H172L176 24L186 38L182 52Z', cl)
    + P('M66 146H92V184H58Q56 172 66 168ZM108 146H134V168Q144 172 142 184H108Z', o)
    + P('M48 84Q48 74 58 74H142Q152 74 152 84V140Q152 150 142 150H58Q48 150 48 140Z', m)
    + P('M124 74H142Q152 74 152 84V140Q152 150 142 150H118Q134 112 124 74Z', o, 0) + L('M48 84Q48 74 58 74H142Q152 74 152 84V140Q152 150 142 150H58Q48 150 48 140Z', E, 4)
    + `<circle cx="100" cy="112" r="22" fill="#f4ead6" stroke="${E}" stroke-width="4"/>` + L(['M100 112L88 100', 'M100 112L114 100', 'M100 112L118 118'][f - 1], '#ef4a2c', 5) + `<circle cx="100" cy="112" r="4" fill="${E}"/>`
    + boulon(58, 84) + boulon(142, 84) + boulon(58, 140) + boulon(142, 140)
    + P('M62 28Q62 20 70 20H130Q138 20 138 28V64Q138 72 130 72H70Q62 72 62 64Z', cl) + P('M118 20H130Q138 20 138 28V64Q138 72 130 72H112Q124 46 118 20Z', m, 0) + L('M62 28Q62 20 70 20H130Q138 20 138 28V64Q138 72 130 72H70Q62 72 62 64Z', E, 4)
    + yeux(85, 115, 42, f, '#fff3c4', 9) + L('M80 61H120M88 57V65M100 57V65M112 57V65', E, 3)
    + (f >= 2 ? P('M62 34L36 20L62 50ZM138 34L164 20L138 50Z', o) + L('M66 100L74 108L68 118M134 122L126 130', E, 3) : '')
    + (f === 3 ? P('M74 20L70 -4L88 8L100 -8L112 8L130 -4L126 20Z', '#ffb03a') : P('M88 20L92 6H108L112 20Z', o) + L('M100 6V-4', E, 4));
}

/* Le Verrou : un cadenas qui serre les jambes depuis l'enfance. */
function verrou(f) {
  const m = ['#f0b429', '#e2762b', '#c9304a'][f - 1], o = ['#bd8313', '#a94c12', '#86152f'][f - 1], cl = ['#ffd96b', '#ffa861', '#f0687c'][f - 1];
  const maille = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="7" transform="rotate(${r} ${x} ${y})" fill="none" stroke="${E}" stroke-width="10"/><ellipse cx="${x}" cy="${y}" rx="11" ry="7" transform="rotate(${r} ${x} ${y})" fill="none" stroke="#b9c3cc" stroke-width="4.5"/>`;
  return (f === 3 ? aura('#ff4d6d', '#ff9fb0') : '')
    + maille(40, 104, 30) + maille(24, 118, 80) + maille(24, 138, 100) + maille(160, 104, -30) + maille(176, 118, 100) + maille(176, 138, 80)
    + P('M12 146H36L40 166H8ZM164 146H188L192 166H160Z', '#7d8892')
    + T('M68 78V52Q68 18 100 18Q132 18 132 52V78', ['#b9c3cc', '#a3aec0', '#d6b8c0'][f - 1], 15)
    + P('M78 160H98V188H70Q68 176 78 174ZM102 160H122V174Q132 176 130 188H102Z', o)
    + P('M48 84Q48 72 60 72H140Q152 72 152 84V138Q152 166 124 166H76Q48 166 48 138Z', m)
    + P('M130 72H140Q152 72 152 84V138Q152 166 124 166H108Q142 150 130 72Z', o, 0) + P('M56 86Q56 80 62 80H92Q66 84 62 116H56Z', cl, 0)
    + L('M48 84Q48 72 60 72H140Q152 72 152 84V138Q152 166 124 166H76Q48 166 48 138Z', E, 4)
    + yeux(80, 120, 102, f, '#ffffff', 10)
    + P('M100 118A11 11 0 0 1 106 138L111 154H89L94 138A11 11 0 0 1 100 118Z', E, 0)
    + (f >= 2 ? P('M50 82L26 60L62 72ZM150 82L174 60L138 72Z', o) + P('M92 154L95 144L98 154ZM102 154L105 144L108 154Z', '#fff', 0) : '')
    + (f === 3 ? P('M86 16L82 -8L94 4L100 -10L106 4L118 -8L114 16Z', '#ffd23f') : '');
}

/* Le Grand Chêne : dernier adversaire, celui qui ne plie jamais. */
function chene(f) {
  const e = '#7a4f35', o = '#54321f', v = ['#5f9e4a', '#c98a24', '#c2432e'][f - 1], v2 = ['#3f7734', '#9c6414', '#8d2519'][f - 1], v3 = ['#8fc46a', '#f0bd55', '#ee7a55'][f - 1];
  return (f === 3 ? aura('#ffb03a', '#ffe48a') : '')
    + T('M70 112C40 108 26 92 22 66M34 92L14 96', e, 12) + T('M130 112C160 108 174 92 178 66M166 92L186 96', e, 12)
    + P('M66 96H134Q132 140 150 168Q166 176 176 190H128L118 178L108 192H92L82 178L72 190H24Q34 176 50 168Q68 140 66 96Z', e)
    + P('M112 96H134Q132 140 150 168Q166 176 176 190H128L118 178L112 186Q126 140 112 96Z', o, 0) + L('M66 96H134Q132 140 150 168Q166 176 176 190H128L118 178L108 192H92L82 178L72 190H24Q34 176 50 168Q68 140 66 96Z', E, 4)
    + P('M30 78Q8 70 18 48Q14 26 40 26Q50 2 78 12Q100 -8 124 10Q152 2 160 26Q188 28 182 52Q192 74 168 80Q152 100 128 88Q100 104 72 88Q46 100 30 78Z', v)
    + P('M182 52Q192 74 168 80Q152 100 128 88Q100 104 72 88Q58 96 46 90Q110 92 140 62Q160 44 160 26Q188 28 182 52Z', v2, 0) + L('M40 44Q46 30 60 30M74 26Q84 18 96 24M58 52Q66 44 76 48', v3, 6)
    + L('M30 78Q8 70 18 48Q14 26 40 26Q50 2 78 12Q100 -8 124 10Q152 2 160 26Q188 28 182 52Q192 74 168 80Q152 100 128 88Q100 104 72 88Q46 100 30 78Z', E, 4)
    + yeux(86, 114, 118, f, '#ffe9a8', 7) + P('M84 140Q100 130 116 140L112 154Q100 146 88 154Z', E, 0)
    + L('M100 122V132M72 150L78 160M126 158L122 170', E, 3);
}

const DESSINS = { acier, golem, rouille, verrou, chene };

export function ennemiSvg(id, forme = 1, cls = '') {
  return `<svg viewBox="-6 -14 212 214" class="ennemi ${cls}" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${DESSINS[id](forme)}</g></svg>`;
}

/** Maître Roseau : mince, barbe interminable, chapeau de paille. */
export function maitreSvg(cls = '') {
  return `<svg viewBox="0 0 120 120" class="maitre ${cls}" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">`
    + P('M22 120Q24 92 60 90Q96 92 98 120Z', '#3fae7c') + P('M70 91Q96 94 98 120H78Z', '#2a7f5a', 0)
    + P('M40 48Q38 88 60 90Q82 88 80 48Z', '#eeb48a') + P('M66 48H80Q82 88 60 90Q74 76 66 48Z', '#cf9067', 0) + L('M40 48Q38 88 60 90Q82 88 80 48Z', E, 4)
    + P('M41 66Q52 60 60 68Q68 60 79 66Q84 92 62 119Q56 112 52 106Q38 90 41 66Z', '#f7f5ee')
    + L('M54 82Q54 94 60 104M66 80Q68 92 64 102', '#c9ccc4', 3)
    + L('M46 58Q50 54 54 58M66 58Q70 54 74 58', E, 3.5) + L('M43 51L55 49M77 51L65 49', '#f7f5ee', 6)
    + P('M6 50Q34 40 60 8Q86 40 114 50Q86 60 60 52Q34 60 6 50Z', '#e9c25a') + P('M60 8Q86 40 114 50Q86 60 60 52Q76 34 60 8Z', '#c4952f', 0)
    + L('M6 50Q34 40 60 8Q86 40 114 50Q86 60 60 52Q34 60 6 50Z', E, 4) + L('M60 12V48M44 32L34 46M76 32L86 46', E, 2, 'opacity=".45"')
    + '</g></svg>';
}
