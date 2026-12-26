# dsh-voice-plus — Voice Input Plus for DeepSeek Harness

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

A local voice-input plugin for DeepSeek Harness that replaces the built-in speech input: multi-format local models, configurable hotkeys, auto-send on silence, continuous conversation, live captions, hotword boosting, in-app model downloads and uninstall/delete management. The UI is available in **简体中文 / English / 日本語 / 한국어**.

> 中文文档：[README.md](./README.md)

## Features

- **Multilingual UI (i18n)**
  - Complete UI translations for **Simplified Chinese, English, Japanese and Korean** (settings panel, floating HUD, context menu, confirmation dialogs, notices and errors)
  - "System default" auto-detects the browser language; you can also switch manually in **Voice input settings → General → Interface language**. Changes apply immediately and sync across windows
  - Host-provided engine hints, install/uninstall status, download presets/descriptions and error messages are localized as well
- **Appearance & sound customization**
  - 3 microphone icon styles: Classic / Line / Soft (each with matching idle, listening and continuous shapes, also used in the context menu)
  - 4 sound cue themes: Soft / Crisp / Tech / Chime, with volume control and one-click preview
  - 3 audio processing modes: Compatible (echo cancellation + noise suppression + AGC) / Standard (echo cancellation only) / Raw (all off)
- **Low latency & reliability**
  - **Smart early finish**: after a pause, if the live preview already ends with sentence punctuation (. ? !), finish and send ~0.7s earlier; otherwise the configured silence wait applies (can be disabled in VAD settings)
  - Trailing silence trimming (~220 ms tail kept); previews are capped at the last 8 s, throttled to 1.2 s, and aborted on finish/cancel so they never compete with the final request
  - Unified speech-activity gate: silent or ultra-short clips return an empty result immediately, preventing whisper.cpp from hallucinating repeated text for several seconds on short/silent segments
  - whisper.cpp disables temperature fallback and filters repetitive hallucinated transcripts; the model list marks "Recommended / Low accuracy" and offers a one-click switch (or SenseVoice download) when a low-accuracy model is active
  - `faster-whisper` / `FunASR` use a persistent Python worker: the model loads once and later utterances only pay IPC overhead; workers are cleaned up on model switch, memory release, uninstall or shutdown
- **Multi-format local models**
  - `sherpa-onnx-node`: ONNX models (SenseVoice, Whisper-ONNX, Paraformer, Zipformer/Transducer, Moonshine, NeMo CTC…)
  - `whisper.cpp`: GGML / GGUF Whisper models (bundled Windows x64 `whisper-cli.exe` 1.9.6; custom binary path supported in settings on other platforms)
  - `faster-whisper`: CTranslate2 model folders (optional, installable via pip)
  - `FunASR`: PyTorch / ModelScope model folders (optional, installable via pip)
  - Automatic model scanning and format detection, or specify a model file/folder path manually
- **One-click engine install / uninstall**
  - Optional engines (`faster-whisper`, `FunASR`) show an **Install** button when missing; pip runs with the Python bundled with Harness (Aliyun PyPI mirror first, automatic fallback to the default index), streams output live and can be cancelled
  - Installed optional engines show an **Uninstall** button with a confirmation dialog (`pip uninstall -y`); built-in engines (Sherpa-ONNX, whisper.cpp) cannot be uninstalled
- **DeepSeek official cloud recognition (`deepseek-asr`)**
  - Besides local models, select **DeepSeek ASR** in Models → Engine to use DeepSeek's official `/v1/tools/asr` service; it reuses Harness DeepSeek authentication (DeepSeek account sign-in first, then DeepSeek API key) with no local model or extra download
  - The UI clearly states that audio is uploaded to the official cloud service; live caption previews are disabled to save quota and local model selectors are disabled in this mode. Speech gating, silence trimming, smart early finish, text post-processing (vocabulary correction / replacements) and history still apply
  - Clips must be ≤ 120 s and ≤ 8 MiB (always true within default segmentation); sign-in required, invalid API key, exhausted quota, rate limit, timeout and service errors all have localized messages; readiness refreshes when credentials change
  - `auto` still prefers available local models and only falls back to the official service when no local model is available and official recognition is ready
- **Installed model management / deletion**
  - All detected local models are listed with name, engine/format, size, path and an "Active" badge
  - **Delete** removes the model file or folder after a confirmation dialog showing the exact path and size; deleting the active model falls back to another available model or `auto`
  - Safety: model root folders themselves, models outside plugin-managed roots, and paths containing other models cannot be deleted
- **Model downloads (Hugging Face / hf-mirror)**
  - Download source: `hf-mirror.com` (default, China mirror) or `huggingface.co`
  - Presets: SenseVoice Small, Paraformer Chinese, Whisper Tiny ONNX, Whisper GGML Tiny / Base / Small / Large-v3-Turbo
  - **Any public Hugging Face repository**: enter `owner/repo` or a model page URL (including `.../blob/main/<file>` links), list files, pick what to download; the plugin suggests files needed for ONNX / CTranslate2 / FunASR models
  - Live progress, size and speed; cancellable; failed/cancelled downloads clean up temp files
- **Configurable hotkeys**
  - Push to talk (`Ctrl + Shift + Space`), start/stop listening (`Ctrl + Alt + Space`), toggle continuous listening (`Ctrl + Alt + C`), cancel current recording (`Esc`)
  - Visual capture in settings with conflict detection and clearing; optional Windows global hotkeys (observe key state only, never block other apps)
- **Auto-send after speech**
  - Adaptive-noise-floor VAD detects speech and finalizes after a configurable silence timeout
  - Auto-send by default; can be disabled to only insert into the draft (at cursor / append / replace)
  - Existing draft text and attachments are preserved when auto-sending
- **Icon-only microphone button**
  - Idle → click: accent-colored active icon (single-shot listening)
  - Click again while listening: overlapping double-mic icon with glow (continuous listening)
  - Click again: stop listening
  - Right-click the microphone for a menu to switch states (idle / listen once / continuous) or open settings
  - Floating HUD shows status, level meter, live captions, silence countdown and cancel hint
- **Continuous listening / conversation**
  - Automatically segments, transcribes and sends each utterance, then keeps listening
  - Pauses while the assistant replies (optional) and resumes afterwards
- **Custom vocabulary (hotword boosting)**
  - Up to 200 terms (one per line) used as decoding prompts for Whisper (whisper.cpp prompt), faster-whisper (hotwords) and FunASR (hotword)
  - Fuzzy correction in all engines: Latin/digit terms ignore case and spacing (e.g. a vocabulary term `Machine Learning` canonicalizes `machine learning`); Chinese terms with 4+ characters tolerate one misrecognized character
- **Transcript history & export**
  - Toggle history recording in the **History** tab: when off, new transcripts are not saved; existing entries stay until cleared
  - History is persisted to `history.json` in the local data folder and synced across windows/restarts
  - Retention policies: by item count / by days / count + days (default 200 items, 30 days) / keep forever; entries outside the policy are pruned automatically when saved or when settings change
  - Grouped by session (current session badge), with search, per-item copy/delete and clear-all (confirmation dialog)
  - Export a single session as Markdown, export the current session, or export all history as Markdown / JSON
- **Tabbed settings panel**
  - Settings are organized into 4 tabs: **General** (interface language, appearance & sounds, microphone), **Models** (engine & model, download models, custom model), **Voice** (hotkeys, speech & sending, VAD, text post-processing), **History** (history toggle, retention, search, export, clear)
  - The tab bar stays fixed at the top, switching scrolls to the top, the History tab shows an entry-count badge, and the last used tab is remembered while the panel stays mounted
- **Extra polish**
  - Live caption preview while speaking, microphone device selection (remembered locally), sound cues, filler-word removal, text replacement rules, recent transcripts with copy, settings synced across windows

## Requirements

- DeepSeek Harness desktop app (Windows; the plugin uses Harness's `webServer` and client Slot mechanism)
- No extra `npm install` is required: the host uses only Node built-ins and runtime modules already shipped with Harness (`sherpa-onnx-node`, React, etc.)
- The bundled `whisper.cpp` binaries target Windows x64; on other platforms set a custom `whisper-cli` path in settings or use ONNX / Python engines
- Global hotkeys are Windows-only; in-app hotkeys work everywhere

## Installation

### Option 1: Harness plugin page

Add the local plugin folder from the Plugins page in DeepSeek Harness, or use the CLI below after cloning this repository.

### Option 2: Desktop CLI (Windows)

```powershell
# Replace <HARNESS_DIR> with your DeepSeek Harness install folder and <PLUGIN_DIR> with this repository
$env:ELECTRON_RUN_AS_NODE = "1"
& "<HARNESS_DIR>\DeepSeek Harness.exe" `
  "<HARNESS_DIR>\resources\app.asar\dsh\node_modules\@deepseek-ai\dsh-desktop-host\lib\cli.js" `
  plugin --profile desktop add "<PLUGIN_DIR>"
```

Restart DeepSeek Harness. The microphone and settings icons appear next to the send button in the composer.

To uninstall, replace `add "<PLUGIN_DIR>"` with `remove dsh-voice-plus`, or disable/uninstall "语音输入增强（Voice Plus）" from the Harness Plugins page.

## Usage

1. Click the microphone icon next to the composer (or use a hotkey) to start listening; click the gear icon to open settings.
2. Microphone button:
   - Idle: plain microphone icon
   - Click once: accent active icon (single-shot listening); auto-sends after silence and returns to idle
   - Click again while listening: overlapping double-mic icon with glow (continuous listening); keeps listening after each send and pauses while the assistant replies
   - Click again to stop. `Esc` cancels at any time
   - Right-click to switch "Stop listening / Listen once / Continuous listening" or open settings
3. Default hotkeys:
   - `Ctrl + Shift + Space`: hold to talk, release to recognize
   - `Ctrl + Alt + Space`: cycle listening state (start → continuous → stop)
   - `Ctrl + Alt + C`: toggle continuous listening
   - `Esc`: cancel current recording / stop listening
4. The settings panel uses a fixed tab bar with 4 tabs:
   - **General**: interface language (System default / 简体中文 / English / 日本語 / 한국어); appearance & sounds (microphone icon style Classic / Line / Soft, sound theme Soft / Crisp / Tech / Chime, volume & preview); microphone (input device, refresh, audio processing Compatible / Standard / Raw)
   - **Models**: engine & model (engine, model, custom path, language, threads, status, warm-up / release model memory / rescan / open folder, engine install/uninstall, model badges Recommended / Low accuracy, delete, low-accuracy switch/download guidance); download models (Hugging Face / hf-mirror); custom model (any public Hugging Face repo)
   - **Voice**: hotkeys (four actions + global hotkeys); speech & sending (auto-send, insertion mode, pause while replying); VAD (silence wait, sensitivity, max segment length, live captions, smart early finish); text post-processing (vocabulary, filler removal, replacements, sound cues toggle)
   - **History**: history toggle, retention policy & limits, search, session-grouped entries (copy / delete), export current session / a session / all as Markdown / all as JSON, clear history (confirmation dialog)

## Interface languages (i18n)

- Supported: `zh` (Simplified Chinese), `en` (English), `ja` (Japanese), `ko` (Korean); default `auto` follows the system/browser language (`navigator.languages`, falling back to English)
- Switch in **Voice input settings → General → Interface language**; stored as `uiLanguage` in `settings.json`, applied immediately and synced across windows
- Localized surfaces:
  - Client: settings panel, HUD, context menu, confirmation dialogs, buttons, placeholders, recognition states and error prefixes, download preset names/descriptions/source labels, language names
  - Host: engine hints and status, install/uninstall/download/delete errors, delete restriction reasons, download timeout/network errors, preset and source catalog
- Plugin metadata: `locale/zh.json`, `locale/en.json`, `locale/ja.json`, `locale/ko.json`
- Contributing translations: edit `client-src/i18n.js` (client) and `lib/i18n.js` (host); keep all four locales' keys and `{placeholders}` in sync

## Models & engines

**Online downloads** go to `.dsh\voice-plus\models` (or the configured data folder):

- Sources: `hf-mirror.com` (default) or `huggingface.co`
- Presets:
  - SenseVoice Small (ONNX int8, ~228 MB): `csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17`
  - Paraformer Chinese (ONNX int8, ~232 MB): `csukuangfj/sherpa-onnx-paraformer-zh-2023-09-14`
  - Whisper Tiny (ONNX int8, ~99 MB): `csukuangfj/sherpa-onnx-whisper-tiny`
  - Whisper Tiny / Base / Small / Large-v3-Turbo (GGML q5, ~31 / 57 / 181 / 547 MB): `ggerganov/whisper.cpp`
- **Custom repository**: `owner/repo`, `https://huggingface.co/...`, `https://hf-mirror.com/...`, or `.../blob/main/<file>` links; file suggestions for ONNX/CTranslate2/FunASR; single `.bin/.gguf/.ggml` files go directly into `models`, multi-file models into `models/<subfolder>`. Gated/private repos are not supported.
- **Manual models**: scanned recursively (depth 4) in:
  1. `%USERPROFILE%\.dsh\voice-plus\models` (recommended)
  2. `%USERPROFILE%\.dsh\speech-to-text\sensevoice\models` (reuses Harness built-in SenseVoice if present)
  3. `DSH_VOICE_MODELS` environment variable (`;`-separated)
  4. `extraModelDirs` in `settings.json`
- **Custom model path**: a single `.gguf` / `.bin` GGML file, or an ONNX / CTranslate2 / FunASR model folder

| Engine | Formats | Detection | Example models | Dependency |
| --- | --- | --- | --- | --- |
| Sherpa-ONNX | ONNX | folder with `tokens.txt` + `model*.onnx`, or `encoder/decoder(/joiner).onnx` | SenseVoice small, sherpa-onnx-whisper-*, paraformer-zh | bundled `sherpa-onnx-node` |
| whisper.cpp | GGML / GGUF | single `.bin` / `.gguf` (magic `ggml` / `GGUF`, ≥ 4 MB) | `ggml-*.bin`, `ggml-*.gguf` | bundled `vendor/whisper/whisper-cli.exe` (custom path supported) |
| faster-whisper | CTranslate2 | folder with `model.bin` + `config.json` + `tokenizer.json` / `vocabulary.*` | Systran/faster-whisper-* | Python + `pip install faster-whisper` |
| FunASR | PyTorch / ModelScope | folder with `model.pt` + `config.yaml` / `configuration.json` | Paraformer / SenseVoice PyTorch | Python + `pip install funasr` |
| DeepSeek ASR (official cloud) | cloud API | Uploads 16 kHz mono WAV to DeepSeek official `/v1/tools/asr` | No local model | Harness `deepseekAuth` (DeepSeek account sign-in / DeepSeek API key); needs network and quota |

Python lookup order: `pythonPath` setting → `DSH_PYTHON` env → Python bundled with Harness → `python.exe` / `python` on PATH.

## Settings storage

- Settings: `%USERPROFILE%\.dsh\voice-plus\settings.json` (atomic writes, auto-saved)
- History: `%USERPROFILE%\.dsh\voice-plus\history.json` (pruned by the retention policy)
- Models: `%USERPROFILE%\.dsh\voice-plus\models`; temp files: `%USERPROFILE%\.dsh\voice-plus\tmp`
- Microphone selection: browser `localStorage` (`dsh.voicePlus.microphoneId`)

Key settings:

| Field | Default | Description |
| --- | --- | --- |
| `uiLanguage` | `auto` | UI language: `auto` / `zh` / `en` / `ja` / `ko` |
| `micIconStyle` | `classic` | Microphone icon style: `classic` / `minimal` / `soft` |
| `soundTheme` | `soft` | Sound cue theme: `soft` / `crisp` / `tech` / `chime` |
| `soundVolume` | `60` | Sound cue volume (0–100) |
| `audioProcessing` | `compat` | Browser audio processing: `compat` (EC + NS + AGC) / `standard` (EC only) / `raw` (all off) |
| `smartEndpoint` | `true` | Smart early finish on sentence-final preview + ~0.7s pause |
| `historyEnabled` | `true` | Record transcript history; off keeps existing entries but saves no new ones |
| `historyRetention` | `both` | Retention policy: `count` / `days` / `both` / `forever` |
| `historyMaxItems` | `200` | Max items (5–2000, applies to `count` / `both`) |
| `historyMaxDays` | `30` | Max age in days (1–3650, applies to `days` / `both`) |
| `engine` | `auto` | `auto` / `sherpa-onnx` / `whisper-cpp` / `faster-whisper` / `funasr` / `deepseek-asr` (DeepSeek official cloud) |
| `modelId` | `auto` | Scanned model id or `auto` |
| `modelPath` | `""` | Custom model path (takes priority when set) |
| `language` | `auto` | Recognition language hint |
| `threads` | `0` | Inference threads, 0 = auto (max 4) |
| `downloadSource` | `hf-mirror` | `hf-mirror` / `huggingface` |
| `pipIndexUrl` | `https://mirrors.aliyun.com/pypi/simple/` | pip mirror for engine installs; empty = default index |
| `vadSensitivity` | `60` | 0–100, higher = more sensitive |
| `silenceSeconds` | `1.5` | Silence before finalizing (0.4–8) |
| `maxSegmentSeconds` | `30` | Max segment length |
| `autoSend` | `true` | Auto-send after speech; off = insert into draft |
| `insertMode` | `cursor` | `cursor` / `append` / `replace` |
| `pauseWhileRunning` | `true` | Pause continuous listening while the assistant replies |
| `livePreview` | `true` | Live caption preview |
| `sounds` | `true` | Sound cues |
| `stripFillers` | `false` | Remove filler words |
| `replacements` | `[]` | `[{ "from": "...", "to": "..." }]` |
| `vocabulary` | `[]` | Custom vocabulary, up to 200 terms |
| `hotkeys` | see above | `hold` / `toggle` / `continuous` / `cancel` |
| `globalHotkeys` | `true` | Windows global hotkeys |

## Project structure

```text
dsh-voice-plus/
├─ package.json            # Plugin manifest (dsh.bundle / dsh.client / exports)
├─ cordis.patch.yml        # Plugin entry registered with Harness
├─ locale/                 # Plugin metadata translations (zh / en / ja / ko)
├─ lib/
│  ├─ index.js             # Host entry: Cordis plugin, HTTP/SSE routes, engine & model management
│  ├─ i18n.js              # Host-side message catalog and locale resolution
│  ├─ settings.js          # Defaults, validation, atomic persistence
│  ├─ models.js            # Model format detection and recursive scanning
│  ├─ download.js          # HF / hf-mirror downloader and multilingual presets
│  ├─ deepseek-asr.js      # DeepSeek official cloud recognition (/v1/tools/asr) and credential checks
│  ├─ sherpa.js            # Sherpa-ONNX wrapper
│  ├─ whispercpp.js        # whisper.cpp wrapper
│  ├─ python-engines.js    # Python interpreter discovery and module checks
│  ├─ python-worker.js     # Persistent faster-whisper / FunASR worker manager
│  ├─ pyscripts/           # Persistent Python worker (engine_worker.py)
│  ├─ postprocess.js       # Hotwords, fuzzy correction, fillers, replacements
│  ├─ hotkeys.js           # Windows global hotkeys
│  ├─ runtime.js           # Locate Harness modules and Python
│  └─ client.js            # Built browser bundle from client-src (committed)
├─ client-src/             # Client source fragments
│  ├─ i18n.js              # Client message catalog (zh / en / ja / ko)
│  ├─ base.js              # Default settings and helpers
│  ├─ audio.js             # Mic capture, VAD, resampling, WAV encoding
│  ├─ styles.js / icons.js # Inline styles and SVG icons
│  ├─ controller.js        # Voice state machine, transcription, delivery, sync
│  ├─ ui.js                # Settings panel, HUD, context menu, confirm dialogs
│  └─ entry.js             # Plugin entry and Slot registration
├─ vendor/whisper/         # whisper.cpp Windows x64 binaries and license
├─ build-client.mjs        # Client build script
└─ README.md / README.en.md / LICENSE
```

## Development

```bash
# Rebuild lib/client.js after editing client-src/* (no dependencies needed)
node build-client.mjs

# Syntax checks
node --check lib/index.js
node --check lib/client.js
```

- Client fragments are concatenated in the order `i18n.js → base.js → audio.js → styles.js → icons.js → controller.js → ui.js → entry.js` into `lib/client.js` (shared scope); update `build-client.mjs` when adding fragments
- Restart Harness after changing the client; host changes apply on plugin reload / restart
- When adding UI strings, update all four locales in `client-src/i18n.js` and `lib/i18n.js`, keeping `{placeholder}` names identical

## HTTP API (same-origin, authenticated)

- `GET /voice-plus/state` — settings, engines, models, active state
- `GET /voice-plus/events` — SSE (`state`, `hotkey`)
- `POST /voice-plus/settings` — partial settings update (including `uiLanguage`)
- `POST /voice-plus/transcribe` — `audio/wav` body; headers `x-voice-plus-language`, `x-voice-plus-partial: 1`
- `POST /voice-plus/scan` / `warmup` / `unload` / `open-folder`
- `POST /voice-plus/download` (`{ "id": "<preset id>" }`), `/download/cancel`
- `POST /voice-plus/download/inspect` (`{ "repo": "owner/repo or URL" }`), `/download/custom` (`{ "repo", "files": [{ "path", "sizeBytes" }], "folder" }`)
- `POST /voice-plus/engines/install` (`{ "engine": "faster-whisper" | "funasr" }`), `/engines/install/cancel`
- `POST /voice-plus/engines/uninstall` (`{ "engine": "faster-whisper" | "funasr" }`)
- `POST /voice-plus/models/delete` (`{ "id": "<model id>" }`)
- `POST /voice-plus/history` — history actions: `add` (`{ "entry": { id, text, at, status, engine, model, inferenceSeconds, sessionId } }`), `update` (`{ "id", "patch": { "status" } }`), `delete` (`{ "id" }`), `clear`; entries are pruned by the retention policy and saved to `history.json`

## Troubleshooting

- **Microphone permission denied / no device**: check system microphone privacy settings and Harness permissions; reselect the input device in settings
- **No models found**: put models in `.dsh\voice-plus\models`, or set a custom path and click "Rescan"; whisper.cpp models must be ≥ 4 MB GGML/GGUF files
- **faster-whisper / FunASR unavailable**: click "Install" in settings, run `python -m pip install faster-whisper` / `python -m pip install funasr`, or set a valid `pythonPath` and rescan
- **Wrong UI language**: choose it manually in Settings → General → Interface language; "System default" matches the browser language
- **Hotkeys not working**: the combination may conflict with another app; recapture it in settings. Global hotkeys are Windows-only
- **After editing `client-src`**: run `node build-client.mjs` to regenerate `lib/client.js` and restart Harness

## Third-party & license

- This project is licensed under the [MIT License](./LICENSE)
- `vendor/whisper/` bundles [whisper.cpp](https://github.com/ggerganov/whisper.cpp) Windows x64 executables and DLLs under its MIT license (see `vendor/whisper/LICENSE.whisper.cpp.txt`)
- Runtime dependencies such as `sherpa-onnx-node` and React are provided by DeepSeek Harness and are not redistributed in this repository
