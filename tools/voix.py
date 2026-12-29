"""Fabrique les voix du maître : une réplique de js/doublage.js = un fichier voix/<clé>.mp3.

Seules les répliques nouvelles ou modifiées sont refaites. Plusieurs prises par réplique : on garde la mieux comprise
par un logiciel de dictée. Tout se passe sur le PC, rien n'est envoyé.

Usage : python tools/voix.py DOSSIER_DES_MODELES [clé ...]
Il faut : pip install playwright kokoro-onnx soundfile faster-whisper, ffmpeg, et dans le dossier les deux fichiers
kokoro-v1.0.onnx et voices-v1.0.bin (https://github.com/thewh1teagle/kokoro-onnx/releases).
Voix : Kokoro 82M (licence Apache 2.0), voix française ff_siwis (corpus SIWIS, CC BY 4.0).
"""
import difflib
import functools
import json
import re
import subprocess
import sys
import threading
import unicodedata
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
SORTIE, LISTE = ROOT / "voix", ROOT / "js" / "voix-liste.js"
VITESSES = (0.86, 0.92)  # lente et posée ; la suivante sert de prise de secours
BANDE = 0.94  # lue un peu au ralenti, comme une cassette : plus grave et plus calme
PAUSE = 0.42  # secondes de silence entre deux phrases
# Mots que la voix lit mal : écrits comme ils se prononcent, ou corrigés dans l'alphabet phonétique.
PRONONCE = {"Squat": "Squatte"}
PHONETIQUE = {"(en)dˈɒs(fr)": "dˈo"}  # « dos », pris pour un mot anglais


class Muet(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def log_message(self, *a):
        pass


def repliques():
    """Lit les textes et leurs empreintes dans l'appli elle-même."""
    from playwright.sync_api import sync_playwright
    srv = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Muet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        page = p.chromium.launch(channel="chrome", headless=True).new_page()
        page.goto(f"http://127.0.0.1:{srv.server_port}/README.md")
        r = page.evaluate("async () => { const D = await import('/js/doublage.js'); return D.toutes().map((x) => ({ ...x, h: D.empreinte(x.texte) })); }")
    srv.shutdown()
    return r


def parler(voix, texte, vitesse):
    """Une phrase à la fois, avec une vraie respiration entre les phrases."""
    morceaux = []
    for phrase in re.split(r"(?<=[.!?]) +", texte):
        sons = voix.tokenizer.phonemize(phrase, "fr-fr")
        for a, b in PHONETIQUE.items():
            sons = sons.replace(a, b)
        if "(" in sons:
            sys.exit(f"Mot lu dans une autre langue, à ajouter dans PHONETIQUE : {phrase} -> {sons}")
        son, sr = voix.create(sons, voice="ff_siwis", speed=vitesse, lang="fr-fr", is_phonemes=True)
        fort = np.flatnonzero(np.abs(son) > 0.01)
        son = son[max(0, fort[0] - sr // 50): fort[-1] + sr // 12] if len(fort) else son
        morceaux += [son, np.zeros(int(PAUSE * sr), np.float32)]
    return np.concatenate(morceaux[:-1]), sr


def simple(t):
    t = unicodedata.normalize("NFD", t.lower().replace("œ", "oe"))
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in t if unicodedata.category(c) != "Mn")).strip()


def finir(son, sr, chemin):
    """Coupe les silences, chaleur légère, volume égal partout, puis MP3 mono."""
    filtre = (f"asetrate={round(sr * BANDE)},aresample={sr},"
              "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,"
              "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,"
              "highpass=f=70,equalizer=f=180:t=q:w=0.9:g=2,equalizer=f=6500:t=q:w=1.2:g=-2.5,"
              "loudnorm=I=-18:TP=-2:LRA=7,aresample=24000")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", filtre,
                    "-ac", "1", "-b:a", "40k", "-map_metadata", "-1", str(chemin)], input=son.astype(np.float32).tobytes(), check=True)


def ecoute(chemin):
    """Le MP3 tel que l'entend le logiciel de dictée : 16 kHz, mono."""
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(chemin), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32)


def main():
    modeles, seules = Path(sys.argv[1]), set(sys.argv[2:])
    from faster_whisper import WhisperModel
    from kokoro_onnx import Kokoro
    faites = json.loads(re.search(r"LISTE = (\{.*\});", LISTE.read_text(encoding="utf-8"), re.S).group(1)) if LISTE.exists() else {}
    tout = repliques()
    faites = {r["cle"]: r["h"] for r in tout if faites.get(r["cle"]) == r["h"] and (SORTIE / f"{r['cle']}.mp3").exists()}
    a_faire = [r for r in tout if r["cle"] in seules or (not seules and r["cle"] not in faites)]
    print(f"{len(tout)} répliques, {len(a_faire)} à enregistrer", flush=True)
    voix, oreille = Kokoro(str(modeles / "kokoro-v1.0.onnx"), str(modeles / "voices-v1.0.bin")), WhisperModel("small", device="cpu", compute_type="int8")
    SORTIE.mkdir(exist_ok=True)
    for i, r in enumerate(a_faire):
        dit = r["texte"]
        for a, b in PRONONCE.items():
            dit = dit.replace(a, b)
        mieux = (-1, None, "")
        for v in VITESSES:
            son, sr = parler(voix, dit, v)
            chemin = SORTIE / f"{r['cle']}.essai.mp3"
            finir(son, sr, chemin)
            entendu = " ".join(s.text for s in oreille.transcribe(ecoute(chemin), language="fr", beam_size=3)[0])
            note = difflib.SequenceMatcher(None, simple(r["texte"]).replace(" ", ""), simple(entendu).replace(" ", "")).ratio()
            if note > mieux[0]:
                mieux = (note, chemin.read_bytes(), entendu)
            chemin.unlink()
            if note >= 0.93:
                break
        (SORTIE / f"{r['cle']}.mp3").write_bytes(mieux[1])
        faites[r["cle"]] = r["h"]
        print(f"{i + 1:3d} {mieux[0]:.2f} {r['cle']:16s} {r['texte']}" + ("" if mieux[0] >= 0.93 else f"   <- entendu : {mieux[2].strip()}"), flush=True)
        if i % 10 == 9 or i == len(a_faire) - 1:
            LISTE.write_text("// Fabriqué par tools/voix.py : clé de chaque réplique enregistrée et empreinte de son texte.\nexport const LISTE = "
                             + json.dumps({r["cle"]: faites[r["cle"]] for r in tout if r["cle"] in faites}, indent=2) + ";\n", encoding="utf-8")
    for f in SORTIE.glob("*.mp3"):
        if f.stem not in {r["cle"] for r in tout}:
            f.unlink()
    print(f"{sum(f.stat().st_size for f in SORTIE.glob('*.mp3')) / 1e6:.1f} Mo")


if __name__ == "__main__":
    main()
