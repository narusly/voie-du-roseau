@echo off
rem Lance l'appli sur ce PC (Python necessaire). Fermer cette fenetre pour arreter.
cd /d "%~dp0"
start "" http://localhost:8790/
python -m http.server 8790 --bind 127.0.0.1
