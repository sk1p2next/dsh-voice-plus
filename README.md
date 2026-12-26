# dsh-voice-plus — DeepSeek Harness 语音输入增强插件

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

一个可替代内置语音输入的本地语音插件：多格式本地模型、可配置热键、停止说话自动发送、持续对话、实时字幕、热词增强、模型在线下载与卸载管理，界面支持 **简体中文 / English / 日本語 / 한국어**。

> English documentation: [README.en.md](./README.en.md)

## 功能

- **界面多语言（i18n）**
  - 内置 **简体中文、English、日本語、한국어** 四套完整界面文案（设置面板、悬浮 HUD、右键菜单、确认弹窗、提示与错误信息）
  - 默认「跟随系统」自动识别浏览器语言；也可在「语音输入设置 → 通用 → 界面语言」手动切换，立即生效并同步到其他窗口
  - Host 端返回的引擎提示、安装 / 卸载状态、下载预设与描述、错误信息也会随界面语言本地化
- **外观与音效自定义**
  - 3 种麦克风图标风格：经典 / 线条 / 圆润（空闲、聆听中、持续聆听各有对应形态，右键菜单同步使用）
  - 4 种提示音主题：柔和 / 清脆 / 科技 / 钟声，支持音量调节与一键试听
  - 3 种音频处理模式：兼容（回声消除 + 降噪 + 自动增益）/ 标准（仅回声消除）/ 原始（全部关闭），按麦克风环境选择更真实的语音
- **低延迟与稳定性**
  - **智能提前收尾**：停顿后若实时预览已出现句末标点（。？！），提前约 0.7 秒结束并发送；未出现标点时仍按设定的静音等待时间（可在「语音检测」中关闭）
  - 尾部静音裁剪（保留约 220ms 尾音）；实时预览窗口上限 8 秒、间隔 1.2 秒，收尾/取消时立即中止在途预览，避免与最终识别抢资源
  - 统一语音有效性门禁：静音、极短音频直接返回空结果，避免 whisper.cpp 等引擎在短/静音片段上输出重复幻觉并耗时数秒
  - whisper.cpp 关闭温度回退并过滤重复幻觉文本；模型列表标注「推荐 / 低精度」，选中低精度模型时给出一键切换推荐模型（或下载 SenseVoice）的引导
  - `faster-whisper` / `FunASR` 使用常驻 Python worker：模型只加载一次，后续每次说话仅剩 IPC 开销；切换模型、释放模型内存、卸载或退出时自动回收进程
- **本地多格式模型**
  - `sherpa-onnx-node`：ONNX 模型（SenseVoice、Whisper-ONNX、Paraformer、Zipformer/Transducer、Moonshine、NeMo CTC 等）
  - `whisper.cpp`：GGML / GGUF Whisper 模型（插件内置 Windows x64 `whisper-cli.exe` 1.9.6，其余平台可在设置中指定自定义路径）
  - `faster-whisper`：CTranslate2 模型目录（可选，通过 pip 一键安装 `faster-whisper`）
  - `FunASR`：PyTorch / ModelScope 模型目录（可选，通过 pip 一键安装 `funasr`）
  - 自动扫描模型目录并识别格式；也支持在设置中直接填写模型文件或目录路径
- **引擎依赖一键安装 / 卸载**
  - 设置面板「识别引擎与模型」中显示每个可选引擎状态；`faster-whisper` / `FunASR` 缺少依赖时显示「点击安装」按钮
  - 使用 Harness 自带 Python 的 pip 自动安装（默认优先使用阿里云 PyPI 镜像，失败自动回退官方 PyPI），实时显示 pip 输出，可取消，完成后自动重新检测并变为可用
  - 已安装的可选引擎显示「卸载」按钮（含二次确认弹窗），确认后通过 `pip uninstall -y` 移除；卸载后可随时重新安装；内置引擎（Sherpa-ONNX、whisper.cpp）随 Harness / 插件提供，不支持卸载
- **DeepSeek 官方云端识别（`deepseek-asr`）**
  - 除本地模型外，可在「模型 → 引擎」选择「DeepSeek ASR」，通过 DeepSeek 官方 `/v1/tools/asr` 服务识别；复用 Harness 的 DeepSeek 认证（优先 DeepSeek 账号登录，其次 DeepSeek API Key），无需本地模型或额外下载
  - 官方模式会在界面明示音频将上传到官方云端服务，自动关闭实时字幕预览（节省调用与额度）并禁用本地模型选择；仍保留语音门禁、静音裁剪、智能提前收尾、文本后处理（词库纠错 / 替换规则）与识别历史
  - 单段音频需 ≤ 120 秒且 ≤ 8 MiB（默认分段上限内均满足）；未登录、API Key 无效、额度不足、限流、超时、服务不可用等错误均有四语言本地化提示；凭证变更后自动刷新可用状态
  - 引擎 `auto` 仍优先本地可用模型，仅当没有可用本地模型且官方服务已就绪时自动回退到官方服务
- **已安装模型管理 / 删除**
  - 设置面板「识别引擎与模型」中列出所有已发现的本地模型（名称、引擎/格式、大小、路径，当前使用的模型带「当前」标记）
  - 每个模型提供「删除」按钮（含二次确认弹窗，展示将删除的路径与大小），确认后删除对应模型文件或目录；删除的是当前模型时自动回落到其他可用模型或 `auto`
  - 为安全起见，模型根目录自身、插件管理目录之外的模型、以及包含其他模型的目录不可删除（按钮禁用并提示原因）
- **在线下载模型（Hugging Face / hf-mirror）**
  - 设置面板内置「下载模型」分区，下载源可选 `hf-mirror.com`（默认，国内镜像）或 `huggingface.co` 官方站
  - 内置预设：SenseVoice Small、Paraformer 中文、Whisper Tiny ONNX、Whisper GGML Tiny / Base / Small / Large-v3-Turbo
  - **任意公开 Hugging Face 仓库**：输入 `owner/repo` 或模型页面链接（也支持 `.../blob/main/文件` 链接自动定位该文件），点击「查看文件」后勾选需要的文件批量下载，自动建议 ONNX / CTranslate2 / FunASR 所需文件
  - 一键下载到本机模型目录，显示实时进度、已下载大小与速度，支持取消下载与失败提示
  - 下载完成后自动重新扫描，模型立即出现在模型选择列表中
- **说话热键配置**
  - 按住说话（默认 `Ctrl + Shift + Space`）
  - 开始 / 停止持续聆听（默认 `Ctrl + Alt + Space`，与点击麦克风按钮效果一致）
  - 开启 / 关闭持续聆听（默认 `Ctrl + Alt + C`）
  - 取消当前录音（默认 `Esc`）
  - 设置面板内可视化捕获新组合键，支持清除绑定与冲突提示
  - Windows 全局热键：窗口未聚焦时也生效（通过 `GetAsyncKeyState` 仅观察按键，不拦截其他应用；可在设置中关闭）
- **停止说话自动发送**
  - 内置自适应噪声底的 VAD：检测到说话开始、停顿超过设定秒数后自动转写
  - 默认自动发送；可关闭，改为插入输入框草稿（支持插入光标处 / 追加末尾 / 替换草稿）
  - 若草稿已有文字，自动发送会在已有文字后追加再发送，不会清空已输入内容与附件
- **说话按钮状态（纯图标，不展开控制条）**
  - 输入框右侧始终只保留麦克风与设置图标，不再切换为带停止按钮的横向控制条
  - 空闲 → 点击一次：图标变为主题色激活态（实心麦克风 + 声波 / 呼吸光环），开始单次聆听
  - 聆听中再点一次：图标变为两个略微重叠的麦克风并高亮发光，进入持续聆听
  - 持续聆听中再点一次：停止聆听，恢复空闲图标
  - 在麦克风按钮上点击**右键**会弹出状态菜单，可直接选择「停止聆听（空闲）」「单次聆听」「持续聆听」，以及「语音输入设置…」
  - 顶部悬浮 HUD 继续显示状态、音量条、实时字幕、静音倒计时与取消提示
- **持续聆听 / 持续对话**
  - 进入持续聆听后，按说话片段自动分段、自动转写、自动发送，发送完成后继续保持监听，不会停止录音
  - 助手回复期间可自动暂停聆听（默认开启），回复结束后自动恢复监听
  - 再次点击麦克风、按热键或 `Esc` 结束
- **自定义词库（热词增强）**
  - 设置面板「文本后处理」中可填写自定义词库（每行一个词条，最多 200 条）
  - 解码提示：Whisper（whisper.cpp 初始提示词）、faster-whisper（hotwords）、FunASR（hotword）在识别阶段使用词库做偏置，提高专有名词命中率
  - 通用纠错：所有引擎的识别结果都会做词库校正——英文/数字词条忽略大小写与空格/连字符差异（如词库含 `Machine Learning` 时 `machine learning` 会被规范为词库写法）；4 字及以上纯中文词条支持 1 个错字的模糊纠正（如词库含“星辰大海”时，识别结果“星晨大海”会被纠正）
- **识别历史管理与导出**
  - 设置面板「历史」页可开关历史记录：关闭后不再记录新的识别结果，已有历史仍保留，可随时清空
  - 历史持久化保存在本机数据目录 `history.json`，跨重启与多窗口同步
  - 多种保留策略：按条数 / 按天数 / 条数 + 天数（默认最多 200 条、30 天）/ 永久保留；超出策略的历史在保存或修改设置时自动清理
  - 按会话分组展示（当前会话带标记），支持历史搜索、单条复制 / 删除、清空历史（二次确认）
  - 导出：单个会话导出 Markdown、当前会话一键导出、全部历史导出 Markdown / JSON
- **设置面板标签页**
  - 设置项按 4 个标签页归类：**通用**（界面语言、外观与音效、麦克风）、**模型**（引擎与模型、下载模型、自定义模型）、**语音**（热键配置、说话与发送、语音检测、文本后处理）、**历史**（识别历史设置、搜索、导出与清空）
  - 标签栏固定在面板顶部，切换时自动回到顶部；历史标签显示记录条数徽标；重新打开面板会保留上次所在标签页
- **体验增强**
  - 顶部悬浮 HUD：状态、音量条、实时字幕、静音倒计时、取消提示
  - 说话过程中实时字幕预览（SenseVoice 下延迟极低）
  - 纯图标说话按钮：激活/持续聆听状态通过图标变化、配色与光晕动画反馈
  - 麦克风设备选择（记住到浏览器本地）、提示音、语气词过滤、自定义文本替换规则
  - 最近识别记录与一键复制
  - 所有设置自动保存并实时同步到其他窗口

## 环境要求

- DeepSeek Harness 桌面版（Windows；本插件通过 Harness 的 `webServer` 与客户端 Slot 机制运行）
- 不需要额外 `npm install`：Host 端只使用 Node 内置模块和 Harness 自带依赖（`sherpa-onnx-node`、React 等）
- `whisper.cpp` 引擎自带 Windows x64 二进制；其他平台可在设置中填写自编译的 `whisper-cli` 路径（或仅使用 ONNX / Python 引擎）
- Windows 全局热键仅 Windows 支持；其他平台仍可使用应用内热键

## 安装

### 方式一：Harness 插件页面

在 DeepSeek Harness 的「插件」页面添加本地插件目录，或从 GitHub 克隆后通过下方 CLI 安装。

### 方式二：Desktop 内置 CLI（Windows）

```powershell
# 将 <HARNESS_DIR> 替换为 DeepSeek Harness 安装目录，<PLUGIN_DIR> 替换为本仓库所在目录
$env:ELECTRON_RUN_AS_NODE = "1"
& "<HARNESS_DIR>\DeepSeek Harness.exe" `
  "<HARNESS_DIR>\resources\app.asar\dsh\node_modules\@deepseek-ai\dsh-desktop-host\lib\cli.js" `
  plugin --profile desktop add "<PLUGIN_DIR>"
```

安装完成后重启 DeepSeek Harness，输入框右侧（发送按钮旁）会出现麦克风与设置图标。

卸载插件：将上面命令中的 `add "<PLUGIN_DIR>"` 换成 `remove dsh-voice-plus`，或在 Harness 的「插件」页面禁用 / 卸载「语音输入增强（Voice Plus）」。

## 使用

1. 点击输入框右侧的麦克风图标或按热键开始聆听；点击齿轮图标打开设置面板。
2. 说话按钮行为：
   - 空闲：普通麦克风图标
   - 点击一次：图标变为主题色激活态（实心麦克风 + 声波与呼吸光环），开始单次聆听；说完停顿后自动识别发送并回到空闲
   - 聆听中再点一次：图标变为两个略微重叠的麦克风并高亮发光，进入持续聆听；每段说话停顿后自动识别发送并继续监听下一段，助手回复期间自动暂停、回复结束后自动恢复
   - 持续聆听中再点一次：停止聆听，图标恢复空闲态
   - 实时字幕、音量条与静音倒计时显示在顶部悬浮 HUD；按 `Esc` 可随时取消当前录音 / 停止聆听
   - 右键麦克风按钮可直接切换「停止聆听 / 单次聆听 / 持续聆听」以及打开设置
3. 默认热键：
   - `Ctrl + Shift + Space`：按住说话，松开识别（只识别这一段，不进入持续聆听）
   - `Ctrl + Alt + Space`：循环切换：开始聆听 → 持续聆听 → 停止（与点击麦克风一致）
   - `Ctrl + Alt + C`：开启 / 关闭持续聆听
   - `Esc`：取消当前录音 / 停止持续聆听
4. 设置面板采用顶部标签页切换，共 4 页：
   - **通用**：界面语言（跟随系统 / 简体中文 / English / 日本語 / 한국어）；外观与音效（麦克风图标风格 经典 / 线条 / 圆润、提示音主题 柔和 / 清脆 / 科技 / 钟声、提示音音量与试听）；麦克风（输入设备、刷新设备、音频处理模式 兼容 / 标准 / 原始）
   - **模型**：识别引擎与模型（引擎、模型选择、自定义模型路径、语言、线程数、当前状态、预热 / 释放模型内存 / 重新扫描 / 打开模型目录；可选引擎一键安装 / 卸载，已安装模型标注「推荐 / 低精度」并可删除，低精度模型提供切换推荐模型 / 下载推荐模型引导）；下载模型（Hugging Face / hf-mirror）；自定义模型（任意 Hugging Face 仓库）
   - **语音**：热键配置（四类热键、全局热键开关）；说话与发送（自动发送、插入方式、助手回复时暂停持续聆听）；语音检测（静音等待秒数、收音灵敏度、单段最长时长、实时字幕、智能提前收尾）；文本后处理（自定义词库、去除语气词、替换规则、提示音开关）
   - **历史**：识别历史开关、保留策略与上限、历史搜索、按会话分组的记录列表（复制 / 删除）、导出当前会话 / 本会话 / 全部 Markdown / 全部 JSON、清空历史（二次确认）

## 界面语言（i18n）

- 支持语言：`zh`（简体中文）、`en`（English）、`ja`（日本語）、`ko`（한국어）；默认 `auto` 跟随系统语言（按 `navigator.languages` 顺序匹配，未命中回退 English）
- 切换方式：设置面板「通用 → 界面语言」，选择后立即生效，并保存到 `settings.json` 的 `uiLanguage` 字段，同步到其他窗口
- 本地化范围：
  - 客户端：设置面板、HUD、右键菜单、二次确认弹窗、按钮、占位符、识别状态与错误提示前缀、下载模型预设名称 / 描述 / 下载源名称、语言名称
  - Host 端：引擎提示与状态、安装 / 卸载 / 下载 / 删除错误信息、模型不可删除原因、下载超时与网络错误、下载预设与下载源多语言目录
- 插件元数据：`locale/zh.json`、`locale/en.json`、`locale/ja.json`、`locale/ko.json`
- 参与翻译：直接编辑 `client-src/i18n.js`（客户端）与 `lib/i18n.js`（Host），确保四套语言的 key 与 `{占位符}` 保持一致

## 模型目录与格式

**在线下载**：在设置面板「下载模型」分区可以选择下载源并一键下载到 `.dsh\voice-plus\models`（或当前 profile 配置的模型目录）：

- 下载源：`hf-mirror.com`（国内镜像，默认）或 `huggingface.co`（官方）
- 内置预设及仓库：
  - SenseVoice Small（ONNX int8，约 228 MB）：`csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17`
  - Paraformer 中文（ONNX int8，约 232 MB）：`csukuangfj/sherpa-onnx-paraformer-zh-2023-09-14`
  - Whisper Tiny（ONNX int8，约 99 MB）：`csukuangfj/sherpa-onnx-whisper-tiny`
  - Whisper Tiny / Base / Small / Large-v3-Turbo（GGML q5，约 31 / 57 / 181 / 547 MB）：`ggerganov/whisper.cpp`
- 下载过程显示文件序号、百分比、已下载/总大小与速度，可随时取消；取消或失败会自动清理临时文件
- 已在本机或内置缓存中存在的模型会显示「已安装」，不可重复下载
- 若官方 `huggingface.co` 无法访问，请切回 `hf-mirror.com`

**任意仓库下载**：设置面板「自定义模型（任意 Hugging Face 仓库）」分区支持输入任意公开仓库：

- 支持 `owner/repo`、`https://huggingface.co/...`、`https://hf-mirror.com/...` 以及 `.../blob/main/<文件>` 链接（会自动勾选该文件）
- 点击「查看文件」通过所选下载源的 API 获取仓库文件列表（含大小），可多选 / 全选 / 清空
- 智能建议勾选：包含 `tokens.txt` 的 ONNX 仓库自动选中 int8 ONNX 与 tokens；CTranslate2 仓库选中 `model.bin`/`config.json` 等；单文件 `.bin`/`.gguf`/`.ggml` 直接放入 `models` 目录；多文件模型放入 `models/<目标子目录>`（默认仓库名，可修改）
- 暂不支持需要登录 / 授权（gated）或私有仓库；下载仍使用上面选择的下载源
- 典型示例：`csukuangfj/sherpa-onnx-whisper-base`、`Systran/faster-whisper-small`、`iic/speech_paraformer-large_asr_nat-zh-cn-16k-common-vocab8404-pytorch` 等公开仓库

也支持手动放置模型，自动扫描目录（递归深度 4）：

1. `%USERPROFILE%\.dsh\voice-plus\models`（推荐把模型放在这里；面板「打开模型目录」可直接打开）
2. `%USERPROFILE%\.dsh\speech-to-text\sensevoice\models`（复用 Harness 内置 SenseVoice 模型，若存在）
3. 环境变量 `DSH_VOICE_MODELS`（多个目录用 `;` 分隔）
4. `settings.json` 中的 `extraModelDirs`

也可以在设置面板「自定义模型路径」中填写单个模型文件或目录（优先于上面的模型选择），支持：
`.gguf` / `.bin`（GGML Whisper 文件）、ONNX 模型目录、CTranslate2 模型目录、FunASR 模型目录。

| 引擎 | 格式 | 识别方式 | 典型模型 | 依赖 |
| --- | --- | --- | --- | --- |
| Sherpa-ONNX | ONNX | 目录含 `tokens.txt` + `model*.onnx`（SenseVoice/Paraformer 等）或 `encoder/decoder(/joiner).onnx`（Whisper-ONNX、Transducer 等） | SenseVoice small、sherpa-onnx-whisper-*、paraformer-zh | 内置 `sherpa-onnx-node` |
| whisper.cpp | GGML / GGUF | 单个 `.bin` / `.gguf` 文件（读取文件头 `ggml` / `GGUF` 魔数，需 ≥ 4 MB） | `ggml-*.bin`、`ggml-*.gguf` | 插件内置 `vendor/whisper/whisper-cli.exe`（可在设置中指定自定义路径） |
| faster-whisper | CTranslate2 | 目录含 `model.bin` + `config.json` + `tokenizer.json` / `vocabulary.*` | Systran/faster-whisper-* 转换模型 | 需要可用的 Python 与 `pip install faster-whisper` |
| FunASR | PyTorch / ModelScope | 目录含 `model.pt` + `config.yaml` / `configuration.json` | Paraformer、SenseVoice PyTorch 版本 | 需要可用的 Python 与 `pip install funasr` |
| DeepSeek ASR（官方服务） | 云端 API | 上传 16 kHz 单声道 WAV 到 DeepSeek 官方 `/v1/tools/asr` | 无需本地模型 | Harness `deepseekAuth`（DeepSeek 账号登录 / DeepSeek API Key），需要联网与可用额度 |

Python 自动探测顺序：设置中的 `pythonPath` → 环境变量 `DSH_PYTHON` → Harness 自带 Python → 系统 PATH 的 `python.exe` / `python`。

## 模型下载参考

（可按网络情况替换为 `https://hf-mirror.com`）

- SenseVoice ONNX：`csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17`
- Whisper GGML/GGUF：`ggerganov/whisper.cpp` 仓库中的 `ggml-*.bin` / `ggml-*.gguf`
- Whisper-ONNX：`csukuangfj/sherpa-onnx-whisper-*`
- faster-whisper / FunASR：从 Hugging Face 或 ModelScope 下载对应模型目录

## 设置存储

- 持久化文件：`%USERPROFILE%\.dsh\voice-plus\settings.json`（原子写入，自动保存）
- 识别历史：`%USERPROFILE%\.dsh\voice-plus\history.json`（按保留策略自动清理）
- 模型目录：`%USERPROFILE%\.dsh\voice-plus\models`
- 麦克风设备选择：浏览器 `localStorage`（`dsh.voicePlus.microphoneId`）
- 临时文件：`%USERPROFILE%\.dsh\voice-plus\tmp`

主要设置字段：

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `uiLanguage` | `auto` | 界面语言：`auto`（跟随系统）/ `zh` / `en` / `ja` / `ko` |
| `micIconStyle` | `classic` | 麦克风图标风格：`classic` / `minimal` / `soft` |
| `soundTheme` | `soft` | 提示音主题：`soft` / `crisp` / `tech` / `chime` |
| `soundVolume` | `60` | 提示音音量（0–100） |
| `audioProcessing` | `compat` | 浏览器音频处理：`compat`（回声消除 + 降噪 + 自动增益）/ `standard`（仅回声消除）/ `raw`（全部关闭） |
| `smartEndpoint` | `true` | 智能提前收尾：预览以句末标点结尾且停顿约 0.7s 时提前结束 |
| `historyEnabled` | `true` | 是否记录识别历史；关闭后不再保存新结果，已有历史保留 |
| `historyRetention` | `both` | 保留策略：`count`（按条数）/ `days`（按天数）/ `both`（条数 + 天数）/ `forever`（永久保留） |
| `historyMaxItems` | `200` | 最多保留条数（5–2000，`count` / `both` 生效） |
| `historyMaxDays` | `30` | 最长保留天数（1–3650，`days` / `both` 生效） |
| `engine` | `auto` | `auto` / `sherpa-onnx` / `whisper-cpp` / `faster-whisper` / `funasr` / `deepseek-asr`（DeepSeek 官方云端服务） |
| `modelId` | `auto` | 扫描到的模型 id 或 `auto` |
| `modelPath` | `""` | 自定义模型路径，非空时优先使用 |
| `language` | `auto` | 识别语言提示 |
| `threads` | `0` | 推理线程数，0 为自动（最多 4） |
| `downloadSource` | `hf-mirror` | 模型下载源：`hf-mirror`（国内镜像）/ `huggingface`（官方） |
| `pipIndexUrl` | `https://mirrors.aliyun.com/pypi/simple/` | 引擎依赖安装使用的 pip 镜像源；留空使用 pip 默认源 |
| `vadSensitivity` | `60` | 0–100，越大越灵敏 |
| `silenceSeconds` | `1.5` | 停止说话多少秒后结束并发送（0.4–8） |
| `maxSegmentSeconds` | `30` | 单段最长秒数，超长自动切分 |
| `autoSend` | `true` | 停止说话后自动发送；关闭则插入草稿 |
| `insertMode` | `cursor` | 未自动发送时的插入方式：`cursor` / `append` / `replace` |
| `pauseWhileRunning` | `true` | 助手回复时暂停持续聆听 |
| `livePreview` | `true` | 实时字幕预览 |
| `sounds` | `true` | 提示音 |
| `stripFillers` | `false` | 去除语气词 |
| `replacements` | `[]` | `[{ "from": "...", "to": "..." }]` |
| `vocabulary` | `[]` | 自定义词库（热词增强），字符串数组，最多 200 条 |
| `hotkeys` | 见上 | `hold` / `toggle` / `continuous` / `cancel` |
| `globalHotkeys` | `true` | Windows 全局热键 |

## 项目结构

```text
dsh-voice-plus/
├─ package.json            # 插件清单（dsh.bundle / dsh.client / exports）
├─ cordis.patch.yml        # 向 Harness 注册的插件条目
├─ icon.svg                # 插件图标
├─ locale/                 # 插件元数据多语言（zh / en / ja / ko）
├─ lib/
│  ├─ index.js             # Host 入口：Cordis 插件、HTTP/SSE 路由、引擎与模型管理
│  ├─ i18n.js              # Host 端多语言词典与语言解析
│  ├─ settings.js          # 设置默认值、校验、原子持久化
│  ├─ models.js            # 模型格式识别与递归扫描
│  ├─ download.js          # HF / hf-mirror 下载与预设目录（多语言）
│  ├─ deepseek-asr.js      # DeepSeek 官方云端识别（/v1/tools/asr）与凭证检测
│  ├─ sherpa.js            # Sherpa-ONNX 识别封装
│  ├─ whispercpp.js        # whisper.cpp 识别封装
│  ├─ python-engines.js    # Python 解释器探测与模块检查
│  ├─ python-worker.js     # faster-whisper / FunASR 常驻 worker 管理
│  ├─ pyscripts/           # Python 常驻 worker（engine_worker.py）
│  ├─ postprocess.js       # 词库偏置、模糊纠错、语气词与替换规则
│  ├─ hotkeys.js           # Windows 全局热键监听
│  ├─ wav.js               # WAV 解析
│  ├─ runtime.js           # 定位 Harness 内置模块与 Python
│  └─ client.js            # 由 client-src 构建生成的客户端 bundle（已提交）
├─ client-src/             # 客户端源码（拼接后打包为 lib/client.js）
│  ├─ i18n.js              # 客户端多语言词典（zh / en / ja / ko）
│  ├─ base.js              # 默认设置与通用工具
│  ├─ audio.js             # 麦克风采集、VAD、重采样、WAV 编码
│  ├─ styles.js            # 内联样式
│  ├─ icons.js             # SVG 图标
│  ├─ controller.js        # 语音状态机、转写、发送、设置同步
│  ├─ ui.js                # 设置面板、HUD、右键菜单、确认弹窗
│  └─ entry.js             # 插件入口与 Slot 注册
├─ vendor/whisper/         # whisper.cpp Windows x64 二进制与 LICENSE
├─ build-client.mjs        # 客户端构建脚本
├─ README.md / README.en.md
└─ LICENSE
```

## 开发

```bash
# 修改 client-src/* 后重新生成 lib/client.js（无需安装依赖）
node build-client.mjs

# 语法检查
node --check lib/index.js
node --check lib/client.js
```

- 客户端源码按 `i18n.js → base.js → audio.js → styles.js → icons.js → controller.js → ui.js → entry.js` 顺序拼接进 `lib/client.js`，共享同一作用域；新增片段时需同步更新 `build-client.mjs`
- 修改客户端后重启 Harness 生效；Host 代码在插件重载 / 重启后生效
- 新增界面文案时请同时补齐 `zh / en / ja / ko` 四套词典（客户端 `client-src/i18n.js`，Host `lib/i18n.js`），并保持 `{占位符}` 一致

## 实现说明

- **Host 半侧**（`lib/index.js`）：Cordis 插件，在 `ctx.webServer` 注册带认证的 `/voice-plus/*` HTTP 接口；不需要额外 npm 依赖，所有引擎通过 Node 内置模块与 Harness 安装目录内已有模块运行
- **Client 半侧**（`lib/client.js`，由 `client-src/*` 拼接构建）：lazy-CJS 浏览器 bundle，通过 `conversation.input.activity` Slot 注入输入框工具栏，使用 WebAudio `ScriptProcessorNode` 采集 PCM、自适应能量 VAD 分段、离线重采样为 16 kHz 单声道 WAV 后上传 Host 识别
- **通信接口**（同源、需登录会话）：
  - `GET /voice-plus/state`：设置、引擎、模型、当前状态
  - `GET /voice-plus/events`：SSE（`state` 状态推送、`hotkey` 全局热键事件）
  - `POST /voice-plus/settings`：增量保存设置（含 `uiLanguage`）
  - `POST /voice-plus/transcribe`：`audio/wav` 原始字节，头 `x-voice-plus-language`、`x-voice-plus-partial: 1`
  - `POST /voice-plus/scan` / `warmup` / `unload` / `open-folder`
  - `POST /voice-plus/download`（`{ "id": "<预设 id>" }`）与 `POST /voice-plus/download/cancel`：下载 / 取消预设模型，进度通过 `state` 推送
  - `POST /voice-plus/download/inspect`（`{ "repo": "owner/repo 或链接" }`）：查询任意公开仓库文件列表与建议勾选；`POST /voice-plus/download/custom`（`{ "repo", "files": [{ "path", "sizeBytes" }], "folder" }`）：下载任意仓库所选文件
  - `POST /voice-plus/engines/install`（`{ "engine": "faster-whisper" | "funasr" }`）与 `POST /voice-plus/engines/install/cancel`：通过 pip 安装 / 取消可选引擎依赖，进度通过 `state.install` 推送
  - `POST /voice-plus/engines/uninstall`（`{ "engine": "faster-whisper" | "funasr" }`）：通过 `pip uninstall -y` 卸载已安装的可选引擎依赖；若当前设置指向该引擎或其模型，会重置为 `auto`
  - `POST /voice-plus/models/delete`（`{ "id": "<模型 id>" }`）：删除模型文件或目录（仅允许插件模型根目录之内、且不包含其他模型的路径）；若删除的是当前模型会重置 `modelId` / 自定义 `modelPath` 并重新扫描
  - `POST /voice-plus/history`：识别历史操作，`action` 可为 `add`（`{ "entry": { id, text, at, status, engine, model, inferenceSeconds, sessionId } }`）、`update`（`{ "id", "patch": { "status" } }`）、`delete`（`{ "id" }`）、`clear`；历史按当前保留策略裁剪并写入 `history.json`

## 故障排查

- **提示麦克风权限被拒绝 / 找不到设备**：检查系统「麦克风隐私权限」及 Harness 的麦克风权限，在设置面板重新选择输入设备
- **提示未找到模型**：确认模型放在 `.dsh\voice-plus\models` 或填写自定义路径后点击「重新扫描」；whisper.cpp 模型需 ≥ 4 MB 且为 GGML/GGUF 文件
- **faster-whisper / FunASR 显示不可用**：在设置面板点击「安装」，或执行 `python -m pip install faster-whisper` / `python -m pip install funasr`，或在设置中填写有效的 `pythonPath` 后重新扫描
- **界面语言不是想要的语言**：在「语音输入设置 → 通用 → 界面语言」中手动选择；选「跟随系统」时会按浏览器语言自动匹配
- **热键无反应**：可能与其他软件冲突，在设置面板重新捕获组合键；全局热键仅 Windows 支持
- **修改了 `client-src`**：执行 `node build-client.mjs` 重新生成 `lib/client.js` 并重启 Harness

## 第三方组件与许可

- 本项目以 [MIT License](./LICENSE) 开源
- `vendor/whisper/` 内置 [whisper.cpp](https://github.com/ggerganov/whisper.cpp) Windows x64 可执行文件与动态库，遵循其 MIT 许可（见 `vendor/whisper/LICENSE.whisper.cpp.txt`）
- `sherpa-onnx-node`、React 等运行时依赖由 DeepSeek Harness 自身提供，不随本仓库分发
