# diario/ — Daily Output / Archivos del día

[🇨🇴 Español](#español) · [🇺🇸 English](#english)

---

## Español

Carpeta de archivos efímeros. Su contenido se renueva automáticamente cada día hábil. Solo `ejemplo.html` está trackeado en git como referencia — los demás archivos están en `.gitignore`.

### Contenido

```
diario/
├── ejemplo.html                           ← HTML de ejemplo (trackeado en git)
├── resumen-matutino-YYYY-MM-DD.html       ← Brief visual del día (ignorado por git)
└── resumen-matutino-YYYY-MM-DD.mp3       ← Narración de voz del día (ignorado por git)
```

### Ciclo de vida

| Hora | Evento |
|---|---|
| 8:00 AM | Claude genera `resumen-matutino-HOY.html` |
| 8:10 AM | El `.bat` borra `resumen-matutino-AYER.html` y `.mp3` |
| 8:10 AM | El `.bat` genera `resumen-matutino-HOY.mp3` |
| Día siguiente 8:10 AM | Se borran los archivos de hoy |

En estado normal siempre habrá exactamente dos archivos activos: el HTML y el MP3 del día actual.

### Estructura interna del HTML

```html
<!-- Banda superior: fecha, titular, terreno SVG, tres actos -->
<div class="top-band">
  <div class="audio-wrap">...</div>   <!-- Reproductor discreto (esquina superior derecha) -->
</div>

<!-- Banda inferior: items de atención y resueltos -->
<div class="bottom-band">...</div>

<!-- Audio del día -->
<audio id="audio" src="./resumen-matutino-YYYY-MM-DD.mp3" preload="auto"></audio>

<!-- Narración en texto para TTS (oculta visualmente, máx. 450 chars) -->
<div id="tts-content" style="display:none">
  Buenos días Daniel. Hoy es ...
</div>
```

El `div#tts-content` es lo que lee `tts-morning.js` para generar el MP3. Está escrito en lenguaje natural por Claude, limitado a 450 caracteres para respetar el cupo gratuito de ElevenLabs.

### Notas

- No edites estos archivos manualmente: se sobreescriben en la siguiente ejecución.
- Si necesitas conservar un resumen específico, cópialo a otra carpeta antes de que pase el día.
- Esta carpeta puede estar vacía el primer día o si Claude no corrió. El `.bat` lo detecta y avisa.

---

## English

Ephemeral output folder. Its contents are renewed automatically every weekday. Only `ejemplo.html` is tracked in git as a reference — all other files are git-ignored.

### Contents

```
diario/
├── ejemplo.html                           ← Example HTML file (tracked in git)
├── resumen-matutino-YYYY-MM-DD.html       ← Daily visual brief (git-ignored)
└── resumen-matutino-YYYY-MM-DD.mp3       ← Daily voice narration (git-ignored)
```

### File lifecycle

| Time | Event |
|---|---|
| 8:00 AM | Claude generates `resumen-matutino-TODAY.html` |
| 8:10 AM | The `.bat` deletes `resumen-matutino-YESTERDAY.html` and `.mp3` |
| 8:10 AM | The `.bat` generates `resumen-matutino-TODAY.mp3` |
| Next day 8:10 AM | Today's files are deleted |

In normal operation there will always be exactly two active files: the HTML and MP3 for the current day.

### HTML internal structure

```html
<!-- Top band: date, headline, SVG terrain, three acts -->
<div class="top-band">
  <div class="audio-wrap">...</div>   <!-- Discreet player (top-right corner) -->
</div>

<!-- Bottom band: needs-attention and resolved items -->
<div class="bottom-band">...</div>

<!-- Today's audio -->
<audio id="audio" src="./resumen-matutino-YYYY-MM-DD.mp3" preload="auto"></audio>

<!-- Text narration for TTS (visually hidden, max 450 chars) -->
<div id="tts-content" style="display:none">
  Buenos días Daniel. Hoy es ...
</div>
```

The `div#tts-content` is what `tts-morning.js` reads to generate the MP3. It's written in natural language by Claude, capped at 450 characters to stay within the ElevenLabs free tier quota.

### Notes

- Don't edit these files manually — they get overwritten on the next run.
- If you need to keep a specific brief, copy it to another folder before the next day.
- This folder may be empty the first day or if Claude's task didn't run. The `.bat` detects this and shows an error.
