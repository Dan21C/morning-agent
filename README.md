# morning-agent-matutino

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Python](https://img.shields.io/badge/Python-3.8+-3776AB?logo=python&logoColor=white)](https://python.org)
[![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white)](https://www.microsoft.com/windows)
[![Powered by Claude](https://img.shields.io/badge/Powered%20by-Claude%20Cowork-orange)](https://claude.ai)
[![TTS](https://img.shields.io/badge/TTS-ElevenLabs-black)](https://elevenlabs.io)

[🇨🇴 Español](#español) · [🇺🇸 English](#english)

---

<!-- SCREENSHOT
     Agrega aquí una captura del panel en Edge una vez que corra por primera vez.
     Sugerencia: toma la captura mañana a las 8:10 AM cuando abra automáticamente,
     súbela a la carpeta del repo (ej. assets/preview.png) y reemplaza este bloque por:

     ![Morning Agent preview](assets/preview.png)
-->

---

## Español

Agente autónomo que corre cada día hábil a las 8 AM — consulta Google Calendar, Gmail y ClickUp, redacta un resumen priorizado del día y lo presenta como un panel lateral en Edge con narración de voz generada por IA.

> **Requisito base:** este agente funciona sobre **Claude Cowork** (aplicación de escritorio de Anthropic). La inteligencia, la recopilación de datos y la generación del HTML corren dentro de Claude mediante una tarea programada. Las conexiones con Google Calendar, Gmail y ClickUp se configuran una sola vez desde Claude Cowork → Conectores. Sin suscripción activa de Claude y sin esas conexiones habilitadas, el agente no genera el brief.

### ¿Qué hace?

Cada mañana de lunes a viernes, de forma completamente automática:

1. **8:00 AM — Claude** consulta Google Calendar, Gmail y ClickUp, redacta el resumen del día y guarda un archivo HTML con fecha en `diario/`.
2. **8:10 AM — Windows** lanza `resumen-matutino.bat`, que elimina los archivos del día anterior, convierte el texto del HTML a audio MP3 con ElevenLabs TTS, y abre el HTML en una ventana delgada de Edge al lado derecho de la pantalla.
3. **Al abrir**, el HTML reproduce el audio automáticamente. El usuario puede pausar, reanudar y navegar la barra de progreso sin salir de la página.

### Arquitectura

```
morning-agent-matutino/
│
├── .env                          # API key de ElevenLabs (no compartir)
├── .env.example                  # Plantilla de variables de entorno
│
├── codigo/                       # Scripts fuente
│   ├── tts-morning.js            # Lee el HTML de hoy → genera MP3 via ElevenLabs
│   ├── abrir_resumen.py          # Abre Edge en modo app, ventana lateral derecha
│   └── package.json              # Declara módulos ESM (type: module)
│
├── ejecutables/                  # Lanzadores de Windows
│   ├── resumen-matutino.bat      # Orquestador principal (limpia → audio → abre Edge)
│   └── registrar-tarea-windows.bat  # Setup único: registra la tarea en el Programador
│
└── diario/                       # Archivos efímeros (se limpian solos cada día)
    ├── ejemplo.html              # HTML de ejemplo incluido en el repo
    ├── resumen-matutino-YYYY-MM-DD.html   # Brief visual del día (ignorado por git)
    └── resumen-matutino-YYYY-MM-DD.mp3   # Narración de voz del día (ignorado por git)
```

### Prerrequisitos

| Herramienta | Versión mínima | Notas |
|---|---|---|
| **Claude Cowork** | Suscripción activa | Genera el HTML cada mañana vía tarea programada |
| **Conectores en Claude** | Google Calendar, Gmail, ClickUp | Se configuran en Claude Cowork → Conectores |
| Node.js | 18+ | Para `fetch` nativo y módulos ESM |
| Python | 3.8+ | Para `abrir_resumen.py` |
| Microsoft Edge | Cualquiera reciente | Modo `--app` para ventana sin chrome |
| ElevenLabs | Cuenta gratuita | 10 000 caracteres/mes incluidos |

### Configuración inicial

**1. Clonar el repositorio**
```bash
git clone https://github.com/tu-usuario/morning-agent-matutino.git
cd morning-agent-matutino
```

**2. Crear el archivo `.env`**
```bash
cp .env.example .env
# Edita .env y pega tu API key de elevenlabs.io
```

**3. Configurar la tarea de Claude**

En Claude Cowork, crea una tarea programada (lunes a viernes, 8:00 AM) con el prompt del archivo `codigo/README.md`.

**4. Registrar la tarea de Windows**

Clic derecho → Ejecutar como administrador sobre `ejecutables\registrar-tarea-windows.bat`.

### Flujo diario

```
08:00 AM  →  Claude (tarea programada)
              ├─ Consulta Google Calendar, Gmail, ClickUp
              └─ Guarda diario/resumen-matutino-HOY.html

08:10 AM  →  Windows (Programador de tareas)
              ├─ Borra archivos de AYER
              ├─ node tts-morning.js → genera MP3 desde #tts-content
              └─ python abrir_resumen.py → abre Edge (460×1020px, derecha)

Al abrir  →  Autoplay del MP3 + reproductor con play/pause y barra de progreso
```

### Límites y costos de ElevenLabs (plan gratuito)

El plan gratuito incluye **10 000 caracteres por mes**. El script limita la narración diaria con la constante `MAX_CHARS` en `codigo/tts-morning.js`.

| `MAX_CHARS` | Audio aprox. | Chars/mes (×22 días) | ¿Cubre el mes? |
|:-----------:|:------------:|:--------------------:|:--------------:|
| **450** (por defecto) | ~35 seg | 9 900 | ✅ Sí |
| 600 | ~45 seg | 13 200 | ⚠️ 16 días |
| 800 | ~60 seg | 17 600 | ❌ 12 días |

> Para audios más largos, el plan **Starter ($5 USD/mes, 30 000 chars)** permite `MAX_CHARS ≈ 1 360` cubriendo el mes completo con ~100 segundos de audio.

### Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| No aparece el HTML en `diario/` | Tarea de Claude no corrió | Claude Cowork → "Resumen matutino" → Run now |
| `node: command not found` | Node.js no está en el PATH | Reinstala Node.js marcando "Add to PATH" |
| Error 401 de ElevenLabs | API key incorrecta | Verifica `.env` → regenera en elevenlabs.io |
| Edge no abre en ventana delgada | Ruta de Edge incorrecta | Edita `EDGE_PATHS` en `abrir_resumen.py` |
| Audio no suena al abrir | Política de autoplay del navegador | Clic en el botón play del reproductor |
| Tarea de Windows no aparece | No se ejecutó como administrador | Vuelve a ejecutar `registrar-tarea-windows.bat` como admin |

### Seguridad

- El archivo `.env` contiene tu API key. Está en `.gitignore` — nunca se sube al repo.
- Los archivos de `diario/` con fecha están en `.gitignore`. Solo `ejemplo.html` se trackea.
- La tarea de Windows corre con `RunLevel Highest` para que Edge se posicione correctamente.

---

## English

Autonomous AI agent that runs every weekday at 8 AM — queries Google Calendar, Gmail & ClickUp, writes a prioritized daily brief, and delivers it as a narrated Edge sidebar with AI-generated voice.

> **Core requirement:** this agent runs on **Claude Cowork** (Anthropic's desktop app). The intelligence, data gathering, and HTML generation all happen inside Claude via a scheduled task. Connections to Google Calendar, Gmail, and ClickUp are set up once in Claude Cowork → Connectors. Without an active Claude subscription and those connectors enabled, the agent cannot produce the brief.

### What it does

Every weekday morning, fully automatically:

1. **8:00 AM — Claude** queries Google Calendar, Gmail, and ClickUp, writes the day's summary, and saves a date-stamped HTML file to `diario/`.
2. **8:10 AM — Windows** launches `resumen-matutino.bat`, which deletes yesterday's files, converts the HTML text to an MP3 via ElevenLabs TTS, and opens the HTML as a slim Edge panel on the right side of the screen.
3. **On open**, the HTML autoplays the audio. The user can pause, resume, and scrub the progress bar without leaving the page.

### Architecture

```
morning-agent-matutino/
│
├── .env                          # ElevenLabs API key (never commit)
├── .env.example                  # Environment variable template
│
├── codigo/                       # Source scripts
│   ├── tts-morning.js            # Reads today's HTML → generates MP3 via ElevenLabs
│   ├── abrir_resumen.py          # Opens Edge in app mode, right-side slim panel
│   └── package.json              # Declares ESM modules (type: module)
│
├── ejecutables/                  # Windows launchers
│   ├── resumen-matutino.bat      # Main orchestrator (clean → audio → open Edge)
│   └── registrar-tarea-windows.bat  # One-time setup: registers task in Task Scheduler
│
└── diario/                       # Ephemeral files (auto-cleaned daily)
    ├── ejemplo.html              # Example HTML file included in the repo
    ├── resumen-matutino-YYYY-MM-DD.html   # Daily visual brief (git-ignored)
    └── resumen-matutino-YYYY-MM-DD.mp3   # Daily voice narration (git-ignored)
```

### Prerequisites

| Tool | Min. version | Notes |
|---|---|---|
| **Claude Cowork** | Active subscription | Generates the HTML every morning via scheduled task |
| **Claude Connectors** | Google Calendar, Gmail, ClickUp | Set up once in Claude Cowork → Connectors |
| Node.js | 18+ | For native `fetch` and ESM modules |
| Python | 3.8+ | For `abrir_resumen.py` |
| Microsoft Edge | Any recent version | `--app` mode for chrome-less window |
| ElevenLabs | Free account | 10,000 characters/month included |

### Setup

**1. Clone the repository**
```bash
git clone https://github.com/your-username/morning-agent-matutino.git
cd morning-agent-matutino
```

**2. Create the `.env` file**
```bash
cp .env.example .env
# Edit .env and paste your API key from elevenlabs.io
```

**3. Set up the Claude scheduled task**

In Claude Cowork, create a scheduled task (Monday–Friday, 8:00 AM) with the prompt from `codigo/README.md`.

**4. Register the Windows task**

Right-click → Run as administrator on `ejecutables\registrar-tarea-windows.bat`.

### Daily flow

```
08:00 AM  →  Claude (scheduled task)
              ├─ Queries Google Calendar, Gmail, ClickUp
              └─ Saves diario/resumen-matutino-TODAY.html

08:10 AM  →  Windows (Task Scheduler)
              ├─ Deletes YESTERDAY's files
              ├─ node tts-morning.js → generates MP3 from #tts-content
              └─ python abrir_resumen.py → opens Edge (460×1020px, right side)

On open   →  MP3 autoplays + player with play/pause and progress bar
```

### ElevenLabs character limits (free plan)

The free plan includes **10,000 characters per month**. The script caps the daily narration with the `MAX_CHARS` constant in `codigo/tts-morning.js`.

| `MAX_CHARS` | Audio approx. | Chars/month (×22 days) | Full month? |
|:-----------:|:-------------:|:----------------------:|:-----------:|
| **450** (default) | ~35 sec | 9,900 | ✅ Yes |
| 600 | ~45 sec | 13,200 | ⚠️ 16 days |
| 800 | ~60 sec | 17,600 | ❌ 12 days |

> For longer audio, the **Starter plan ($5 USD/month, 30,000 chars)** allows `MAX_CHARS ≈ 1,360` covering the full month with ~100-second narrations.

### Security

- `.env` contains your API key. It's in `.gitignore` — it never gets pushed.
- Date-stamped files in `diario/` are git-ignored. Only `ejemplo.html` is tracked.
- The Windows task runs with `RunLevel Highest` so Edge positions correctly.
