# @seankit/whisper-win32-x64

whisper.cpp 1.9.6 command-line programs for `win32-x64`. Install [@seankit/whisper](https://www.npmjs.com/package/@seankit/whisper) instead of this package; it selects the right platform automatically.

- Files: `bin/ggml-base.dll`, `bin/ggml-cpu-alderlake.dll`, `bin/ggml-cpu-cannonlake.dll`, `bin/ggml-cpu-cascadelake.dll`, `bin/ggml-cpu-haswell.dll`, `bin/ggml-cpu-icelake.dll`, `bin/ggml-cpu-sandybridge.dll`, `bin/ggml-cpu-skylakex.dll`, `bin/ggml-cpu-sse42.dll`, `bin/ggml-cpu-x64.dll`, `bin/ggml.dll`, `bin/whisper-cli.exe`, `bin/whisper-vad-speech-segments.exe`, `bin/whisper.dll`; unmodified from the upstream build. Keep them in one directory, the programs load the libraries next to them.
- Upstream: ggml-org/whisper.cpp build b5907 (commit 5eaee0cc9024eb9e9a99469199920c8b7f5cb9ec), https://github.com/ggml-org/whisper.cpp/releases/download/b5907/whisper-bin-x64.zip
- Upstream SHA-256: `ecca07b277d943e9b9f4712856a144b857271a6b333104e511e1988e80db582b`
- Build information: https://github.com/ggml-org/whisper.cpp/releases/tag/b5907
- License: whisper.cpp is MIT, see LICENSE
- whisper.cpp source code: https://github.com/ggml-org/whisper.cpp/tree/v1.9.6
