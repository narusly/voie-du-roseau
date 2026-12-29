// Déroulé d'une séance : minuteur, démonstration, voix, combat, puis bilan.
import { PAR_ID, DECORS, texteCote, enMiroir } from './postures.js';
import { prepare, dessiner, vignette, TENUES } from './figure.js';
import { ENNEMIS, FORMES, nomForme, CEINTURES, MAITRISES, TROPHEES, METAUX } from './donnees.js';
import { ennemiSvg, maitreSvg } from './ennemis.js';
import * as E from './etat.js';
import * as D from './doublage.js';
import { son, dire, preparer, taire, reveiller, jouerMusique, arreterMusique } from './son.js';
import { $, esc, poser, icone, duree, minus, auHasard, doux, flammeSvg, tropheeSvg, ceintureSvg, typo } from './outils.js';

const VITE = ['localhost', '127.0.0.1'].includes(location.hostname) ? Number(new URLSearchParams(location.search).get('vite')) || 1 : 1;
const figures = {};
export const figure = (id) => figures[id] || (figures[id] = prepare(PAR_ID[id] || DECORS[id]));
/** Position dans le mouvement à l'instant t (respiration 4 s / 6 s pour les postures tenues). */
const souffleA = (t) => { const p = t % 10; return p < 4 ? doux(p / 4) : 1 - doux((p - 4) / 6); };
export function position(p, t) {
  if (p.retour) return souffleA(t);
  if (p.dyn) return 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / p.dyn);
  return 1 - 0.07 * souffleA(t);
}
export const apparence = () => ({ tenue: E.S.tenue, ceinture: CEINTURES[E.ceinture()].c });

/** Anime une figure dans un élément <svg> jusqu'à ce qu'il quitte la page. */
export function animer(svg, id, opt = {}) {
  const p = figure(id), debut = performance.now();
  let der = 0;
  const pas = (now) => {
    if (!svg.isConnected) return;
    requestAnimationFrame(pas);
    if (now - der < 32 || document.hidden) return;
    der = now;
    const t = (now - debut) / 1000;
    let k;
    if (p.dyn) k = position(p, t);
    else { const c = t % 7; k = c < 1 ? 0 : c < 2.6 ? doux((c - 1) / 1.6) : c < 5.8 ? 1 : 1 - doux((c - 5.8) / 1.2); }
    svg.innerHTML = dessiner(p, k, { ...apparence(), temps: t, zones: 0.55, calme: p.calme, ...opt });
  };
  svg.innerHTML = dessiner(p, p.dyn ? 0 : 1, { ...apparence(), zones: 0.55, calme: p.calme, ...opt });
  requestAnimationFrame(pas);
}

export function lancer({ voie, min, etapes, libre = false }, retour) {
  const racine = $('#seance');
  const { S } = E;
  let i = 0, phase = 'prep', t = 0, pause = false, fini = false, dernier = performance.now(), dessinA = 0, temps = 0;
  let combo = 1, degats = 0, prochainCoup = 5, dixDit = false, respire = -1, ticA = -1, verrou = null, bulleA = 0;
  const faits = [], chutes = [];
  const total = etapes.length;

  reveiller();
  document.body.classList.add('fige');
  racine.hidden = false;
  racine.dataset.voie = voie;
  poser(racine, `
    <div class="s-haut">
      <button class="rond" data-s="quitter" aria-label="Arrêter la séance">${icone('fermer')}</button>
      <div class="s-pas" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="${total}">${etapes.map(() => '<i><b></b></i>').join('')}</div>
      <span class="s-reste" id="s-reste"></span>
    </div>
    <div class="s-boss" id="s-boss"></div>
    <div class="s-scene" data-s="pause">
      <div class="rayons" id="s-rayons"></div>
      <svg id="s-fig" viewBox="0 0 320 240" aria-hidden="true"></svg>
      <div id="s-coups" aria-hidden="true"></div>
      <div class="s-annonce" id="s-annonce" role="status"></div>
    </div>
    <div class="s-info">
      <div class="s-ligne"><div class="s-noms"><p class="s-phase" id="s-phase"></p><h2 id="s-tech"></h2><p class="s-nom" id="s-nom"></p></div>
      <output class="s-chrono" id="s-chrono"></output></div>
      <p class="s-cote" id="s-cote"></p>
      <p class="s-sens" id="s-sens"></p>
      <div class="s-actions">
        <button class="btn clair" data-s="pause">${icone('pause')}<span>Pause</span></button>
        <button class="btn clair" data-s="passer">${icone('passer')}<span>Passer</span></button>
      </div>
    </div>
    <div class="s-pause" id="s-pause" hidden></div>`);

  const el = Object.fromEntries(['fig', 'coups', 'annonce', 'phase', 'tech', 'nom', 'chrono', 'cote', 'sens', 'boss', 'reste', 'pause', 'rayons'].map((k) => [k, $(`#s-${k}`, racine)]));
  const jauges = [...racine.querySelectorAll('.s-pas i')];
  etapes.forEach((e, k) => { jauges[k].style.flexGrow = e.dur; });

  async function garderAllume() {
    try { verrou = await navigator.wakeLock?.request('screen'); } catch (e) { verrou = null; }
  }

  function majBoss(touche) {
    const a = E.adversaire(voie), d = ENNEMIS[a.e];
    const cle = `${a.e}${a.f}`;
    if (el.boss.dataset.cle !== cle) {
      el.boss.dataset.cle = cle;
      poser(el.boss, `<div class="b-img">${ennemiSvg(a.e, a.f)}</div><div class="b-txt"><p><strong>${d.nom}</strong> <span>${nomForme(a.e, a.f)}</span></p><div class="pv"><i></i></div><p class="bulle" id="s-bulle"></p></div>`);
    }
    $('.pv i', el.boss).style.width = `${(100 * a.pv) / a.max}%`;
    if (touche) { const im = $('.b-img', el.boss); im.classList.remove('touche'); void im.offsetWidth; im.classList.add('touche'); }
  }
  function bulle(txt) {
    const b = $('#s-bulle', racine); if (!b) return;
    poser(b, `« ${esc(txt)} »`); b.classList.add('on'); bulleA = temps + 5;
  }
  function annoncer(txt, sous = '') {
    poser(el.annonce, `<strong>${esc(txt)}</strong>${sous ? `<span>${esc(sous)}</span>` : ''}`);
    el.annonce.classList.remove('on'); void el.annonce.offsetWidth; el.annonce.classList.add('on');
  }
  function coup(base, fort) {
    if (libre) return;
    const critique = !fort && Math.random() < 0.14;
    const n = Math.round(base * combo * (critique ? 2 : 1));
    degats += n;
    const ev = E.frapper(voie, n);
    (fort ? son.final : son.coup)();
    const s = document.createElement('span');
    s.className = fort ? 'fort' : critique ? 'critique' : '';
    s.textContent = fort ? `${n} !` : critique ? `${n} critique` : n;
    s.style.left = `${18 + Math.random() * 56}%`;
    el.coups.append(s); setTimeout(() => s.remove(), 1200);
    for (const v of ev) {
      chutes.push(v);
      son.victoire();
      const d = ENNEMIS[v.e], r = v.releve && ENNEMIS[v.releve[0]];
      if (r?.chef) { annoncer(`${d.nom} ${d.chef ? 'est vaincu' : 's\'enfuit'} !`, `« ${r.nom}, à toi ! »`); dire([(d.chef ? D.vaincu : D.fuite)(v.e), D.releve(v.releve[0])], false); }
      else if (r) { annoncer(`${d.nom} est vaincu !`, `${r.nom} revient : ${FORMES[v.releve[1]].toLowerCase()}`); dire([D.vaincu(v.e), D.revient(v.releve[0])], false); }
      else if (v.e === 'chene' && v.f < 3) { annoncer(`${d.nom} change de forme !`, FORMES[v.f + 1]); dire(D.FIXES.mue, false); }
      else { annoncer(`${d.nom} est vaincu !`, d.chute); dire(D.vaincu(v.e), false); }
    }
    majBoss(true);
    if (!ev.length && Math.random() < 0.1) bulle(auHasard(ENNEMIS[E.adversaire(voie).e].mal));
  }

  const annonce = (e) => (e.cote === 'D' ? D.autreCote : D.technique)(PAR_ID[e.id]);
  function debutEtape(prefixe = null) {
    const e = etapes[i], p = PAR_ID[e.id];
    phase = 'prep'; t = 0; prochainCoup = 5; dixDit = false; respire = -1; ticA = -1;
    poser(el.tech, esc(p.tech)); poser(el.nom, esc(p.nom));
    poser(el.cote, esc(texteCote(p, e.cote))); el.cote.hidden = !e.cote;
    poser(el.sens, `<b>Ce que tu dois sentir</b> ${esc(p.sens)}`);
    racine.dataset.phase = 'prep';
    dire(prefixe ? [prefixe, annonce(e)] : annonce(e));
    if (etapes[i + 1]) preparer(annonce(etapes[i + 1]));
    if (!libre && i % 3 === 0) bulle(auHasard(ENNEMIS[E.adversaire(voie).e].piques));
    maj(true);
  }

  function noter(sec) {
    if (sec < 1) return;
    faits.push({ id: etapes[i].id, sec: Math.round(sec) });
    if (!libre) S.encours = { d: E.jour(), voie, min, degats, faits };
    E.sauver();
  }
  function suivante(prefixe) {
    jauges[i].firstChild.style.width = '100%'; jauges[i].classList.add('ok');
    i++;
    if (i >= total) return finir(true);
    debutEtape(prefixe);
  }
  function passer() {
    if (phase === 'tenir') noter(t);
    combo = 1;
    suivante(null);
  }

  function maj(force) {
    const e = etapes[i], p = PAR_ID[e.id];
    const reste = Math.max(0, (phase === 'prep' ? e.prep : e.dur) - t);
    const n = Math.ceil(reste);
    if (force || el.chrono.dataset.n !== String(n)) {
      el.chrono.dataset.n = n; el.chrono.textContent = n;
      const apres = etapes.slice(i + 1).reduce((s, x) => s + x.prep + x.dur, 0) + reste + (phase === 'prep' ? e.dur : 0);
      el.reste.textContent = duree(Math.ceil(apres / 10) * 10).replace(/ (\d\d)$/, ' $1');
    }
    let txt;
    if (phase === 'prep') txt = e.cote === 'D' ? 'Change de côté' : 'Mets-toi en place';
    else if (p.dyn && !p.retour) txt = 'En mouvement';
    else txt = t % 10 < 4 ? 'Inspire' : 'Souffle';
    if (el.phase.textContent !== txt) el.phase.textContent = txt;
    jauges[i].firstChild.style.width = phase === 'tenir' ? `${(100 * t) / e.dur}%` : '0%';
  }

  function dessin() {
    const e = etapes[i], p = PAR_ID[e.id], f = figure(e.id);
    let k;
    if (p.dyn) k = phase === 'prep' ? position(p, t) : position(p, t + (p.retour ? 0 : e.prep));
    else if (phase === 'prep') { const long = Math.min(2.4, e.prep - 1.5); k = doux((t - (e.prep - long - 0.6)) / long); if (e.prep >= 7 && t < e.prep - long - 0.6) k = t < 1 ? 0 : t < 2.6 ? doux((t - 1) / 1.6) : 1 - doux((t - 3.4) / 1.2); }
    else k = position(p, t);
    el.fig.innerHTML = dessiner(f, k, { ...apparence(), temps, zones: phase === 'tenir' ? 0.5 + 0.18 * Math.sin(temps * 3) : 0.35, calme: p.calme || (phase === 'tenir' && !p.dyn), miroir: enMiroir(p, e.cote) });
  }

  function boucle(now) {
    if (fini) return;
    requestAnimationFrame(boucle);
    const dt = Math.min(0.5, (now - dernier) / 1000) * VITE;
    dernier = now;
    if (pause) return;
    t += dt; temps += dt;
    const e = etapes[i], dur = phase === 'prep' ? e.prep : e.dur;
    if (bulleA && temps > bulleA) { bulleA = 0; $('#s-bulle', racine)?.classList.remove('on'); }
    const reste = dur - t, n = Math.ceil(reste);
    if (reste > 0 && n <= 3 && n !== ticA) { ticA = n; son.tic(); }
    if (phase === 'prep' && t >= dur) {
      phase = 'tenir'; t = 0; ticA = -1; racine.dataset.phase = 'tenir'; son.change();
    } else if (phase === 'tenir') {
      if (t >= prochainCoup && t < dur) { prochainCoup += 5; coup(10); }
      const p = PAR_ID[e.id], temps10 = Math.floor(t / 10) * 2 + (t % 10 >= 4 ? 1 : 0); // inspire 4 s, souffle 6 s
      if (p.retour) { if (temps10 !== respire && t < dur - 1) { respire = temps10; dire(temps10 % 2 ? D.FIXES.souffle : D.FIXES.inspire, false); } }
      else if (!dixDit && dur >= 25 && reste <= 10) { dixDit = true; dire(D.FIXES.dix, false); }
      if (t >= dur) {
        noter(dur); coup(22, true); combo = Math.min(1.6, combo + 0.1);
        maj(); suivante(D.FIXES.relache);
        if (fini) return;
      }
    }
    maj();
    if (now - dessinA > 30) { dessinA = now; dessin(); }
  }

  function mettreEnPause(oui) {
    if (fini || oui === pause) return;
    pause = oui;
    if (oui) {
      taire(); arreterMusique();
      const p = PAR_ID[etapes[i].id];
      poser(el.pause, `<div class="s-fiche"><h2>${esc(p.nom)}</h2>
        <ol>${p.geste.map((g) => `<li>${esc(g)}</li>`).join('')}</ol>
        <p><b>À éviter</b> ${esc(p.evite)}</p><p><b>Plus facile</b> ${esc(p.facile)}</p>
        <button class="btn or" data-s="reprendre">${icone('jouer')}<span>Reprendre</span></button>
        ${p.retour || libre ? '' : '<button class="btn clair" data-s="mal"><span>Cette posture me fait mal</span></button>'}
        <button class="btn clair" data-s="arreter"><span>${faits.length || phase === 'tenir' ? 'Terminer ici, garder mes points' : 'Quitter'}</span></button></div>`);
      el.pause.hidden = false; $('[data-s=reprendre]', el.pause).focus();
    } else { el.pause.hidden = true; reveiller(); jouerMusique(); dernier = performance.now(); garderAllume(); }
  }

  function clic(ev) {
    const a = ev.target.closest('[data-s]')?.dataset.s;
    if (!a) return;
    if (a === 'pause' || a === 'quitter') mettreEnPause(true);
    else if (a === 'reprendre') mettreEnPause(false);
    else if (a === 'passer') passer();
    else if (a === 'mal') {
      const { id } = etapes[i];
      if (!S.exclus.includes(id)) S.exclus.push(id);
      // On retire la posture, et son autre côté s'il restait à faire.
      if (phase === 'tenir') noter(t);
      combo = 1;
      const saut = etapes[i].cote === 'G' && etapes[i + 1]?.id === id ? 2 : 1;
      E.sauver(); mettreEnPause(false);
      for (let k = 0; k < saut - 1; k++) { jauges[i].classList.add('ok'); i++; phase = 'prep'; }
      suivante(D.FIXES.retiree);
    } else if (a === 'arreter') { if (phase === 'tenir') noter(t); finir(false); }
  }
  const cache = () => { if (document.hidden) mettreEnPause(true); };
  const touche = (ev) => { if (ev.key === 'Escape' || ev.key === ' ') { ev.preventDefault(); mettreEnPause(!pause); } };

  function finir(complete) {
    if (fini) return;
    fini = true;
    arreterMusique(); taire();
    try { verrou?.release(); } catch (e) { /* déjà relâché */ }
    document.removeEventListener('visibilitychange', cache);
    document.removeEventListener('keydown', touche);
    racine.removeEventListener('click', clic);
    const b = libre ? pratiquer(faits) : E.terminer({ voie, min, faits, complete });
    if (b.sec < 20) { fermer(); return; }
    if (complete && !libre) dire(D.FIXES.fin, false);
    bilan({ ...b, voie, degats, chutes, complete, libre });
  }
  function fermer() {
    racine.hidden = true; racine.innerHTML = ''; delete racine.dataset.phase;
    document.body.classList.remove('fige');
    retour();
  }

  /** Entraînement d'une seule technique : compte pour la maîtrise et l'XP, pas pour la flamme. */
  function pratiquer(f) {
    const sec = f.reduce((n, x) => n + x.sec, 0), rang = E.ceinture();
    const b = { sec, xp: Math.round(sec / 5), montees: [], techniques: [], trophees: [], rang: null };
    for (const x of f) { const av = E.niveau(x.id); S.maitrise[x.id] = (S.maitrise[x.id] || 0) + x.sec; S.derniere[x.id] = E.jour(); if (E.niveau(x.id) > av) b.montees.push({ id: x.id, n: E.niveau(x.id) }); }
    S.xp += b.xp;
    if (E.ceinture() > rang) b.rang = E.ceinture();
    b.trophees = E.verifierTrophees();
    E.sauver();
    return b;
  }

  function bilan(b) {
    son.victoire();
    const s = E.versSuivant();
    const gains = [];
    for (const c of b.chutes) {
      const d = ENNEMIS[c.e], r = c.releve && ENNEMIS[c.releve[0]];
      const apres = !d.chef && r ? (r.chef ? `Il s'enfuit et t'envoie ${r.nom}, ${minus(r.titre)}.` : 'Il reviendra plus fort.') : c.e === 'chene' && c.f < 3 ? 'La forme suivante t\'attend.' : `« ${d.chute} »`;
      gains.push(`<li><span class="g-img">${ennemiSvg(c.e, c.f)}</span><div><strong>${esc(d.nom)}, ${nomForme(c.e, c.f).toLowerCase()} : à terre</strong><p>${esc(apres)}</p></div></li>`);
      if (c.tenue) gains.push(`<li><span class="g-img">${vignette(figure('victoire'), { tenue: c.tenue, ceinture: CEINTURES[E.ceinture()].c })}</span><div><strong>Nouvelle tenue : ${esc(TENUES[c.tenue].nom)}</strong><p>À enfiler dans « Progrès ».</p></div></li>`);
      if (c.cycle) gains.push(`<li><span class="g-img">${maitreSvg()}</span><div><strong>Cycle ${c.cycle}</strong><p>Le Grand Chêne a plié. Les adversaires reviennent, plus coriaces. Ta souplesse aussi.</p></div></li>`);
    }
    if (b.rang != null) gains.push(`<li><span class="g-img">${ceintureSvg(CEINTURES[b.rang].c)}</span><div><strong>${esc(E.nomRang())} !</strong><p>${b.techniques.length ? `Techniques débloquées : ${b.techniques.map((id) => esc(PAR_ID[id].tech)).join(', ')}.` : 'Le maître hoche la tête. C\'est rare.'}</p></div></li>`);
    for (const m of b.montees.filter((x) => x.n > 1 || b.montees.length < 4).slice(0, 4)) gains.push(`<li><span class="g-img">${vignette(figure(m.id), apparence())}</span><div><strong>${esc(PAR_ID[m.id].tech)}</strong><p>Niveau « ${MAITRISES[m.n].nom} »</p></div></li>`);
    for (const id of b.trophees) { const x = TROPHEES.find((y) => y.id === id); gains.push(`<li><span class="g-img">${tropheeSvg(METAUX[x.m], true)}</span><div><strong>Trophée ${METAUX[x.m][2].toLowerCase()} : ${esc(x.nom)}</strong><p>${esc(x.d)}</p></div></li>`); }
    if (b.reserve) gains.push(`<li><span class="g-img">${flammeSvg(true)}</span><div><strong>Un jour de repos en réserve</strong><p>Il protégera ta flamme si tu manques un jour.</p></div></li>`);
    racine.dataset.phase = 'bilan';
    poser(racine, `<div class="bilan">
      <div class="bi-scene"><div class="rayons"></div><svg id="bi-fig" viewBox="0 0 320 240" aria-hidden="true"></svg></div>
      <div class="bi-corps">
        <h2>${b.complete ? 'Séance terminée !' : 'C\'est toujours ça de pris !'}</h2>
        <dl class="chiffres"><div><dt>Étirement</dt><dd>${duree(b.sec)}</dd></div>${b.libre ? '' : `<div><dt>Dégâts</dt><dd>${b.degats}</dd></div>`}<div><dt>Expérience</dt><dd>+${b.xp + b.chutes.length * 30}</dd></div>${b.libre ? '' : `<div><dt>Flamme</dt><dd>${pluriels(S.flamme)}</dd></div>`}</dl>
        <div class="rang"><p><strong>${esc(E.nomRang())}</strong><span>Encore ${s.reste} points avant ${esc(s.nom)}</span></p><div class="jauge"><i style="width:${100 * s.part}%"></i></div></div>
        ${gains.length ? `<ul class="gains">${gains.join('')}</ul>` : ''}
        ${b.libre ? '' : `<fieldset class="ressenti"><legend>C'était comment ?</legend><button class="btn clair" data-r="facile">Trop facile</button><button class="btn clair" data-r="bien">Juste bien</button><button class="btn clair" data-r="dur">Trop dur</button></fieldset><p class="note" id="bi-note" role="status">Ta réponse règle la durée des prochaines postures.</p>`}
        <button class="btn or" id="bi-fin"><span>Continuer</span></button>
      </div></div>`);
    racine.scrollTop = 0;
    animer($('#bi-fig', racine), 'victoire', { zones: 0 });
    racine.querySelectorAll('[data-r]').forEach((x) => x.addEventListener('click', () => {
      if (racine.dataset.note) return;
      racine.dataset.note = '1';
      E.ressenti(x.dataset.r); x.classList.add('choisi');
      racine.querySelectorAll('[data-r]').forEach((y) => { y.disabled = true; });
      poser($('#bi-note', racine), { facile: `Compris : les postures passent à ${S.tenir} secondes par côté.`, bien: 'Parfait, on garde ce rythme.', dur: `Compris : on redescend à ${S.tenir} secondes par côté.` }[x.dataset.r]);
    }));
    $('#bi-fin', racine).addEventListener('click', () => { delete racine.dataset.note; fermer(); });
  }
  const pluriels = (n) => typo(`${n} jour${n > 1 ? 's' : ''}`);

  racine.addEventListener('click', clic);
  document.addEventListener('visibilitychange', cache);
  document.addEventListener('keydown', touche);
  if (libre) el.boss.hidden = true; else majBoss();
  garderAllume(); jouerMusique(); son.gong();
  debutEtape(libre ? null : D.FIXES.parti);
  dessin();
  requestAnimationFrame((n) => { dernier = n; boucle(n); });
}

