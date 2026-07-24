# ejecutables/ — Windows Launchers / Lanzadores de Windows

[🇨🇴 Español](#español) · [🇺🇸 English](#english)

---

## Español

Scripts `.bat` para Windows. Se ejecutan automáticamente vía el Programador de tareas a las 8:10 AM, o manualmente con doble clic.

### `resumen-matutino.bat`

Orquestador principal del flujo diario. Lo ejecuta Windows automáticamente a las 8:10 AM (10 minutos después de que Claude genera el HTML).

**Pasos:**

| Paso | Acción |
|---|---|
| Obtiene fechas | Calcula `HOY` y `AYER` en formato `YYYY-MM-DD` via PowerShell |
| [prep] Limpieza | Borra `diario/resumen-matutino-AYER.html` y `.mp3` |
| Verificación | Comprueba que existe `diario/resumen-matutino-HOY.html` |
| [1/2] Audio | `node tts-morning.js` → genera el MP3 del día |
| [2/2] Visualización | `python abrir_resumen.py` → abre Edge con el HTML |

Si el HTML no existe (la tarea de Claude falló), el bat muestra un error y se detiene sin borrar nada.

**Ejecución manual:** doble clic sobre el archivo. La consola muestra el progreso en tiempo real.

---

### `registrar-tarea-windows.bat`

Setup único. Registra `resumen-matutino.bat` en el Programador de tareas de Windows.

**Ejecutar una sola vez** con clic derecho → **Ejecutar como administrador**.

**Tarea que crea:**

| Campo | Valor |
|---|---|
| Nombre | Resumen Matutino - Audio y Vista |
| Programa | `cmd.exe /c "resumen-matutino.bat"` |
| Horario | Lunes a viernes, 8:10 AM |
| Límite de ejecución | 5 minutos |
| Ejecutar si no corrió a tiempo | Sí |
| Nivel de privilegio | Elevado (RunLevel Highest) |

**Verificar:** Programador de tareas (`taskschd.msc`) → Biblioteca → "Resumen Matutino - Audio y Vista"

**Cambiar el horario:** Programador de tareas → clic derecho sobre la tarea → Propiedades → Desencadenadores. Mantén ~10 minutos de margen después de la tarea de Claude.

---

## English

`.bat` scripts for Windows. Run automatically via Task Scheduler at 8:10 AM, or manually by double-clicking.

### `resumen-matutino.bat`

Main orchestrator for the daily flow. Windows runs it automatically at 8:10 AM (10 minutes after Claude generates the HTML).

**Steps:**

| Step | Action |
|---|---|
| Get dates | Calculates `TODAY` and `YESTERDAY` as `YYYY-MM-DD` via PowerShell |
| [prep] Cleanup | Deletes `diario/resumen-matutino-YESTERDAY.html` and `.mp3` |
| Verification | Checks that `diario/resumen-matutino-TODAY.html` exists |
| [1/2] Audio | `node tts-morning.js` → generates today's MP3 |
| [2/2] Display | `python abrir_resumen.py` → opens Edge with the HTML |

If the HTML doesn't exist (Claude's task failed), the bat shows an error and stops without deleting anything.

**Manual run:** double-click the file. The console shows live progress.

---

### `registrar-tarea-windows.bat`

One-time setup. Registers `resumen-matutino.bat` in the Windows Task Scheduler.

**Run once only** with right-click → **Run as administrator**.

**Task it creates:**

| Field | Value |
|---|---|
| Name | Resumen Matutino - Audio y Vista |
| Program | `cmd.exe /c "resumen-matutino.bat"` |
| Schedule | Monday–Friday, 8:10 AM |
| Execution time limit | 5 minutes |
| Run if missed | Yes |
| Privilege level | Highest (RunLevel Highest) |

**Verify:** Task Scheduler (`taskschd.msc`) → Task Scheduler Library → "Resumen Matutino - Audio y Vista"

**Change the schedule:** Task Scheduler → right-click the task → Properties → Triggers. Keep ~10 minutes of margin after Claude's task.
