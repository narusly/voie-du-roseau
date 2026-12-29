// Les adversaires et le vieux maître, dessinés en SVG (viewBox 0 0 200 200).
// forme : 1 = éveil, 2 = furie (fissures, piques), 3 = forme finale (aura, couronne).

import { E, P, L, T, aura, yeux, dents } from './traits.js';
import * as Quetes from './ennemis-quetes.js';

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

/* ---------- Les lieutenants : deux par voie, une seule forme chacun ---------- */
/* Crampus : un muscle en boule qui se réveille à trois heures du matin. */
function crampe() {
  const m = '#e8587a', o = '#a8304f', cl = '#ff9db0';
  const corps = 'M100 36Q128 20 142 46Q170 52 164 82Q180 108 158 128Q150 158 122 156Q100 172 78 156Q50 158 42 128Q20 108 36 82Q30 52 58 46Q72 20 100 36Z';
  return P('M20 14L50 26L38 34L58 52L28 40L38 32ZM180 14L150 26L162 34L142 52L172 40L162 32ZM94 -8L112 -4L104 6L114 18L92 8L100 0Z', '#ffd23f', 3.5)
    + P('M66 150H92V188H56Q54 174 66 172ZM108 150H134V172Q146 174 144 188H108Z', o)
    + T('M42 126C16 132 6 112 16 94', m, 13) + T('M158 126C184 132 194 112 184 94', m, 13)
    + P(corps, m) + P('M142 46Q170 52 164 82Q180 108 158 128Q150 158 122 156Q110 164 98 162Q146 132 142 46Z', o, 0) + L(corps, E, 4)
    + L('M58 60Q72 44 90 50M52 74Q56 66 62 62', cl, 6) + L('M116 48Q138 56 142 76M126 46Q150 60 150 84M58 124Q66 142 84 146M50 116Q54 126 60 130', E, 3)
    + `<circle cx="16" cy="88" r="14" fill="${m}" stroke="${E}" stroke-width="4"/><circle cx="184" cy="88" r="14" fill="${m}" stroke="${E}" stroke-width="4"/>` + L('M8 84V92M14 82V92M178 82V92M186 82V92', E, 3)
    + yeux(82, 118, 90, 2, '#ffffff', 11)
    + P('M72 116Q100 108 128 116L124 136Q100 144 76 136Z', '#fff') + L('M74 126H126M86 113V138M100 111V141M114 113V138', E, 3);
}

/* Lacétor : la chaussure qu'on n'arrive plus à lacer debout. */
function lacet() {
  const m = '#2f8fd0', o = '#1d5f96', cl = '#7cc4f2', b = '#f7f5ee';
  const corps = 'M30 78Q28 58 46 56H92Q104 86 132 98Q180 106 186 144V166H26Q22 118 30 78Z';
  return T('M92 72C126 62 92 34 112 12C122 0 142 4 142 18', b, 8) + T('M118 92C150 90 138 56 164 46C182 40 194 54 188 70', b, 8)
    + P('M134 14L150 14L146 34L138 34ZM180 66L196 68L190 88L182 86Z', '#ffd23f', 3.5)
    + P(corps, m) + P('M132 98Q180 106 186 144V166H132Q148 130 118 90Z', o, 0) + P('M36 78Q36 64 48 62H70Q50 72 46 100H34Z', cl, 0) + L(corps, E, 4)
    + P('M152 104Q182 112 186 144V160H142Q138 122 152 104Z', b)
    + L('M84 70L108 60M94 86L118 74M108 98L132 86', b, 6) + L('M80 58Q94 90 126 104', E, 3, 'stroke-dasharray="2 7"')
    + P('M18 160H190Q198 160 198 170V180Q198 190 188 190H26Q14 190 14 178Q14 160 18 160Z', b) + L('M20 176H194M44 178V188M70 178V188M96 178V188M122 178V188M148 178V188M172 178V188', E, 3)
    + yeux(58, 94, 108, 2, '#ffffff', 11)
    + P('M46 132Q82 122 124 134L116 156H54Z', E, 3) + P(dents([54, 68, 82, 96, 108], 131, 11), '#fff', 0);
}

/* Nuquemar : le téléphone qui te fait baisser la tête. */
function nuque() {
  const m = '#4b3f8f', o = '#2f2663', gl = '#7df0e4';
  const queue = 'M58 150Q52 176 34 188Q62 190 74 178Q84 194 102 192Q96 184 102 176Q118 190 150 184Q136 172 142 150Z';
  const pouce = (s) => `<g transform="${s < 0 ? 'translate(200 0) scale(-1 1)' : ''}">` + T('M52 104C28 108 18 92 24 72', m, 12) + P('M10 76Q8 62 18 58V40Q20 30 30 34Q36 38 33 56Q44 58 42 74Q38 86 24 86Q12 86 10 76Z', '#8f82d8') + L('M20 66H36M21 75H34', E, 2.5) + '</g>';
  return P(queue, o) + pouce(1) + pouce(-1)
    + P('M50 18Q50 4 64 4H136Q150 4 150 18V146Q150 160 136 160H64Q50 160 50 146Z', m) + P('M138 4Q150 6 150 18V146Q150 160 136 160H120Q144 130 138 4Z', o, 0) + L('M50 18Q50 4 64 4H136Q150 4 150 18V146Q150 160 136 160H64Q50 160 50 146Z', E, 4)
    + P('M60 24Q60 16 68 16H132Q140 16 140 24V138Q140 148 132 148H68Q60 148 60 138Z', '#12262e') + L('M90 10H110', gl, 3)
    + P('M66 28H98L70 70H66Z', '#2c5560', 0)
    + yeux(84, 116, 70, 2, gl, 12)
    + P('M74 100Q100 92 126 100Q124 134 100 134Q76 134 74 100Z', gl, 3) + P('M84 112Q100 106 116 112Q114 126 100 126Q86 126 84 112Z', '#12262e', 0) + P(dents([84, 95, 106], 99, 9, 10), '#fff', 0)
    + `<circle cx="148" cy="10" r="17" fill="#ef4a2c" stroke="${E}" stroke-width="4"/>` + L('M148 2V11M148 17V18', '#fff', 5);
}

/* Fauteuillon : la chaise de bureau qui se prend pour un trône. */
function fauteuil() {
  const m = '#3f8f7a', o = '#27604f', cl = '#72c4ad', g = '#5b6670';
  const roue = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="${g}" stroke="${E}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="2.5" fill="${E}"/>`;
  const dossier = 'M56 24Q58 8 76 8H124Q142 8 144 24L150 104Q150 116 138 116H62Q50 116 50 104Z';
  return T('M100 134V166M100 164L44 178M100 164L156 178M100 164L78 184M100 164L122 184', g, 9) + roue(40, 182) + roue(160, 182) + roue(78, 188) + roue(122, 188)
    + P('M70 12L66 -12L84 0L100 -14L116 0L134 -12L130 12Z', '#ffd23f')
    + P(dossier, m) + P('M124 8Q142 8 144 24L150 104Q150 116 138 116H112Q136 70 124 8Z', o, 0) + P('M64 28Q66 18 76 18H96Q74 26 70 62H61Z', cl, 0) + L(dossier, E, 4)
    + T('M44 128V84Q44 76 34 76H22', g, 10) + T('M156 128V84Q156 76 166 76H178', g, 10) + P('M8 66H46Q52 66 52 74T46 82H12Q4 82 4 74T8 66ZM154 66H192Q198 66 198 74T192 82H158Q150 82 150 74T154 66Z', o)
    + yeux(82, 118, 58, 2, '#ffffff', 11)
    + P('M66 82H134L130 108H70Z', E, 3) + P(dents([70, 82, 94, 106, 118], 82, 10, 11), '#fff', 0) + P('M78 108l5 -9l5 9ZM98 108l5 -9l5 9ZM114 108l5 -9l5 9Z', '#fff', 0)
    + P('M36 122Q36 112 48 112H152Q164 112 164 122V130Q164 142 150 142H50Q36 142 36 130Z', cl) + P('M150 112Q164 112 164 122V130Q164 142 150 142H96Q148 140 150 112Z', m, 0) + L('M36 122Q36 112 48 112H152Q164 112 164 122V130Q164 142 150 142H50Q36 142 36 130Z', E, 4);
}

/* Canapon : le canapé qui avale les soirées. */
function canape() {
  const m = '#c0583a', o = '#833420', cl = '#e58a66', g = '#54321f';
  const dossier = 'M30 60Q30 30 58 30H142Q170 30 170 60V120H30Z';
  return P('M28 172H46L42 190H32ZM154 172H172L168 190H158Z', g)
    + P(dossier, m) + P('M142 30Q170 30 170 60V120H140Q160 70 142 30Z', o, 0) + P('M42 62Q42 42 60 40H92Q64 50 58 84H42Z', cl, 0) + L(dossier, E, 4) + L('M100 32V76', E, 3)
    + yeux(74, 126, 72, 2, '#fff3c4', 13)
    + P('M32 100H168V158H32Z', E, 3) + P('M74 158Q72 128 100 126Q130 128 128 158L132 184Q118 194 104 184Q88 194 72 184Z', '#e8587a') + L('M100 134V176', o, 3)
    + P(dents([34, 52, 70, 88, 106, 124, 142], 101, 18, 16), '#fff', 2.5) + P('M34 158l7 -14l7 14ZM52 158l7 -14l7 14ZM134 158l7 -14l7 14ZM152 158l7 -14l7 14Z', '#fff', 2.5)
    + P('M30 156H76L72 176H30ZM128 156H170V176H132Z', cl)
    + P('M2 100Q2 82 20 82Q40 82 40 100V168Q40 178 30 178H12Q2 178 2 168Z', m) + P('M160 100Q160 82 180 82Q198 82 198 100V168Q198 178 188 178H170Q160 178 160 168Z', o)
    + L('M12 100Q12 92 20 92M170 100Q170 92 180 92', cl, 5)
    + P('M88 8L118 2L124 24L94 30Z', '#26323a') + `<circle cx="99" cy="18" r="3.5" fill="#ef4a2c"/><circle cx="111" cy="15" r="3.5" fill="#ffd23f"/>`;
}

/* Vacillon : la toupie qui ne tient debout que si tu tombes. */
function toupie() {
  const m = '#f0b429', o = '#bd8313', r = '#ef4a2c', b = '#f7f5ee';
  return L('M14 178Q60 196 118 186M40 168Q90 182 150 172', E, 4, 'opacity=".55"') + L('M4 62Q-4 92 12 118M196 40Q208 72 194 100M18 40L8 30M184 122L196 132', b, 6)
    + `<g transform="rotate(12 100 100)">`
    + T('M100 40V2', '#8b5a3c', 11) + `<circle cx="100" cy="0" r="10" fill="${r}" stroke="${E}" stroke-width="4"/>`
    + P('M24 84Q24 70 40 68H160Q176 70 176 84Q170 134 106 186Q100 192 94 186Q30 134 24 84Z', m) + P('M160 68Q176 70 176 84Q170 134 106 186Q100 192 96 188Q150 130 146 68Z', o, 0)
    + P('M34 118H166Q158 134 146 148H54Q42 134 34 118Z', r, 0) + P('M146 118H166Q158 134 146 148H128Q140 134 146 118Z', '#a8280f', 0)
    + L('M24 84Q24 70 40 68H160Q176 70 176 84Q170 134 106 186Q100 192 94 186Q30 134 24 84Z', E, 4) + L('M34 118H166M54 148H146', E, 3)
    + P('M40 70Q40 40 100 38Q160 40 160 70Q160 82 100 82Q40 82 40 70Z', b) + L('M62 62Q78 52 100 52M112 53L122 55', '#c9ccc4', 5)
    + yeux(78, 122, 100, 2, '#ffffff', 12) + L('M78 126Q88 138 98 128T118 128T126 134', E, 5)
    + '</g>';
}

/* Pinçador : le crabe qui serre les cuisses. */
function crabe() {
  const m = '#ff7a45', o = '#c44a1c', cl = '#ffb088';
  const pince = (s) => `<g transform="${s < 0 ? 'translate(200 0) scale(-1 1)' : ''}">`
    + T('M46 112C22 108 14 92 22 74', m, 13) + P('M24 78Q-4 70 0 36Q4 8 34 2Q24 20 30 34Q40 24 50 26Q60 58 40 74Q32 80 24 78Z', m) + P('M50 26Q60 58 40 74Q32 80 24 78Q42 56 40 28Z', o, 0) + L('M24 78Q-4 70 0 36Q4 8 34 2Q24 20 30 34Q40 24 50 26Q60 58 40 74Q32 80 24 78Z', E, 4) + L('M10 36Q12 22 20 16', cl, 5)
    + T('M52 138L22 142L12 166', o, 8) + T('M58 150L34 162L30 186', o, 8) + '</g>';
  const corps = 'M36 122Q36 78 100 76Q164 78 164 122Q160 164 100 166Q40 164 36 122Z';
  return pince(1) + pince(-1) + T('M80 82L74 52', m, 8) + T('M120 82L126 52', m, 8)
    + P(corps, m) + P('M130 80Q164 90 164 122Q160 164 100 166Q92 166 84 165Q144 152 130 80Z', o, 0) + P('M52 112Q56 92 84 86Q66 100 62 122Q50 126 52 112Z', cl, 0) + L(corps, E, 4)
    + yeux(74, 126, 46, 2, '#ffffff', 13)
    + P('M66 120Q100 108 134 120Q130 148 100 150Q70 148 66 120Z', E, 3) + P(dents([72, 84, 96, 108, 119], 118, 11, 10), '#fff', 0)
    + L('M92 90H92.1M108 92H108.1M100 98H100.1', cl, 7);
}

/* Gondar : la porte des hanches, coincée depuis toujours. */
function porte() {
  const m = '#8b5a3c', o = '#5c3722', cl = '#b98058', p = '#8d97a3', p2 = '#626c78', me = '#d5dee4';
  return P('M10 190V60Q10 -8 100 -10Q190 -8 190 60V190H160V64Q160 22 100 20Q40 22 40 64V190Z', p) + P('M190 60V190H160V64Q160 22 100 20V-10Q190 -8 190 60Z', p2, 0) + L('M10 190V60Q10 -8 100 -10Q190 -8 190 60V190H160V64Q160 22 100 20Q40 22 40 64V190Z', E, 4)
    + L('M10 100H40M10 146H40M160 100H190M160 146H190M24 28L46 42M176 28L154 42M100 -10V20', E, 3)
    + P('M40 190V64Q40 22 100 20Q160 22 160 64V190Z', m) + P('M160 64V190H132V26Q160 36 160 64Z', o, 0) + L('M70 26V190M100 20V190M131 26V190', E, 3) + L('M50 60Q52 46 60 40', cl, 6) + L('M40 190V64Q40 22 100 20Q160 22 160 64V190Z', E, 4)
    + P('M34 52H92L100 60L92 68H34ZM34 158H92L100 166L92 174H34Z', me) + `<circle cx="46" cy="60" r="3" fill="${E}"/><circle cx="64" cy="60" r="3" fill="${E}"/><circle cx="46" cy="166" r="3" fill="${E}"/><circle cx="64" cy="166" r="3" fill="${E}"/>`
    + yeux(76, 124, 92, 2, '#ffd23f', 12)
    + P('M66 122H134V148H66Z', E, 3) + L('M78 122V148M90 122V148M102 122V148M114 122V148M126 122V148', me, 5)
    + `<circle cx="146" cy="112" r="10" fill="#ffd23f" stroke="${E}" stroke-width="4"/>` + P('M143 112H149L151 122H141Z', E, 0);
}

const DESSINS = { acier, golem, rouille, verrou, chene, crampe, lacet, nuque, fauteuil, canape, toupie, crabe, porte, ...Quetes };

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
