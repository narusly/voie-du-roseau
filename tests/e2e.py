"""Tests de l'appli dans Chrome, en émulation iPhone 13.

1. Règles : durée des séances, flamme, combats, sauvegardes abîmées, géométrie des postures.
2. Parcours : introduction, séance complète accélérée, bilan, écrans, épreuves, réglages, hors ligne.
Captures d'écran dans tests/captures/.

Usage : pip install playwright   puis   python tests/e2e.py [regles] [parcours] [clair] [sombre] [petit]
"""
import functools
import json
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "tests" / "captures"
OUT.mkdir(exist_ok=True)
ECRANS = {"clair": (False, None), "sombre": (True, None), "petit": (False, {"width": 320, "height": 568})}
QUOI = sys.argv[1:] or ["regles", "parcours", *ECRANS]


class Serveur(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".webmanifest": "application/manifest+json", ".js": "text/javascript"}

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


ThreadingHTTPServer.request_queue_size = 256  # les voix sont demandées par dizaines
httpd = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Serveur, directory=str(ROOT)))
threading.Thread(target=httpd.serve_forever, daemon=True).start()
URL = f"http://localhost:{httpd.server_port}/"
erreurs, bilans = [], []


def verifier(nom, ok, detail=""):
    bilans.append(bool(ok))
    print(("OK    " if ok else "ECHEC ") + nom + (f"  [{detail}]" if detail != "" else ""), flush=True)


REGLES = """async () => {
  const E = await import('/js/etat.js'), P = await import('/js/postures.js'), F = await import('/js/figure.js'), D = await import('/js/donnees.js'), N = await import('/js/ennemis.js'), V = await import('/js/doublage.js'), { LISTE } = await import('/js/voix-liste.js');
  const r = [];
  const ok = (n, c, d = '') => r.push([n, !!c, String(d)]);
  // Contenu
  const champs = ['tech', 'nom', 'voies', 'geste', 'sens', 'evite', 'facile', 'voix'];
  ok('chaque technique est complète', P.POSTURES.every((p) => champs.every((c) => p[c]?.length) && p.geste.length === 3 && (!p.bi || p.textes?.length === 2)));
  ok('identifiants uniques', new Set(P.POSTURES.map((p) => p.id)).size === P.POSTURES.length, P.POSTURES.length + ' techniques');
  ok('les poses des épreuves existent', D.EPREUVES.every((e) => P.PAR_ID[e.pose] || P.DECORS[e.pose]));
  const sales = [...P.POSTURES.map((p) => [p.id, p]), ...Object.entries(P.DECORS)].filter(([, p]) => { const f = F.prepare(p); return [0, 0.3, 0.7, 1].some((t) => /NaN|undefined|Infinity/.test(F.dessiner(f, t, { zones: 1, miroir: t > 0.5 }))); });
  ok('aucun dessin cassé', !sales.length, sales.map((x) => x[0]));
  // Séances : durée exacte, tenue raisonnable, côtés par paires
  let pires = [], n = 0;
  for (const xp of [0, 300, 900, 1900, 10000]) for (const tenir of [20, 30, 45, 60]) for (const v of 'rbtgmpsd') for (const m of 'mpsd'.includes(v) ? [5, 10] : [3, 5, 10, 15]) {
    E.effacer(); E.S.xp = xp; E.S.tenir = tenir;
    const e = E.composer(v, m), s = e.reduce((a, x) => a + x.prep + x.dur, 0); n++;
    const paires = e.every((x, i) => x.cote !== 'G' || (e[i + 1]?.cote === 'D' && e[i + 1].id === x.id));
    const permis = e.every((x) => P.PAR_ID[x.id].rang <= E.ceinture());
    const etir = e.filter((x) => x.type === 'etirement');
    const uniq = new Set(e.filter((x) => x.cote !== 'D').map((x) => x.id)).size === e.filter((x) => x.cote !== 'D').length;
    if (Math.abs(s - m * 60) > 20 || !paires || !permis || !uniq || !etir.length || e.some((x) => x.dur < 15 || x.dur > 100) || !e.every((x) => D.ORDRE_VOIES.concat(v).some((k) => P.PAR_ID[x.id].voies.includes(k))) || ('mpsd'.includes(v) && !e.every((x) => P.PAR_ID[x.id].voies.includes(v))) || e[0].type !== 'echauffement' || e.at(-1).type !== 'retour') pires.push([xp, tenir, v, m, s, e.length, paires, permis, uniq, e.map((x) => x.dur).join('/')].join(' '));
  }
  ok(n + ' séances composées correctement', !pires.length, pires.slice(0, 4).join(' | '));
  E.effacer(); E.S.exclus = P.POSTURES.filter((p) => !p.retour && !p.echauffement).map((p) => p.id);
  ok('tout exclure ne casse rien', E.composer('r', 10).length >= 1);
  E.effacer(); E.S.exclus = ['flexion']; let vu = false; for (let i = 0; i < 40; i++) vu ||= E.composer('r', 10).some((x) => x.id === 'flexion');
  ok('une posture mise de côté ne revient pas', !vu);
  // Variété : sur 12 jours, toutes les techniques de base passent
  E.effacer(); const vues = new Set(); let j = '2026-03-01';
  for (let i = 0; i < 16; i++) { const v = E.voieDuJour(); const e = E.composer(v, 10); e.forEach((x) => vues.add(x.id)); E.S.xp = 0; E.terminer({ voie: v, min: 10, faits: e.map((x) => ({ id: x.id, sec: x.dur })), complete: true }, E.jour()); }
  const base = P.POSTURES.filter((p) => p.rang === 0 && D.ORDRE_VOIES.some((v) => p.voies.includes(v))); ok('16 séances font tourner presque tout', base.filter((p) => vues.has(p.id)).length >= base.length - 2, vues.size);
  ok('les 4 voies alternent', new Set(E.S.seances.slice(0, 4).map((s) => s.voie)).size === 4);
  // Flamme
  const f1 = [{ id: 'flexion', sec: 120 }]; const faire = (d) => E.terminer({ voie: 'r', min: 3, faits: f1, complete: true }, d);
  E.effacer(); ['2026-03-01', '2026-03-02', '2026-03-02', '2026-03-03'].forEach(faire);
  ok('flamme : un point par jour', E.S.flamme === 3, E.S.flamme);
  ok('flamme : un jour manqué prend un repos', E.veillerFlamme('2026-03-05')?.type === 'repos' && E.S.flamme === 3 && E.S.reserve === 0 && E.S.repos[0] === '2026-03-04');
  faire('2026-03-05'); ok('flamme : elle repart ensuite', E.S.flamme === 4);
  ok('flamme : sans réserve, elle s\\'éteint', E.veillerFlamme('2026-03-08')?.type === 'eteinte' && E.S.flamme === 0 && E.S.record === 4);
  E.effacer(); let d = '2026-03-25'; for (let i = 0; i < 12; i++) { faire(d); d = E.plus(d, 1); }
  ok('flamme : passage à l\\'heure d\\'été', E.S.flamme === 12 && E.S.reserve === 2, E.S.flamme + ' jours');
  // Combats : on va jusqu'au bout d'un cycle
  E.effacer(); let seances = 0, ev = [];
  while (E.S.cycle === 1 && seances < 200) { ev.push(...E.frapper(E.voieDuJour(), 1600)); E.S.seances.push({ d: '2026-03-01', voie: E.voieDuJour(), sec: 480, min: 10, xp: 116 }); seances++; }
  ok('un cycle complet : 23 combats, 6 tenues, puis cycle 2', ev.length === 23 && new Set(ev.map((x) => x.e)).size === 13 && E.S.tenues.length === 6 && E.S.cycle === 2 && E.adversaire('r').f === 1, seances + ' séances');
  ok('le deuxième cycle est plus coriace', E.pvMax('acier', 1) === 2160, E.pvMax('acier', 1));
  ok('un cycle reste d\\'une quarantaine de séances', seances >= 38 && seances <= 46, seances);
  E.effacer(); const ordre = []; while (!E.voieFinie('r')) { const a = E.adversaire('r'); ordre.push(a.e + a.f); E.frapper('r', a.pv); }
  ok('ordre des combats : chef, lieutenant, chef, lieutenant, chef', ordre.join(' ') === 'acier1 crampe1 acier2 lacet1 acier3', ordre.join(' '));
  ok('une voie finie envoie aider les autres, pas le Chêne', E.adversaire('r').e !== 'chene' && !E.quatreVaincus() && E.parcoursVoie('r').every((c) => c.etat === 'ko'), E.adversaire('r').e);
  E.effacer(); let e1 = E.frapper('b', 1800); ok('la relève est annoncée', e1.length === 1 && e1[0].releve.join() === 'nuque,1' && e1[0].tenue === 'indigo');
  e1 = E.frapper('b', 1500); ok('un lieutenant ne laisse pas de tenue', e1[0].releve.join() === 'golem,2' && !e1[0].tenue && E.S.tenues.length === 2);
  ok('chaque lieutenant a son texte et son dessin', D.LIEUTENANTS.length === 16 && D.LIEUTENANTS.every((e) => { const d = D.ENNEMIS[e], s = N.ennemiSvg(e, 1); return d.piques.length > 2 && d.mal.length > 2 && d.chute && D.ENNEMIS[d.chef] && s.length > 900 && !/NaN|undefined/.test(s); }));
  // Quêtes secondaires
  E.effacer(); ok('4 quêtes de 5 combats, avec leurs textes et leurs dessins', D.QUETES.length === 4 && D.QUETES.every((v) => D.suite(v).every(([e, f]) => { const d = D.ENNEMIS[e], s = N.ennemiSvg(e, f); return d.nom && d.titre && d.piques.length > 2 && d.mal.length > 2 && d.chute && d.pv[f] && s.length > 900 && !/NaN|undefined/.test(s); }) && F.TENUES[D.VOIES[v].tenue] && P.POSTURES.filter((p) => p.voies.includes(v)).length >= 8));
  E.frapper('m', 900); E.frapper('m', 100); ok('une quête ne fait pas avancer les grandes voies', E.adversaire('m').e === 'manette' && E.S.tenues.includes('singe') && E.adversaire('r').pv === 1800 && !E.quatreVaincus());
  while (E.S.cycle === 1) for (const v of 'rbtg') E.frapper(v, 1600);
  ok('le nouveau cycle garde une quête commencée', E.adversaire('m').e === 'manette' && E.adversaire('m').pv === 600 && E.adversaire('r').f === 1, JSON.stringify(E.S.combats));
  while (!E.voieFinie('m')) E.frapper('m', 500); ok('une quête finie ne bloque rien', E.adversaire('m').e !== 'crispe' && E.verifierTrophees().includes('mains'), E.adversaire('m').e);
  E.effacer(); E.S.exclus = P.POSTURES.filter((p) => p.voies.includes('m') && !p.retour && !p.echauffement).map((p) => p.id); const q = E.composer('m', 5); ok('quête presque entièrement mise de côté : complétée', q.filter((x) => x.type === 'etirement').length >= 2, q.map((x) => x.id));
  E.effacer(); E.S.seances.push({ d: '2026-03-01', voie: 'd', sec: 300, min: 5, xp: 80 }); ok('une quête ne change pas la voie conseillée', E.voieDuJour() === 'r' && E.normaliser(JSON.parse(JSON.stringify(E.S))).seances[0].voie === 'd');
  // Partie commencée avec la version 1.0.0 : rien n'est perdu, les anciens points de vie sont ramenés aux nouveaux
  const vieux = { v: 1, xp: 400, tenues: ['blanc', 'roseau'], combats: { acier: { f: 2, pv: 3600 }, golem: { f: 1, pv: 700 }, rouille: { f: 3, pv: 5600 } }, victoires: [{ e: 'acier', f: 1, d: '2026-12-29', c: 1 }] };
  E.remplacer(vieux); const vus = ['r', 'b', 't'].map((v) => { const a = E.adversaire(v); return a.e + a.f + ':' + a.pv; }).join(' '); for (let i = 0; i < 2; i++) E.frapper('t', E.adversaire('t').pv);
  const at = E.adversaire('t'); ok('une partie de la version 1.0.0 continue', E.S.xp >= 400 && E.S.tenues.includes('roseau') && vus === 'crampe1:1500 golem1:700 canape1:1500' && at.e === 'rouille' && at.f === 3 && at.pv === 4200, vus);
  // Sauvegardes
  const bon = JSON.parse(JSON.stringify(E.S)); ok('une sauvegarde se relit à l\\'identique', JSON.stringify(E.normaliser(bon)) === JSON.stringify(E.S));
  ok('une sauvegarde inconnue est refusée', [null, 3, [], {}, { v: 2 }].every((x) => E.normaliser(x) === null));
  const sale = E.normaliser({ v: 1, xp: 'NaN', ancre: '<img src=x onerror=alert(1)>', seances: [{ d: '<b>', sec: 1 }, null, { d: '2026-01-02', voie: '__proto__', sec: 1e99 }], exclus: ['zzz'], mesures: { pieds: [{ d: '2026-01-01', v: 'x' }] }, combats: { acier: { f: 99, pv: -4 } }, tenue: 'constructor' });
  ok('une sauvegarde abîmée est nettoyée', sale.xp === 0 && sale.seances.length === 1 && sale.seances[0].voie === 'r' && !sale.exclus.length && !sale.mesures.pieds.length && sale.combats.acier.f === 4 && sale.tenue === 'blanc');
  // Doublage : chaque réplique a son enregistrement, à jour de son texte
  const rep = V.toutes(), vieilles = rep.filter((x) => LISTE[x.cle] !== V.empreinte(x.texte));
  ok('chaque réplique est enregistrée et à jour', rep.length > 150 && new Set(rep.map((x) => x.cle)).size === rep.length && !vieilles.length, rep.length + ' répliques, à refaire : ' + vieilles.length + ' ' + vieilles.slice(0, 5).map((x) => x.cle));
  const casses = []; const ac = new OfflineAudioContext(1, 1, 24000); let duree = 0;
  await Promise.all(rep.map(async (x) => { try { const b = await ac.decodeAudioData(await (await fetch('/voix/' + x.cle + '.mp3')).arrayBuffer()); duree += b.duration; if (b.duration < 0.35 || b.duration > 14) casses.push(x.cle + ' ' + b.duration.toFixed(1)); } catch (e) { casses.push(x.cle); } }));
  ok('tous les enregistrements se lisent', !casses.length, Math.round(duree) + ' s de voix ' + casses.slice(0, 8));
  // Trophées
  E.effacer(); E.mesurer('pieds', 22, '2026-01-01'); E.mesurer('pieds', 0, '2026-02-01'); const t = E.verifierTrophees();
  ok('trophées des épreuves', t.includes('dixcm') && t.includes('pieds'), t);
  E.effacer(); D.TROPHEES.filter((x) => x.id !== 'platine').forEach((x) => { E.S.trophees[x.id] = '2026-01-01'; });
  ok('le platine tombe quand tout est obtenu', E.verifierTrophees().includes('platine'));
  E.effacer(); return r;
}"""


def contexte(nav, p, sombre=False, sw="block", taille=None):
    dev = {k: v for k, v in p.devices["iPhone 13"].items() if k != "default_browser_type"}
    if taille:
        dev["viewport"] = taille
    c = nav.new_context(**dev, locale="fr-FR", timezone_id="Europe/Paris", color_scheme="dark" if sombre else "light", service_workers=sw, accept_downloads=True)
    page = c.new_page()
    page.on("pageerror", lambda e: erreurs.append(f"pageerror: {e}"))
    page.on("console", lambda m: erreurs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") and "blocked by Playwright" not in m.text else None)
    page.on("dialog", lambda d: d.accept())
    return c, page


def avancee(page):
    """Installe une partie en cours, pour voir les écrans remplis."""
    page.evaluate("""async () => { const E = await import('/js/etat.js'); E.effacer(); const S = E.S; S.intro = true; S.ancre = 'après la douche'; S.reglages = { voix: false, sons: false, musique: false };
      const auj = E.jour(); const V = 'rbtg';
      for (let i = 24; i >= 1; i--) { if (i === 9 || i === 17) { S.repos.push(E.plus(auj, -i)); S.flammeJour = E.plus(auj, -i); continue; } E.frapper(V[i % 4], 1500); E.terminer({ voie: V[i % 4], min: 10, faits: E.composer(V[i % 4], 10).map((x) => ({ id: x.id, sec: x.dur })), complete: true }, E.plus(auj, -i)); }
      const m = { pieds: [24, 19, 12], dos: [14, 14, 9], equilibre: [6, 11, 19], sol: [7, 8, 8.5], ecart: [58, 52, 47] };
      for (const k in m) m[k].forEach((v, i) => E.mesurer(k, v, E.plus(auj, -30 + i * 14))); S.tenue = 'roseau'; E.verifierTrophees(); E.sauver(); }""")
    page.reload()
    page.wait_for_selector(".arene")


def deborde(page):
    return page.evaluate("document.documentElement.scrollWidth - innerWidth")


with sync_playwright() as p:
    nav = p.chromium.launch(channel="chrome", headless=True, args=["--autoplay-policy=no-user-gesture-required"])

    if "regles" in QUOI:
        c, page = contexte(nav, p)
        page.goto(URL)
        for nom, ok, detail in page.evaluate(REGLES):
            verifier(nom, ok, detail)
        c.close()

    if "parcours" in QUOI:
        c, page = contexte(nav, p, sw="allow")
        # On note ce que le maître dit vraiment : fichiers joués, et voix de secours du téléphone.
        page.add_init_script("window.dits = []; window.secours = 0; const f0 = window.fetch; window.fetch = (u, o) => { if (String(u).includes('voix/')) window.dits.push(String(u)); return f0(u, o); }; if (window.speechSynthesis) { const s0 = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { if (u.text.trim()) window.secours++; s0(u); }; }")
        page.goto(URL + "?vite=40")
        page.click("[data-i=suite]"); page.click("[data-i=suite]"); page.click(".moments button >> nth=1")
        page.wait_for_selector(".arene")
        verifier("introduction puis accueil", page.inner_text(".a-nom h1") == "Câblor")
        page.click(".a-cta .grand")
        page.wait_for_selector("#s-chrono")
        page.wait_for_timeout(1500)
        page.click(".s-actions [data-s=pause]")
        fige = page.inner_text("#s-chrono"); page.wait_for_timeout(500)
        verifier("la pause arrête le temps", page.inner_text("#s-chrono") == fige)
        page.click("[data-s=mal]")
        verifier("« me fait mal » met la posture de côté", page.evaluate("JSON.parse(localStorage['voie-du-roseau']).exclus.length") == 1)
        page.click(".s-actions [data-s=passer]")
        page.wait_for_selector(".bilan", timeout=40000)
        page.wait_for_timeout(400)
        verifier("le maître parle avec sa voix enregistrée", page.evaluate("window.dits.length") >= 8 and page.evaluate("window.secours") == 0, f"{page.evaluate('window.dits.length')} fichiers, secours {page.evaluate('window.secours')}")
        page.screenshot(path=str(OUT / "bilan.png"))
        s = page.evaluate("JSON.parse(localStorage['voie-du-roseau'])")
        verifier("séance enregistrée", len(s["seances"]) == 1 and s["flamme"] == 1 and s["xp"] > 60 and s["encours"] is None, f"{s['seances'][0]['sec']} s, {s['xp']} XP, Câblor à {s['combats']['acier']}")
        page.click("[data-r=facile]")
        verifier("le ressenti allonge les postures", page.evaluate("JSON.parse(localStorage['voie-du-roseau']).tenir") == 35)
        page.click("#bi-fin")
        verifier("la voie conseillée change", page.inner_text(".a-nom h1") == "Voûtrok", page.inner_text(".a-nom h1"))
        # Séance coupée net : ce qui est fait est gardé
        page.click(".a-cta .sombre"); page.wait_for_function("JSON.parse(localStorage['voie-du-roseau']).encours?.faits.length >= 2", timeout=15000)
        page.reload(); page.wait_for_selector(".arene")
        s = page.evaluate("JSON.parse(localStorage['voie-du-roseau'])")
        verifier("fermeture en pleine séance : points gardés", len(s["seances"]) == 2 and s["encours"] is None)
        # Technique seule
        page.click("#onglets button >> nth=2"); page.click(".tech >> nth=6"); page.click("[data-a=seule]"); page.wait_for_selector(".bilan", timeout=15000); page.click("#bi-fin")
        verifier("technique seule, retour à la liste", page.locator(".grille .tech").count() > 30)
        verifier("techniques verrouillées visibles", page.locator(".tech.close").count() >= 5, page.locator(".tech.close").count())
        # Épreuves
        page.click("#onglets button >> nth=3"); page.click("[data-a=epreuve][data-v=pieds]")
        page.fill("#ep-v", "18"); verifier("étiquette de mesure", "chevilles" in page.inner_text("#ep-t"))
        page.click("[data-a=noter]"); verifier("mesure notée", "18" in page.inner_text(".ep >> nth=0"))
        page.click("[data-a=epreuve][data-v=equilibre]"); page.click("#ep-chrono"); page.wait_for_timeout(2300); page.click("#ep-chrono")
        verifier("chrono d'équilibre", page.input_value("#ep-v") == "2", page.input_value("#ep-v")); page.click(".f-corps .rond")
        # Quête secondaire
        page.click("#onglets button >> nth=0"); page.click(".choix [data-v=m]")
        verifier("quête secondaire à l'accueil", page.inner_text(".a-nom h1") == "Crispator" and "5 minutes" in page.inner_text(".a-cta .grand"))
        page.click(".a-cta .grand"); page.wait_for_selector(".bilan", timeout=30000); page.click("#bi-fin")
        s = page.evaluate("JSON.parse(localStorage['voie-du-roseau'])")
        verifier("quête enregistrée, voie conseillée au retour", s["seances"][-1]["voie"] == "m" and (s["combats"]["crispe"]["pv"] < 900 or s["combats"]["crispe"]["f"] == 2), f"{s['seances'][-1]['sec']} s, {s['combats']['crispe']}")
        page.click("#onglets button >> nth=2"); page.click(".filtres [data-v=d]")
        verifier("filtre choisi visible", page.evaluate("(() => { const r = document.querySelector('.filtres .on').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })()") and page.locator(".grille .tech").count() >= 8, page.locator(".grille .tech").count())
        page.click("#onglets button >> nth=3")
        # Réglages, export et import
        page.click(".entete .rond"); page.click("[data-a=duree][data-v='5']")
        verifier("durée réglable", page.evaluate("JSON.parse(localStorage['voie-du-roseau']).duree") == 5)
        with page.expect_download() as dl:
            page.evaluate("navigator.canShare = undefined"); page.click("[data-a=exporter]")
        fichier = OUT / "sauvegarde.json"; dl.value.save_as(fichier); avant = json.loads(fichier.read_text(encoding="utf-8"))
        page.click("[data-a=effacer]"); page.wait_for_selector(".intro-ecran")
        verifier("tout effacer", page.evaluate("JSON.parse(localStorage['voie-du-roseau']).xp") == 0)
        page.click("[data-i=suite]"); page.click("[data-i=suite]"); page.click(".moments button >> nth=0")
        page.click(".arene [data-a=reglages]"); page.set_input_files("#importer", str(fichier)); page.wait_for_selector("#feuille", state="hidden")
        verifier("import de la sauvegarde", page.evaluate("JSON.parse(localStorage['voie-du-roseau']).xp") == avant["xp"])
        # Hors ligne
        page.evaluate("navigator.serviceWorker.ready"); page.wait_for_timeout(600)
        for _ in range(100):  # wait_for_function n'attend pas la réponse d'une promesse
            if page.evaluate("Promise.all([caches.open('voix-roseau').then((c) => c.keys()), import('/js/voix-liste.js')]).then(([l, m]) => l.length >= Object.keys(m.LISTE).length)"): break
            page.wait_for_timeout(200)
        else: verifier("toutes les voix sont rangées", False)
        c.set_offline(True); page.goto(URL); page.wait_for_selector(".arene")
        page.click(".a-cta .grand"); page.wait_for_timeout(500)
        page.wait_for_timeout(900)
        verifier("fonctionne hors ligne", page.locator("#s-fig path").count() > 10)
        verifier("la voix marche hors ligne", page.evaluate("window.dits.length") >= 1 and page.evaluate("window.secours") == 0, page.evaluate("window.dits.length"))
        c.close()

    for nom, (sombre, taille) in ECRANS.items():
        if nom in QUOI:
            c, page = contexte(nav, p, sombre, taille=taille)
            page.goto(URL); avancee(page)
            larges = []
            for i, o in enumerate(["combat", "voies", "techniques", "progres"]):
                page.click(f"#onglets button >> nth={i}"); page.wait_for_timeout(250)
                larges.append(deborde(page)); page.screenshot(path=str(OUT / f"{nom}-{o}.png"), full_page=nom != "petit")
            page.click("[data-a=epreuve][data-v=pieds]"); page.wait_for_timeout(300); page.screenshot(path=str(OUT / f"{nom}-epreuve.png")); page.click(".f-corps .rond")
            page.click(".entete .rond"); page.wait_for_timeout(300); page.screenshot(path=str(OUT / f"{nom}-reglages.png")); page.click(".f-corps .rond")
            page.click("#onglets button >> nth=2"); page.click(".tech >> nth=8"); page.wait_for_timeout(300); page.screenshot(path=str(OUT / f"{nom}-fiche.png")); page.click(".f-corps .rond")
            page.click("#onglets button >> nth=0"); page.click(".a-cta .grand"); page.wait_for_timeout(700)
            for _ in range(5):
                page.click(".s-actions [data-s=passer]")
            page.wait_for_timeout(2500); page.screenshot(path=str(OUT / f"{nom}-seance.png"))
            verifier(f"{nom} : rien ne dépasse en largeur", max(larges) <= 0, larges)
            verifier(f"{nom} : boutons de séance visibles", page.evaluate("document.querySelector('.s-actions').getBoundingClientRect().bottom <= innerHeight"))
            c.close()
    nav.close()

verifier("aucune erreur dans la console", not erreurs, erreurs[:5])
print(f"\n{sum(bilans)}/{len(bilans)} vérifications réussies")
sys.exit(0 if all(bilans) else 1)
