"""
abrir_resumen.py

ES: Abre el resumen matutino del día en Microsoft Edge como ventana delgada
    posicionada al lado derecho de la pantalla (modo app, sin tabs ni barra de URL).
    Busca el archivo con la fecha de hoy: resumen-matutino-YYYY-MM-DD.html

EN: Opens today's morning brief in Microsoft Edge as a slim app-mode window
    positioned on the right side of the screen (no tabs, no address bar).
    Looks for the file with today's date: resumen-matutino-YYYY-MM-DD.html
"""

import subprocess
import os
import sys
from datetime import date

# ── Rutas ────────────────────────────────────────────────────────
BASE_DIR  = os.path.dirname(os.path.abspath(__file__))           # codigo/
ROOT_DIR  = os.path.dirname(BASE_DIR)                            # resumen-matutino/
DIARIO    = os.path.join(ROOT_DIR, "diario")

FECHA     = date.today().strftime("%Y-%m-%d")
HTML_FILE = os.path.join(DIARIO, f"resumen-matutino-{FECHA}.html")
HTML_URL  = "file:///" + HTML_FILE.replace("\\", "/")

if not os.path.exists(HTML_FILE):
    print(f"⚠️  No se encontró: {HTML_FILE}")
    print("   Asegúrate de que la tarea programada generó el HTML de hoy.")
    sys.exit(1)

# ── Dimensiones — ventana delgada al lado derecho ────────────────
ANCHO  = 460
ALTO   = 1020
POS_X  = 1920 - ANCHO - 10
POS_Y  = 30

# ── Rutas posibles de Edge ───────────────────────────────────────
EDGE_PATHS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]

edge = next((p for p in EDGE_PATHS if os.path.exists(p)), None)
if not edge:
    print("Edge no encontrado. Abriendo con navegador predeterminado...")
    import webbrowser
    webbrowser.open(HTML_URL)
    sys.exit(0)

# ── Abrir en modo app ────────────────────────────────────────────
args = [
    edge,
    f"--app={HTML_URL}",
    f"--window-size={ANCHO},{ALTO}",
    f"--window-position={POS_X},{POS_Y}",
    "--no-first-run",
    "--no-default-browser-check",
]

print(f"✅  Abriendo resumen-matutino-{FECHA}.html en Edge ({ANCHO}x{ALTO} px)...")
subprocess.Popen(args)
