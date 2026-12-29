// Écrans de l'appli : combat du jour, voies, techniques, progrès, réglages.
import { POSTURES, PAR_ID } from './postures.js';
import { vignette, TENUES } from './figure.js';
import { VOIES, ORDRE_VOIES, QUETES, couleurDe, ENNEMIS, FORMES, nomForme, CEINTURES, MAITRISES, PAROLES, EPREUVES, TROPHEES, METAUX } from './donnees.js';
import { ennemiSvg, maitreSvg } from './ennemis.js';
import * as E from './etat.js';
import { lancer, animer, figure, apparence } from './seance.js';
import { son, reveiller, garderVoix } from './son.js';
import { $, esc, poser, icone, duree, minus, pluriel, toast, flammeSvg, tropheeSvg, ceintureSvg } from './outils.js';

E.charger();
const vue = $('#vue'), feuille = $('#feuille');
let onglet = 'combat', voie = E.voieDuJour(), filtre = 'toutes', chrono = null;
const S = () => E.S;

/* ---------- Écran Combat ---------- */
const roseaux = `<svg class="roseaux" viewBox="0 0 390 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V62Q90 48 200 58T390 52V90Z" fill="var(--v2)"/><g stroke="var(--v3)" stroke-width="4" stroke-linecap="round" fill="none"><path d="M18 90Q20 40 8 8M34 90Q36 50 46 22M352 90Q350 46 340 18M372 90Q374 40 386 6M326 90Q326 60 316 44M58 90Q58 66 66 50"/></g><g fill="var(--v3)"><ellipse cx="8" cy="10" rx="5" ry="14" transform="rotate(-14 8 10)"/><ellipse cx="46" cy="24" rx="5" ry="13" transform="rotate(20 46 24)"/><ellipse cx="340" cy="20" rx="5" ry="13" transform="rotate(-18 340 20)"/><ellipse cx="385" cy="10" rx="5" ry="14" transform="rotate(16 385 10)"/></g></svg>`;

function semaine() {
  const auj = E.jour(), d = E.dateDe(auj), lundi = E.plus(auj, -((d.getDay() + 6) % 7));
  return `<ol class="semaine">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => {
    const j = E.plus(lundi, i), fait = S().seances.some((s) => s.d === j), repos = S().repos.includes(j);
    return `<li class="${fait ? 'fait' : repos ? 'repos' : ''} ${j === auj ? 'auj' : ''}"><span>${l}</span><b>${fait ? icone('coche') : repos ? 'zz' : ''}</b></li>`;
  }).join('')}</ol>`;
}

const choix = (k) => {
  const h = new Date().getHours(), em = k === E.voieDuJour() ? 'Conseillée' : k === 'd' && (h >= 21 || h < 4) ? 'C\'est l\'heure' : '';
  return `<button data-a="voie" data-v="${k}" data-voie="${k}" class="${k === voie ? 'on' : ''}" aria-pressed="${k === voie}"><strong>${VOIES[k].court}</strong><span>${VOIES[k].but}</span>${em ? `<em>${em}</em>` : ''}</button>`;
};
function vueCombat() {
  const a = E.adversaire(voie), d = ENNEMIS[a.e], s = E.versSuivant(), v = VOIES[voie], st = S();
  const quete = QUETES.includes(voie), min = quete ? 5 : st.duree;
  const fait = st.seances.some((x) => x.d === E.jour());
  const dues = E.epreuvesDues().length;
  const parole = PAROLES[Math.abs(E.ecartJours('2026-01-01', E.jour())) % PAROLES.length];
  return `<section class="arene" data-voie="${voie}">
    <div class="rayons"></div>
    <header class="a-haut">
      <button class="grade" data-a="onglet" data-v="progres">${ceintureSvg(CEINTURES[E.ceinture()].c)}<span><strong>${esc(E.nomRang())}</strong><span class="jauge"><i style="width:${100 * s.part}%"></i></span></span></button>
      <button class="feu" data-a="flamme" aria-label="Flamme : ${pluriel(st.flamme, 'jour')}">${flammeSvg(fait)}<b>${st.flamme}</b></button>
      <button class="rond" data-a="reglages" aria-label="Réglages">${icone('reglages')}</button>
    </header>
    <div class="a-nom"><h1>${esc(d.nom)}</h1><p>${esc(d.titre)}, ${d.chef ? `lieutenant de ${ENNEMIS[d.chef].nom}` : FORMES[a.f].toLowerCase()}</p>
      <div class="pv" role="img" aria-label="Points de vie : ${a.pv} sur ${a.max}"><i style="width:${(100 * a.pv) / a.max}%"></i></div><p class="pv-n">${a.pv} / ${a.max} PV</p></div>
    <div class="a-duel">${roseaux}<svg class="heros" viewBox="70 14 180 210" id="heros" aria-hidden="true"></svg>${ennemiSvg(a.e, a.f, 'souffle')}</div>
    <div class="a-cta"><button class="btn or grand" data-a="go" data-min="${min}"><span>${quete ? 'Quête secondaire !' : fait ? 'Encore un round' : 'Au combat !'}</span><small>${min} minutes, ${esc(minus(v.but))}</small></button>
      <button class="btn sombre" data-a="go" data-min="${quete ? 10 : 3}"><span>${quete ? 'J\'ai le temps : 10 minutes' : 'Pas le temps ? 3 minutes'}</span></button></div>
  </section>
  <div class="page">
    <section><h2>Choisis ta voie</h2><div class="choix">${ORDRE_VOIES.map(choix).join('')}</div></section>
    <section><h2>Quêtes secondaires</h2><p class="intro">Cinq minutes en plus, quand tu en as envie. Ta voie conseillée passe d'abord.</p><div class="choix">${QUETES.map(choix).join('')}</div></section>
    <section><h2>Cette semaine</h2>${semaine()}</section>
    <section class="parole">${maitreSvg()}<blockquote>${esc(parole)}<cite>Maître Roseau</cite></blockquote></section>
    ${dues ? `<section><button class="ligne" data-a="onglet" data-v="progres"><span><strong>${dues === 5 && !Object.keys(st.mesures).length ? 'Mesure ton point de départ' : `${pluriel(dues, 'épreuve')} à passer`}</strong><span>Cinq petits tests, tous les 15 jours environ, pour voir tes progrès.</span></span>${icone('chevron')}</button></section>` : ''}
  </div>`;
}

/* ---------- Écran Voies ---------- */
function vueVoies() {
  const carte = (k) => {
    const v = VOIES[k], d = ENNEMIS[v.ennemi], combats = E.parcoursVoie(k);
    const noms = combats.filter((c) => ENNEMIS[c.e].chef).map((c) => (c.etat === 'loin' ? '???' : ENNEMIS[c.e].nom));
    const sec = S().seances.filter((s) => s.voie === k).reduce((n, s) => n + s.sec, 0);
    return `<article class="voie" data-voie="${k}"><header><h2>${v.but}</h2><p>${v.nom} · ${sec ? heures(sec) : 'à découvrir'}</p></header>
      <div class="formes">${combats.map((c) => `<figure class="${c.etat}">${ennemiSvg(c.e, c.f)}<figcaption>${c.etat === 'ko' ? 'Vaincu' : c.etat === 'la' ? `${Math.max(1, Math.round(100 * c.part))} % PV` : ENNEMIS[c.e].chef ? '???' : nomForme(c.e, c.f)}</figcaption></figure>`).join('')}</div>
      <p class="zone"><strong>${esc(d.nom)}</strong> garde : ${minus(v.zone)}. Ses lieutenants : ${noms.join(' et ')}.</p>
      <button class="btn or" data-a="aller" data-v="${k}"><span>${E.voieFinie(k) ? 'S\'entraîner ici' : 'Combattre ici'}</span></button></article>`;
  };
  const chene = E.quatreVaincus();
  return `${entete('Les voies')}<div class="page">
    <p class="intro">Sur chaque voie, un chef à faire tomber trois fois et ses deux lieutenants. Au bout du chemin, le Grand Chêne.</p>
    ${ORDRE_VOIES.map(carte).join('')}
    <article class="voie finale" data-voie="c"><header><h2>Le Grand Chêne</h2><p>${chene ? 'Il t\'attend. Toutes les voies mènent à lui.' : 'Il apparaît quand les quatre chefs sont vaincus.'}</p></header>
      <div class="formes un"><figure class="${chene ? 'la' : 'loin'}">${ennemiSvg('chene', chene ? E.adversaire('r').f : 1)}</figure></div>
      ${S().cycle > 1 ? `<p class="zone">Cycle ${S().cycle} en cours.</p>` : ''}</article>
    <h2>Quêtes secondaires</h2><p class="intro">Des boss plus courts, pour les zones qu'on oublie. Ils ne comptent pas pour le Grand Chêne, mais laissent chacun leur tenue.</p>
    ${QUETES.map(carte).join('')}
  </div>`;
}

/* ---------- Écran Techniques ---------- */
function carteTech(p) {
  const ok = E.debloquee(p), n = E.niveau(p.id), exclue = S().exclus.includes(p.id);
  return `<button class="tech ${ok ? '' : 'close'} ${exclue ? 'exclue' : ''}" data-a="tech" data-v="${p.id}" data-voie="${couleurDe(p.voies)}">
    <span class="t-img">${vignette(figure(p.id), { ...apparence(), t: 1 })}${ok ? '' : `<span class="verrou">${icone('cadenas')}</span>`}</span>
    <strong>${esc(p.tech)}</strong><span>${esc(p.nom)}</span>
    <span class="t-niv">${ok ? (exclue ? 'Mise de côté' : `<span class="points" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>${MAITRISES[n].nom}`) : CEINTURES[p.rang].nom}</span></button>`;
}
function vueTech() {
  const l = POSTURES.filter((p) => filtre === 'toutes' || p.voies.includes(filtre));
  return `${entete('Techniques')}<div class="page">
    <div class="filtres" role="group" aria-label="Filtrer par voie">${[['toutes', 'Toutes'], ...[...ORDRE_VOIES, ...QUETES].map((k) => [k, VOIES[k].court])].map(([k, n]) => `<button data-a="filtre" data-v="${k}" data-voie="${k === 'toutes' ? 'n' : k}" class="${filtre === k ? 'on' : ''}" aria-pressed="${filtre === k}">${n}</button>`).join('')}</div>
    <p class="intro">${POSTURES.every(E.debloquee) ? `Les ${POSTURES.length} techniques sont débloquées. À toi de les maîtriser.` : `${POSTURES.filter(E.debloquee).length} techniques débloquées sur ${POSTURES.length}. Les autres arrivent avec les ceintures.`}</p>
    <div class="grille">${l.map(carteTech).join('')}</div></div>`;
}
function ficheTech(id) {
  const p = PAR_ID[id], ok = E.debloquee(p), exclue = S().exclus.includes(id), sec = S().maitrise[id] || 0, n = E.niveau(id), suiv = MAITRISES[n + 1];
  ouvrir(p.tech, `<div class="demo" data-voie="${couleurDe(p.voies)}"><svg viewBox="0 0 320 240" id="demo" aria-hidden="true"></svg></div>
    <p class="vrai-nom">${esc(p.nom)}${p.bi ? ', de chaque côté' : ''}</p>
    <ol>${p.geste.map((g) => `<li>${esc(g)}</li>`).join('')}</ol>
    <dl class="conseils"><div><dt>Ce que tu dois sentir</dt><dd>${esc(p.sens)}</dd></div><div><dt>À éviter</dt><dd>${esc(p.evite)}</dd></div><div><dt>Plus facile</dt><dd>${esc(p.facile)}</dd></div></dl>
    <p class="note">${sec ? `${duree(sec)} de pratique, niveau « ${MAITRISES[n].nom} ».` : 'Pas encore pratiquée.'}${suiv && sec ? ` Encore ${duree(suiv.s - sec)} pour « ${suiv.nom} ».` : ''}</p>
    ${ok ? `<button class="btn or" data-a="seule" data-v="${id}"><span>M'entraîner sur celle-ci</span></button>` : `<p class="note fort">${icone('cadenas')} Se débloque à la ${CEINTURES[p.rang].nom.toLowerCase()}.</p>`}
    ${p.retour ? '' : `<button class="btn clair" data-a="exclure" data-v="${id}"><span>${exclue ? 'La remettre dans mes séances' : 'Ne plus me la proposer'}</span></button>`}`);
  animer($('#demo'), id);
}

/* ---------- Écran Progrès ---------- */
const heures = (sec) => { const m = Math.round(sec / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
const dateCourte = (j) => E.dateDe(j).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
/** Courbe d'une épreuve : elle monte quand on progresse. */
function courbe(e, l, l2, h, detail) {
  const vs = l.map((m) => m.v), min = Math.min(...vs), max = Math.max(...vs), amp = Math.max(max - min, 4), mid = (max + min) / 2;
  const t0 = E.dateDe(l[0].d).getTime(), t1 = Math.max(E.dateDe(l.at(-1).d).getTime(), t0 + 1);
  const gx = detail ? 16 : 6, gy = detail ? 26 : 8;
  const pts = l.map((m) => { const k = (m.v - mid) / amp + 0.5; return [gx + ((E.dateDe(m.d).getTime() - t0) / (t1 - t0)) * (l2 - 2 * gx), gy + (e.mieux === 'bas' ? k : 1 - k) * (h - 2 * gy)]; });
  const r = (n) => n.toFixed(1);
  const bout = (i, anc) => `<text x="${r(pts[i][0])}" y="${r(pts[i][1] - 12)}" text-anchor="${anc}">${esc(e.valeur(l[i].v))}</text>`;
  return `<svg class="courbe" viewBox="0 0 ${l2} ${h}" ${detail ? 'role="img" aria-label="Évolution, de ' + esc(e.valeur(vs[0])) + ' à ' + esc(e.valeur(vs.at(-1))) + '"' : 'aria-hidden="true"'}>
    ${detail ? `<path class="base" d="M0 ${h - 4}H${l2}"/>` : ''}<path class="trace" d="M${pts.map((p) => p.map(r).join(' ')).join('L')}"/>
    ${(detail ? pts : [pts.at(-1)]).map((p) => `<circle cx="${r(p[0])}" cy="${r(p[1])}" r="${detail ? 5 : 4}"/>`).join('')}
    ${detail ? bout(0, 'start') + bout(l.length - 1, 'end') : ''}</svg>`;
}
function gain(e, l) {
  if (!l || l.length < 2) return '';
  const d = l.at(-1).v - l[0].v, mieux = e.mieux === 'bas' ? -d : d;
  if (!mieux) return 'stable';
  const u = { cm: 'cm', s: 's', '/10': 'pt' }[e.unite], n = String(Math.abs(d)).replace('.', ',');
  return mieux > 0 ? `${n} ${u} de mieux` : `${n} ${u} de moins bien`;
}
function vueProgres() {
  const st = S(), s = E.versSuivant(), sec = st.seances.reduce((n, x) => n + x.sec, 0), dues = E.epreuvesDues().map((e) => e.id);
  const auj = E.jour(), fin = E.plus(auj, 6 - ((E.dateDe(auj).getDay() + 6) % 7));
  const jours = Array.from({ length: 35 }, (_, i) => E.plus(fin, i - 34));
  const nT = Object.keys(st.trophees).length;
  return `${entete('Progrès')}<div class="page">
    <section class="profil" data-voie="n"><svg viewBox="90 10 140 216" id="moi" aria-hidden="true"></svg><div>${ceintureSvg(CEINTURES[E.ceinture()].c)}<h2>${esc(E.nomRang())}</h2><div class="jauge"><i style="width:${100 * s.part}%"></i></div><p>${st.xp} points d'expérience, encore ${s.reste} avant ${esc(s.nom)}.</p></div></section>
    <dl class="chiffres"><div><dt>Séances</dt><dd>${st.seances.length}</dd></div><div><dt>Temps étiré</dt><dd>${heures(sec)}</dd></div><div><dt>Record de flamme</dt><dd>${pluriel(st.record, 'jour')}</dd></div></dl>
    <section><h2>Les épreuves</h2><p class="intro">Refais-les tous les 15 jours, après une séance, quand le corps est chaud.</p>
      <div class="epreuves">${EPREUVES.map((e) => { const l = st.mesures[e.id]; return `<button data-a="epreuve" data-v="${e.id}" class="ep"><span><strong>${esc(e.nom)}</strong><span>${l?.length ? (gain(e, l) || 'Point de départ noté') : 'Pas encore mesuré'}</span></span>${l?.length > 1 ? courbe(e, l, 84, 40) : ''}<b>${l?.length ? esc(e.valeur(l.at(-1).v)) : 'À faire'}</b>${dues.includes(e.id) && l?.length ? '<em>À refaire</em>' : ''}</button>`; }).join('')}</div></section>
    <section><h2>Cinq dernières semaines</h2><ol class="calendrier" aria-label="Jours d'entraînement">${jours.map((j) => { const f = st.seances.some((x) => x.d === j), r = st.repos.includes(j); return `<li class="${f ? 'fait' : r ? 'repos' : ''} ${j === auj ? 'auj' : ''} ${j > auj ? 'futur' : ''}"><span class="vh">${dateCourte(j)}${f ? ', séance faite' : r ? ', repos' : ''}</span><i aria-hidden="true">${E.dateDe(j).getDate()}</i></li>`; }).join('')}</ol></section>
    <section><h2>Tenues</h2><div class="tenues">${Object.entries(TENUES).map(([k, t]) => { const a = st.tenues.includes(k); return `<button data-a="tenue" data-v="${k}" class="${st.tenue === k ? 'on' : ''}" ${a ? '' : 'disabled'} aria-pressed="${st.tenue === k}"><span style="background:linear-gradient(120deg,${t.gi} 55%,${t.ombre} 55%)">${a ? '' : icone('cadenas')}</span>${esc(t.nom)}</button>`; }).join('')}</div><p class="note">Chaque chef vaincu dans sa première forme te laisse la sienne. Le Grand Chêne garde la dernière.</p></section>
    <section><h2>Trophées, ${nT} sur ${TROPHEES.length}</h2><ul class="trophees">${TROPHEES.map((t) => `<li class="${st.trophees[t.id] ? 'ok' : ''}">${tropheeSvg(METAUX[t.m], !!st.trophees[t.id])}<div><strong>${esc(t.nom)}</strong><p>${esc(t.d)}</p></div><span>${st.trophees[t.id] ? dateCourte(st.trophees[t.id]) : METAUX[t.m][2]}</span></li>`).join('')}</ul></section>
  </div>`;
}

function ficheEpreuve(id) {
  const e = EPREUVES.find((x) => x.id === id), l = S().mesures[id] || [], v0 = l.length ? l.at(-1).v : e.depart;
  const saisie = e.type === 'chrono'
    ? `<output class="grand-n" id="ep-n">0 s</output><button class="btn or" id="ep-chrono"><span>Lancer le chrono</span></button><label class="saisie">Ou note ton temps en secondes <input id="ep-v" type="number" inputmode="numeric" min="0" max="60" step="1" value="${l.length ? v0 : 0}"></label>`
    : `<output class="grand-n" id="ep-n"></output><input id="ep-v" type="range" min="${e.min}" max="${e.max}" step="${e.type === 'points' ? 0.5 : 1}" value="${v0}" aria-label="${esc(e.question)}">`;
  ouvrir(e.nom, `<div class="demo" data-voie="${e.voie}"><svg viewBox="0 0 320 240" id="demo" aria-hidden="true"></svg></div>
    <ol>${e.geste.map((g) => `<li>${esc(g)}</li>`).join('')}</ol>
    <h3>${esc(e.question)}</h3><div class="mesure">${saisie}<p id="ep-t"></p></div>
    <button class="btn or" data-a="noter" data-v="${id}"><span>Enregistrer la mesure</span></button>
    ${l.length > 1 ? `<h3>Ton évolution</h3><p class="note" id="ep-lu">La courbe monte quand tu progresses. Touche un point pour le lire.</p><div id="ep-courbe">${courbe(e, l, 340, 150, true)}</div>` : ''}
    ${l.length ? `<details><summary>Toutes les mesures</summary><ul class="mesures">${l.map((m, i) => `<li><span>${E.dateDe(m.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span><b>${esc(e.valeur(m.v))}</b><button data-a="oublier" data-v="${id}" data-i="${i}" aria-label="Supprimer la mesure du ${dateCourte(m.d)}">${icone('fermer')}</button></li>`).reverse().join('')}</ul></details>` : ''}`);
  animer($('#demo'), e.pose);
  const champ = $('#ep-v'), n = $('#ep-n');
  const lire = () => Math.max(e.min, Math.min(e.max, Number(String(champ.value).replace(',', '.')) || 0));
  const maj = () => { poser(n, esc(e.valeur(lire()))); poser($('#ep-t'), esc(e.texte(lire()))); };
  champ.addEventListener('input', maj); maj();
  $('#ep-chrono')?.addEventListener('click', (ev) => {
    const b = ev.currentTarget;
    if (chrono) { clearInterval(chrono); chrono = null; b.firstChild.textContent = 'Recommencer'; son.change(); return; }
    reveiller(); son.gong();
    const t0 = performance.now(); b.firstChild.textContent = 'Stop';
    chrono = setInterval(() => {
      if (!champ.isConnected) { clearInterval(chrono); chrono = null; return; }
      const s = Math.min(60, Math.floor((performance.now() - t0) / 1000)); champ.value = s; maj();
      if (s >= 60) { clearInterval(chrono); chrono = null; b.firstChild.textContent = 'Recommencer'; son.victoire(); }
    }, 100);
  });
  $('#ep-courbe')?.addEventListener('pointerdown', (ev) => {
    const svg = $('svg', ev.currentTarget), r = svg.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * 340;
    const cs = [...svg.querySelectorAll('circle')], i = cs.reduce((b, c, k) => (Math.abs(c.getAttribute('cx') - x) < Math.abs(cs[b].getAttribute('cx') - x) ? k : b), 0);
    cs.forEach((c, k) => c.classList.toggle('vu', k === i));
    poser($('#ep-lu'), `${dateCourte(l[i].d)} : <b>${esc(e.valeur(l[i].v))}</b>, ${esc(e.texte(l[i].v)).toLowerCase()}`);
  });
}

/* ---------- Feuilles (panneaux du bas) ---------- */
let retourFocus = null;
function ouvrir(titre, html) {
  if (feuille.hidden) retourFocus = document.activeElement;
  clearInterval(chrono); chrono = null;
  poser(feuille, `<div class="f-fond" data-a="fermer"></div><div class="f-corps" role="dialog" aria-modal="true" aria-label="${esc(titre)}"><header><h2>${esc(titre)}</h2><button class="rond" data-a="fermer" aria-label="Fermer">${icone('fermer')}</button></header>${html}</div>`);
  feuille.hidden = false; document.body.classList.add('fige');
  $('.f-corps', feuille).scrollTop = 0;
}
function fermer() {
  clearInterval(chrono); chrono = null;
  feuille.hidden = true; feuille.innerHTML = ''; document.body.classList.remove('fige');
  retourFocus?.isConnected && retourFocus.focus({ preventScroll: true });
}
const bascule = (k, nom, aide) => `<label class="bascule"><span><strong>${nom}</strong><span>${aide}</span></span><input type="checkbox" role="switch" data-reglage="${k}" ${S().reglages[k] ? 'checked' : ''}></label>`;
function reglages() {
  const st = S();
  ouvrir('Réglages', `
    <h3>Durée d'une séance</h3><div class="segment">${[5, 10, 15].map((m) => `<button data-a="duree" data-v="${m}" class="${st.duree === m ? 'on' : ''}" aria-pressed="${st.duree === m}">${m} min</button>`).join('')}</div>
    <h3>Sons</h3>${bascule('voix', 'Voix du guide', 'Une voix calme annonce les postures et le souffle.')}${bascule('sons', 'Bruitages', 'Gong, coups et compte à rebours.')}${bascule('musique', 'Musique de koto', 'Coupe-la pour garder ta propre musique.')}
    <p class="note">Aucun son ? Vérifie le bouton silencieux et le volume de l'iPhone.</p>
    <h3>Ton moment</h3><label class="saisie">Je m'étire <input id="ancre" type="text" maxlength="80" value="${esc(st.ancre)}" placeholder="après ma douche du soir"></label>
    <p class="note">Pour un rappel fiable, dis à Siri : « Rappelle-moi tous les jours à 19 h de m'étirer ». Une appli web ne peut pas te relancer toute seule.</p>
    <h3>Sauvegarde</h3><p class="note">Tout reste sur ce téléphone. Exporte de temps en temps, surtout avant de changer d'appareil.</p>
    <button class="btn clair" data-a="exporter"><span>Exporter ma sauvegarde</span></button>
    <label class="btn clair fichier"><span>Importer une sauvegarde</span><input id="importer" type="file" accept="application/json,.json"></label>
    <h3>À savoir</h3>
    <p class="note">Une tension légère, c'est bien. Une douleur vive, des fourmis ou un vertige : on arrête. En cas de blessure, de prothèse, d'ostéoporose ou de grossesse, demande d'abord l'avis d'un médecin ou d'un kiné. S'étirer ne remplace pas la marche ni le renforcement.</p>
    <p class="note">Les durées s'appuient sur les <a href="https://pubmed.ncbi.nlm.nih.gov/39614059/" target="_blank" rel="noopener">travaux d'Ingram et ses collègues (2024)</a> et les <a href="https://www.acsm.org/blog-detail/acsm-certified-blog/2021/03/18/stretching-and-flexibility-guidelines-update" target="_blank" rel="noopener">recommandations de l'ACSM (2021)</a>.</p>
    <p class="note">Voix de synthèse : Kokoro, voix ff_siwis, d'après le corpus SIWIS (CC BY 4.0).</p>
    <button class="btn danger" data-a="effacer"><span>Tout effacer et recommencer</span></button>`);
}
function ficheFlamme() {
  const st = S();
  ouvrir('Ta flamme', `<div class="gros-feu">${flammeSvg(st.flamme > 0)}<b>${pluriel(st.flamme, 'jour')}</b></div>
    <p>Elle grandit chaque jour où tu t'étires au moins une minute. Une séance de 3 minutes suffit.</p>
    <p>Tu manques un jour ? Une réserve de repos la protège. Tu en gagnes une tous les 5 jours d'entraînement, 2 au maximum.</p>
    <dl class="chiffres"><div><dt>Repos en réserve</dt><dd>${st.reserve} / 2</dd></div><div><dt>Record</dt><dd>${pluriel(st.record, 'jour')}</dd></div></dl>
    <p class="note">Et si elle s'éteint, tes ceintures, tes techniques et ta souplesse restent. Le roseau plie, il ne rompt pas.</p>`);
}

/* ---------- Première ouverture ---------- */
const INTRO = [
  ['Tu craques en te baissant ?', 'Je suis Maître Roseau. J\'ai 97 ans et je touche mes pieds tous les matins. Toi, tu te plains en ramassant une chaussette. On va arranger ça.', 'C\'est vrai...'],
  ['Quatre raideurs t\'attendent', 'Tes ischios, ton dos, le temps et tes hanches ont envoyé leurs champions. Chaque seconde d\'étirement leur fait mal. Pas à toi : ici, on reste toujours à une tension légère.', 'Je me lance'],
  ['Choisis ton moment', 'Dix minutes, accrochées à une habitude que tu as déjà. C\'est ce qui marche le mieux.', null],
];
function intro(n = 0) {
  const [t, p, b] = INTRO[n];
  const x = $('#seance');
  x.hidden = false; x.dataset.voie = 'r'; x.dataset.phase = 'intro'; document.body.classList.add('fige');
  poser(x, `<div class="intro-ecran"><div class="rayons"></div><div class="i-img">${n === 1 ? `<div class="quatuor">${ORDRE_VOIES.map((v) => ennemiSvg(VOIES[v].ennemi, 1)).join('')}</div>` : maitreSvg()}</div>
    <div class="i-txt"><h1>${t}</h1><p>${p}</p>${b ? `<button class="btn or grand" data-i="suite"><span>${b}</span></button>` : `<div class="moments">${['Après le café du matin', 'Après la douche', 'En rentrant à la maison', 'Avant de dormir'].map((m) => `<button class="btn clair" data-i="${m}"><span>${m}</span></button>`).join('')}</div>
    <p class="petit">Une blessure, une prothèse ou un doute médical ? Vois d'abord avec un médecin ou un kiné.</p>`}</div></div>`);
  x.onclick = (ev) => {
    const i = ev.target.closest('[data-i]')?.dataset.i; if (!i) return;
    reveiller();
    if (i === 'suite') { son.change(); return intro(n + 1); }
    S().ancre = i.toLowerCase(); S().intro = true; E.sauver(); son.gong();
    x.onclick = null; x.hidden = true; x.innerHTML = ''; delete x.dataset.phase; document.body.classList.remove('fige');
    navigator.storage?.persist?.().catch(() => {});
    rendre();
    toast(`C'est noté : ${S().ancre}.`);
  };
}

/* ---------- Navigation ---------- */
const entete = (t) => `<header class="entete"><h1>${t}</h1><button class="rond" data-a="reglages" aria-label="Réglages">${icone('reglages')}</button></header>`;
const ONGLETS = [['combat', 'Combat', 'combat'], ['voies', 'Voies', 'voies'], ['tech', 'Techniques', 'tech'], ['progres', 'Progrès', 'progres']];
const VUES = { combat: vueCombat, voies: vueVoies, tech: vueTech, progres: vueProgres };
function rendre(haut = true) {
  poser(vue, VUES[onglet]());
  vue.dataset.onglet = onglet;
  poser($('#onglets'), ONGLETS.map(([k, n, i]) => `<button data-a="onglet" data-v="${k}" class="${k === onglet ? 'on' : ''}" ${k === onglet ? 'aria-current="page"' : ''}>${icone(i)}<span>${n}</span></button>`).join(''));
  if (onglet === 'combat') animer($('#heros'), 'garde', { zones: 0 });
  if (onglet === 'tech') { const f = $('.filtres'), o = $('.on', f); f.scrollLeft = o.offsetLeft - (f.clientWidth - o.offsetWidth) / 2; }
  if (onglet === 'progres') animer($('#moi'), 'victoire', { zones: 0 });
  if (haut) window.scrollTo(0, 0);
}
function demarrer(min) {
  const v = voie;
  lancer({ voie: v, min, etapes: E.composer(v, min) }, () => { voie = E.voieDuJour(); onglet = 'combat'; rendre(); });
}

const ACTIONS = {
  onglet: (v) => { onglet = v; rendre(); },
  voie: (v) => { voie = v; rendre(QUETES.includes(v)); },
  aller: (v) => { voie = v; onglet = 'combat'; rendre(); },
  filtre: (v) => { filtre = v; rendre(false); },
  go: (v, d) => demarrer(Number(d.min)),
  tech: ficheTech, epreuve: ficheEpreuve, reglages, flamme: ficheFlamme, fermer,
  seule: (id) => {
    const p = PAR_ID[id], dur = p.dyn ? 45 : S().tenir;
    fermer();
    lancer({ voie: p.voies[0], min: 1, libre: true, etapes: (p.bi ? ['G', 'D'] : [null]).map((cote) => ({ id, cote, type: 'etirement', prep: cote === 'D' ? 5 : 8, dur })) }, () => rendre(false));
  },
  exclure: (id) => {
    const l = S().exclus, i = l.indexOf(id);
    if (i >= 0) l.splice(i, 1); else l.push(id);
    E.sauver(); fermer(); rendre(false);
    toast(i >= 0 ? 'Elle revient dans tes séances.' : 'Mise de côté. Tu peux la remettre depuis sa fiche.');
  },
  noter: (id) => {
    const e = EPREUVES.find((x) => x.id === id), v = Math.max(e.min, Math.min(e.max, Number(String($('#ep-v').value).replace(',', '.')) || 0));
    E.mesurer(id, v);
    const t = E.verifierTrophees();
    reveiller(); if (t.length) son.victoire(); else son.change();
    fermer(); rendre(false);
    toast(t.length ? `Trophée obtenu : ${TROPHEES.find((x) => x.id === t[0]).nom}` : `Noté : ${e.valeur(v)}. ${gain(e, S().mesures[id])}`);
  },
  oublier: (id, d) => { S().mesures[id].splice(Number(d.i), 1); if (!S().mesures[id].length) delete S().mesures[id]; E.sauver(); rendre(false); ficheEpreuve(id); },
  tenue: (k) => { S().tenue = k; E.sauver(); rendre(false); },
  duree: (m) => { S().duree = Number(m); E.sauver(); rendre(false); reglages(); },
  exporter,
  effacer: () => {
    if (!confirm('Effacer toute ta progression sur ce téléphone ? C\'est définitif.')) return;
    E.effacer(); fermer(); onglet = 'combat'; voie = E.voieDuJour(); rendre(); intro();
  },
};
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-a]');
  if (b && !b.disabled) ACTIONS[b.dataset.a]?.(b.dataset.v, b.dataset);
});
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !feuille.hidden) fermer(); });
document.addEventListener('change', (ev) => {
  const k = ev.target.dataset?.reglage;
  if (k) { S().reglages[k] = ev.target.checked; E.sauver(); }
  if (ev.target.id === 'ancre') { S().ancre = ev.target.value.trim(); E.sauver(); }
  if (ev.target.id === 'importer') importer(ev.target.files[0]);
});

async function exporter() {
  const nom = `voie-du-roseau-${E.jour()}.json`, f = new File([JSON.stringify(S())], nom, { type: 'application/json' });
  try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function importer(f) {
  if (!f) return;
  let ok = false;
  try { const o = JSON.parse(await f.text()); ok = !!E.normaliser(o) && confirm('Remplacer ta progression actuelle par cette sauvegarde ?') && E.remplacer(o); } catch (e) { toast('Ce fichier n\'est pas une sauvegarde de l\'appli.'); return; }
  if (ok) { fermer(); voie = E.voieDuJour(); rendre(); toast('Sauvegarde restaurée.'); } else toast('Rien n\'a été changé.');
}

/* ---------- Démarrage ---------- */
function ouverture() {
  const ec = S().encours;
  if (ec) { // séance coupée par une fermeture de l'appli : on garde ce qui a été fait
    const b = E.terminer({ voie: ec.voie, min: ec.min, faits: ec.faits, complete: false }, ec.d);
    if (b.sec >= 20) toast(`Séance interrompue : ${duree(b.sec)} comptées.`);
  }
  const f = E.veillerFlamme();
  if (f?.type === 'repos') toast(`${pluriel(f.n, 'jour')} de repos utilisé${f.n > 1 ? 's' : ''} : ta flamme tient bon.`);
  if (f?.type === 'eteinte') toast('Ta flamme s\'est éteinte, pas tes progrès. On la rallume ?');
}
ouverture();
voie = E.voieDuJour();
rendre();
if (!S().intro) intro();
setTimeout(garderVoix, 2500);
// L'appli reste souvent ouverte en arrière-plan : on se remet à jour quand le jour change.
let jourVu = E.jour();
document.addEventListener('visibilitychange', () => {
  if (document.hidden || E.jour() === jourVu || !$('#seance').hidden) return;
  jourVu = E.jour(); ouverture(); voie = E.voieDuJour(); if (feuille.hidden) rendre();
});
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
