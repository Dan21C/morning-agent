# codigo/ — Source Scripts / Scripts fuente

[🇨🇴 Español](#español) · [🇺🇸 English](#english)

---

## Español

Scripts del agente. Requieren Node 18+ y Python 3.8+. No tienen dependencias externas de npm — solo APIs nativas de Node y biblioteca estándar de Python.

### `tts-morning.js`

Convierte el brief del día a audio MP3 usando la API REST de ElevenLabs, sin ninguna dependencia externa (solo Node 18+ nativo).

**Flujo:**
1. Calcula la fecha de hoy (`YYYY-MM-DD`)
2. Busca `../diario/resumen-matutino-FECHA.html`
3. Extrae el texto del `<div id="tts-content">` — narración natural redactada por Claude
4. Recorta el texto a `MAX_CHARS` para no superar el cupo mensual gratuito
5. Llama a `POST /v1/text-to-speech/{voice_id}` en la API de ElevenLabs
6. Guarda el resultado como `../diario/resumen-matutino-FECHA.mp3`

**Ejecución manual:**
```bash
cd codigo
node tts-morning.js
# o bien:
npm run tts
```

**Variables configurables:**

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `VOICE_ID` | `pNInz6obpgDQGcFmaJgB` | Adam — voz en español natural. Ver otras en elevenlabs.io/voice-library |
| `MODEL` | `eleven_multilingual_v2` | Modelo multilingüe, excelente en español |
| `MAX_CHARS` | `450` | Límite diario de caracteres (ver tabla en README principal) |

**Parámetros de voz:**

| Parámetro | Valor | Efecto |
|---|---|---|
| `stability` | 0.4 | Variación emocional — más bajo = más expresivo |
| `similarity_boost` | 0.8 | Fidelidad a la voz original del modelo |
| `style` | 0.2 | Énfasis de estilo — bajo para narración natural |

**API key:** se lee del archivo `../.env` → variable `ELEVENLABS_API_KEY`.

---

### `abrir_resumen.py`

Abre el HTML del día en Microsoft Edge en modo app (sin barra de direcciones ni pestañas), posicionado como panel lateral derecho.

**Flujo:**
1. Calcula la fecha de hoy con `datetime.date.today()`
2. Construye la ruta `../diario/resumen-matutino-FECHA.html`
3. Busca el ejecutable de Edge en las rutas estándar de Windows
4. Lanza Edge con `--app=file:///...` y parámetros de ventana

**Parámetros de ventana:**

| Variable | Valor | Descripción |
|---|---|---|
| `ANCHO` | 460 px | Ancho de la ventana |
| `ALTO` | 1020 px | Alto de la ventana |
| `POS_X` | 1450 px | Posición horizontal (pantalla 1920 px → esquina derecha) |
| `POS_Y` | 30 px | Margen desde la parte superior |

Para pantallas de otro ancho: `POS_X = TU_ANCHO - ANCHO - 10`

**Fallback:** si Edge no se encuentra, abre con el navegador predeterminado del sistema.

---

### `package.json`

Configura el proyecto de Node.js. El campo `"type": "module"` es obligatorio para usar `import`/`export` ESM. No hay dependencias de npm — Node 18+ provee todo lo necesario nativamente.

---

### Prompt de la tarea de Claude

La tarea programada en Claude Cowork usa este prompt (ajústalo según tus necesidades):

```
/morning
Language: Spanish
Role: Ingeniero/a de software

Genera el resumen matutino en español. Revisa calendario, Gmail y ClickUp
(clickup_resolve_assignees "me" → clickup_filter_tasks). Tareas abiertas →
"Necesita tu atención". Tareas cerradas recientemente → "Resuelto".

Incluye en el HTML:
1. <div id="tts-content"> con narración de máximo 450 caracteres (límite free tier ElevenLabs)
2. Reproductor de audio apuntando a ./resumen-matutino-FECHA.mp3 con autoplay

Guarda en: C:\Users\[tu-usuario]\[tu-ruta]\diario\resumen-matutino-FECHA.html
```

---

## English

Agent scripts. Require Node 18+ and Python 3.8+. No external npm dependencies — only Node native APIs and Python standard library.

### `tts-morning.js`

Converts the daily brief to an MP3 using the ElevenLabs REST API, with no external dependencies (native Node 18+ only).

**Flow:**
1. Calculates today's date (`YYYY-MM-DD`)
2. Finds `../diario/resumen-matutino-DATE.html`
3. Extracts text from `<div id="tts-content">` — natural narration written by Claude
4. Trims text to `MAX_CHARS` to stay within the free monthly quota
5. Calls `POST /v1/text-to-speech/{voice_id}` on the ElevenLabs API
6. Saves the result as `../diario/resumen-matutino-DATE.mp3`

**Manual run:**
```bash
cd codigo
node tts-morning.js
# or:
npm run tts
```

**Configurable variables:**

| Variable | Default | Description |
|---|---|---|
| `VOICE_ID` | `pNInz6obpgDQGcFmaJgB` | Adam — natural Spanish voice. Browse others at elevenlabs.io/voice-library |
| `MODEL` | `eleven_multilingual_v2` | Multilingual model, excellent in Spanish |
| `MAX_CHARS` | `450` | Daily character cap (see table in main README) |

**Voice settings:**

| Parameter | Value | Effect |
|---|---|---|
| `stability` | 0.4 | Emotional variation — lower = more expressive |
| `similarity_boost` | 0.8 | Fidelity to the original voice model |
| `style` | 0.2 | Style emphasis — low for natural narration |

**API key:** read from `../.env` → `ELEVENLABS_API_KEY`.

---

### `abrir_resumen.py`

Opens today's HTML in Microsoft Edge in app mode (no address bar, no tabs), positioned as a right-side slim panel.

**Flow:**
1. Gets today's date via `datetime.date.today()`
2. Builds the path `../diario/resumen-matutino-DATE.html`
3. Looks for the Edge executable in standard Windows install paths
4. Launches Edge with `--app=file:///...` and window parameters

**Window parameters:**

| Variable | Value | Description |
|---|---|---|
| `ANCHO` | 460 px | Window width |
| `ALTO` | 1020 px | Window height |
| `POS_X` | 1450 px | Horizontal position (1920 px screen → right edge) |
| `POS_Y` | 30 px | Top margin |

For different screen widths: `POS_X = YOUR_WIDTH - ANCHO - 10`

**Fallback:** if Edge is not found, opens with the system's default browser.

---

### `package.json`

Configures the Node.js project. The `"type": "module"` field is required for ESM `import`/`export`. No npm dependencies — Node 18+ provides everything natively.

---

### Claude scheduled task prompt

The Claude Cowork scheduled task uses this prompt (adjust paths and preferences as needed):

```
/morning
Language: Spanish
Role: Software Engineer

Generate the morning brief in Spanish. Check calendar, Gmail and ClickUp
(clickup_resolve_assignees "me" → clickup_filter_tasks). Open tasks →
"Needs attention". Recently closed → "Resolved".

Include in the HTML:
1. <div id="tts-content"> with a narration of max 450 characters (ElevenLabs free tier limit)
2. Audio player pointing to ./resumen-matutino-DATE.mp3 with autoplay

Save to: C:\Users\[your-user]\[your-path]\diario\resumen-matutino-DATE.html
```
