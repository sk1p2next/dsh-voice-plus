# -*- coding: utf-8 -*-
"""Persistent transcription worker for faster-whisper / FunASR.

Usage: python engine_worker.py <faster_whisper|funasr> <model_dir> <threads>

Protocol (JSON lines on stdout, requests on stdin):
  -> {"ready": true, "loadSeconds": 1.23} | {"ready": false, "error": "..."}
  <- {"id": 1, "wavPath": "...", "language": "auto|zh|...", "hotwords": "..."}
  -> {"id": 1, "text": "...", "inferenceSeconds": 0.12} | {"id": 1, "error": "..."}

The model is loaded once and reused for every request so each utterance only
pays IPC overhead instead of Python import + model load.
"""
import json
import os
import sys
import time


def load_wav_16k(path: str):
    """Decode a canonical 16 kHz mono PCM16 WAV into float32 samples (avoids PyAV dependency)."""
    import wave

    import numpy as np  # type: ignore

    reader = wave.open(path, "rb")
    try:
        if reader.getnchannels() != 1 or reader.getsampwidth() != 2 or reader.getframerate() != 16000:
            raise ValueError("expected 16 kHz mono PCM16 WAV")
        raw = reader.readframes(reader.getnframes())
    finally:
        reader.close()
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def main() -> int:
    protocol = sys.stdout
    sys.stdout = sys.stderr

    def emit(payload: dict) -> None:
        protocol.write(json.dumps(payload, ensure_ascii=False) + "\n")
        protocol.flush()

    if len(sys.argv) < 4:
        emit({"ready": False, "error": "usage: engine_worker.py <engine> <model_dir> <threads>"})
        return 1
    engine = sys.argv[1]
    model_dir = sys.argv[2]
    try:
        threads = max(1, int(sys.argv[3]))
    except ValueError:
        threads = 4
    os.environ.setdefault("HF_HUB_OFFLINE", "1")
    os.environ.setdefault("TRANSFORMERS_OFFLINE", "1")
    os.environ.setdefault("MODELSCOPE_OFFLINE", "1")

    started = time.perf_counter()
    try:
        if engine == "faster_whisper":
            from faster_whisper import WhisperModel  # type: ignore

            try:
                model = WhisperModel(
                    model_dir, device="cpu", compute_type="int8", cpu_threads=threads, local_files_only=True
                )
            except TypeError:
                model = WhisperModel(model_dir, device="cpu", compute_type="int8", cpu_threads=threads)
        elif engine == "funasr":
            from funasr import AutoModel  # type: ignore

            model = AutoModel(model=model_dir, disable_update=True, disable_pbar=True, log_level="ERROR")
        else:
            raise ValueError(f"unknown engine: {engine}")
    except Exception as exc:  # noqa: BLE001
        emit({"ready": False, "error": str(exc)})
        return 1
    emit({"ready": True, "loadSeconds": round(time.perf_counter() - started, 3)})

    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            request = json.loads(line)
        except Exception as exc:  # noqa: BLE001
            emit({"id": None, "error": f"invalid request: {exc}"})
            continue
        request_id = request.get("id")
        if request.get("shutdown") is True:
            break
        wav_path = request.get("wavPath")
        language = request.get("language") or "auto"
        hotwords = (request.get("hotwords") or "").strip()
        job_started = time.perf_counter()
        try:
            if not wav_path:
                raise ValueError("missing wavPath")
            if engine == "faster_whisper":
                lang = None if language in ("auto", "") else language
                kwargs = dict(
                    language=lang,
                    beam_size=1,
                    best_of=1,
                    vad_filter=False,
                    condition_on_previous_text=False,
                )
                # Feed decoded samples directly: faster-whisper's file decoder depends on
                # a newer PyAV than some bundled runtimes provide.
                try:
                    audio = load_wav_16k(wav_path)
                except Exception:  # noqa: BLE001
                    audio = wav_path
                if hotwords:
                    try:
                        segments, _info = model.transcribe(audio, hotwords=hotwords, **kwargs)
                    except TypeError:
                        segments, _info = model.transcribe(audio, initial_prompt=hotwords, **kwargs)
                else:
                    segments, _info = model.transcribe(audio, **kwargs)
                text = "".join(segment.text for segment in segments).strip()
            else:
                kwargs = {"input": wav_path, "cache": {}, "use_itn": True, "batch_size_s": 60}
                if language not in ("auto", ""):
                    kwargs["language"] = language
                if hotwords:
                    kwargs["hotword"] = hotwords
                try:
                    result = model.generate(**kwargs)
                except TypeError:
                    kwargs.pop("hotword", None)
                    result = model.generate(**kwargs)
                text = ""
                if isinstance(result, list) and result and isinstance(result[0], dict):
                    text = str(result[0].get("text", ""))
                text = text.strip()
            emit(
                {
                    "id": request_id,
                    "text": text,
                    "inferenceSeconds": round(time.perf_counter() - job_started, 3),
                }
            )
        except Exception as exc:  # noqa: BLE001
            emit({"id": request_id, "error": str(exc)})
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit(0)
