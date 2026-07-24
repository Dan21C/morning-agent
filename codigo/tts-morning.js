/**
 * tts-morning.js
 *
 * ES: Convierte el resumen matutino del día a audio MP3 usando la API de ElevenLabs.
 *     Sin dependencias externas — requiere únicamente Node 18+ (fetch nativo).
 *
 * EN: Converts the daily morning brief to an MP3 using the ElevenLabs API.
 *     No external dependencies — requires only Node 18+ (native fetch).
 *
 * Flow / Flujo:
 *   1. ES: Calcula la fecha de hoy (YYYY-MM-DD)
 *      EN: Calculates today's date (YYYY-MM-DD)
 *   2. ES: Lee ../diario/resumen-matutino-FECHA.html
 *      EN: Reads ../diario/resumen-matutino-DATE.html
 *   3. ES: Extrae el texto de <div id="tts-content"> (narración escrita por Claude)
 *      EN: Extracts text from <div id="tts-content"> (narration written by Claude)
 *   4. ES: Recorta a MAX_CHARS para respetar el cupo mensual gratuito
 *      EN: Trims to MAX_CHARS to stay within the free monthly quota
 *   5. ES: Llama a ElevenLabs POST /v1/text-to-speech/{voice_id}
 *      EN: Calls ElevenLabs POST /v1/text-to-speech/{voice_id}
 *   6. ES: Guarda el MP3 en ../diario/resumen-matutino-FECHA.mp3
 *      EN: Saves the MP3 to ../diario/resumen-matutino-DATE.mp3
 *
 * Usage / Uso:
 *   cd codigo && node tts-morning.js
 *   npm run tts
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

// __dirname no existe en ESM; se reconstruye desde import.meta.url
const __dirname  = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR   = resolve(__dirname, "..");          // resumen-matutino/
const DIARIO_DIR = resolve(ROOT_DIR, "diario");       // resumen-matutino/diario/

// Crea la carpeta diario/ si no existe (primera ejecución)
if (!existsSync(DIARIO_DIR)) mkdirSync(DIARIO_DIR, { recursive: true });

// ── .env ──────────────────────────────────────────────────────────
function loadEnv() {
  const envPath = resolve(ROOT_DIR, ".env");
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, "utf-8").split("\n")) {
      const [k, ...v] = line.split("=");
      if (k && v.length) process.env[k.trim()] = v.join("=").trim();
    }
  }
}
loadEnv();

const API_KEY = process.env.ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error("❌  Falta ELEVENLABS_API_KEY en .env");
  process.exit(1);
}

// ── Fecha de hoy ──────────────────────────────────────────────────
function hoy() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const FECHA   = hoy();
const HTML_IN = resolve(DIARIO_DIR, `resumen-matutino-${FECHA}.html`);
const MP3_OUT = resolve(DIARIO_DIR, `resumen-matutino-${FECHA}.mp3`);

// ── Extraer texto del div#tts-content ─────────────────────────────
function extraerTexto(htmlPath) {
  if (!existsSync(htmlPath)) {
    console.error(`❌  No se encontró el HTML de hoy: ${htmlPath}`);
    process.exit(1);
  }
  const html = readFileSync(htmlPath, "utf-8");

  // Buscar el div#tts-content
  const match = html.match(/<div[^>]*id=["']tts-content["'][^>]*>([\s\S]*?)<\/div>/i);
  if (match) {
    return match[1]
      .replace(/<[^>]+>/g, " ")
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
      .replace(/\s+/g, " ").trim();
  }

  // Fallback: extraer todo el texto visible del HTML
  console.warn("⚠️  No se encontró #tts-content. Extrayendo texto general...");
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ").replace(/&#39;/g, "'")
    .replace(/\s+/g, " ").trim()
    .slice(0, 4500); // límite seguro para ElevenLabs free tier
}

// ── ElevenLabs TTS ────────────────────────────────────────────────
// Para cambiar la voz, obtén un Voice ID en elevenlabs.io/voice-library
const VOICE_ID = "pNInz6obpgDQGcFmaJgB"; // Adam — español natural
const MODEL    = "eleven_multilingual_v2"; // Soporta español sin acento extranjero

/**
 * Límite de caracteres por día para el plan gratuito de ElevenLabs.
 *
 * Plan gratuito: 10 000 caracteres / mes
 * Días hábiles estimados por mes: 22
 *
 * Cálculo de cobertura según MAX_CHARS:
 *
 *   MAX_CHARS │ Audio aprox. │ Días cubiertos/mes │ ¿Cubre el mes?
 *   ──────────┼──────────────┼────────────────────┼───────────────
 *       450   │  ~35 seg     │        22           │  ✅ Sí (justo)
 *       600   │  ~45 seg     │        16           │  ⚠️  75 %
 *       800   │  ~60 seg     │        12           │  ❌  55 %
 *       989   │  ~75 seg     │        10           │  ❌  45 %
 *
 * Con MAX_CHARS = 450 y 22 días hábiles: 450 × 22 = 9 900 chars/mes → dentro del límite.
 * Ajusta este valor si tienes un plan de pago (Starter: 30 000 chars/mes).
 */
const MAX_CHARS = 450;

async function main() {
  let texto = extraerTexto(HTML_IN);

  // Aplicar límite diario de caracteres para no quemar el cupo mensual
  if (texto.length > MAX_CHARS) {
    console.warn(`⚠️  Texto recortado: ${texto.length} → ${MAX_CHARS} chars (ajusta MAX_CHARS si tienes plan de pago)`);
    // Cortar en el último espacio antes del límite para no partir palabras
    texto = texto.slice(0, MAX_CHARS).replace(/\s\S+$/, "");
  }

  console.log(`🎙  Generando audio (${texto.length} chars) desde: ${HTML_IN}`);

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": API_KEY,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: texto,
        model_id: MODEL,
        output_format: "mp3_44100_128",  // Calidad estéreo 128kbps — buen balance tamaño/calidad
        voice_settings: {
          stability: 0.4,         // 0 = más expresivo, 1 = más estable/monótono
          similarity_boost: 0.8,  // Fidelidad a la voz original del modelo
          style: 0.2,             // Énfasis de estilo (bajo para narración natural)
        },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    console.error(`❌  ElevenLabs error ${res.status}:`, err);
    process.exit(1);
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  writeFileSync(MP3_OUT, buffer);
  console.log(`✅  Audio guardado en: ${MP3_OUT}`);
}

main().catch(e => {
  console.error("❌  Error:", e.message);
  process.exit(1);
});
