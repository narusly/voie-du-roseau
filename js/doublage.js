// Tout ce que dit le maître. Chaque réplique a une clé : son enregistrement est voix/<clé>.mp3 (fabriqué par tools/voix.py).
import { POSTURES, texteCote } from './postures.js';
import { VOIES, ENNEMIS } from './donnees.js';

const r = (cle, texte) => ({ cle, texte });
const nom = (e) => ENNEMIS[e].nom;

export const FIXES = {
  parti: r('parti', 'C\'est parti.'),
  relache: r('relache', 'Relâche.'),
  retiree: r('retiree', 'Posture retirée.'),
  dix: r('dix', 'Encore dix secondes.'),
  inspire: r('inspire', 'Inspire.'),
  souffle: r('souffle', 'Souffle.'),
  fin: r('fin', 'Séance terminée. Beau travail.'),
  mue: r('mue', 'Le Grand Chêne change de forme.'),
};
export const technique = (p) => r(`t-${p.id}`, `${p.nom}. ${p.bi ? `${texteCote(p, 'G')}. ` : ''}${p.voix}`);
export const autreCote = (p) => r(`c-${p.id}`, `On change de côté. ${texteCote(p, 'D')}.`);
export const vaincu = (e) => r(`v-${e}`, `${nom(e)} est vaincu.`);
export const fuite = (e) => r(`f-${e}`, `${nom(e)} s'enfuit.`);
export const releve = (e) => r(`a-${e}`, `${nom(e)} prend sa place.`);
export const revient = (e) => r(`r-${e}`, `${nom(e)} revient.`);

/** La liste complète, pour la fabrication des voix et les tests. */
export function toutes() {
  const chefs = Object.values(VOIES).map((v) => v.ennemi), lieutenants = Object.values(VOIES).flatMap((v) => v.lieutenants);
  return [
    ...Object.values(FIXES), ...POSTURES.map(technique), ...POSTURES.filter((p) => p.bi).map(autreCote),
    ...Object.keys(ENNEMIS).map(vaincu), ...chefs.map(fuite), ...chefs.map(revient), ...lieutenants.map(releve),
  ];
}

const VOIX = 'maitre-1'; // à changer si on change de voix : tous les téléphones reprennent les nouveaux fichiers
/** Empreinte d'une réplique : si le texte change, l'enregistrement est à refaire. */
export function empreinte(texte) {
  let h = 2166136261;
  for (const c of VOIX + texte) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
