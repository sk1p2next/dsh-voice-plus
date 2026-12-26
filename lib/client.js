window.__ModuleLoader__.load({
  id: `dsh-voice-plus`,
  factory: require => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: `Module` });
var React = require('react');
var ReactDOM = require('react-dom');
/* ---- i18n.js ---- */
/* ---------------------------------------------------------------- i18n */
const UI_LANGUAGE_VALUES = ['auto', 'zh', 'en', 'ja', 'ko']
const UI_LOCALES = ['zh', 'en', 'ja', 'ko']
const UI_LANGUAGE_NATIVE_LABELS = { zh: '简体中文', en: 'English', ja: '日本語', ko: '한국어' }

const MESSAGES = {
  zh: {
    hostConnecting: '正在连接语音服务…',
    hostOffline: '语音服务未连接',
    hostReady: '语音服务已就绪',
    micTooltip: '语音输入：点击开始 / 停止聆听（{toggle}）',
    micTooltipHint: '按住 {hold} 说话 · 点击持续聆听',
    micTooltipIdle: '语音输入：点击开始聆听（按住 {hold} 说话）',
    micTooltipListening: '正在聆听… 再点一次开启持续聆听（按 {cancel} 取消）',
    micTooltipContinuous: '持续聆听中 · 点击停止聆听（按 {cancel} 取消）',
    micMenuIdle: '停止聆听（空闲）',
    micMenuIdleDesc: '关闭麦克风',
    micMenuListening: '单次聆听',
    micMenuListeningDesc: '说完自动发送后停止',
    micMenuContinuous: '持续聆听',
    micMenuContinuousDesc: '发送后继续监听',
    micMenuSettings: '语音输入设置…',
    micMenuHint: '右键切换聆听状态',
    settings: '语音输入设置',
    cancel: '取消 (Esc)',
    finish: '完成并识别',
    sendNow: '立即识别',
    stopContinuous: '停止聆听',
    listening: '正在聆听…',
    listeningHold: '按住说话中… 松开结束',
    listeningContinuous: '持续聆听中 · 请说话',
    speaking: '正在说话…',
    transcribing: '正在识别…',
    delivering: '正在发送…',
    paused: '助手回复中，已暂停聆听',
    noSpeech: '未检测到语音',
    sent: '已发送',
    inserted: '已插入草稿',
    recognizeFailed: '识别失败：{message}',
    micPermission: '麦克风权限被拒绝，请在系统设置中允许后重试',
    micMissing: '未找到可用的麦克风设备',
    micBusy: '麦克风被其他应用占用',
    micGeneric: '无法访问麦克风：{message}',
    saveFailed: '保存设置失败：{message}',
    scan: '重新扫描',
    scanning: '扫描中…',
    warmup: '预热模型',
    unload: '释放模型内存',
    openFolder: '打开模型目录',
    generalTitle: '通用',
    uiLanguageLabel: '界面语言',
    uiLanguageHint: '切换设置面板、菜单与提示文字的语言，立即生效。',
    uiLanguageAuto: '跟随系统',
    appearanceTitle: '外观与音效',
    micIconStyleLabel: '麦克风图标风格',
    micIconStyleDesc: '切换输入框旁麦克风按钮的图标样式（空闲、聆听中、持续聆听均有对应形态）。',
    iconStyleClassic: '经典',
    iconStyleMinimal: '线条',
    iconStyleSoft: '圆润',
    soundThemeLabel: '提示音风格',
    soundThemeDesc: '开始、发送、取消、出错时的提示音；可点击右侧按钮试听。',
    soundThemeSoft: '柔和',
    soundThemeCrisp: '清脆',
    soundThemeTech: '科技',
    soundThemeChime: '钟声',
    soundVolumeLabel: '提示音音量',
    soundPreview: '试听',
    smartEndpoint: '智能提前收尾',
    smartEndpointDesc: '说话停顿后若预览已出现句末标点（。？！），提前约 0.7 秒结束并发送，减少等待；未出现标点时仍按上面的静音等待时间。',
    audioProcessingLabel: '音频处理模式',
    audioProcessingHint: '下次开始聆听时生效。若识别易受环境噪声干扰，可尝试“标准”或“原始”模式获得更真实的语音。',
    audioProcessingCompat: '兼容（回声消除 + 降噪 + 自动增益）',
    audioProcessingStandard: '标准（仅回声消除）',
    audioProcessingRaw: '原始（全部关闭）',
    qualityRecommended: '推荐',
    qualityLow: '低精度',
    lowQualityHint: '当前模型精度较低，建议切换到高精度模型以获得更准确的识别结果。',
    switchToRecommended: '切换到推荐模型',
    downloadRecommended: '下载推荐模型（SenseVoice）',
    tabGeneral: '通用',
    tabModels: '模型',
    tabVoice: '语音',
    tabHistory: '历史',
    historyEnabled: '记录识别历史',
    historyEnabledDesc: '关闭后不再记录新的识别结果，已有历史仍保留，可手动清空。',
    historyDisabledNote: '历史记录已关闭，新的识别结果不会保存。',
    historyRetentionLabel: '保留策略',
    historyRetentionCount: '按条数',
    historyRetentionDays: '按天数',
    historyRetentionBoth: '条数 + 天数',
    historyRetentionForever: '永久保留',
    historyRetentionHint: '超出策略的历史会在保存时自动清理；修改后立即生效。',
    historyMaxItems: '最多保留条数',
    historyMaxDays: '最长保留天数',
    historyUnitItems: '{count} 条',
    historyUnitDays: '{count} 天',
    historySearchPlaceholder: '搜索历史文本、模型或会话…',
    historyNoMatch: '没有匹配的历史记录',
    historyEmptyHint: '完成的识别结果会显示在这里，可按会话导出。',
    historyCountSummary: '共 {count} 条 · {sessions} 个会话',
    historyCurrentSession: '当前会话',
    historySessionLabel: '会话 {id}',
    historyNoSession: '未关联会话',
    historyExportSession: '导出本会话',
    historyExportCurrent: '导出当前会话',
    historyExportAllMd: '导出全部 (Markdown)',
    historyExportAllJson: '导出全部 (JSON)',
    historyExportEmpty: '暂无可导出的历史记录',
    historyExportDone: '已导出 {count} 条记录',
    historyExportFailed: '导出失败：{message}',
    historyClear: '清空历史',
    historyClearTitle: '清空全部识别历史？',
    historyClearMessage: '将删除本机保存的全部 {count} 条历史记录，此操作不可恢复。',
    historyDeleteItem: '删除该条记录',
    engineTitle: '识别引擎与模型',
    engineLabel: '引擎',
    engineAuto: '自动选择（按可用性）',
    modelLabel: '模型',
    modelAuto: '自动（优先最快可用的模型）',
    modelPathLabel: '自定义模型路径',
    modelPathPlaceholder: '留空则使用上面的模型；可填 .gguf/.bin 文件或模型目录',
    languageLabel: '识别语言',
    languageAuto: '自动检测',
    threadsLabel: '推理线程数（0 = 自动）',
    engineStatusLabel: '当前状态',
    engineAvailable: '可用引擎',
    engineNeedInstall: '未安装依赖（可点击安装）',
    engineInstalling: '正在安装…',
    installEngine: '点击安装',
    engineInstallCancel: '取消安装',
    engineUninstall: '卸载',
    engineUninstalling: '正在卸载…',
    engineUninstallCancel: '取消卸载',
    engineUninstallConfirmTitle: '卸载引擎 {name}？',
    engineUninstallConfirmMessage: '将使用 pip 卸载 Python 包 {package}。卸载后该引擎不可用，相关模型将无法用它识别，之后仍可重新安装。确定要继续吗？',
    engineUninstallDone: '卸载完成，引擎依赖已移除',
    engineUninstallFailed: '卸载失败：{message}',
    engineInstallNote: '可选引擎依赖通过 Harness 自带 Python 的 pip 安装或卸载；faster-whisper 体积较小，FunASR 会安装 PyTorch 等依赖、体积较大且耗时较长。',
    engineInstallDone: '安装完成，引擎已可用',
    engineInstallFailed: '安装失败：{message}',
    engineReadyBadge: '已就绪',
    installedModelsTitle: '已安装模型（{count}）',
    modelActiveBadge: '当前',
    modelDelete: '删除',
    modelDeleteConfirmTitle: '删除模型 {name}？',
    modelDeleteConfirmMessage: '将从磁盘永久删除该模型（{size}），删除后无法继续使用，此操作不可恢复。确定要删除吗？',
    modelDeleteFailed: '删除模型失败：{message}',
    modelFileLabel: '模型路径',
    noModels: '未发现本地模型：请把模型放入模型目录，或在上面指定模型路径。',
    modelsFound: '已发现 {count} 个本地模型',
    downloadTitle: '下载模型（Hugging Face / hf-mirror）',
    downloadSourceLabel: '下载源',
    downloadSourceHint: '国内网络推荐 hf-mirror.com；官方源可访问时可选 Hugging Face。',
    downloadSourceHfMirror: '国内镜像 hf-mirror.com',
    downloadSourceHuggingFace: 'Hugging Face 官方 huggingface.co',
    cloudEngineNote: '官方服务模式：音频会发送到 DeepSeek 官方云端识别（/v1/tools/asr），使用 Harness 的 DeepSeek 账号或 API Key 鉴权；此模式下关闭实时字幕预览与本地模型选择。',
    downloadDesc: '一键从所选源下载主流语音模型到本机模型目录，完成后自动出现在模型列表。',
    downloadBtn: '下载',
    downloading: '下载中…',
    downloadInstalled: '已安装',
    downloadCancel: '取消下载',
    downloadDone: '下载完成，模型已加入模型列表',
    downloadCancelled: '已取消下载',
    downloadFailed: '下载失败：{message}',
    downloadProgressFiles: '文件 {index}/{count}',
    downloadNoPresets: '模型目录加载中…',
    customTitle: '自定义模型（任意 Hugging Face 仓库）',
    customDesc: '输入仓库名（owner/repo）或模型页面链接，查看文件后勾选要下载的文件；支持任意公开的 Hugging Face 仓库。',
    customPlaceholder: '例如 csukuangfj/sherpa-onnx-paraformer-zh-2023-09-14 或 huggingface.co/... 链接',
    customInspect: '查看文件',
    customInspecting: '获取文件列表…',
    customFilesSelected: '已选 {selected}/{total} 个文件',
    customSelectAll: '全选',
    customSelectNone: '清空',
    customFolderLabel: '目标子目录（留空使用仓库名）',
    customFolderHint: '多文件模型会放入 models/<子目录>；单个 .bin/.gguf/.ggml 文件会直接放入 models 目录。',
    customDownload: '下载所选（{count}）',
    customNothingSelected: '请先勾选要下载的文件',
    customRepoRequired: '请输入仓库名或链接',
    hotkeyTitle: '热键配置',
    hotkeyHold: '按住说话',
    hotkeyToggle: '开始 / 停止持续聆听',
    hotkeyContinuous: '开启 / 关闭持续聆听',
    hotkeyCancel: '取消当前录音',
    globalHotkeys: '全局热键（窗口未聚焦时也生效）',
    globalHotkeysDesc: '仅 Windows 支持；只监听按键状态，不会拦截其他应用。',
    globalHotkeysUnsupported: '全局热键不可用：{reason}',
    hotkeyHint: '点击后按下新的组合键；Backspace 清除绑定，Esc 取消。',
    hotkeyConflict: '与“{name}”冲突',
    hotkeyPress: '请按下组合键…',
    hotkeyNotSet: '未设置',
    voiceTitle: '说话与发送',
    autoSend: '停止说话后自动发送',
    autoSendDesc: '关闭后，识别文字只插入输入框草稿，由你手动发送。',
    insertModeLabel: '未自动发送时的插入方式',
    insertCursor: '插入到光标处',
    insertAppend: '追加到草稿末尾',
    insertReplace: '替换整个草稿',
    pauseWhileRunning: '助手回复时暂停持续聆听',
    pauseWhileRunningDesc: '持续对话会在助手回复完成后自动继续监听。',
    vadTitle: '语音检测（VAD）',
    silenceLabel: '停止说话后等待发送',
    silenceUnit: '{seconds} 秒',
    sensitivityLabel: '收音灵敏度',
    sensitivityHint: '数值越大越容易触发；可结合音量条调整。',
    maxSegmentLabel: '单段最长时长',
    maxSegmentUnit: '{seconds} 秒',
    livePreview: '实时字幕预览',
    livePreviewDesc: '说话过程中持续显示识别预览（会略增 CPU 占用）。',
    postTitle: '文本后处理',
    vocabularyLabel: '自定义词库（热词增强，每行一个词条）',
    vocabularyPlaceholder: '例如：\n人工智能\n语音识别\n知识图谱\n项目管理',
    vocabularyDesc: '词条会作为解码提示用于 Whisper / faster-whisper / FunASR；所有引擎都会对识别结果做纠错：英文/数字词条忽略大小写与空格差异，4 字及以上中文词条可纠正 1 个错字。最多 200 条。',
    vocabularyApply: '应用词库',
    vocabularyApplied: '词库已应用',
    vocabularyCount: '当前生效 {count} 条',
    stripFillers: '去除语气词（嗯、啊、呃…）',
    replacementsLabel: '自定义替换规则（每行一条：原文=>替换为）',
    replacementsApply: '应用替换规则',
    replacementsApplied: '已应用',
    sounds: '提示音',
    micSection: '麦克风',
    micDevice: '输入设备',
    micDefault: '系统默认设备',
    micRefresh: '刷新设备',
    recentTitle: '最近识别',
    recentEmpty: '暂无识别记录',
    copy: '复制',
    copied: '已复制',
    copyFailed: '复制失败',
    statusSent: '已发送',
    statusInserted: '已插入',
    statusPending: '待发送',
    statusFailed: '失败',
    statusDiscarded: '已取消',
    hostSettingsNote: '设置保存在本机 DSH 数据目录，修改会自动生效并同步到其他窗口。',
    loadingModels: '正在扫描模型…',
    modelLoaded: '已加载',
    modelNotLoaded: '未加载',
    modelLoading: '加载中…',
    testMicLevel: '音量',
    actionHold: '按住说话',
    actionToggle: '切换录音',
    actionContinuous: '持续聆听',
    actionCancel: '取消录音',
    languageNames: {
      auto: '自动检测', zh: '中文', en: 'English', yue: '粤语', ja: '日本語', ko: '한국어',
      fr: 'Français', de: 'Deutsch', es: 'Español', ru: 'Русский', pt: 'Português', it: 'Italiano',
    },
    close: '关闭',
    ok: '知道了',
    noSpeechShort: '未检测到语音',
    insertFailed: '写入输入框失败，请检查输入框状态后重试',
    hotkeyInvalid: '需要至少一个修饰键（Ctrl/Alt/Shift/Meta）或 F1–F12 功能键',
    saving: '保存中…',
    saved: '已保存',
    hudCancelHint: '按 {key} 取消',
  },
  en: {
    hostConnecting: 'Connecting to voice service…',
    hostOffline: 'Voice service is not connected',
    hostReady: 'Voice service ready',
    micTooltip: 'Voice input: click to start / stop listening ({toggle})',
    micTooltipHint: 'Hold {hold} to talk · click to keep listening',
    micTooltipIdle: 'Voice input: click to start listening (hold {hold} to talk)',
    micTooltipListening: 'Listening… click again for continuous listening (press {cancel} to cancel)',
    micTooltipContinuous: 'Listening continuously · click to stop (press {cancel} to cancel)',
    micMenuIdle: 'Stop listening (idle)',
    micMenuIdleDesc: 'Turn the microphone off',
    micMenuListening: 'Listen once',
    micMenuListeningDesc: 'Auto-send after speech, then stop',
    micMenuContinuous: 'Continuous listening',
    micMenuContinuousDesc: 'Keep listening after each send',
    micMenuSettings: 'Voice input settings…',
    micMenuHint: 'Right-click to switch listening state',
    settings: 'Voice input settings',
    cancel: 'Cancel (Esc)',
    finish: 'Finish & recognize',
    sendNow: 'Recognize now',
    stopContinuous: 'Stop listening',
    listening: 'Listening…',
    listeningHold: 'Listening (hold)… release to finish',
    listeningContinuous: 'Listening continuously · speak now',
    speaking: 'Speaking…',
    transcribing: 'Transcribing…',
    delivering: 'Sending…',
    paused: 'Paused while the assistant replies',
    noSpeech: 'No speech detected',
    sent: 'Sent',
    inserted: 'Inserted into draft',
    recognizeFailed: 'Recognition failed: {message}',
    micPermission: 'Microphone permission was denied. Allow it in system settings and retry.',
    micMissing: 'No available microphone device found',
    micBusy: 'The microphone is being used by another application',
    micGeneric: 'Cannot access the microphone: {message}',
    saveFailed: 'Failed to save settings: {message}',
    scan: 'Rescan',
    scanning: 'Scanning…',
    warmup: 'Warm up model',
    unload: 'Release model memory',
    openFolder: 'Open models folder',
    generalTitle: 'General',
    uiLanguageLabel: 'Interface language',
    uiLanguageHint: 'Language of the settings panel, menus and notices. Applies immediately.',
    uiLanguageAuto: 'System default',
    appearanceTitle: 'Appearance & sounds',
    micIconStyleLabel: 'Microphone icon style',
    micIconStyleDesc: 'Changes the microphone button glyph next to the composer (idle, listening and continuous states each have a matching shape).',
    iconStyleClassic: 'Classic',
    iconStyleMinimal: 'Line',
    iconStyleSoft: 'Soft',
    soundThemeLabel: 'Sound cue style',
    soundThemeDesc: 'Cues for start, send, cancel and errors; use the button to preview.',
    soundThemeSoft: 'Soft',
    soundThemeCrisp: 'Crisp',
    soundThemeTech: 'Tech',
    soundThemeChime: 'Chime',
    soundVolumeLabel: 'Sound volume',
    soundPreview: 'Preview',
    smartEndpoint: 'Smart early finish',
    smartEndpointDesc: 'After you pause, if the live preview already ends with sentence punctuation (. ? !), finish and send about 0.7s earlier. Without punctuation, the silence wait above still applies.',
    audioProcessingLabel: 'Audio processing',
    audioProcessingHint: 'Applies on the next listening session. If recognition struggles with noisy environments, try Standard or Raw for more natural speech.',
    audioProcessingCompat: 'Compatible (echo cancellation + noise suppression + AGC)',
    audioProcessingStandard: 'Standard (echo cancellation only)',
    audioProcessingRaw: 'Raw (all off)',
    qualityRecommended: 'Recommended',
    qualityLow: 'Low accuracy',
    lowQualityHint: 'The current model has low accuracy. Switch to a higher-quality model for better results.',
    switchToRecommended: 'Switch to recommended model',
    downloadRecommended: 'Download recommended model (SenseVoice)',
    tabGeneral: 'General',
    tabModels: 'Models',
    tabVoice: 'Voice',
    tabHistory: 'History',
    historyEnabled: 'Record transcript history',
    historyEnabledDesc: 'When off, new transcripts are not recorded; existing entries remain until cleared.',
    historyDisabledNote: 'History recording is off; new transcripts will not be saved.',
    historyRetentionLabel: 'Retention policy',
    historyRetentionCount: 'By item count',
    historyRetentionDays: 'By days',
    historyRetentionBoth: 'Count + days',
    historyRetentionForever: 'Keep forever',
    historyRetentionHint: 'Entries outside the policy are pruned automatically when saved; changes apply immediately.',
    historyMaxItems: 'Max items',
    historyMaxDays: 'Max age (days)',
    historyUnitItems: '{count} items',
    historyUnitDays: '{count} days',
    historySearchPlaceholder: 'Search text, model or session…',
    historyNoMatch: 'No matching history',
    historyEmptyHint: 'Finished transcripts appear here and can be exported per session.',
    historyCountSummary: '{count} entries · {sessions} sessions',
    historyCurrentSession: 'Current session',
    historySessionLabel: 'Session {id}',
    historyNoSession: 'No session',
    historyExportSession: 'Export session',
    historyExportCurrent: 'Export current session',
    historyExportAllMd: 'Export all (Markdown)',
    historyExportAllJson: 'Export all (JSON)',
    historyExportEmpty: 'Nothing to export',
    historyExportDone: 'Exported {count} entries',
    historyExportFailed: 'Export failed: {message}',
    historyClear: 'Clear history',
    historyClearTitle: 'Clear all transcript history?',
    historyClearMessage: 'This permanently deletes all {count} saved entries on this device.',
    historyDeleteItem: 'Delete entry',
    engineTitle: 'Engine & model',
    engineLabel: 'Engine',
    engineAuto: 'Automatic (first available)',
    modelLabel: 'Model',
    modelAuto: 'Automatic (fastest available first)',
    modelPathLabel: 'Custom model path',
    modelPathPlaceholder: 'Leave empty to use the model above; a .gguf/.bin file or a model folder',
    languageLabel: 'Language',
    languageAuto: 'Auto detect',
    threadsLabel: 'Inference threads (0 = auto)',
    engineStatusLabel: 'Status',
    engineAvailable: 'Engines',
    engineNeedInstall: 'Dependencies not installed (click to install)',
    engineInstalling: 'Installing…',
    installEngine: 'Install',
    engineInstallCancel: 'Cancel install',
    engineUninstall: 'Uninstall',
    engineUninstalling: 'Uninstalling…',
    engineUninstallCancel: 'Cancel uninstall',
    engineUninstallConfirmTitle: 'Uninstall engine {name}?',
    engineUninstallConfirmMessage: 'The Python package {package} will be removed with pip. Models that rely on this engine will stop working until it is installed again. Continue?',
    engineUninstallDone: 'Uninstalled — engine dependency removed',
    engineUninstallFailed: 'Uninstall failed: {message}',
    engineInstallNote: 'Optional engine dependencies are installed or removed with pip using the Python bundled with Harness. faster-whisper is small; FunASR pulls PyTorch and takes much longer.',
    engineInstallDone: 'Installed — engine is now available',
    engineInstallFailed: 'Installation failed: {message}',
    engineReadyBadge: 'Ready',
    installedModelsTitle: 'Installed models ({count})',
    modelActiveBadge: 'Active',
    modelDelete: 'Delete',
    modelDeleteConfirmTitle: 'Delete model {name}?',
    modelDeleteConfirmMessage: 'This permanently removes the model from disk ({size}); it can no longer be used. This cannot be undone. Delete it?',
    modelDeleteFailed: 'Failed to delete model: {message}',
    modelFileLabel: 'Model path',
    noModels: 'No local models found. Put a model into the models folder or set a model path above.',
    modelsFound: '{count} local model(s) found',
    downloadTitle: 'Download models (Hugging Face / hf-mirror)',
    downloadSourceLabel: 'Download source',
    downloadSourceHint: 'hf-mirror.com is recommended in China; choose Hugging Face when the official site is reachable.',
    downloadSourceHfMirror: 'hf-mirror.com (China mirror)',
    downloadSourceHuggingFace: 'Hugging Face official (huggingface.co)',
    cloudEngineNote: 'Official service mode: audio is uploaded to DeepSeek official cloud recognition (/v1/tools/asr) and authorized by your Harness DeepSeek account or API key. Live caption previews and local model selection are disabled in this mode.',
    downloadDesc: 'Download popular speech models into the local models folder; they appear in the model list automatically.',
    downloadBtn: 'Download',
    downloading: 'Downloading…',
    downloadInstalled: 'Installed',
    downloadCancel: 'Cancel download',
    downloadDone: 'Download complete — the model was added to the list',
    downloadCancelled: 'Download cancelled',
    downloadFailed: 'Download failed: {message}',
    downloadProgressFiles: 'File {index}/{count}',
    downloadNoPresets: 'Loading model catalog…',
    customTitle: 'Custom model (any Hugging Face repo)',
    customDesc: 'Enter an owner/repo or model page URL, list files, then select what to download. Works with any public Hugging Face repository.',
    customPlaceholder: 'e.g. csukuangfj/sherpa-onnx-paraformer-zh-2023-09-14 or a huggingface.co/... URL',
    customInspect: 'List files',
    customInspecting: 'Fetching files…',
    customFilesSelected: '{selected}/{total} files selected',
    customSelectAll: 'Select all',
    customSelectNone: 'Clear',
    customFolderLabel: 'Target subfolder (empty = repo name)',
    customFolderHint: 'Multi-file models go to models/<subfolder>; a single .bin/.gguf/.ggml goes directly to models.',
    customDownload: 'Download selected ({count})',
    customNothingSelected: 'Select at least one file first',
    customRepoRequired: 'Enter a repository or URL',
    hotkeyTitle: 'Hotkeys',
    hotkeyHold: 'Push to talk (hold)',
    hotkeyToggle: 'Start / stop continuous listening',
    hotkeyContinuous: 'Toggle continuous listening',
    hotkeyCancel: 'Cancel current recording',
    globalHotkeys: 'Global hotkeys (work when unfocused)',
    globalHotkeysDesc: 'Windows only; only observes key state and never blocks other apps.',
    globalHotkeysUnsupported: 'Global hotkeys unavailable: {reason}',
    hotkeyHint: 'Click, then press the new combination; Backspace clears, Esc cancels.',
    hotkeyConflict: 'Conflicts with “{name}”',
    hotkeyPress: 'Press keys…',
    hotkeyNotSet: 'Not set',
    voiceTitle: 'Speech & sending',
    autoSend: 'Auto-send after you stop speaking',
    autoSendDesc: 'When off, recognized text is only inserted into the draft for manual sending.',
    insertModeLabel: 'Insertion mode without auto-send',
    insertCursor: 'At cursor',
    insertAppend: 'Append to draft',
    insertReplace: 'Replace draft',
    pauseWhileRunning: 'Pause continuous listening while assistant replies',
    pauseWhileRunningDesc: 'Continuous mode resumes automatically once the reply completes.',
    vadTitle: 'Voice activity detection',
    silenceLabel: 'Send after silence of',
    silenceUnit: '{seconds}s',
    sensitivityLabel: 'Microphone sensitivity',
    sensitivityHint: 'Higher values trigger more easily; tune with the live level.',
    maxSegmentLabel: 'Max segment length',
    maxSegmentUnit: '{seconds}s',
    livePreview: 'Live caption preview',
    livePreviewDesc: 'Show interim recognition while speaking (small extra CPU cost).',
    postTitle: 'Text post-processing',
    vocabularyLabel: 'Custom vocabulary (hotwords, one per line)',
    vocabularyPlaceholder: 'e.g.\nMachine Learning\nCustomer Success\nProject Phoenix\nKnowledge Graph',
    vocabularyDesc: 'Terms are used as decoding prompts for Whisper / faster-whisper / FunASR. For all engines, Latin/digit terms ignore case and spacing, and Chinese terms of 4+ characters tolerate one misrecognized character. Up to 200 terms.',
    vocabularyApply: 'Apply vocabulary',
    vocabularyApplied: 'Vocabulary applied',
    vocabularyCount: '{count} active term(s)',
    stripFillers: 'Remove filler words (um, uh, 嗯, 啊…)',
    replacementsLabel: 'Replacements (one per line: from=>to)',
    replacementsApply: 'Apply replacements',
    replacementsApplied: 'Applied',
    sounds: 'Sound cues',
    micSection: 'Microphone',
    micDevice: 'Input device',
    micDefault: 'System default device',
    micRefresh: 'Refresh devices',
    recentTitle: 'Recent transcripts',
    recentEmpty: 'No transcripts yet',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Copy failed',
    statusSent: 'sent',
    statusInserted: 'inserted',
    statusPending: 'pending',
    statusFailed: 'failed',
    statusDiscarded: 'discarded',
    hostSettingsNote: 'Settings are stored in your local DSH data folder, applied immediately and synced across windows.',
    loadingModels: 'Scanning models…',
    modelLoaded: 'Loaded',
    modelNotLoaded: 'Not loaded',
    modelLoading: 'Loading…',
    testMicLevel: 'Level',
    actionHold: 'Push to talk',
    actionToggle: 'Toggle recording',
    actionContinuous: 'Continuous listening',
    actionCancel: 'Cancel recording',
    languageNames: {
      auto: 'Auto detect', zh: '中文', en: 'English', yue: 'Cantonese', ja: '日本語', ko: '한국어',
      fr: 'Français', de: 'Deutsch', es: 'Español', ru: 'Русский', pt: 'Português', it: 'Italiano',
    },
    close: 'Close',
    ok: 'Got it',
    noSpeechShort: 'No speech',
    insertFailed: 'Could not write into the composer. Check the draft state and retry.',
    hotkeyInvalid: 'Requires at least one modifier (Ctrl/Alt/Shift/Meta) or an F1–F12 key',
    saving: 'Saving…',
    saved: 'Saved',
    hudCancelHint: 'Press {key} to cancel',
  },
  ja: {
    hostConnecting: '音声サービスに接続しています…',
    hostOffline: '音声サービスに接続されていません',
    hostReady: '音声サービスの準備ができました',
    micTooltip: '音声入力：クリックでリスニング開始 / 停止（{toggle}）',
    micTooltipHint: '{hold} を押して話す · クリックで連続リスニング',
    micTooltipIdle: '音声入力：クリックでリスニング開始（{hold} を押して話す）',
    micTooltipListening: 'リスニング中… もう一度クリックで連続リスニング（{cancel} でキャンセル）',
    micTooltipContinuous: '連続リスニング中 · クリックで停止（{cancel} でキャンセル）',
    micMenuIdle: 'リスニングを停止（待機）',
    micMenuIdleDesc: 'マイクをオフにする',
    micMenuListening: '1 回だけリスニング',
    micMenuListeningDesc: '話し終えたら自動送信して停止',
    micMenuContinuous: '連続リスニング',
    micMenuContinuousDesc: '送信後もリスニングを継続',
    micMenuSettings: '音声入力の設定…',
    micMenuHint: '右クリックでリスニング状態を切り替え',
    settings: '音声入力の設定',
    cancel: 'キャンセル (Esc)',
    finish: '完了して認識',
    sendNow: '今すぐ認識',
    stopContinuous: 'リスニングを停止',
    listening: 'リスニング中…',
    listeningHold: '押して話しています… 離すと終了',
    listeningContinuous: '連続リスニング中 · 話してください',
    speaking: '話し中…',
    transcribing: '認識中…',
    delivering: '送信中…',
    paused: 'アシスタントの返信中、リスニングを一時停止しています',
    noSpeech: '音声が検出されませんでした',
    sent: '送信しました',
    inserted: '下書きに挿入しました',
    recognizeFailed: '認識に失敗しました：{message}',
    micPermission: 'マイクの権限が拒否されました。システム設定で許可してから再試行してください',
    micMissing: '利用可能なマイクデバイスが見つかりません',
    micBusy: 'マイクが他のアプリケーションによって使用されています',
    micGeneric: 'マイクにアクセスできません：{message}',
    saveFailed: '設定の保存に失敗しました：{message}',
    scan: '再スキャン',
    scanning: 'スキャン中…',
    warmup: 'モデルをウォームアップ',
    unload: 'モデルメモリを解放',
    openFolder: 'モデルフォルダーを開く',
    generalTitle: '一般',
    uiLanguageLabel: '表示言語',
    uiLanguageHint: '設定パネル・メニュー・通知の言語を切り替えます。すぐに反映されます。',
    uiLanguageAuto: 'システムに従う',
    appearanceTitle: '外観とサウンド',
    micIconStyleLabel: 'マイクアイコンのスタイル',
    micIconStyleDesc: '入力欄横のマイクボタンのアイコンを切り替えます（待機・リスニング中・連続リスニングそれぞれに対応）。',
    iconStyleClassic: 'クラシック',
    iconStyleMinimal: 'ライン',
    iconStyleSoft: 'ラウンド',
    soundThemeLabel: '通知音スタイル',
    soundThemeDesc: '開始・送信・キャンセル・エラー時の通知音。右のボタンで試聴できます。',
    soundThemeSoft: 'ソフト',
    soundThemeCrisp: 'クリスプ',
    soundThemeTech: 'テック',
    soundThemeChime: 'チャイム',
    soundVolumeLabel: '通知音の音量',
    soundPreview: '試聴',
    smartEndpoint: 'スマート早期終了',
    smartEndpointDesc: '話し終えて一時停止したとき、プレビューが文末記号（。？！）で終わっていれば約 0.7 秒早く確定・送信します。記号がない場合は上記の無音待ち時間に従います。',
    audioProcessingLabel: '音声処理モード',
    audioProcessingHint: '次回のリスニング開始時から有効です。雑音環境で認識しづらい場合は「標準」または「オリジナル」を試してください。',
    audioProcessingCompat: '互換（エコーキャンセル + ノイズ抑制 + 自動ゲイン）',
    audioProcessingStandard: '標準（エコーキャンセルのみ）',
    audioProcessingRaw: 'オリジナル（すべてオフ）',
    qualityRecommended: 'おすすめ',
    qualityLow: '低精度',
    lowQualityHint: '現在のモデルは精度が低めです。より高精度なモデルに切り替えると認識結果が向上します。',
    switchToRecommended: 'おすすめモデルに切り替え',
    downloadRecommended: 'おすすめモデルをダウンロード（SenseVoice）',
    tabGeneral: '一般',
    tabModels: 'モデル',
    tabVoice: '音声',
    tabHistory: '履歴',
    historyEnabled: '認識履歴を記録',
    historyEnabledDesc: 'オフにすると新しい認識結果は記録されません。既存の履歴は残り、手動で消去できます。',
    historyDisabledNote: '履歴記録はオフです。新しい認識結果は保存されません。',
    historyRetentionLabel: '保持ポリシー',
    historyRetentionCount: '件数で保持',
    historyRetentionDays: '日数で保持',
    historyRetentionBoth: '件数 + 日数',
    historyRetentionForever: '無期限で保持',
    historyRetentionHint: 'ポリシーを超えた履歴は保存時に自動的に整理されます。変更はすぐに反映されます。',
    historyMaxItems: '最大保持件数',
    historyMaxDays: '最大保持日数',
    historyUnitItems: '{count} 件',
    historyUnitDays: '{count} 日',
    historySearchPlaceholder: 'テキスト・モデル・セッションを検索…',
    historyNoMatch: '一致する履歴がありません',
    historyEmptyHint: '完了した認識結果がここに表示され、セッションごとにエクスポートできます。',
    historyCountSummary: '計 {count} 件 · {sessions} セッション',
    historyCurrentSession: '現在のセッション',
    historySessionLabel: 'セッション {id}',
    historyNoSession: 'セッションなし',
    historyExportSession: 'このセッションをエクスポート',
    historyExportCurrent: '現在のセッションをエクスポート',
    historyExportAllMd: 'すべてエクスポート (Markdown)',
    historyExportAllJson: 'すべてエクスポート (JSON)',
    historyExportEmpty: 'エクスポートする履歴がありません',
    historyExportDone: '{count} 件をエクスポートしました',
    historyExportFailed: 'エクスポートに失敗しました：{message}',
    historyClear: '履歴を消去',
    historyClearTitle: 'すべての認識履歴を消去しますか？',
    historyClearMessage: 'この端末に保存された {count} 件の履歴をすべて削除します。元に戻せません。',
    historyDeleteItem: 'この項目を削除',
    engineTitle: '認識エンジンとモデル',
    engineLabel: 'エンジン',
    engineAuto: '自動選択（利用可能なもの）',
    modelLabel: 'モデル',
    modelAuto: '自動（最速の利用可能なモデルを優先）',
    modelPathLabel: 'カスタムモデルパス',
    modelPathPlaceholder: '空欄なら上のモデルを使用。.gguf/.bin ファイルまたはモデルフォルダーを指定',
    languageLabel: '認識言語',
    languageAuto: '自動検出',
    threadsLabel: '推論スレッド数（0 = 自動）',
    engineStatusLabel: '現在の状態',
    engineAvailable: '利用可能なエンジン',
    engineNeedInstall: '依存関係が未インストール（クリックでインストール）',
    engineInstalling: 'インストール中…',
    installEngine: 'インストール',
    engineInstallCancel: 'インストールをキャンセル',
    engineUninstall: 'アンインストール',
    engineUninstalling: 'アンインストール中…',
    engineUninstallCancel: 'アンインストールをキャンセル',
    engineUninstallConfirmTitle: 'エンジン {name} をアンインストールしますか？',
    engineUninstallConfirmMessage: 'pip で Python パッケージ {package} を削除します。削除後はこのエンジンが利用できなくなり、関連するモデルで認識できなくなります。後から再インストールできます。続行しますか？',
    engineUninstallDone: 'アンインストール完了、エンジンの依存関係を削除しました',
    engineUninstallFailed: 'アンインストールに失敗しました：{message}',
    engineInstallNote: '任意エンジンの依存関係は Harness 同梱の Python の pip でインストール / アンインストールします。faster-whisper は軽量ですが、FunASR は PyTorch などの依存関係も入るため大きく時間がかかります。',
    engineInstallDone: 'インストール完了、エンジンが利用可能になりました',
    engineInstallFailed: 'インストールに失敗しました：{message}',
    engineReadyBadge: '準備完了',
    installedModelsTitle: 'インストール済みモデル（{count}）',
    modelActiveBadge: '使用中',
    modelDelete: '削除',
    modelDeleteConfirmTitle: 'モデル {name} を削除しますか？',
    modelDeleteConfirmMessage: 'このモデルをディスクから完全に削除します（{size}）。削除後は使用できず、元に戻せません。削除しますか？',
    modelDeleteFailed: 'モデルの削除に失敗しました：{message}',
    modelFileLabel: 'モデルパス',
    noModels: 'ローカルモデルが見つかりません。モデルフォルダーにモデルを置くか、上でモデルパスを指定してください。',
    modelsFound: 'ローカルモデル {count} 件が見つかりました',
    downloadTitle: 'モデルをダウンロード（Hugging Face / hf-mirror）',
    downloadSourceLabel: 'ダウンロード元',
    downloadSourceHint: '中国国内のネットワークでは hf-mirror.com がおすすめです。公式サイトに接続できる場合は Hugging Face を選択してください。',
    downloadSourceHfMirror: '中国ミラー hf-mirror.com',
    downloadSourceHuggingFace: 'Hugging Face 公式 huggingface.co',
    cloudEngineNote: '公式サービスモード：音声は DeepSeek 公式クラウド認識（/v1/tools/asr）に送信され、Harness の DeepSeek アカウントまたは API キーで認証されます。このモードではリアルタイム字幕プレビューとローカルモデル選択は無効になります。',
    downloadDesc: '選択したダウンロード元から主要な音声モデルをローカルのモデルフォルダーにワンクリックでダウンロードし、完了後モデル一覧に自動で表示します。',
    downloadBtn: 'ダウンロード',
    downloading: 'ダウンロード中…',
    downloadInstalled: 'インストール済み',
    downloadCancel: 'ダウンロードをキャンセル',
    downloadDone: 'ダウンロード完了、モデルを一覧に追加しました',
    downloadCancelled: 'ダウンロードをキャンセルしました',
    downloadFailed: 'ダウンロードに失敗しました：{message}',
    downloadProgressFiles: 'ファイル {index}/{count}',
    downloadNoPresets: 'モデルカタログを読み込み中…',
    customTitle: 'カスタムモデル（任意の Hugging Face リポジトリ）',
    customDesc: 'リポジトリ名（owner/repo）またはモデルページの URL を入力し、ファイル一覧からダウンロードするファイルを選択します。任意の公開 Hugging Face リポジトリに対応しています。',
    customPlaceholder: '例：csukuangfj/sherpa-onnx-paraformer-zh-2023-09-14 または huggingface.co/... の URL',
    customInspect: 'ファイル一覧を表示',
    customInspecting: 'ファイル一覧を取得中…',
    customFilesSelected: '{selected}/{total} 個のファイルを選択中',
    customSelectAll: 'すべて選択',
    customSelectNone: 'クリア',
    customFolderLabel: '保存先サブフォルダー（空欄ならリポジトリ名）',
    customFolderHint: '複数ファイルのモデルは models/<サブフォルダー> に、単一の .bin/.gguf/.ggml ファイルは models 直下に保存されます。',
    customDownload: '選択をダウンロード（{count}）',
    customNothingSelected: '先にダウンロードするファイルを選択してください',
    customRepoRequired: 'リポジトリ名または URL を入力してください',
    hotkeyTitle: 'ホットキー設定',
    hotkeyHold: '押して話す',
    hotkeyToggle: '連続リスニングの開始 / 停止',
    hotkeyContinuous: '連続リスニングのオン / オフ',
    hotkeyCancel: '現在の録音をキャンセル',
    globalHotkeys: 'グローバルホットキー（ウィンドウが非アクティブでも有効）',
    globalHotkeysDesc: 'Windows のみ対応。キー状態を監視するだけで、他のアプリをブロックしません。',
    globalHotkeysUnsupported: 'グローバルホットキーは利用できません：{reason}',
    hotkeyHint: 'クリックしてから新しい組み合わせを押します。Backspace でクリア、Esc でキャンセル。',
    hotkeyConflict: '「{name}」と競合しています',
    hotkeyPress: 'キーを押してください…',
    hotkeyNotSet: '未設定',
    voiceTitle: '発話と送信',
    autoSend: '話し終えたら自動送信',
    autoSendDesc: 'オフにすると、認識結果は入力欄の下書きに挿入されるだけで、手動で送信します。',
    insertModeLabel: '自動送信しない場合の挿入方法',
    insertCursor: 'カーソル位置に挿入',
    insertAppend: '下書きの末尾に追加',
    insertReplace: '下書き全体を置換',
    pauseWhileRunning: 'アシスタントの返信中は連続リスニングを一時停止',
    pauseWhileRunningDesc: '返信が完了すると連続会話のリスニングが自動で再開します。',
    vadTitle: '音声検出（VAD）',
    silenceLabel: '話し終えてから送信するまで',
    silenceUnit: '{seconds} 秒',
    sensitivityLabel: 'マイク感度',
    sensitivityHint: '値が大きいほど反応しやすくなります。音量メーターを見ながら調整できます。',
    maxSegmentLabel: '1 セグメントの最大長',
    maxSegmentUnit: '{seconds} 秒',
    livePreview: 'リアルタイム字幕プレビュー',
    livePreviewDesc: '話している間に認識プレビューを表示します（CPU 負荷がわずかに増えます）。',
    postTitle: 'テキスト後処理',
    vocabularyLabel: 'カスタム用語集（ホットワード強化、1 行 1 語）',
    vocabularyPlaceholder: '例：\n人工知能\n音声認識\nナレッジグラフ\nプロジェクト管理',
    vocabularyDesc: '語彙は Whisper / faster-whisper / FunASR のデコードヒントとして使われます。すべてのエンジンで結果を補正します：英数字の語は大文字小文字と空白の違いを無視し、4 文字以上の中国語の語は 1 文字の誤りを補正できます。最大 200 件。',
    vocabularyApply: '用語集を適用',
    vocabularyApplied: '用語集を適用しました',
    vocabularyCount: '現在有効 {count} 件',
    stripFillers: 'フィラーを除去（えー、あの、嗯…）',
    replacementsLabel: 'カスタム置換ルール（1 行 1 件：元テキスト=>置換後）',
    replacementsApply: '置換ルールを適用',
    replacementsApplied: '適用しました',
    sounds: '通知音',
    micSection: 'マイク',
    micDevice: '入力デバイス',
    micDefault: 'システムのデフォルトデバイス',
    micRefresh: 'デバイスを更新',
    recentTitle: '最近の認識結果',
    recentEmpty: '認識履歴はありません',
    copy: 'コピー',
    copied: 'コピーしました',
    copyFailed: 'コピーに失敗しました',
    statusSent: '送信済み',
    statusInserted: '挿入済み',
    statusPending: '送信待ち',
    statusFailed: '失敗',
    statusDiscarded: 'キャンセル済み',
    hostSettingsNote: '設定はローカルの DSH データフォルダーに保存され、変更は即時反映され他のウィンドウにも同期されます。',
    loadingModels: 'モデルをスキャン中…',
    modelLoaded: '読み込み済み',
    modelNotLoaded: '未読み込み',
    modelLoading: '読み込み中…',
    testMicLevel: '音量',
    actionHold: '押して話す',
    actionToggle: '録音を切り替え',
    actionContinuous: '連続リスニング',
    actionCancel: '録音をキャンセル',
    languageNames: {
      auto: '自動検出', zh: '中国語', en: 'English', yue: '広東語', ja: '日本語', ko: '韓国語',
      fr: 'フランス語', de: 'ドイツ語', es: 'スペイン語', ru: 'ロシア語', pt: 'ポルトガル語', it: 'イタリア語',
    },
    close: '閉じる',
    ok: '了解',
    noSpeechShort: '音声が検出されませんでした',
    insertFailed: '入力欄に書き込めませんでした。下書きの状態を確認して再試行してください',
    hotkeyInvalid: '修飾キー（Ctrl/Alt/Shift/Meta）を 1 つ以上、または F1〜F12 キーが必要です',
    saving: '保存中…',
    saved: '保存しました',
    hudCancelHint: '{key} でキャンセル',
  },
  ko: {
    hostConnecting: '음성 서비스에 연결하는 중…',
    hostOffline: '음성 서비스에 연결되지 않았습니다',
    hostReady: '음성 서비스 준비 완료',
    micTooltip: '음성 입력: 클릭하여 듣기 시작 / 중지 ({toggle})',
    micTooltipHint: '{hold}을(를) 눌러 말하기 · 클릭하여 연속 듣기',
    micTooltipIdle: '음성 입력: 클릭하여 듣기 시작 ({hold}을(를) 눌러 말하기)',
    micTooltipListening: '듣는 중… 다시 클릭하면 연속 듣기 ({cancel}로 취소)',
    micTooltipContinuous: '연속 듣기 중 · 클릭하여 중지 ({cancel}로 취소)',
    micMenuIdle: '듣기 중지(대기)',
    micMenuIdleDesc: '마이크 끄기',
    micMenuListening: '한 번만 듣기',
    micMenuListeningDesc: '말을 마치면 자동 전송 후 중지',
    micMenuContinuous: '연속 듣기',
    micMenuContinuousDesc: '전송 후에도 계속 듣기',
    micMenuSettings: '음성 입력 설정…',
    micMenuHint: '마우스 오른쪽 버튼으로 듣기 상태 전환',
    settings: '음성 입력 설정',
    cancel: '취소 (Esc)',
    finish: '완료하고 인식',
    sendNow: '지금 인식',
    stopContinuous: '듣기 중지',
    listening: '듣는 중…',
    listeningHold: '누르고 말하는 중… 놓으면 종료',
    listeningContinuous: '연속 듣기 중 · 말씀하세요',
    speaking: '말하는 중…',
    transcribing: '인식 중…',
    delivering: '전송 중…',
    paused: '어시스턴트 응답 중이라 듣기를 일시 중지했습니다',
    noSpeech: '음성이 감지되지 않았습니다',
    sent: '전송됨',
    inserted: '초안에 삽입됨',
    recognizeFailed: '인식 실패: {message}',
    micPermission: '마이크 권한이 거부되었습니다. 시스템 설정에서 허용한 후 다시 시도하세요',
    micMissing: '사용 가능한 마이크 장치를 찾을 수 없습니다',
    micBusy: '다른 앱에서 마이크를 사용 중입니다',
    micGeneric: '마이크에 접근할 수 없습니다: {message}',
    saveFailed: '설정 저장 실패: {message}',
    scan: '다시 스캔',
    scanning: '스캔 중…',
    warmup: '모델 예열',
    unload: '모델 메모리 해제',
    openFolder: '모델 폴더 열기',
    generalTitle: '일반',
    uiLanguageLabel: '인터페이스 언어',
    uiLanguageHint: '설정 패널, 메뉴, 알림 언어를 전환합니다. 즉시 적용됩니다.',
    uiLanguageAuto: '시스템 설정',
    appearanceTitle: '모양 및 효과음',
    micIconStyleLabel: '마이크 아이콘 스타일',
    micIconStyleDesc: '입력창 옆 마이크 버튼의 아이콘을 변경합니다(대기, 듣는 중, 연속 듣기 상태에 각각 대응).',
    iconStyleClassic: '클래식',
    iconStyleMinimal: '라인',
    iconStyleSoft: '둥근',
    soundThemeLabel: '효과음 스타일',
    soundThemeDesc: '시작, 전송, 취소, 오류 시의 효과음입니다. 오른쪽 버튼으로 미리 들을 수 있습니다.',
    soundThemeSoft: '부드러움',
    soundThemeCrisp: '맑음',
    soundThemeTech: '테크',
    soundThemeChime: '차임',
    soundVolumeLabel: '효과음 볼륨',
    soundPreview: '미리 듣기',
    smartEndpoint: '스마트 조기 종료',
    smartEndpointDesc: '말을 멈췄을 때 미리보기가 문장 부호(。？！)로 끝나 있으면 약 0.7초 먼저 마무리하고 전송합니다. 문장 부호가 없으면 위의 무음 대기 시간을 따릅니다.',
    audioProcessingLabel: '오디오 처리 모드',
    audioProcessingHint: '다음 듣기 시작부터 적용됩니다. 소음 환경에서 인식이 어렵다면 "표준" 또는 "원본"을 사용해 보세요.',
    audioProcessingCompat: '호환(에코 제거 + 노이즈 억제 + 자동 게인)',
    audioProcessingStandard: '표준(에코 제거만)',
    audioProcessingRaw: '원본(모두 끔)',
    qualityRecommended: '추천',
    qualityLow: '낮은 정확도',
    lowQualityHint: '현재 모델은 정확도가 낮습니다. 더 높은 품질의 모델로 전환하면 인식 결과가 향상됩니다.',
    switchToRecommended: '추천 모델로 전환',
    downloadRecommended: '추천 모델 다운로드(SenseVoice)',
    tabGeneral: '일반',
    tabModels: '모델',
    tabVoice: '음성',
    tabHistory: '기록',
    historyEnabled: '인식 기록 저장',
    historyEnabledDesc: '끄면 새 인식 결과가 기록되지 않으며, 기존 기록은 남아 있어 수동으로 지울 수 있습니다.',
    historyDisabledNote: '기록 저장이 꺼져 있어 새 인식 결과는 저장되지 않습니다.',
    historyRetentionLabel: '보관 정책',
    historyRetentionCount: '항목 수 기준',
    historyRetentionDays: '일수 기준',
    historyRetentionBoth: '항목 수 + 일수',
    historyRetentionForever: '영구 보관',
    historyRetentionHint: '정책을 벗어난 기록은 저장 시 자동으로 정리되며, 변경 사항은 즉시 적용됩니다.',
    historyMaxItems: '최대 보관 항목 수',
    historyMaxDays: '최대 보관 일수',
    historyUnitItems: '{count}개',
    historyUnitDays: '{count}일',
    historySearchPlaceholder: '텍스트, 모델, 세션 검색…',
    historyNoMatch: '일치하는 기록이 없습니다',
    historyEmptyHint: '완료된 인식 결과가 여기에 표시되며 세션별로 내보낼 수 있습니다.',
    historyCountSummary: '총 {count}개 · 세션 {sessions}개',
    historyCurrentSession: '현재 세션',
    historySessionLabel: '세션 {id}',
    historyNoSession: '세션 없음',
    historyExportSession: '이 세션 내보내기',
    historyExportCurrent: '현재 세션 내보내기',
    historyExportAllMd: '전체 내보내기 (Markdown)',
    historyExportAllJson: '전체 내보내기 (JSON)',
    historyExportEmpty: '내보낼 기록이 없습니다',
    historyExportDone: '{count}개 기록을 내보냈습니다',
    historyExportFailed: '내보내기 실패: {message}',
    historyClear: '기록 지우기',
    historyClearTitle: '모든 인식 기록을 지울까요?',
    historyClearMessage: '이 기기에 저장된 {count}개 기록을 모두 삭제합니다. 되돌릴 수 없습니다.',
    historyDeleteItem: '이 기록 삭제',
    engineTitle: '인식 엔진 및 모델',
    engineLabel: '엔진',
    engineAuto: '자동 선택(사용 가능한 순)',
    modelLabel: '모델',
    modelAuto: '자동(가장 빠른 사용 가능 모델 우선)',
    modelPathLabel: '사용자 지정 모델 경로',
    modelPathPlaceholder: '비워 두면 위 모델 사용; .gguf/.bin 파일 또는 모델 폴더 입력',
    languageLabel: '인식 언어',
    languageAuto: '자동 감지',
    threadsLabel: '추론 스레드 수(0 = 자동)',
    engineStatusLabel: '현재 상태',
    engineAvailable: '사용 가능한 엔진',
    engineNeedInstall: '종속성 미설치(클릭하여 설치)',
    engineInstalling: '설치 중…',
    installEngine: '설치',
    engineInstallCancel: '설치 취소',
    engineUninstall: '제거',
    engineUninstalling: '제거 중…',
    engineUninstallCancel: '제거 취소',
    engineUninstallConfirmTitle: '엔진 {name}을(를) 제거할까요?',
    engineUninstallConfirmMessage: 'pip로 Python 패키지 {package}을(를) 제거합니다. 제거하면 해당 엔진을 사용할 수 없으며 관련 모델로 인식할 수 없게 됩니다. 나중에 다시 설치할 수 있습니다. 계속할까요?',
    engineUninstallDone: '제거 완료, 엔진 종속성이 삭제되었습니다',
    engineUninstallFailed: '제거 실패: {message}',
    engineInstallNote: '선택적 엔진 종속성은 Harness에 포함된 Python의 pip로 설치하거나 제거합니다. faster-whisper는 용량이 작고, FunASR은 PyTorch 등 종속성까지 설치되어 용량이 크고 오래 걸립니다.',
    engineInstallDone: '설치 완료, 엔진을 사용할 수 있습니다',
    engineInstallFailed: '설치 실패: {message}',
    engineReadyBadge: '준비됨',
    installedModelsTitle: '설치된 모델 ({count})',
    modelActiveBadge: '사용 중',
    modelDelete: '삭제',
    modelDeleteConfirmTitle: '모델 {name}을(를) 삭제할까요?',
    modelDeleteConfirmMessage: '디스크에서 이 모델을 영구 삭제합니다({size}). 삭제 후에는 사용할 수 없으며 되돌릴 수 없습니다. 삭제할까요?',
    modelDeleteFailed: '모델 삭제 실패: {message}',
    modelFileLabel: '모델 경로',
    noModels: '로컬 모델을 찾을 수 없습니다. 모델 폴더에 모델을 넣거나 위에서 모델 경로를 지정하세요.',
    modelsFound: '로컬 모델 {count}개 발견',
    downloadTitle: '모델 다운로드(Hugging Face / hf-mirror)',
    downloadSourceLabel: '다운로드 소스',
    downloadSourceHint: '중국 내 네트워크에서는 hf-mirror.com을 권장하며, 공식 사이트에 접속 가능하면 Hugging Face를 선택하세요.',
    downloadSourceHfMirror: '중국 미러 hf-mirror.com',
    downloadSourceHuggingFace: 'Hugging Face 공식 huggingface.co',
    cloudEngineNote: '공식 서비스 모드: 오디오가 DeepSeek 공식 클라우드 인식(/v1/tools/asr)으로 전송되며 Harness의 DeepSeek 계정 또는 API 키로 인증됩니다. 이 모드에서는 실시간 자막 미리보기와 로컬 모델 선택이 비활성화됩니다.',
    downloadDesc: '선택한 소스에서 주요 음성 모델을 로컬 모델 폴더로 한 번에 다운로드하며, 완료되면 모델 목록에 자동으로 표시됩니다.',
    downloadBtn: '다운로드',
    downloading: '다운로드 중…',
    downloadInstalled: '설치됨',
    downloadCancel: '다운로드 취소',
    downloadDone: '다운로드 완료, 모델이 목록에 추가되었습니다',
    downloadCancelled: '다운로드가 취소되었습니다',
    downloadFailed: '다운로드 실패: {message}',
    downloadProgressFiles: '파일 {index}/{count}',
    downloadNoPresets: '모델 카탈로그 불러오는 중…',
    customTitle: '사용자 지정 모델(모든 Hugging Face 저장소)',
    customDesc: '저장소 이름(owner/repo) 또는 모델 페이지 링크를 입력하고 파일 목록에서 다운로드할 파일을 선택하세요. 모든 공개 Hugging Face 저장소를 지원합니다.',
    customPlaceholder: '예: csukuangfj/sherpa-onnx-paraformer-zh-2023-09-14 또는 huggingface.co/... 링크',
    customInspect: '파일 보기',
    customInspecting: '파일 목록 가져오는 중…',
    customFilesSelected: '{selected}/{total}개 파일 선택됨',
    customSelectAll: '전체 선택',
    customSelectNone: '지우기',
    customFolderLabel: '대상 하위 폴더(비워 두면 저장소 이름)',
    customFolderHint: '여러 파일 모델은 models/<하위 폴더>에, 단일 .bin/.gguf/.ggml 파일은 models 폴더에 바로 저장됩니다.',
    customDownload: '선택 항목 다운로드({count})',
    customNothingSelected: '먼저 다운로드할 파일을 선택하세요',
    customRepoRequired: '저장소 이름 또는 링크를 입력하세요',
    hotkeyTitle: '단축키 설정',
    hotkeyHold: '누르고 말하기',
    hotkeyToggle: '연속 듣기 시작 / 중지',
    hotkeyContinuous: '연속 듣기 켜기 / 끄기',
    hotkeyCancel: '현재 녹음 취소',
    globalHotkeys: '전역 단축키(창이 비활성화되어도 작동)',
    globalHotkeysDesc: 'Windows만 지원; 키 상태만 감지하며 다른 앱을 차단하지 않습니다.',
    globalHotkeysUnsupported: '전역 단축키를 사용할 수 없습니다: {reason}',
    hotkeyHint: '클릭한 후 새 조합을 누르세요. Backspace로 지우고 Esc로 취소합니다.',
    hotkeyConflict: '“{name}”과(와) 충돌합니다',
    hotkeyPress: '키 조합을 누르세요…',
    hotkeyNotSet: '설정 안 됨',
    voiceTitle: '말하기 및 전송',
    autoSend: '말을 멈추면 자동 전송',
    autoSendDesc: '끄면 인식된 텍스트가 입력창 초안에만 삽입되며 직접 전송합니다.',
    insertModeLabel: '자동 전송하지 않을 때 삽입 방식',
    insertCursor: '커서 위치에 삽입',
    insertAppend: '초안 끝에 추가',
    insertReplace: '초안 전체 바꾸기',
    pauseWhileRunning: '어시스턴트 응답 중 연속 듣기 일시 중지',
    pauseWhileRunningDesc: '응답이 완료되면 연속 대화 듣기가 자동으로 재개됩니다.',
    vadTitle: '음성 감지(VAD)',
    silenceLabel: '말을 멈춘 후 전송까지 대기',
    silenceUnit: '{seconds}초',
    sensitivityLabel: '마이크 감도',
    sensitivityHint: '값이 클수록 더 쉽게 반응합니다. 볼륨 표시줄을 보며 조정하세요.',
    maxSegmentLabel: '최대 세그먼트 길이',
    maxSegmentUnit: '{seconds}초',
    livePreview: '실시간 자막 미리보기',
    livePreviewDesc: '말하는 동안 인식 미리보기를 계속 표시합니다(CPU 사용량이 약간 증가).',
    postTitle: '텍스트 후처리',
    vocabularyLabel: '사용자 지정 용어집(핫워드 강화, 한 줄에 하나)',
    vocabularyPlaceholder: '예:\n인공지능\n음성 인식\n지식 그래프\n프로젝트 관리',
    vocabularyDesc: '용어는 Whisper / faster-whisper / FunASR의 디코딩 힌트로 사용됩니다. 모든 엔진에서 결과를 보정합니다. 영문/숫자 용어는 대소문자와 공백 차이를 무시하고, 4자 이상의 중국어 용어는 1글자 오류를 교정할 수 있습니다. 최대 200개.',
    vocabularyApply: '용어집 적용',
    vocabularyApplied: '용어집 적용됨',
    vocabularyCount: '현재 적용 {count}개',
    stripFillers: '군말 제거(음, 어, 嗯…)',
    replacementsLabel: '사용자 지정 치환 규칙(한 줄에 하나: 원문=>바꿀 문자열)',
    replacementsApply: '치환 규칙 적용',
    replacementsApplied: '적용됨',
    sounds: '알림음',
    micSection: '마이크',
    micDevice: '입력 장치',
    micDefault: '시스템 기본 장치',
    micRefresh: '장치 새로고침',
    recentTitle: '최근 인식',
    recentEmpty: '인식 기록이 없습니다',
    copy: '복사',
    copied: '복사됨',
    copyFailed: '복사 실패',
    statusSent: '전송됨',
    statusInserted: '삽입됨',
    statusPending: '전송 대기',
    statusFailed: '실패',
    statusDiscarded: '취소됨',
    hostSettingsNote: '설정은 로컬 DSH 데이터 폴더에 저장되며, 변경 사항은 즉시 적용되고 다른 창에 동기화됩니다.',
    loadingModels: '모델 스캔 중…',
    modelLoaded: '로드됨',
    modelNotLoaded: '로드 안 됨',
    modelLoading: '로드 중…',
    testMicLevel: '볼륨',
    actionHold: '누르고 말하기',
    actionToggle: '녹음 전환',
    actionContinuous: '연속 듣기',
    actionCancel: '녹음 취소',
    languageNames: {
      auto: '자동 감지', zh: '중국어', en: 'English', yue: '광둥어', ja: '일본어', ko: '한국어',
      fr: '프랑스어', de: '독일어', es: '스페인어', ru: '러시아어', pt: '포르투갈어', it: '이탈리아어',
    },
    close: '닫기',
    ok: '확인',
    noSpeechShort: '음성이 감지되지 않았습니다',
    insertFailed: '입력창에 쓰지 못했습니다. 초안 상태를 확인한 후 다시 시도하세요',
    hotkeyInvalid: '수정 키(Ctrl/Alt/Shift/Meta)가 하나 이상 필요하거나 F1–F12 키가 필요합니다',
    saving: '저장 중…',
    saved: '저장됨',
    hudCancelHint: '{key}로 취소',
  },
}

function normalizeUiLocaleTag(tag) {
  const base = String(tag || '').trim().toLowerCase().split(/[-_]/)[0]
  return UI_LOCALES.includes(base) ? base : null
}

function detectBrowserLocale() {
  let languages = []
  try {
    if (typeof navigator !== 'undefined') {
      languages = Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language || '']
    }
  } catch { /* ignore */ }
  for (const raw of languages) {
    const locale = normalizeUiLocaleTag(raw)
    if (locale) return locale
  }
  return 'en'
}

let currentUiSetting = 'auto'
let currentLocale = detectBrowserLocale()

/** Resolve the `uiLanguage` setting (`auto` | `zh` | `en` | `ja` | `ko`) to a concrete UI locale. */
function resolveClientLocale(setting) {
  if (UI_LOCALES.includes(setting)) return setting
  return detectBrowserLocale()
}

/** Update the active UI language. Returns the resolved locale. */
function setUiLanguage(setting) {
  const next = UI_LANGUAGE_VALUES.includes(setting) ? setting : 'auto'
  if (next !== currentUiSetting || !UI_LOCALES.includes(currentLocale)) {
    currentUiSetting = next
    currentLocale = resolveClientLocale(next)
  }
  return currentLocale
}

function uiLocale() {
  return currentLocale
}

function currentMessages() {
  return MESSAGES[currentLocale] || MESSAGES.en
}

function t(key, vars) {
  let text = currentMessages()[key]
  if (text === undefined) text = MESSAGES.en[key]
  if (text === undefined) text = MESSAGES.zh[key]
  if (text === undefined) return key
  if (typeof text !== 'string') return key
  if (vars) {
    for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value))
  }
  return text
}

/** Pick the active-locale string from a `{ zh, en, ja, ko }` map, falling back to en/zh or a plain fallback. */
function localizedText(map, fallback) {
  if (map && typeof map === 'object') {
    const value = map[currentLocale] ?? map.en ?? map.zh
    if (value) return value
  }
  if (fallback && typeof fallback === 'object') {
    const value = fallback[currentLocale] ?? fallback.en ?? fallback.zh
    if (value) return value
  }
  return typeof fallback === 'string' ? fallback : ''
}

function languageName(code) {
  const names = currentMessages().languageNames || MESSAGES.en.languageNames
  return names[code] ?? code
}

/* ---- base.js ---- */
/* ---------------------------------------------------------------- shared client utilities */

const DEFAULT_HOTKEYS = {
  hold: 'Ctrl+Shift+Space',
  toggle: 'Ctrl+Alt+Space',
  continuous: 'Ctrl+Alt+KeyC',
  cancel: 'Escape',
}

const DEFAULT_SETTINGS = {
  uiLanguage: 'auto',
  micIconStyle: 'classic',
  soundTheme: 'soft',
  soundVolume: 60,
  audioProcessing: 'compat',
  smartEndpoint: true,
  historyEnabled: true,
  historyRetention: 'both',
  historyMaxItems: 200,
  historyMaxDays: 30,
  engine: 'auto',
  modelId: 'auto',
  modelPath: '',
  language: 'auto',
  threads: 0,
  whisperCliPath: '',
  pythonPath: '',
  extraModelDirs: [],
  downloadSource: 'hf-mirror',
  pipIndexUrl: 'https://mirrors.aliyun.com/pypi/simple/',
  vadSensitivity: 60,
  silenceSeconds: 1.5,
  minSpeechMs: 250,
  maxSegmentSeconds: 30,
  preRollMs: 320,
  autoSend: true,
  insertMode: 'cursor',
  pauseWhileRunning: true,
  livePreview: true,
  sounds: true,
  stripFillers: false,
  replacements: [],
  vocabulary: [],
  hotkeys: { ...DEFAULT_HOTKEYS },
  globalHotkeys: true,
}

const SUPPORTED_LANGUAGES = ['auto', 'zh', 'en', 'yue', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'pt', 'it']

const MIC_STORAGE_KEY = 'dsh.voicePlus.microphoneId'

function clone(value) {
  return value === undefined ? value : JSON.parse(JSON.stringify(value))
}

function createStore(initial) {
  let snapshot = initial
  const listeners = new Set()
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    set(patch) {
      const next = typeof patch === 'function' ? patch(snapshot) : { ...snapshot, ...patch }
      if (next === snapshot) return
      snapshot = next
      for (const listener of [...listeners]) {
        try { listener() } catch (error) { console.error('[voice-plus] store listener failed', error) }
      }
    },
  }
}

function mergeSettingsLocal(base, patch) {
  const next = { ...base, ...patch }
  next.hotkeys = { ...(base.hotkeys || {}), ...(patch && patch.hotkeys ? patch.hotkeys : {}) }
  next.replacements = patch && Array.isArray(patch.replacements) ? patch.replacements : (base.replacements || [])
  next.extraModelDirs = patch && Array.isArray(patch.extraModelDirs) ? patch.extraModelDirs : (base.extraModelDirs || [])
  return next
}

function mergePatch(a, b) {
  const next = { ...(a || {}), ...(b || {}) }
  if ((a && a.hotkeys) || (b && b.hotkeys)) next.hotkeys = { ...(a?.hotkeys || {}), ...(b?.hotkeys || {}) }
  return next
}

function readStoredMicId() {
  try { return window.localStorage.getItem(MIC_STORAGE_KEY) || '' } catch { return '' }
}

function writeStoredMicId(id) {
  try {
    if (id) window.localStorage.setItem(MIC_STORAGE_KEY, id)
    else window.localStorage.removeItem(MIC_STORAGE_KEY)
  } catch { /* ignore */ }
}

/* ---------------------------------------------------------------- hotkey helpers */

const MODIFIER_ORDER = ['Ctrl', 'Alt', 'Shift', 'Meta']
const CODE_RE = /^(Key[A-Z]|Digit[0-9]|F([1-9]|1[0-2])|Space|Enter|Tab|Escape|Backspace|Delete|Insert|Home|End|PageUp|PageDown|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash|Numpad[0-9]|NumpadAdd|NumpadSubtract|NumpadMultiply|NumpadDivide|NumpadDecimal)$/

function parseCombo(combo) {
  if (typeof combo !== 'string' || combo.trim() === '') return null
  const parts = combo.split('+').map(part => part.trim()).filter(Boolean)
  if (parts.length < 1) return null
  const code = parts.pop()
  if (!CODE_RE.test(code)) return null
  const mods = { ctrl: false, alt: false, shift: false, meta: false }
  for (const part of parts) {
    const lower = part.toLowerCase()
    if (lower === 'ctrl' || lower === 'control') mods.ctrl = true
    else if (lower === 'alt' || lower === 'option') mods.alt = true
    else if (lower === 'shift') mods.shift = true
    else if (lower === 'meta' || lower === 'cmd' || lower === 'win' || lower === 'super') mods.meta = true
    else return null
  }
  return { ...mods, code }
}

function comboFromEvent(event) {
  if (!event || !CODE_RE.test(event.code || '')) return null
  const mods = []
  if (event.ctrlKey) mods.push('Ctrl')
  if (event.altKey) mods.push('Alt')
  if (event.shiftKey) mods.push('Shift')
  if (event.metaKey) mods.push('Meta')
  return mods.length > 0 ? `${mods.join('+')}+${event.code}` : event.code
}

function comboIsUsable(combo, action) {
  const parsed = parseCombo(combo)
  if (!parsed) return false
  const hasModifier = parsed.ctrl || parsed.alt || parsed.shift || parsed.meta
  if (hasModifier) return true
  if (/^F([1-9]|1[0-2])$/.test(parsed.code)) return true
  if (action === 'cancel' && parsed.code === 'Escape') return true
  return false
}

function eventMatchesCombo(event, combo) {
  const parsed = parseCombo(combo)
  if (!parsed) return false
  return event.code === parsed.code
    && !!event.ctrlKey === parsed.ctrl
    && !!event.altKey === parsed.alt
    && !!event.shiftKey === parsed.shift
    && !!event.metaKey === parsed.meta
}

const KEY_LABELS = {
  Space: 'Space', Enter: 'Enter', Tab: 'Tab', Escape: 'Esc', Backspace: 'Backspace', Delete: 'Del',
  Insert: 'Ins', Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\',
  Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
  NumpadAdd: 'Num+', NumpadSubtract: 'Num-', NumpadMultiply: 'Num*', NumpadDivide: 'Num/', NumpadDecimal: 'Num.', Meta: 'Meta',
}

function keyLabel(token) {
  if (KEY_LABELS[token]) return KEY_LABELS[token]
  if (/^Key[A-Z]$/.test(token)) return token.slice(3)
  if (/^Digit[0-9]$/.test(token)) return token.slice(5)
  if (/^Numpad[0-9]$/.test(token)) return `Num${token.slice(6)}`
  return token
}

function comboKeycaps(combo) {
  if (!combo) return []
  return combo.split('+').filter(Boolean).map(keyLabel)
}

/* ---------------------------------------------------------------- misc helpers */

function normalizeLevel(rms) {
  if (!Number.isFinite(rms) || rms <= 0) return 0
  const scaled = Math.min(1, Math.max(0, (Math.log10(rms + 1e-5) + 4.2) / 3.2))
  return scaled
}

function needsSpaceBetween(left, right) {
  if (!left || !right) return false
  return /[A-Za-z0-9.,!?;:]$/.test(left) && /^[A-Za-z0-9]/.test(right)
}

function timeText(timestamp) {
  try {
    const d = new Date(timestamp)
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
  } catch { return '' }
}

function formatBytesLocal(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

function engineName(id) {
  switch (id) {
    case 'sherpa-onnx': return 'Sherpa-ONNX'
    case 'whisper-cpp': return 'whisper.cpp'
    case 'faster-whisper': return 'faster-whisper'
    case 'funasr': return 'FunASR'
    case 'deepseek-asr': return 'DeepSeek ASR'
    default: return id || ''
  }
}

/* ---- audio.js ---- */
/* ---------------------------------------------------------------- microphone capture */

function rmsOf(frame) {
  let sum = 0
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i]
  return frame.length > 0 ? Math.sqrt(sum / frame.length) : 0
}

function concatFloat32(chunks) {
  let total = 0
  for (const chunk of chunks) total += chunk.length
  const out = new Float32Array(total)
  let offset = 0
  for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.length }
  return out
}

function sliceLastSamples(samples, maxSamples) {
  if (!Number.isFinite(maxSamples) || samples.length <= maxSamples) return samples
  return samples.subarray(samples.length - maxSamples)
}

function friendlyMicError(error) {
  const name = error && error.name ? String(error.name) : ''
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') return new Error(t('micPermission'))
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') return new Error(t('micMissing'))
  if (name === 'NotReadableError' || name === 'TrackStartError') return new Error(t('micBusy'))
  return new Error(t('micGeneric', { message: (error && error.message) || String(error) }))
}

async function resampleTo16k(samples, fromRate) {
  if (!fromRate || fromRate === 16000) return samples
  const targetLength = Math.max(1, Math.round(samples.length * 16000 / fromRate))
  const OfflineCtor = window.OfflineAudioContext || window.webkitOfflineAudioContext
  const offline = new OfflineCtor(1, targetLength, 16000)
  const buffer = offline.createBuffer(1, samples.length, fromRate)
  buffer.getChannelData(0).set(samples)
  const source = offline.createBufferSource()
  source.buffer = buffer
  source.connect(offline.destination)
  source.start(0)
  const rendered = await offline.startRendering()
  return rendered.getChannelData(0).slice()
}

function encodeWav16k(samples) {
  const bytes = new Uint8Array(44 + samples.length * 2)
  const view = new DataView(bytes.buffer)
  const text = (at, value) => { for (let i = 0; i < value.length; i++) bytes[at + i] = value.charCodeAt(i) }
  text(0, 'RIFF'); view.setUint32(4, bytes.length - 8, true); text(8, 'WAVE'); text(12, 'fmt ')
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
  view.setUint32(24, 16000, true); view.setUint32(28, 32000, true)
  view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  for (let i = 0; i < samples.length; i++) {
    const value = Math.max(-1, Math.min(1, samples[i]))
    view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true)
  }
  return bytes
}

class MicCapture {
  constructor({ deviceId, audioProcessing, onFrame, onEnded }) {
    this.deviceId = deviceId || ''
    this.audioProcessing = audioProcessing || 'compat'
    this.onFrame = onFrame
    this.onEnded = onEnded
    this.stream = null
    this.context = null
    this.source = null
    this.processor = null
    this.sink = null
    this.sourceRate = 48000
    this.stopped = false
    this.closing = null
  }

  async start() {
    const mediaDevices = navigator.mediaDevices
    if (!mediaDevices || typeof mediaDevices.getUserMedia !== 'function') {
      throw new Error(t('micGeneric', { message: 'getUserMedia unavailable' }))
    }
    const processing = this.audioProcessing === 'raw'
      ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      : this.audioProcessing === 'standard'
        ? { echoCancellation: true, noiseSuppression: false, autoGainControl: false }
        : { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    let stream
    try {
      stream = await mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          ...processing,
          ...(this.deviceId ? { deviceId: { exact: this.deviceId } } : {}),
        },
        video: false,
      })
    } catch (error) {
      throw friendlyMicError(error)
    }
    if (this.stopped) {
      for (const track of stream.getTracks()) { try { track.stop() } catch { /* ignore */ } }
      throw new Error('cancelled')
    }
    this.stream = stream
    const ContextCtor = window.AudioContext || window.webkitAudioContext
    this.context = new ContextCtor()
    if (this.context.state === 'suspended') {
      try { await this.context.resume() } catch { /* ignore */ }
    }
    this.sourceRate = this.context.sampleRate
    this.source = this.context.createMediaStreamSource(stream)
    this.processor = this.context.createScriptProcessor(2048, 1, 1)
    this.sink = this.context.createGain()
    this.sink.gain.value = 0
    this.source.connect(this.processor)
    this.processor.connect(this.sink)
    this.sink.connect(this.context.destination)
    this.processor.onaudioprocess = event => {
      if (this.stopped) return
      try {
        const input = event.inputBuffer.getChannelData(0)
        this.onFrame(new Float32Array(input), this.sourceRate)
      } catch (error) {
        console.error('[voice-plus] frame handler failed', error)
      }
    }
    for (const track of stream.getAudioTracks()) {
      track.addEventListener('ended', () => { if (!this.stopped && typeof this.onEnded === 'function') this.onEnded() })
    }
  }

  stop() {
    if (this.closing) return this.closing
    this.stopped = true
    this.closing = (async () => {
      if (this.processor) {
        try { this.processor.onaudioprocess = null } catch { /* ignore */ }
        try { this.processor.disconnect() } catch { /* ignore */ }
      }
      if (this.source) { try { this.source.disconnect() } catch { /* ignore */ } }
      if (this.sink) { try { this.sink.disconnect() } catch { /* ignore */ } }
      if (this.stream) {
        for (const track of this.stream.getTracks()) { try { track.stop() } catch { /* ignore */ } }
      }
      const context = this.context
      this.context = null
      this.stream = null
      this.source = null
      this.processor = null
      this.sink = null
      if (context && context.state !== 'closed') {
        try { await context.close() } catch { /* ignore */ }
      }
    })()
    return this.closing
  }
}

/* ---- styles.js ---- */
/* ---------------------------------------------------------------- injected styles */

const VOICE_PLUS_STYLES = `
.vp-trigger-group { display: inline-flex; align-items: center; gap: 1px; flex: none; }
.vp-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border: none; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary, #9aa0ab); cursor: pointer; transition: background .15s, color .15s; flex: none; }
.vp-icon-btn:hover { background: var(--dsw-alias-bg-layer-3, rgba(128,128,128,.16)); color: var(--dsw-alias-label-primary, #e6e7ea); }
.vp-icon-btn.vp-idle-active { color: var(--dsw-alias-state-business-primary, #4f7cff); background: rgba(79,124,255,.14); }
.vp-mic-btn { position: relative; transition: background .18s, color .18s, box-shadow .18s, transform .12s; }
.vp-mic-btn:active { transform: scale(.93); }
.vp-mic-btn.vp-mic-listening { color: var(--dsw-alias-state-business-primary, #4f7cff); background: rgba(79,124,255,.14); box-shadow: inset 0 0 0 1px rgba(79,124,255,.38); }
.vp-mic-btn.vp-mic-listening::after { content: ''; position: absolute; inset: 3px; border-radius: 8px; border: 1.5px solid currentColor; opacity: .4; animation: vp-mic-ring 1.6s ease-out infinite; pointer-events: none; }
@keyframes vp-mic-ring { 0% { transform: scale(.72); opacity: .5; } 70% { transform: scale(1.16); opacity: 0; } 100% { transform: scale(1.16); opacity: 0; } }
.vp-mic-btn.vp-mic-continuous { color: var(--dsw-alias-label-on-color, #fff); background: var(--dsw-alias-state-business-primary, #4f7cff); box-shadow: 0 0 0 3px rgba(79,124,255,.22), 0 2px 8px rgba(79,124,255,.35); animation: vp-mic-glow 1.8s ease-in-out infinite; }
.vp-mic-btn.vp-mic-continuous:hover { background: var(--dsw-alias-state-business-primary, #4f7cff); color: var(--dsw-alias-label-on-color, #fff); }
@keyframes vp-mic-glow { 0%, 100% { box-shadow: 0 0 0 2px rgba(79,124,255,.18), 0 2px 8px rgba(79,124,255,.3); } 50% { box-shadow: 0 0 0 4px rgba(79,124,255,.3), 0 2px 10px rgba(79,124,255,.45); } }
.vp-gear-trigger { width: 24px; height: 24px; border-radius: 7px; }
.vp-activity { display: flex; align-items: center; gap: 6px; min-width: 0; max-width: 100%; height: 28px; }
.vp-round-btn { width: 26px; height: 26px; border-radius: 50%; border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.16)); background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); color: var(--dsw-alias-label-primary, #e6e7ea); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; flex: none; }
.vp-round-btn:hover { border-color: var(--dsw-alias-border-l3, rgba(255,255,255,.28)); }
.vp-round-btn.vp-danger:hover { color: var(--dsw-alias-state-error-primary, #ef5350); border-color: rgba(239,83,80,.45); }
.vp-meter { display: inline-flex; align-items: flex-end; gap: 2px; height: 16px; width: 24px; flex: none; }
.vp-meter i { display: block; flex: 1; min-height: 3px; border-radius: 2px; background: var(--dsw-alias-label-tertiary, #7d838f); transition: height .08s linear, background .2s; }
.vp-activity[data-vp-phase="listening"] .vp-meter i, .vp-activity[data-vp-phase="speech"] .vp-meter i { background: var(--dsw-alias-state-business-primary, #4f7cff); }
.vp-activity[data-vp-phase="transcribing"] .vp-meter i { background: var(--dsw-alias-state-warn-primary, #e7a33e); }
.vp-status { font-size: 12px; line-height: 1.2; color: var(--dsw-alias-label-secondary, #9aa0ab); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 168px; }
.vp-interim { font-size: 12px; line-height: 1.2; color: var(--dsw-alias-label-primary, #e6e7ea); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 190px; }
.vp-inline-btn { height: 24px; padding: 0 9px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.16)); background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14)); color: var(--dsw-alias-label-primary, #e6e7ea); font-size: 11.5px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; flex: none; }
.vp-inline-btn:hover { border-color: var(--dsw-alias-border-l3, rgba(255,255,255,.28)); }
.vp-inline-btn.vp-primary { background: var(--dsw-alias-state-business-primary, #4f7cff); border-color: transparent; color: var(--dsw-alias-label-on-color, #fff); }
.vp-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-state-business-primary, #4f7cff); flex: none; display: inline-block; }
.vp-dot.vp-pulse { animation: vp-pulse 1.2s ease-in-out infinite; }
.vp-dot.vp-ok { background: var(--dsw-alias-state-success-primary, #44c07a); }
.vp-dot.vp-err { background: var(--dsw-alias-state-error-primary, #ef5350); }
.vp-dot.vp-warn { background: var(--dsw-alias-state-warn-primary, #e7a33e); }
.vp-dot.vp-idle { background: var(--dsw-alias-label-tertiary, #8d919c); }
@keyframes vp-pulse { 0%, 100% { opacity: .35; transform: scale(.8); } 50% { opacity: 1; transform: scale(1); } }
.vp-spin { animation: vp-spin 1s linear infinite; }
@keyframes vp-spin { to { transform: rotate(360deg); } }

.vp-hud { position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 2147483200; pointer-events: none; display: flex; align-items: center; gap: 9px; max-width: min(780px, 92vw); padding: 8px 14px; border-radius: 999px; background: var(--dsw-alias-bg-overlay, rgba(30,31,36,.94)); color: var(--dsw-alias-label-primary, #f0f0f2); border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.14)); box-shadow: 0 10px 32px rgba(0,0,0,.28); backdrop-filter: blur(14px); font-size: 12px; line-height: 1.35; animation: vp-hud-in .16s ease-out; box-sizing: border-box; }
@keyframes vp-hud-in { from { opacity: 0; transform: translate(-50%, -6px); } to { opacity: 1; transform: translate(-50%, 0); } }
.vp-hud-status { font-weight: 600; white-space: nowrap; }
.vp-hud-text { opacity: .86; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 320px; }
.vp-hud-chip { padding: 1px 7px; border-radius: 999px; background: rgba(127,127,127,.2); font-size: 11px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.vp-hud-hint { opacity: .55; font-size: 11px; white-space: nowrap; }
.vp-hud .vp-meter i { background: currentColor; opacity: .85; }
.vp-hud.vp-hud-error { color: var(--dsw-alias-state-error-primary, #ff7b7b); }
.vp-hud.vp-hud-ok { color: var(--dsw-alias-state-success-primary, #5bd08c); }

.vp-overlay { position: fixed; inset: 0; z-index: 2147483300; background: rgba(0,0,0,.34); display: flex; justify-content: flex-end; }
.vp-drawer { width: min(540px, 96vw); height: 100%; display: flex; flex-direction: column; background: var(--dsw-alias-bg-layer-1, #1b1c20); color: var(--dsw-alias-label-primary, #ececef); border-left: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.12)); box-shadow: -18px 0 48px rgba(0,0,0,.35); font-size: 13px; animation: vp-slide-in .18s ease-out; outline: none; box-sizing: border-box; }
@keyframes vp-slide-in { from { transform: translateX(24px); opacity: .6; } to { transform: none; opacity: 1; } }
.vp-drawer * { box-sizing: border-box; }
.vp-drawer-header { display: flex; align-items: center; gap: 10px; padding: 14px 18px; border-bottom: 1px solid var(--dsw-alias-border-l3, rgba(255,255,255,.09)); flex: none; }
.vp-drawer-title { font-size: 15px; font-weight: 600; flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; }
.vp-drawer-body { flex: 1; overflow-y: auto; padding: 12px 18px 24px; display: flex; flex-direction: column; gap: 14px; }
.vp-section { border: 1px solid var(--dsw-alias-border-l3, rgba(255,255,255,.09)); border-radius: 12px; padding: 12px 14px; background: var(--dsw-alias-bg-layer-2, rgba(255,255,255,.03)); display: flex; flex-direction: column; gap: 10px; }
.vp-section-title { font-size: 12px; font-weight: 600; letter-spacing: .02em; color: var(--dsw-alias-label-secondary, #a6a9b3); display: flex; align-items: center; gap: 6px; }
.vp-row { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.vp-row-inline { flex-direction: row; align-items: center; justify-content: space-between; gap: 14px; }
.vp-row-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.vp-label { font-size: 13px; font-weight: 500; color: var(--dsw-alias-label-primary, #ececef); }
.vp-desc { font-size: 11.5px; line-height: 1.45; color: var(--dsw-alias-label-tertiary, #8d919c); }
.vp-input, .vp-select, .vp-textarea { width: 100%; background: var(--dsw-alias-bg-base, rgba(0,0,0,.18)); color: var(--dsw-alias-label-primary, #ececef); border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.14)); border-radius: 8px; padding: 7px 9px; font-size: 12.5px; font-family: inherit; outline: none; }
.vp-select { appearance: auto; min-height: 32px; }
.vp-textarea { min-height: 66px; resize: vertical; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12px; line-height: 1.5; }
.vp-input:focus, .vp-select:focus, .vp-textarea:focus { border-color: var(--dsw-alias-state-business-primary, #4f7cff); box-shadow: 0 0 0 2px rgba(79,124,255,.18); }
.vp-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; height: 28px; padding: 0 11px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.14)); background: var(--dsw-alias-bg-layer-3, rgba(255,255,255,.06)); color: var(--dsw-alias-label-primary, #ececef); font-size: 12px; cursor: pointer; white-space: nowrap; font-family: inherit; }
.vp-btn:hover:not(:disabled) { border-color: var(--dsw-alias-border-l3, rgba(255,255,255,.26)); }
.vp-btn:disabled { opacity: .45; cursor: default; }
.vp-btn.vp-primary { background: var(--dsw-alias-state-business-primary, #4f7cff); border-color: transparent; color: var(--dsw-alias-label-on-color, #fff); }
.vp-btn-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.vp-status-line { display: flex; align-items: flex-start; gap: 8px; font-size: 12px; line-height: 1.45; padding: 8px 10px; border-radius: 8px; background: var(--dsw-alias-bg-base, rgba(0,0,0,.16)); color: var(--dsw-alias-label-secondary, #b4b7c0); word-break: break-word; }
.vp-status-dot { width: 7px; height: 7px; border-radius: 50%; margin-top: 4px; flex: none; background: var(--dsw-alias-label-tertiary, #8d919c); }
.vp-status-dot.vp-ok { background: var(--dsw-alias-state-success-primary, #44c07a); }
.vp-status-dot.vp-err { background: var(--dsw-alias-state-error-primary, #ef5350); }
.vp-status-dot.vp-warn { background: var(--dsw-alias-state-warn-primary, #e7a33e); }
.vp-chip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 999px; font-size: 11px; background: var(--dsw-alias-bg-layer-3, rgba(255,255,255,.06)); color: var(--dsw-alias-label-secondary, #aeb1bb); white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.vp-chip.vp-chip-ok { color: var(--dsw-alias-state-success-primary, #44c07a); }
.vp-chip.vp-chip-off { opacity: .55; }
.vp-chip-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex: none; }
.vp-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.vp-switch { position: relative; display: inline-flex; align-items: center; flex: none; cursor: pointer; }
.vp-switch input { position: absolute; opacity: 0; width: 0; height: 0; }
.vp-switch-track { width: 34px; height: 19px; border-radius: 999px; background: rgba(127,127,127,.35); transition: background .15s; position: relative; flex: none; }
.vp-switch-track::after { content: ''; position: absolute; top: 2px; left: 2px; width: 15px; height: 15px; border-radius: 50%; background: #fff; transition: transform .15s; box-shadow: 0 1px 2px rgba(0,0,0,.3); }
.vp-switch input:checked + .vp-switch-track { background: var(--dsw-alias-state-business-primary, #4f7cff); }
.vp-switch input:checked + .vp-switch-track::after { transform: translateX(15px); }
.vp-switch input:focus-visible + .vp-switch-track { box-shadow: 0 0 0 2px rgba(79,124,255,.35); }
.vp-hotkey-field { display: inline-flex; align-items: center; justify-content: center; min-width: 142px; height: 30px; padding: 0 10px; border-radius: 8px; border: 1px dashed var(--dsw-alias-border-l3, rgba(255,255,255,.28)); background: var(--dsw-alias-bg-base, rgba(0,0,0,.16)); color: var(--dsw-alias-label-primary, #ececef); font-size: 12px; cursor: pointer; gap: 4px; font-family: inherit; }
.vp-hotkey-field:hover { border-color: var(--dsw-alias-state-business-primary, #4f7cff); }
.vp-hotkey-field.vp-capturing { border-style: solid; border-color: var(--dsw-alias-state-business-primary, #4f7cff); box-shadow: 0 0 0 2px rgba(79,124,255,.18); color: var(--dsw-alias-state-business-primary, #4f7cff); min-width: 164px; }
.vp-kbd { display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 5px; background: var(--dsw-alias-bg-layer-3, rgba(255,255,255,.08)); border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.14)); font-size: 11px; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; line-height: 1; color: var(--dsw-alias-label-primary, #ececef); }
.vp-hotkey-field.vp-capturing .vp-kbd { background: transparent; border-color: currentColor; }
.vp-kbd-plus { color: var(--dsw-alias-label-tertiary, #8d919c); font-size: 10px; }
.vp-range { width: 100%; accent-color: var(--dsw-alias-state-business-primary, #4f7cff); margin: 0; }
.vp-value { font-size: 12px; color: var(--dsw-alias-label-secondary, #aeb1bb); font-variant-numeric: tabular-nums; white-space: nowrap; }
.vp-history { display: flex; flex-direction: column; gap: 6px; max-height: 190px; overflow-y: auto; }
.vp-history-item { display: flex; align-items: flex-start; gap: 8px; padding: 7px 9px; border-radius: 8px; background: var(--dsw-alias-bg-base, rgba(0,0,0,.16)); }
.vp-history-text { flex: 1; min-width: 0; font-size: 12px; line-height: 1.45; white-space: pre-wrap; word-break: break-word; }
.vp-history-meta { font-size: 10.5px; color: var(--dsw-alias-label-tertiary, #8d919c); margin-top: 2px; display: flex; gap: 6px; flex-wrap: wrap; }
.vp-link-btn { border: none; background: transparent; color: var(--dsw-alias-state-business-primary, #4f7cff); cursor: pointer; font-size: 11px; padding: 2px 4px; border-radius: 4px; font-family: inherit; flex: none; }
.vp-link-btn:hover { background: rgba(79,124,255,.12); }
.vp-drawer-footer { flex: none; padding: 10px 18px; border-top: 1px solid var(--dsw-alias-border-l3, rgba(255,255,255,.09)); font-size: 11px; color: var(--dsw-alias-label-tertiary, #8d919c); display: flex; align-items: center; gap: 8px; justify-content: space-between; }
.vp-err-text { color: var(--dsw-alias-state-error-primary, #ef5350); font-size: 11.5px; }
.vp-ok-text { color: var(--dsw-alias-state-success-primary, #44c07a); }
.vp-mono { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11px; word-break: break-all; }
.vp-download-list { display: flex; flex-direction: column; gap: 6px; }
.vp-download-item { display: flex; align-items: flex-start; gap: 10px; padding: 8px 10px; border-radius: 8px; background: var(--dsw-alias-bg-base, rgba(0,0,0,.16)); }
.vp-download-info { flex: 1; min-width: 0; }
.vp-download-name { font-size: 12.5px; font-weight: 600; color: var(--dsw-alias-label-primary, #ececef); }
.vp-download-desc { font-size: 11.5px; line-height: 1.45; color: var(--dsw-alias-label-tertiary, #8d919c); margin-top: 2px; }
.vp-download-meta { font-size: 10.5px; color: var(--dsw-alias-label-tertiary, #8d919c); margin-top: 3px; word-break: break-all; }
.vp-download-item .vp-btn, .vp-download-item .vp-chip { flex: none; }
.vp-download-panel { display: flex; flex-direction: column; gap: 6px; padding: 9px 10px; border-radius: 8px; background: var(--dsw-alias-bg-base, rgba(0,0,0,.16)); border: 1px solid var(--dsw-alias-border-l3, rgba(255,255,255,.09)); }
.vp-progress-track { height: 6px; border-radius: 999px; background: rgba(127,127,127,.25); overflow: hidden; }
.vp-progress-fill { height: 100%; border-radius: 999px; background: var(--dsw-alias-state-business-primary, #4f7cff); transition: width .25s ease; }
.vp-custom-row { display: flex; align-items: center; gap: 6px; }
.vp-custom-row .vp-input { flex: 1; min-width: 0; }
.vp-custom-box { display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 8px; border: 1px dashed var(--dsw-alias-border-l2, rgba(255,255,255,.16)); background: var(--dsw-alias-bg-base, rgba(0,0,0,.12)); }
.vp-file-list { max-height: 190px; overflow-y: auto; display: flex; flex-direction: column; gap: 1px; border-radius: 6px; background: rgba(127,127,127,.08); padding: 4px; }
.vp-file-item { display: flex; align-items: center; gap: 7px; padding: 4px 6px; border-radius: 5px; font-size: 11.5px; cursor: pointer; color: var(--dsw-alias-label-primary, #ececef); }
.vp-file-item:hover { background: rgba(127,127,127,.14); }
.vp-file-item input { accent-color: var(--dsw-alias-state-business-primary, #4f7cff); margin: 0; flex: none; }
.vp-file-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }
.vp-file-size { flex: none; color: var(--dsw-alias-label-tertiary, #8d919c); font-variant-numeric: tabular-nums; }
.vp-engine-install { display: flex; flex-direction: column; gap: 6px; padding: 9px 10px; border-radius: 8px; background: var(--dsw-alias-bg-base, rgba(0,0,0,.16)); }
.vp-engine-row { display: flex; align-items: flex-start; gap: 10px; }
.vp-engine-name { font-size: 12.5px; font-weight: 600; color: var(--dsw-alias-label-primary, #ececef); display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.vp-engine-state { font-size: 10.5px; font-weight: 500; color: var(--dsw-alias-label-tertiary, #8d919c); }
.vp-engine-desc { margin-top: 2px; word-break: break-word; }
.vp-engine-row .vp-btn, .vp-engine-row .vp-chip { flex: none; }
.vp-engine-actions { display: flex; align-items: center; gap: 6px; flex: none; }
.vp-btn.vp-btn-danger { background: var(--dsw-alias-state-error-primary, #e5484d); border-color: transparent; color: #fff; }
.vp-btn.vp-btn-danger-outline { color: var(--dsw-alias-state-error-primary, #ef5350); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef5350) 45%, transparent); }
.vp-btn.vp-btn-danger-outline:hover:not(:disabled) { background: rgba(239,83,80,.12); border-color: var(--dsw-alias-state-error-primary, #ef5350); }
.vp-model-list { display: flex; flex-direction: column; gap: 6px; }
.vp-model-item { display: flex; align-items: flex-start; gap: 10px; padding: 8px 10px; border-radius: 8px; background: var(--dsw-alias-bg-base, rgba(0,0,0,.16)); }
.vp-model-info { flex: 1; min-width: 0; }
.vp-model-name { font-size: 12.5px; font-weight: 600; color: var(--dsw-alias-label-primary, #ececef); display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.vp-model-meta { font-size: 11px; color: var(--dsw-alias-label-tertiary, #8d919c); margin-top: 2px; }
.vp-model-path { color: var(--dsw-alias-label-tertiary, #8d919c); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vp-model-item .vp-btn { flex: none; }
.vp-modal-overlay { position: fixed; inset: 0; z-index: 2147483350; background: rgba(0,0,0,.48); display: flex; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box; }
.vp-modal-overlay * { box-sizing: border-box; }
.vp-modal { width: min(420px, 100%); padding: 18px 18px 14px; border-radius: 12px; background: var(--dsw-alias-bg-layer-1, #1b1c20); color: var(--dsw-alias-label-primary, #ececef); border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.12)); box-shadow: 0 18px 48px rgba(0,0,0,.45); display: flex; flex-direction: column; gap: 10px; font-size: 13px; animation: vp-modal-in .14s ease-out; }
@keyframes vp-modal-in { from { opacity: 0; transform: translateY(6px) scale(.98); } to { opacity: 1; transform: none; } }
.vp-modal-title { font-size: 14.5px; font-weight: 600; line-height: 1.4; word-break: break-word; }
.vp-modal-text { font-size: 12.5px; line-height: 1.55; color: var(--dsw-alias-label-secondary, #b4b7c0); word-break: break-word; }
.vp-modal-path { padding: 7px 9px; border-radius: 7px; background: var(--dsw-alias-bg-base, rgba(0,0,0,.22)); color: var(--dsw-alias-label-secondary, #b4b7c0); max-height: 88px; overflow-y: auto; }
.vp-modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 2px; }
.vp-modal-actions .vp-btn { height: 30px; padding: 0 14px; }
.vp-chip.vp-chip-accent { color: var(--dsw-alias-state-business-primary, #4f7cff); }
.vp-chip.vp-chip-warn { color: var(--dsw-alias-state-warn-primary, #e7a33e); }
.vp-style-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.vp-style-option { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 6px 8px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.14)); background: var(--dsw-alias-bg-base, rgba(0,0,0,.16)); color: var(--dsw-alias-label-secondary, #aeb1bb); cursor: pointer; font-family: inherit; font-size: 12px; transition: border-color .15s, color .15s, background .15s; }
.vp-style-option:hover { border-color: var(--dsw-alias-border-l3, rgba(255,255,255,.28)); color: var(--dsw-alias-label-primary, #ececef); }
.vp-style-option.vp-active { border-color: var(--dsw-alias-state-business-primary, #4f7cff); color: var(--dsw-alias-label-primary, #ececef); background: rgba(79,124,255,.12); box-shadow: inset 0 0 0 1px rgba(79,124,255,.35); }
.vp-style-preview { width: 34px; height: 34px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; background: var(--dsw-alias-bg-layer-3, rgba(255,255,255,.06)); color: inherit; }
.vp-style-option.vp-active .vp-style-preview { color: var(--dsw-alias-state-business-primary, #4f7cff); background: rgba(79,124,255,.14); }
.vp-style-name { font-size: 11.5px; line-height: 1.2; }
.vp-sound-row { display: flex; align-items: center; gap: 6px; }
.vp-sound-row .vp-select { flex: 1; min-width: 0; }
.vp-status-line.vp-status-warn { border: 1px solid rgba(231,163,62,.35); }
.vp-model-item .vp-model-name .vp-chip { font-weight: 500; }
.vp-tabs { display: flex; align-items: center; gap: 4px; padding: 8px 14px; border-bottom: 1px solid var(--dsw-alias-border-l3, rgba(255,255,255,.09)); flex: none; overflow-x: auto; background: var(--dsw-alias-bg-layer-1, #1b1c20); }
.vp-tab { display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 13px; border: none; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary, #aeb1bb); font-family: inherit; font-size: 12.5px; cursor: pointer; white-space: nowrap; transition: background .15s, color .15s; }
.vp-tab:hover { color: var(--dsw-alias-label-primary, #ececef); background: rgba(127,127,127,.12); }
.vp-tab.vp-active { color: var(--dsw-alias-label-primary, #ececef); background: var(--dsw-alias-bg-layer-3, rgba(255,255,255,.08)); box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2, rgba(255,255,255,.14)); font-weight: 600; }
.vp-tab-count { display: inline-flex; align-items: center; justify-content: center; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 999px; background: rgba(79,124,255,.18); color: var(--dsw-alias-state-business-primary, #4f7cff); font-size: 10px; font-weight: 600; font-variant-numeric: tabular-nums; }
.vp-retention-row { display: flex; flex-wrap: wrap; gap: 10px; }
.vp-retention-field { display: flex; align-items: center; gap: 6px; flex: 1 1 140px; min-width: 0; }
.vp-retention-field .vp-input { width: 86px; flex: none; }
.vp-retention-field .vp-inline-note { flex: 1; min-width: 0; }
.vp-history-toolbar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.vp-history-toolbar .vp-input { flex: 1; min-width: 140px; }
.vp-history-group { display: flex; flex-direction: column; gap: 6px; }
.vp-history-group-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px 2px 0; }
.vp-history-group-title { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 11.5px; font-weight: 600; color: var(--dsw-alias-label-secondary, #b4b7c0); flex-wrap: wrap; }
.vp-history-group-meta { font-weight: 400; color: var(--dsw-alias-label-tertiary, #8d919c); font-size: 10.5px; }
.vp-history-item .vp-icon-btn { width: 22px; height: 22px; border-radius: 6px; flex: none; }
.vp-history-item .vp-icon-btn:hover { color: var(--dsw-alias-state-error-primary, #ef5350); background: rgba(239,83,80,.12); }
.vp-row-head[data-vp-history-summary] { flex-wrap: wrap; row-gap: 6px; }
.vp-menu { position: fixed; z-index: 2147483400; min-width: 216px; padding: 5px; border-radius: 11px; background: var(--dsw-alias-bg-overlay, rgba(30,31,36,.97)); color: var(--dsw-alias-label-primary, #f0f0f2); border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.14)); box-shadow: 0 12px 32px rgba(0,0,0,.3); backdrop-filter: blur(14px); display: flex; flex-direction: column; gap: 1px; box-sizing: border-box; }
.vp-menu-item { display: flex; align-items: center; gap: 9px; width: 100%; padding: 7px 9px; border: none; border-radius: 7px; background: transparent; color: inherit; font-family: inherit; font-size: 12.5px; text-align: left; cursor: pointer; box-sizing: border-box; }
.vp-menu-item:hover { background: rgba(127,127,127,.16); }
.vp-menu-item.vp-active { color: var(--dsw-alias-state-business-primary, #4f7cff); }
.vp-menu-icon { width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.vp-menu-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.vp-menu-label { font-weight: 500; line-height: 1.25; color: inherit; }
.vp-menu-desc { font-size: 10.5px; line-height: 1.3; color: var(--dsw-alias-label-tertiary, #8d919c); }
.vp-menu-check { width: 14px; flex: none; display: inline-flex; align-items: center; justify-content: center; color: var(--dsw-alias-state-business-primary, #4f7cff); }
.vp-menu-sep { height: 1px; margin: 4px 6px; background: var(--dsw-alias-border-l3, rgba(255,255,255,.09)); }
.vp-sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.vp-inline-note { font-size: 11px; color: var(--dsw-alias-label-tertiary, #8d919c); }
`

function ensureVoiceStyles() {
  const existing = document.querySelector('style[data-voice-plus]')
  if (existing) return existing
  const element = document.createElement('style')
  element.setAttribute('data-voice-plus', '')
  element.textContent = VOICE_PLUS_STYLES
  document.head.appendChild(element)
  return element
}

/* ---- icons.js ---- */
/* ---------------------------------------------------------------- inline icons */

function svgIcon(size, children) {
  return React.createElement(
    'svg',
    {
      width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
    },
    ...children,
  )
}

function IconMic({ size = 18 }) {
  return svgIcon(size, [
    React.createElement('rect', { key: 'r', x: 9, y: 2.5, width: 6, height: 11, rx: 3, fill: 'currentColor', stroke: 'none' }),
    React.createElement('path', { key: 'p1', d: 'M5.5 11a6.5 6.5 0 0 0 13 0' }),
    React.createElement('path', { key: 'p2', d: 'M12 17.5V21' }),
    React.createElement('path', { key: 'p3', d: 'M8.5 21h7' }),
  ])
}

function IconMicActive({ size = 18 }) {
  return svgIcon(size, [
    React.createElement('rect', { key: 'r', x: 9, y: 2.8, width: 6, height: 10.8, rx: 3, fill: 'currentColor', stroke: 'none' }),
    React.createElement('path', { key: 'p1', d: 'M5.6 11.1a6.4 6.4 0 0 0 12.8 0', strokeWidth: 2 }),
    React.createElement('path', { key: 'p2', d: 'M12 17.5V21' }),
    React.createElement('path', { key: 'p3', d: 'M8.5 21h7' }),
    React.createElement('path', { key: 'w1', d: 'M2.6 8.4a8.4 8.4 0 0 0 0 5.2', opacity: 0.55, strokeWidth: 1.5 }),
    React.createElement('path', { key: 'w2', d: 'M21.4 8.4a8.4 8.4 0 0 1 0 5.2', opacity: 0.55, strokeWidth: 1.5 }),
  ])
}

function IconMicDouble({ size = 19 }) {
  const micGroup = (key, transform, opacity, filled) => React.createElement('g', { key, transform, opacity },
    React.createElement('rect', { x: 9, y: 2.8, width: 6, height: 10.4, rx: 3, fill: filled ? 'currentColor' : 'none', stroke: 'currentColor', strokeWidth: 1.7 }),
    React.createElement('path', { d: 'M5.8 11a6.2 6.2 0 0 0 12.4 0', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7 }),
    React.createElement('path', { d: 'M12 17.3V20.6', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7 }),
  )
  return React.createElement('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
  },
    micGroup('back', 'translate(5.1 -1.7) scale(0.78)', 0.55, false),
    micGroup('front', 'translate(-1.3 1.5)', 1, true),
  )
}

function IconMicMinimal({ size = 18, state = 'idle' }) {
  const filled = state === 'listening'
  const active = state === 'listening'
  if (state === 'continuous') {
    const micGroup = (key, transform, opacity, solid) => React.createElement('g', { key, transform, opacity },
      React.createElement('rect', { x: 9, y: 2.6, width: 6, height: 10.6, rx: 3, fill: solid ? 'currentColor' : 'none', stroke: 'currentColor', strokeWidth: solid ? 0 : 1.7 }),
      React.createElement('path', { d: 'M5.8 11a6.2 6.2 0 0 0 12.4 0', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7 }),
      React.createElement('path', { d: 'M12 17.4V20.6', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7 }),
    )
    return React.createElement('svg', {
      width: size, height: size, viewBox: '0 0 24 24', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
    },
      micGroup('back', 'translate(5 -1.6) scale(0.78)', 0.55, false),
      micGroup('front', 'translate(-1.2 1.4)', 1, true),
    )
  }
  return svgIcon(size, [
    React.createElement('rect', { key: 'r', x: 9, y: 2.6, width: 6, height: 11, rx: 3, fill: filled ? 'currentColor' : 'none', stroke: filled ? 'none' : 'currentColor', strokeWidth: 1.6 }),
    React.createElement('path', { key: 'p1', d: 'M5.5 11a6.5 6.5 0 0 0 13 0', strokeWidth: active ? 2 : 1.6 }),
    React.createElement('path', { key: 'p2', d: 'M12 17.5V21' }),
    React.createElement('path', { key: 'p3', d: 'M8.5 21h7' }),
    active ? React.createElement('path', { key: 'w1', d: 'M3 9.2v3.6', opacity: 0.6, strokeWidth: 1.6 }) : null,
    active ? React.createElement('path', { key: 'w2', d: 'M21 9.2v3.6', opacity: 0.6, strokeWidth: 1.6 }) : null,
  ].filter(Boolean))
}

function IconMicSoft({ size = 18, state = 'idle' }) {
  const shape = (key, transform, opacity, filled) => React.createElement('g', { key, transform, opacity },
    React.createElement('rect', { x: 8.6, y: 2.3, width: 6.8, height: 11.3, rx: 3.4, fill: filled ? 'currentColor' : 'none', stroke: filled ? 'none' : 'currentColor', strokeWidth: 1.7 }),
    React.createElement('path', { d: 'M5.2 12.1c0 3.8 3.1 6.1 6.8 6.1s6.8-2.3 6.8-6.1', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8 }),
    React.createElement('circle', { cx: 12, cy: 21, r: 1.15, fill: 'currentColor', stroke: 'none' }),
  )
  if (state === 'continuous') {
    return React.createElement('svg', {
      width: size, height: size, viewBox: '0 0 24 24', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
    },
      shape('back', 'translate(5 -1.6) scale(0.78)', 0.55, false),
      shape('front', 'translate(-1.2 1.4)', 1, true),
    )
  }
  const active = state === 'listening'
  return svgIcon(size, [
    shape('mic', undefined, 1, true),
    active ? React.createElement('path', { key: 'w1', d: 'M2.7 8.6a8 8 0 0 0 0 4.8', opacity: 0.55, strokeWidth: 1.5 }) : null,
    active ? React.createElement('path', { key: 'w2', d: 'M21.3 8.6a8 8 0 0 1 0 4.8', opacity: 0.55, strokeWidth: 1.5 }) : null,
  ].filter(Boolean))
}

/** Styled microphone glyph: `classic` | `minimal` | `soft`, for `idle` / `listening` / `continuous`. */
function MicIcon({ style = 'classic', state = 'idle', size }) {
  const px = size || (state === 'continuous' ? 19 : 18)
  if (style === 'minimal') return h(IconMicMinimal, { size: px, state })
  if (style === 'soft') return h(IconMicSoft, { size: px, state })
  if (state === 'continuous') return h(IconMicDouble, { size: px })
  if (state === 'listening') return h(IconMicActive, { size: px })
  return h(IconMic, { size: px })
}

function IconSettings({ size = 16 }) {
  return svgIcon(size, [
    React.createElement('path', { key: 'l1', d: 'M4 7h9' }),
    React.createElement('path', { key: 'l2', d: 'M17 7h3' }),
    React.createElement('circle', { key: 'c1', cx: 15, cy: 7, r: 2 }),
    React.createElement('path', { key: 'l3', d: 'M4 12h3' }),
    React.createElement('path', { key: 'l4', d: 'M11 12h9' }),
    React.createElement('circle', { key: 'c2', cx: 9, cy: 12, r: 2 }),
    React.createElement('path', { key: 'l5', d: 'M4 17h9' }),
    React.createElement('path', { key: 'l6', d: 'M17 17h3' }),
    React.createElement('circle', { key: 'c3', cx: 15, cy: 17, r: 2 }),
  ])
}

function IconClose({ size = 14 }) {
  return svgIcon(size, [
    React.createElement('path', { key: 'a', d: 'M6 6l12 12' }),
    React.createElement('path', { key: 'b', d: 'M18 6L6 18' }),
  ])
}

function IconStop({ size = 14 }) {
  return svgIcon(size, [
    React.createElement('rect', { key: 'r', x: 6.5, y: 6.5, width: 11, height: 11, rx: 2.5, fill: 'currentColor', stroke: 'none' }),
  ])
}

function IconCheck({ size = 14 }) {
  return svgIcon(size, [
    React.createElement('path', { key: 'a', d: 'M5 12.6l4.2 4.2L19 7' }),
  ])
}

function IconRefresh({ size = 14 }) {
  return svgIcon(size, [
    React.createElement('path', { key: 'a', d: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3' }),
    React.createElement('path', { key: 'b', d: 'M19.5 4.5v4h-4' }),
  ])
}

function IconFolder({ size = 14 }) {
  return svgIcon(size, [
    React.createElement('path', { key: 'a', d: 'M3.5 6.5a2 2 0 0 1 2-2h3.6l2 2.2h7.4a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z' }),
  ])
}

function IconCopy({ size = 13 }) {
  return svgIcon(size, [
    React.createElement('rect', { key: 'a', x: 9, y: 9, width: 10.5, height: 10.5, rx: 2 }),
    React.createElement('path', { key: 'b', d: 'M5.5 15V6.5a2 2 0 0 1 2-2H15' }),
  ])
}

function IconChevronDown({ size = 12 }) {
  return svgIcon(size, [React.createElement('path', { key: 'a', d: 'M6 9l6 6 6-6' })])
}

function IconTrash({ size = 13 }) {
  return svgIcon(size, [
    React.createElement('path', { key: 'a', d: 'M4.5 7h15' }),
    React.createElement('path', { key: 'b', d: 'M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2' }),
    React.createElement('path', { key: 'c', d: 'M6.5 7l.8 11.2a1.8 1.8 0 0 0 1.8 1.8h5.8a1.8 1.8 0 0 0 1.8-1.8L17.5 7' }),
  ])
}

/* ---- controller.js ---- */
/* ---------------------------------------------------------------- voice controller */

const SOUND_THEMES = {
  soft: {
    wave: 'sine', gain: 0.055, decay: 0.1,
    notes: { start: [[660, 0], [880, 0.075]], sent: [[880, 0], [1175, 0.07]], error: [[330, 0], [247, 0.13]], stop: [[520, 0]], info: [[440, 0]] },
  },
  crisp: {
    wave: 'triangle', gain: 0.045, decay: 0.08,
    notes: { start: [[784, 0], [1047, 0.06]], sent: [[1047, 0], [1319, 0.055], [1568, 0.11]], error: [[415, 0], [311, 0.11]], stop: [[622, 0]], info: [[698, 0]] },
  },
  tech: {
    wave: 'square', gain: 0.016, decay: 0.07,
    notes: { start: [[523, 0], [784, 0.055]], sent: [[784, 0], [1047, 0.05], [1319, 0.1]], error: [[392, 0], [262, 0.1]], stop: [[440, 0]], info: [[587, 0]] },
  },
  chime: {
    wave: 'sine', gain: 0.05, decay: 0.26, partial: 2, partialGain: 0.22,
    notes: { start: [[523, 0], [659, 0.09]], sent: [[659, 0], [880, 0.08], [1175, 0.17]], error: [[349, 0], [262, 0.16]], stop: [[392, 0]], info: [[523, 0]] },
  },
}

class VoiceController {
  constructor() {
    this.micId = readStoredMicId()
    this.store = createStore({
      hostReady: false,
      connected: false,
      version: '',
      hostInitError: null,
      settings: clone(DEFAULT_SETTINGS),
      engines: [],
      models: [],
      active: null,
      paths: null,
      hotkeysInfo: null,
      downloads: null,
      install: null,
      phase: 'idle',
      mode: null,
      continuous: false,
      paused: false,
      level: 0,
      interimText: '',
      silenceRemainingMs: null,
      speechMs: 0,
      pendingJobs: 0,
      pendingDelivery: null,
      notice: null,
      history: [],
      currentSessionId: null,
      micDevices: [],
      microphoneId: this.micId,
      settingsOpen: false,
      saving: false,
    })
    this.disposed = false
    this.session = null
    this.capture = null
    this.captureSourceRate = 48000
    this.captureGeneration = 0
    this.mode = null
    this.continuous = false
    this.paused = false
    this.starting = false
    this.vad = this.freshVad()
    this.segmentToken = 0
    this.abortController = new AbortController()
    this.previewInFlight = false
    this.previewAbort = null
    this.activeFinalJobs = 0
    this.deliverySeq = 0
    this.deliveryQueue = []
    this.pendingDelivery = null
    this.noticeSeq = 0
    this.noticeTimer = null
    this.holdHeld = false
    this.holdCode = null
    this.holdFromGlobal = false
    this.hotkeyCapture = false
    this.eventSource = null
    this.stateRetryTimer = null
    this.pendingPatch = null
    this.saveTimer = null
    this.savingCount = 0
    this.lastCountdownPush = 0
    this.soundContext = null
    this.styleEl = null
    this.boundKeyDown = event => this.onKeyDown(event)
    this.boundKeyUp = event => this.onKeyUp(event)
    this.boundBlur = () => this.onWindowBlur()
    this.boundVisibility = () => this.onVisibilityChange()
  }

  freshVad() {
    return {
      noiseFloor: null, speechRun: 0, speaking: false, segmentToken: 0,
      chunks: [], segSamples: 0, segDurationMs: 0, speechMs: 0, silenceMs: 0,
      ring: [], ringMs: 0, previewAt: 0, previewText: '',
    }
  }

  resetVad() {
    const kept = this.vad ? this.vad.noiseFloor : null
    this.vad = this.freshVad()
    if (kept !== null && Number.isFinite(kept)) this.vad.noiseFloor = kept
  }

  url(path) {
    return new URL(path, document.baseURI).href
  }

  async api(path, options = {}) {
    const { method = 'GET', body, signal } = options
    const headers = {}
    let payload
    if (body !== undefined) {
      headers['content-type'] = 'application/json'
      payload = JSON.stringify(body)
    }
    let response
    try {
      response = await fetch(this.url(path), { method, headers, body: payload, credentials: 'same-origin', signal })
    } catch (error) {
      if (error && (error.name === 'AbortError' || error.code === 'ABORT_ERR')) throw error
      throw new Error(error && error.message ? error.message : String(error))
    }
    let data = null
    try { data = await response.json() } catch { /* non json */ }
    if (!response.ok) {
      const message = (data && (data.message || data.error)) || `HTTP ${response.status}`
      const error = new Error(message)
      error.status = response.status
      error.code = data && data.error
      throw error
    }
    return data
  }

  async apiTranscribe(wavBytes, { language, partial, signal }) {
    const headers = { 'content-type': 'audio/wav' }
    if (language) headers['x-voice-plus-language'] = encodeURIComponent(language)
    if (partial) headers['x-voice-plus-partial'] = '1'
    const response = await fetch(this.url('/voice-plus/transcribe'), {
      method: 'POST', headers, body: wavBytes, credentials: 'same-origin', signal,
    })
    let data = null
    try { data = await response.json() } catch { /* ignore */ }
    if (!response.ok) {
      const message = (data && (data.message || data.error)) || `HTTP ${response.status}`
      const error = new Error(message)
      error.status = response.status
      error.code = data && data.error
      throw error
    }
    return data
  }

  /* ------------------------------------------------------------ lifecycle */

  mount() {
    setUiLanguage(this.store.getSnapshot().settings.uiLanguage)
    if (this.styleEl === null) this.styleEl = ensureVoiceStyles()
    window.addEventListener('keydown', this.boundKeyDown, true)
    window.addEventListener('keyup', this.boundKeyUp, true)
    window.addEventListener('blur', this.boundBlur)
    document.addEventListener('visibilitychange', this.boundVisibility)
    this.connectEvents()
    void this.fetchState()
    void this.refreshDevices()
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    window.removeEventListener('keydown', this.boundKeyDown, true)
    window.removeEventListener('keyup', this.boundKeyUp, true)
    window.removeEventListener('blur', this.boundBlur)
    document.removeEventListener('visibilitychange', this.boundVisibility)
    try { this.eventSource?.close() } catch { /* ignore */ }
    this.eventSource = null
    clearTimeout(this.stateRetryTimer)
    clearTimeout(this.noticeTimer)
    clearTimeout(this.saveTimer)
    try { this.abortController.abort() } catch { /* ignore */ }
    const cap = this.capture
    this.capture = null
    if (cap) { try { void cap.stop() } catch { /* ignore */ } }
    try { this.soundContext?.close() } catch { /* ignore */ }
    this.soundContext = null
    if (this.styleEl) { try { this.styleEl.remove() } catch { /* ignore */ } }
    this.styleEl = null
  }

  connectEvents() {
    if (this.disposed) return
    try {
      const source = new EventSource(this.url('/voice-plus/events'))
      this.eventSource = source
      source.onopen = () => {
        if (this.eventSource !== source) return
        this.store.set({ connected: true })
        void this.fetchState()
      }
      source.onerror = () => {
        if (this.eventSource !== source) return
        this.store.set({ connected: false })
        this.scheduleStateRetry(1500)
      }
      source.addEventListener('state', event => {
        if (this.eventSource !== source) return
        try { this.applyHostState(JSON.parse(event.data)) } catch (error) { console.warn('[voice-plus] invalid state event', error) }
      })
      source.addEventListener('hotkey', event => {
        if (this.eventSource !== source) return
        try { this.handleGlobalHotkey(JSON.parse(event.data)) } catch (error) { console.warn('[voice-plus] invalid hotkey event', error) }
      })
    } catch (error) {
      console.warn('[voice-plus] event source unavailable', error)
      this.scheduleStateRetry(2000)
    }
  }

  scheduleStateRetry(delay) {
    clearTimeout(this.stateRetryTimer)
    this.stateRetryTimer = setTimeout(() => {
      if (!this.disposed) void this.fetchState()
    }, delay)
  }

  async fetchState() {
    if (this.disposed) return
    try {
      const state = await this.api('/voice-plus/state')
      if (this.disposed) return
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      if (this.disposed) return
      this.store.set({ connected: false })
      this.scheduleStateRetry(2500)
    }
  }

  applyHostState(state, options = {}) {
    if (!state || typeof state !== 'object') return
    const snap = this.store.getSnapshot()
    const keepSettings = options.keepSettings !== undefined
      ? options.keepSettings === true
      : (this.pendingPatch !== null || this.savingCount > 0)
    const incomingSettings = state.settings && typeof state.settings === 'object'
      ? mergeSettingsLocal(DEFAULT_SETTINGS, state.settings)
      : null
    const effectiveSettings = (!keepSettings && incomingSettings) ? incomingSettings : snap.settings
    setUiLanguage(effectiveSettings ? effectiveSettings.uiLanguage : 'auto')
    const updates = {
      hostReady: !!state.ready,
      hostInitError: state.initError || null,
      version: state.version || snap.version,
      engines: Array.isArray(state.engines) ? state.engines : snap.engines,
      models: Array.isArray(state.models) ? state.models : snap.models,
      history: Array.isArray(state.history) ? state.history : snap.history,
      active: state.active || null,
      paths: state.paths || snap.paths,
      hotkeysInfo: state.hotkeys || snap.hotkeysInfo,
      downloads: state.downloads || snap.downloads,
      install: state.install || snap.install,
    }
    if (!keepSettings && incomingSettings) updates.settings = incomingSettings
    this.store.set(updates)
  }

  /* ------------------------------------------------------------ settings */

  saveSettings(patch) {
    const snap = this.store.getSnapshot()
    if (patch && typeof patch === 'object' && 'uiLanguage' in patch) setUiLanguage(patch.uiLanguage)
    this.pendingPatch = mergePatch(this.pendingPatch, patch)
    this.store.set({ settings: mergeSettingsLocal(snap.settings, patch), saving: true })
    clearTimeout(this.saveTimer)
    this.saveTimer = setTimeout(() => { void this.flushSave() }, 180)
  }

  async flushSave() {
    const patch = this.pendingPatch
    this.pendingPatch = null
    if (!patch) {
      if (this.savingCount === 0) this.store.set({ saving: false })
      return
    }
    this.savingCount++
    this.store.set({ saving: true })
    try {
      const state = await this.api('/voice-plus/settings', { method: 'POST', body: patch })
      this.applyHostState(state, { keepSettings: this.pendingPatch !== null || this.savingCount > 1 })
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
      void this.fetchState()
    } finally {
      this.savingCount = Math.max(0, this.savingCount - 1)
      if (this.savingCount === 0 && this.pendingPatch === null) this.store.set({ saving: false })
      if (this.pendingPatch !== null) void this.flushSave()
    }
  }

  async rescan() {
    try {
      const state = await this.api('/voice-plus/scan', { method: 'POST' })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async warmupNow() {
    try {
      const state = await this.api('/voice-plus/warmup', { method: 'POST' })
      this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async unloadModel() {
    try {
      const state = await this.api('/voice-plus/unload', { method: 'POST' })
      this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async startDownload(presetId) {
    try {
      const state = await this.api('/voice-plus/download', { method: 'POST', body: { id: presetId } })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('downloadFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async inspectRepo(repo) {
    const data = await this.api('/voice-plus/download/inspect', { method: 'POST', body: { repo } })
    return data
  }

  async startCustomDownload(selection) {
    try {
      const state = await this.api('/voice-plus/download/custom', { method: 'POST', body: selection })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('downloadFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async installEngine(engineId) {
    try {
      const state = await this.api('/voice-plus/engines/install', { method: 'POST', body: { engine: engineId } })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('engineInstallFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async cancelEngineInstall() {
    try {
      const state = await this.api('/voice-plus/engines/install/cancel', { method: 'POST' })
      this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('engineInstallFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async uninstallEngine(engineId) {
    try {
      const state = await this.api('/voice-plus/engines/uninstall', { method: 'POST', body: { engine: engineId } })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('engineUninstallFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async deleteModel(modelId) {
    try {
      const state = await this.api('/voice-plus/models/delete', { method: 'POST', body: { id: modelId } })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('modelDeleteFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async cancelDownload() {
    try {
      const state = await this.api('/voice-plus/download/cancel', { method: 'POST' })
      this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('downloadFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async openModelsFolder() {
    try { await this.api('/voice-plus/open-folder', { method: 'POST' }) } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
    }
  }

  /* ------------------------------------------------------------ microphone devices */

  async refreshDevices() {
    try {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.enumerateDevices !== 'function') return
      const all = await navigator.mediaDevices.enumerateDevices()
      const inputs = all.filter(item => item.kind === 'audioinput').map((item, index) => ({
        deviceId: item.deviceId,
        label: item.label || `${t('micDevice')} ${index + 1}`,
      }))
      if (this.disposed) return
      this.store.set({ micDevices: inputs })
    } catch { /* enumeration is best-effort */ }
  }

  setMicrophoneId(deviceId) {
    const id = typeof deviceId === 'string' ? deviceId : ''
    this.micId = id
    writeStoredMicId(id)
    this.store.set({ microphoneId: id })
    if (this.capture && (this.mode === 'toggle' || this.mode === 'continuous')) {
      const mode = this.mode
      const hadSpeech = this.vad.speaking
      if (hadSpeech) this.finishSegment('manual')
      this.mode = null
      void (async () => {
        await this.stopCapture()
        if (this.disposed) return
        if (mode === 'continuous' && this.continuous) void this.startCapture('continuous')
        else if (mode === 'toggle') void this.startCapture('toggle')
        else this.syncStoppedPhase()
      })()
    }
  }

  /* ------------------------------------------------------------ settings drawer */

  setSettingsOpen(open) {
    const next = !!open
    if (this.store.getSnapshot().settingsOpen === next) return
    if (next) {
      if (this.mode === 'continuous') void this.stopContinuous()
      else if (this.mode === 'toggle') void this.endToggle()
      else if (this.mode === 'ptt') void this.holdUp()
    }
    this.store.set({ settingsOpen: next })
    if (next) void this.refreshDevices()
  }

  setHotkeyCapture(flag) {
    this.hotkeyCapture = !!flag
  }

  /* ------------------------------------------------------------ notices & sounds */

  notice(kind, text) {
    if (this.disposed) return
    const seq = ++this.noticeSeq
    this.store.set({ notice: { kind, text, seq } })
    clearTimeout(this.noticeTimer)
    this.noticeTimer = setTimeout(() => {
      const current = this.store.getSnapshot().notice
      if (current && current.seq === seq) this.store.set({ notice: null })
    }, 4500)
  }

  playSound(kind) {
    const snap = this.store.getSnapshot()
    if (!snap.settings || snap.settings.sounds === false) return
    const theme = SOUND_THEMES[snap.settings.soundTheme] || SOUND_THEMES.soft
    const volume = Number.isFinite(Number(snap.settings.soundVolume)) ? Math.max(0, Math.min(100, Number(snap.settings.soundVolume))) : 60
    if (volume <= 0) return
    try {
      const ContextCtor = window.AudioContext || window.webkitAudioContext
      if (!ContextCtor) return
      if (!this.soundContext) this.soundContext = new ContextCtor()
      const context = this.soundContext
      if (context.state === 'suspended') { context.resume().catch(() => undefined) }
      const now = context.currentTime
      const notes = theme.notes[kind] || theme.notes.info
      const baseGain = (theme.gain ?? 0.055) * (volume / 60)
      const decay = theme.decay ?? 0.1
      const stopAfter = decay + 0.03
      for (const [frequency, delay] of notes) {
        const voices = [[frequency, baseGain]]
        if (theme.partial) voices.push([frequency * theme.partial, baseGain * (theme.partialGain ?? 0.2)])
        for (const [tone, level] of voices) {
          const oscillator = context.createOscillator()
          const gain = context.createGain()
          oscillator.type = theme.wave || 'sine'
          oscillator.frequency.value = tone
          gain.gain.setValueAtTime(0.0001, now + delay)
          gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), now + delay + 0.012)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + decay)
          oscillator.connect(gain)
          gain.connect(context.destination)
          oscillator.start(now + delay)
          oscillator.stop(now + delay + stopAfter)
        }
      }
    } catch { /* audio cues are optional */ }
  }

  previewSound(kind = 'sent') {
    this.playSound(kind)
  }

  /* ------------------------------------------------------------ session binding */

  bindSession(binding) {
    if (this.disposed) return
    const previous = this.session
    this.session = binding
    const sessionId = (binding && binding.sessionId) || null
    if (previous && binding && previous.sessionId !== binding.sessionId) this.cancelAll()
    if (this.store.getSnapshot().currentSessionId !== sessionId) this.store.set({ currentSessionId: sessionId })
    this.updatePause()
  }

  unbindSession(sessionId) {
    if (this.session && this.session.sessionId === sessionId) {
      this.cancelAll()
      this.session = null
      this.store.set({ currentSessionId: null })
    }
  }

  updatePause() {
    const running = !!(this.session && this.session.running)
    const settings = this.store.getSnapshot().settings
    const shouldPause = running && this.continuous && this.mode === 'continuous' && settings.pauseWhileRunning !== false
    if (shouldPause === this.paused) return
    this.paused = shouldPause
    if (!shouldPause) this.resetVad()
    this.store.set({ paused: shouldPause, silenceRemainingMs: null })
    if (!shouldPause && this.capture) {
      this.store.set({ phase: this.vad.speaking ? 'speech' : 'listening' })
    }
  }

  /* ------------------------------------------------------------ hotkey input */

  onKeyDown(event) {
    if (this.disposed || this.hotkeyCapture) return
    const snap = this.store.getSnapshot()
    if (snap.settingsOpen) return
    if (event.isComposing) return
    const hotkeys = snap.settings.hotkeys || {}
    if (hotkeys.cancel && eventMatchesCombo(event, hotkeys.cancel)) {
      if (this.isActive()) {
        event.preventDefault()
        event.stopPropagation()
        this.cancelAll()
      }
      return
    }
    if (event.repeat) {
      if (this.holdHeld) { event.preventDefault(); event.stopPropagation() }
      return
    }
    if (hotkeys.hold && eventMatchesCombo(event, hotkeys.hold)) {
      event.preventDefault()
      event.stopPropagation()
      if (!this.holdHeld && !this.holdFromGlobal) {
        this.holdHeld = true
        this.holdCode = event.code
        this.holdDown()
      }
      return
    }
    if (hotkeys.toggle && eventMatchesCombo(event, hotkeys.toggle)) {
      event.preventDefault()
      event.stopPropagation()
      this.toggle()
      return
    }
    if (hotkeys.continuous && eventMatchesCombo(event, hotkeys.continuous)) {
      event.preventDefault()
      event.stopPropagation()
      this.toggleContinuous()
    }
  }

  onKeyUp(event) {
    if (this.disposed || this.hotkeyCapture) return
    if (this.holdHeld && !this.holdFromGlobal && event.code === this.holdCode) {
      event.preventDefault()
      event.stopPropagation()
      void this.holdUp()
    }
  }

  onWindowBlur() {
    if (this.holdHeld && !this.holdFromGlobal) void this.holdUp()
  }

  onVisibilityChange() {
    if (document.hidden && this.holdHeld && !this.holdFromGlobal) void this.holdUp()
  }

  handleGlobalHotkey(event) {
    if (this.disposed || this.hotkeyCapture) return
    const snap = this.store.getSnapshot()
    if (snap.settingsOpen) return
    const action = event && event.action
    const phase = event && event.phase
    if (action === 'hold') {
      if (phase === 'down') {
        if (!document.hasFocus() && !this.holdHeld && !this.mode && !this.starting) {
          this.holdFromGlobal = true
          this.holdHeld = true
          this.holdCode = null
          this.holdDown()
        }
      } else if (phase === 'up' && this.holdFromGlobal) {
        void this.holdUp()
      }
      return
    }
    if (phase !== 'down' || document.hasFocus()) return
    if (action === 'toggle') this.toggle()
    else if (action === 'continuous') this.toggleContinuous()
  }

  isActive() {
    const snap = this.store.getSnapshot()
    return this.mode !== null || !!this.capture || this.starting || this.continuous
      || snap.pendingJobs > 0 || snap.pendingDelivery !== null
  }

  /* ------------------------------------------------------------ triggers */

  toggle() {
    if (this.store.getSnapshot().settingsOpen) return
    if (this.mode === 'continuous' || this.continuous) { void this.stopContinuous(); return }
    if (this.mode === 'toggle') { this.promoteToContinuous(); return }
    if (this.mode || this.starting) return
    void this.startCapture('toggle')
  }

  promoteToContinuous() {
    if (this.mode !== 'toggle') return
    this.mode = 'continuous'
    this.continuous = true
    this.paused = false
    this.store.set({ mode: 'continuous', continuous: true, paused: false })
    this.updatePause()
    this.playSound('start')
  }

  toggleContinuous() {
    if (this.store.getSnapshot().settingsOpen) return
    if (this.continuous || this.mode === 'continuous') { void this.stopContinuous(); return }
    if (this.mode === 'toggle') { this.promoteToContinuous(); return }
    if (this.mode || this.starting) { this.cancelAll() }
    this.continuous = true
    this.store.set({ continuous: true })
    void this.startCapture('continuous')
  }

  async setMicState(target) {
    if (this.disposed) return
    if (target !== 'idle' && target !== 'listening' && target !== 'continuous') return
    const current = () => (this.mode === 'continuous' || this.continuous)
      ? 'continuous'
      : (this.mode === 'toggle' || this.mode === 'ptt') ? 'listening' : 'idle'
    if (current() === target) return
    if (target === 'idle') {
      if (this.mode === 'continuous' || this.continuous) await this.stopContinuous()
      else if (this.mode === 'toggle') await this.endToggle()
      else if (this.mode === 'ptt') await this.holdUp()
      else if (this.mode || this.capture) this.cancelAll()
      return
    }
    if (target === 'listening') {
      if (this.mode === 'continuous' || this.continuous) await this.stopContinuous()
      else if (this.mode === 'ptt') await this.holdUp()
      else if (this.mode === 'toggle') return
      if (this.disposed) return
      if (this.store.getSnapshot().settingsOpen) return
      if (this.mode || this.starting) return
      void this.startCapture('toggle')
      return
    }
    if (this.mode === 'continuous' || this.continuous) return
    if (this.mode === 'toggle') { this.promoteToContinuous(); return }
    if (this.mode === 'ptt') await this.holdUp()
    if (this.disposed) return
    if (this.store.getSnapshot().settingsOpen) return
    if (this.mode || this.starting) return
    this.toggleContinuous()
  }

  holdDown() {
    if (this.store.getSnapshot().settingsOpen) return
    if (this.mode || this.starting) return
    void this.startCapture('ptt')
  }

  async holdUp() {
    this.holdHeld = false
    this.holdCode = null
    this.holdFromGlobal = false
    if (this.mode !== 'ptt') return
    this.mode = null
    const hadSpeech = this.vad.speaking
    if (hadSpeech) this.finishSegment('manual')
    await this.stopCapture()
    this.syncStoppedPhase()
    if (hadSpeech) this.playSound('stop')
  }

  finishNow() {
    if (this.mode === 'toggle') { void this.endToggle(); return }
    if (this.mode === 'ptt') { void this.holdUp(); return }
    if (this.mode === 'continuous' && this.vad.speaking) this.finishSegment('manual')
  }

  async endToggle() {
    if (this.mode !== 'toggle') return
    this.mode = null
    const hadSpeech = this.vad.speaking
    if (hadSpeech) this.finishSegment('manual')
    await this.stopCapture()
    this.syncStoppedPhase()
    if (hadSpeech) this.playSound('stop')
  }

  async stopContinuous() {
    const wasMode = this.mode === 'continuous'
    this.continuous = false
    this.paused = false
    this.store.set({ continuous: false, paused: false })
    if (!wasMode) return
    this.mode = null
    const hadSpeech = this.vad.speaking
    if (hadSpeech) this.finishSegment('manual')
    await this.stopCapture()
    this.syncStoppedPhase()
    if (hadSpeech) this.playSound('stop')
  }

  cancelAll() {
    if (this.disposed) return
    const active = this.isActive() || this.mode !== null || !!this.capture || this.starting
    try { this.abortController.abort() } catch { /* ignore */ }
    this.abortController = new AbortController()
    this.continuous = false
    this.paused = false
    this.holdHeld = false
    this.holdCode = null
    this.holdFromGlobal = false
    this.mode = null
    this.vad = this.freshVad()
    this.segmentToken++
    this.cancelPreview()
    const cap = this.capture
    this.capture = null
    this.captureGeneration++
    if (cap) { try { void cap.stop() } catch { /* ignore */ } }
    this.deliveryQueue = []
    const snap = this.store.getSnapshot()
    let history = snap.history
    let discardedId = null
    if (snap.pendingDelivery) {
      discardedId = snap.pendingDelivery.id
      history = history.map(item => item.id === discardedId ? { ...item, status: 'discarded' } : item)
    }
    this.pendingDelivery = null
    this.activeFinalJobs = 0
    this.store.set({
      phase: 'idle', mode: null, continuous: false, paused: false, level: 0, interimText: '',
      silenceRemainingMs: null, speechMs: 0, pendingJobs: 0, pendingDelivery: null, history,
    })
    if (discardedId) this.syncHistory({ action: 'update', id: discardedId, patch: { status: 'discarded' } })
    if (active) this.playSound('stop')
  }

  syncStoppedPhase() {
    const snap = this.store.getSnapshot()
    const phase = snap.pendingDelivery ? 'delivering' : (snap.pendingJobs > 0 ? 'transcribing' : 'idle')
    this.store.set({
      phase, mode: null, interimText: '', silenceRemainingMs: null, speechMs: 0, level: 0, paused: false,
    })
  }

  /* ------------------------------------------------------------ capture & VAD */

  async startCapture(mode) {
    if (this.disposed || this.capture || this.starting) return
    this.starting = true
    const generation = ++this.captureGeneration
    this.mode = mode
    this.paused = false
    this.vad = this.freshVad()
    this.cancelPreview()
    this.store.set({
      phase: 'listening', mode, paused: false, interimText: '', silenceRemainingMs: null,
      speechMs: 0, level: 0, notice: null,
    })
    const cap = new MicCapture({
      deviceId: this.micId,
      audioProcessing: this.store.getSnapshot().settings.audioProcessing || 'compat',
      onFrame: (frame, rate) => { if (this.capture === cap) this.onFrame(frame, rate) },
      onEnded: () => { if (this.capture === cap) this.handleCaptureLost(t('micBusy')) },
    })
    this.capture = cap
    try {
      await cap.start()
      if (this.capture !== cap || generation !== this.captureGeneration || this.disposed) return
      this.playSound('start')
      this.updatePause()
      void this.refreshDevices()
    } catch (error) {
      if (this.capture === cap) this.capture = null
      if (generation === this.captureGeneration && !this.disposed) {
        this.mode = null
        this.continuous = false
        this.store.set({ phase: 'idle', mode: null, continuous: false, paused: false, level: 0, interimText: '', silenceRemainingMs: null, speechMs: 0 })
        if (!error || error.message !== 'cancelled') {
          this.notice('error', (error && error.message) || t('micGeneric', { message: '' }))
          this.playSound('error')
        }
      }
    } finally {
      this.starting = false
    }
  }

  handleCaptureLost(message) {
    const hadSpeech = this.vad.speaking
    if (hadSpeech) this.finishSegment('manual')
    this.cancelPreview()
    this.mode = null
    this.continuous = false
    const cap = this.capture
    this.capture = null
    this.captureGeneration++
    if (cap) { try { void cap.stop() } catch { /* ignore */ } }
    this.vad = this.freshVad()
    this.store.set({ continuous: false, mode: null, phase: 'idle', interimText: '', level: 0, silenceRemainingMs: null, speechMs: 0, paused: false })
    this.notice('error', message)
    this.playSound('error')
  }

  async stopCapture() {
    const cap = this.capture
    this.capture = null
    this.captureGeneration++
    this.cancelPreview()
    this.vad = this.freshVad()
    if (cap) { try { await cap.stop() } catch { /* ignore */ } }
    this.store.set({ level: 0, silenceRemainingMs: null, speechMs: 0 })
  }

  cancelPreview() {
    const controller = this.previewAbort
    this.previewAbort = null
    this.previewInFlight = false
    if (controller) { try { controller.abort() } catch { /* ignore */ } }
  }

  /** Early endpoint threshold (ms of trailing silence) when live preview already shows a finished sentence. */
  earlyEndpointMs(st, silenceLimit, settings) {
    if (settings.smartEndpoint === false) return null
    if (this.mode !== 'toggle' && this.mode !== 'continuous') return null
    if (!st.speaking || st.speechMs < 320 || st.segDurationMs < 700) return null
    const text = String(st.previewText || '').trim()
    if (!text || !/[。！？!?…]$/.test(text)) return null
    const threshold = Math.min(silenceLimit, Math.max(450, silenceLimit * 0.45))
    return threshold < silenceLimit ? threshold : null
  }

  onFrame(frame, sampleRate) {
    this.captureSourceRate = sampleRate
    const now = performance.now()
    const durMs = (frame.length / sampleRate) * 1000
    const rms = rmsOf(frame)
    const view = this.store.getSnapshot()
    const prevLevel = view.level
    const nextLevel = Math.max(normalizeLevel(rms), prevLevel * 0.82)
    if (Math.abs(nextLevel - prevLevel) > 0.004) this.store.set({ level: Math.round(nextLevel * 100) / 100 })
    const settings = view.settings
    const st = this.vad
    const sensitivity = Math.min(100, Math.max(0, settings.vadSensitivity ?? 60))
    const minThreshold = 0.05 * Math.pow(0.008 / 0.05, sensitivity / 100)
    const threshold = Math.max(minThreshold, (st.noiseFloor ?? 0) * 2.4 + 0.0025)
    const paused = this.paused && this.mode === 'continuous'

    if (!st.speaking) {
      if (rms < threshold) st.noiseFloor = st.noiseFloor === null ? rms : st.noiseFloor * 0.92 + rms * 0.08
      if (paused) {
        st.ring = []
        st.ringMs = 0
        st.speechRun = 0
        return
      }
      st.ring.push({ frame, durMs })
      st.ringMs += durMs
      const maxRingMs = (settings.preRollMs ?? 320) + durMs * 2
      while (st.ringMs > maxRingMs && st.ring.length > 1) st.ringMs -= st.ring.shift().durMs
      const above = rms >= threshold
      if (above) st.speechRun += 1
      else st.speechRun = 0
      if (st.speechRun >= 2 || (above && rms >= threshold * 1.9)) {
        st.speaking = true
        st.silenceMs = 0
        st.speechMs = durMs
        st.chunks = st.ring.map(item => item.frame)
        st.segSamples = st.ring.reduce((total, item) => total + item.frame.length, 0)
        st.segDurationMs = st.ring.reduce((total, item) => total + item.durMs, 0)
        st.ring = []
        st.ringMs = 0
        st.speechRun = 0
        st.previewAt = 0
        st.segmentToken = ++this.segmentToken
        this.onSpeechStart()
      }
      return
    }

    st.chunks.push(frame)
    st.segSamples += frame.length
    st.segDurationMs += durMs
    if (rms >= threshold * 0.72) {
      st.silenceMs = 0
      st.speechMs += durMs
    } else {
      st.silenceMs += durMs
    }
    const silenceLimit = Math.max(0.4, settings.silenceSeconds ?? 1.5) * 1000
    const earlyLimit = this.earlyEndpointMs(st, silenceLimit, settings)
    const endpointLimit = earlyLimit ?? silenceLimit
    if (this.mode === 'continuous' || this.mode === 'toggle') {
      if (now - this.lastCountdownPush > 90) {
        this.lastCountdownPush = now
        this.store.set({
          silenceRemainingMs: Math.max(0, Math.round(endpointLimit - st.silenceMs)),
          speechMs: Math.round(st.speechMs),
        })
      }
    }
    const activeEngine = view.active && view.active.engineId
    const previewEngineOk = activeEngine !== 'faster-whisper' && activeEngine !== 'funasr' && activeEngine !== 'deepseek-asr'
    if (settings.livePreview !== false && previewEngineOk && !this.previewInFlight && this.activeFinalJobs === 0) {
      const cheapPreview = !activeEngine || activeEngine === 'sherpa-onnx'
      const minSegMs = cheapPreview ? 800 : 1200
      const intervalMs = cheapPreview ? 1200 : 2200
      if (st.segDurationMs >= minSegMs && now - (st.previewAt || 0) >= intervalMs) {
        st.previewAt = now
        this.maybePreview(st, sampleRate, settings, cheapPreview ? 8 : 5)
      }
    }
    const maxMs = Math.max(5, settings.maxSegmentSeconds ?? 30) * 1000
    if (st.segDurationMs >= maxMs) {
      const mode = this.mode
      this.finishSegment('max-length')
      if (mode === 'ptt') void this.holdUp()
      else if (mode === 'toggle') void this.endToggle()
      return
    }
    if (this.mode !== 'ptt' && st.silenceMs >= endpointLimit) {
      if (this.mode === 'toggle') void this.endToggle()
      else if (this.mode === 'continuous') this.finishSegment('silence')
    }
  }

  onSpeechStart() {
    this.vad.previewText = ''
    this.store.set({ phase: 'speech', interimText: '', silenceRemainingMs: null, speechMs: 0 })
  }

  finishSegment(reason) {
    const st = this.vad
    if (!st.speaking) return false
    const chunks = st.chunks
    const segDurationMs = st.segDurationMs
    const speechMs = st.speechMs
    const trailingSilenceMs = st.silenceMs
    const sourceRate = (this.capture && this.capture.sourceRate) || this.captureSourceRate || 48000
    const mode = this.mode
    st.speaking = false
    st.chunks = []
    st.segSamples = 0
    st.segDurationMs = 0
    st.speechMs = 0
    st.silenceMs = 0
    st.speechRun = 0
    st.ring = []
    st.ringMs = 0
    st.previewAt = 0
    st.previewText = ''
    this.segmentToken++
    this.cancelPreview()
    const settings = this.store.getSnapshot().settings
    const minDurationMs = Math.max(120, Math.min(settings.minSpeechMs ?? 250, 300))
    const usable = chunks.length > 0 && segDurationMs >= minDurationMs && speechMs >= 120
    if (usable) {
      let samples = concatFloat32(chunks)
      // Drop the excess trailing silence (keep a short 220 ms tail) so engines decode less audio.
      const cutMs = Math.max(0, trailingSilenceMs - 220)
      if (cutMs > 0) {
        const cutSamples = Math.min(samples.length - 1, Math.round((cutMs * sourceRate) / 1000))
        if (cutSamples > 0) samples = samples.subarray(0, samples.length - cutSamples)
      }
      this.enqueueFinal(samples, sourceRate, mode)
    } else if (mode !== 'continuous') {
      this.notice('info', t('noSpeech'))
    }
    if (mode === 'continuous') {
      this.store.set({ phase: 'listening', interimText: '', silenceRemainingMs: null, speechMs: 0 })
    }
    return true
  }

  maybePreview(st, sampleRate, settings, maxSeconds = 8) {
    const token = st.segmentToken
    const capture = this.capture
    const globalSignal = this.abortController.signal
    const chunks = st.chunks.slice()
    const controller = new AbortController()
    const onGlobalAbort = () => { try { controller.abort() } catch { /* ignore */ } }
    if (globalSignal.aborted) controller.abort()
    else globalSignal.addEventListener('abort', onGlobalAbort, { once: true })
    this.previewAbort = controller
    this.previewInFlight = true
    void (async () => {
      try {
        const samples = sliceLastSamples(concatFloat32(chunks), Math.round(sampleRate * maxSeconds))
        const pcm = await resampleTo16k(samples, sampleRate)
        const wav = encodeWav16k(pcm)
        const data = await this.apiTranscribe(wav, { language: settings.language, partial: true, signal: controller.signal })
        const text = (data && data.text ? String(data.text) : '').trim()
        if (!controller.signal.aborted && !this.disposed && this.vad.speaking && this.vad.segmentToken === token && this.capture === capture) {
          st.previewText = text
          if (text) this.store.set({ interimText: text })
        }
      } catch { /* previews are silent best-effort */ }
      finally {
        globalSignal.removeEventListener('abort', onGlobalAbort)
        if (this.previewAbort === controller) {
          this.previewAbort = null
          this.previewInFlight = false
        }
      }
    })()
  }

  enqueueFinal(samples, sourceRate, mode) {
    const signal = this.abortController.signal
    const settings = this.store.getSnapshot().settings
    this.activeFinalJobs++
    this.store.set({ pendingJobs: this.activeFinalJobs })
    void (async () => {
      try {
        const pcm = await resampleTo16k(samples, sourceRate)
        const wav = encodeWav16k(pcm)
        const data = await this.apiTranscribe(wav, { language: settings.language, partial: false, signal })
        if (this.disposed || signal.aborted) return
        const text = (data && data.text ? String(data.text) : '').trim()
        if (!text) {
          if (mode !== 'continuous') this.notice('info', t('noSpeech'))
          return
        }
        this.recordResult(text, data)
      } catch (error) {
        if (signal.aborted || this.disposed || (error && (error.name === 'AbortError' || error.code === 'ABORT_ERR'))) return
        this.notice('error', t('recognizeFailed', { message: (error && error.message) || String(error) }))
      } finally {
        this.activeFinalJobs = Math.max(0, this.activeFinalJobs - 1)
        const snap = this.store.getSnapshot()
        const patch = { pendingJobs: this.activeFinalJobs }
        if (this.activeFinalJobs === 0 && snap.phase === 'transcribing') {
          patch.phase = snap.pendingDelivery ? 'delivering' : 'idle'
        }
        this.store.set(patch)
      }
    })()
  }

  /* ------------------------------------------------------------ delivery */

  syncHistory(payload) {
    void this.api('/voice-plus/history', { method: 'POST', body: payload }).catch(error => {
      console.warn('[voice-plus] history sync failed', error)
    })
  }

  async deleteHistory(id) {
    const snap = this.store.getSnapshot()
    this.store.set({ history: snap.history.filter(item => item.id !== id) })
    try {
      const state = await this.api('/voice-plus/history', { method: 'POST', body: { action: 'delete', id } })
      if (state && Array.isArray(state.history)) this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
      void this.fetchState()
    }
  }

  async clearHistory() {
    this.store.set({ history: [] })
    try {
      const state = await this.api('/voice-plus/history', { method: 'POST', body: { action: 'clear' } })
      if (state && Array.isArray(state.history)) this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
      void this.fetchState()
    }
  }

  recordResult(text, data) {
    const id = `d${Date.now().toString(36)}-${++this.deliverySeq}`
    const settings = this.store.getSnapshot().settings
    const kind = settings.autoSend === false ? 'insert' : 'send'
    const historyEnabled = settings.historyEnabled !== false
    const entry = {
      id, text, at: Date.now(), status: 'pending',
      engine: (data && data.engine) || '', model: (data && data.model && data.model.name) || '',
      inferenceSeconds: data && data.inferenceSeconds,
      sessionId: (this.session && this.session.sessionId) || '',
    }
    this.deliveryQueue.push({ id, text, kind, insertMode: settings.insertMode || 'cursor' })
    const snap = this.store.getSnapshot()
    const updates = {}
    if (historyEnabled) {
      updates.history = [entry, ...snap.history].slice(0, 2000)
      this.syncHistory({ action: 'add', entry })
    }
    if (!snap.pendingDelivery && this.deliveryQueue.length > 0) {
      const next = this.deliveryQueue.shift()
      this.pendingDelivery = next
      updates.pendingDelivery = next
      if (!this.mode) updates.phase = 'delivering'
    }
    if (Object.keys(updates).length > 0) this.store.set(updates)
  }

  pumpDelivery() {
    if (this.pendingDelivery) return
    const snap = this.store.getSnapshot()
    if (this.deliveryQueue.length === 0) {
      if (!this.mode && snap.phase === 'delivering') {
        this.store.set({ phase: snap.pendingJobs > 0 ? 'transcribing' : 'idle' })
      }
      return
    }
    const next = this.deliveryQueue.shift()
    this.pendingDelivery = next
    this.store.set({ pendingDelivery: next, phase: this.mode ? snap.phase : 'delivering' })
  }

  deliveryDone(id, status, message) {
    const snap = this.store.getSnapshot()
    const current = this.pendingDelivery
    if (!current || current.id !== id) return
    this.pendingDelivery = null
    const finalStatus = status === 'failed' ? 'failed' : status
    const history = snap.history.map(item => item.id === id ? { ...item, status: finalStatus } : item)
    const updates = { history, pendingDelivery: null }
    if (finalStatus === 'failed') {
      this.notice('error', message || t('insertFailed'))
    } else {
      this.notice('ok', finalStatus === 'sent' ? t('sent') : t('inserted'))
      this.playSound('sent')
    }
    if (!this.mode) updates.phase = snap.pendingJobs > 0 ? 'transcribing' : 'idle'
    this.store.set(updates)
    this.syncHistory({ action: 'update', id, patch: { status: finalStatus } })
    this.pumpDelivery()
  }

  submitFailed(id, message) {
    const snap = this.store.getSnapshot()
    const history = snap.history.map(item => item.id === id ? { ...item, status: 'failed' } : item)
    this.store.set({ history })
    this.syncHistory({ action: 'update', id, patch: { status: 'failed' } })
    this.notice('error', message || t('insertFailed'))
  }

  /* ------------------------------------------------------------ actions for slots */

  buildActions() {
    return {
      toggleRecording: () => this.toggle(),
      toggleContinuous: () => this.toggleContinuous(),
      cancelActive: () => this.cancelAll(),
      finishNow: () => this.finishNow(),
      openSettings: () => this.setSettingsOpen(true),
      closeSettings: () => this.setSettingsOpen(false),
      saveSettings: patch => this.saveSettings(patch),
      previewSound: kind => this.previewSound(kind),
      rescan: () => this.rescan(),
      warmup: () => this.warmupNow(),
      unloadModel: () => this.unloadModel(),
      openModelsFolder: () => this.openModelsFolder(),
      startDownload: presetId => this.startDownload(presetId),
      cancelDownload: () => this.cancelDownload(),
      inspectRepo: repo => this.inspectRepo(repo),
      startCustomDownload: selection => this.startCustomDownload(selection),
      installEngine: engineId => this.installEngine(engineId),
      cancelEngineInstall: () => this.cancelEngineInstall(),
      uninstallEngine: engineId => this.uninstallEngine(engineId),
      deleteModel: modelId => this.deleteModel(modelId),
      deleteHistory: id => this.deleteHistory(id),
      clearHistory: () => this.clearHistory(),
      setMicState: target => this.setMicState(target),
      refreshDevices: () => this.refreshDevices(),
      setMicrophoneId: id => this.setMicrophoneId(id),
      setHotkeyCapture: flag => this.setHotkeyCapture(flag),
      bindSession: binding => this.bindSession(binding),
      unbindSession: sessionId => this.unbindSession(sessionId),
      deliveryDone: (id, status, message) => this.deliveryDone(id, status, message),
      submitFailed: (id, message) => this.submitFailed(id, message),
      notice: (kind, text) => this.notice(kind, text),
    }
  }
}

/* ---- ui.js ---- */
/* ---------------------------------------------------------------- React UI */

const h = React.createElement
const { useState, useEffect, useRef, useCallback, useLayoutEffect } = React

function comboText(combo) {
  return comboKeycaps(combo).join(' + ')
}

function LevelBars({ level }) {
  const weights = [0.5, 0.85, 1, 0.72, 0.42]
  const bars = weights.map((weight, index) => {
    const wobble = 0.82 + 0.18 * Math.sin(index * 1.7 + (level || 0) * 18)
    const height = Math.max(3, Math.round(Math.min(1, (level || 0) * (0.9 + weight * 0.9)) * 16 * wobble))
    return h('i', { key: index, style: { height: `${height}px` } })
  })
  return h('span', { className: 'vp-meter', 'aria-hidden': 'true' }, ...bars)
}

function describeStatus(voice) {
  if (voice.notice && voice.notice.kind === 'error') return voice.notice.text
  if (voice.paused) return t('paused')
  if (voice.phase === 'speech') return t('speaking')
  if (voice.phase === 'transcribing' || (voice.pendingJobs > 0 && voice.phase !== 'speech' && voice.phase !== 'listening')) return t('transcribing')
  if (voice.phase === 'delivering') return t('delivering')
  if (voice.phase === 'listening') {
    if (voice.mode === 'ptt') return t('listeningHold')
    if (voice.mode === 'continuous') return t('listeningContinuous')
    return t('listening')
  }
  if (voice.notice) return voice.notice.text
  if (!voice.connected) return t('hostOffline')
  if (!voice.hostReady) return t('hostConnecting')
  return null
}

function FloatingHud({ voice }) {
  if (voice.settingsOpen) return null
  const active = voice.phase !== 'idle' || voice.continuous || !!voice.pendingDelivery || voice.pendingJobs > 0 || voice.paused
  const noticeVisible = voice.notice && (voice.notice.kind === 'error' || voice.notice.kind === 'ok')
  if (!active && !noticeVisible) return null
  let dotClass = 'vp-dot vp-idle'
  if (voice.notice && voice.notice.kind === 'error' && (voice.phase === 'idle' || voice.phase === 'transcribing')) dotClass = 'vp-dot vp-err'
  else if (voice.phase === 'listening' || voice.phase === 'speech') dotClass = voice.paused ? 'vp-dot vp-warn' : 'vp-dot vp-pulse'
  else if (voice.phase === 'transcribing' || voice.phase === 'delivering' || voice.pendingJobs > 0) dotClass = 'vp-dot vp-warn vp-pulse'
  else if (voice.notice && voice.notice.kind === 'ok') dotClass = 'vp-dot vp-ok'
  const status = describeStatus(voice)
  const detail = voice.phase === 'speech' ? voice.interimText : (voice.pendingDelivery ? voice.pendingDelivery.text : '')
  const showMeter = voice.phase === 'listening' || voice.phase === 'speech' || voice.continuous
  const showCountdown = voice.phase === 'speech' && voice.mode !== 'ptt' && !voice.paused && voice.silenceRemainingMs != null
  const cancelCombo = voice.settings?.hotkeys?.cancel
  const classes = ['vp-hud']
  if (voice.notice && voice.notice.kind === 'error' && voice.phase === 'idle') classes.push('vp-hud-error')
  else if (voice.notice && voice.notice.kind === 'ok' && voice.phase === 'idle') classes.push('vp-hud-ok')
  const children = [
    h('span', { key: 'dot', className: dotClass }),
    status ? h('span', { key: 'status', className: 'vp-hud-status' }, status) : null,
    showMeter ? h(LevelBars, { key: 'meter', level: voice.level }) : null,
    detail ? h('span', { key: 'detail', className: 'vp-hud-text', title: detail }, detail) : null,
    showCountdown ? h('span', { key: 'countdown', className: 'vp-hud-chip' }, `${(voice.silenceRemainingMs / 1000).toFixed(1)}s`) : null,
    voice.continuous && voice.mode === 'continuous'
      ? h('span', { key: 'mode', className: 'vp-hud-chip' }, t('actionContinuous'))
      : null,
    cancelCombo && active
      ? h('span', { key: 'hint', className: 'vp-hud-hint' }, t('hudCancelHint', { key: comboText(cancelCombo) }))
      : null,
  ].filter(Boolean)
  return ReactDOM.createPortal(h('div', { className: classes.join(' '), 'data-vp-hud': voice.phase }, ...children), document.body)
}

/* ---------------------------------------------------------------- settings widgets */

function switchControl(checked, onChange) {
  return h('label', { className: 'vp-switch' },
    h('input', { type: 'checkbox', checked: !!checked, onChange: event => onChange(event.target.checked) }),
    h('span', { className: 'vp-switch-track' }),
  )
}

function ToggleRow({ label, desc, checked, onChange, disabled }) {
  return h('div', { className: 'vp-row vp-row-inline' },
    h('div', { style: { minWidth: 0 } },
      h('div', { className: 'vp-label' }, label),
      desc ? h('div', { className: 'vp-desc' }, desc) : null,
    ),
    disabled ? h('span', { className: 'vp-inline-note' }, disabled) : switchControl(checked, onChange),
  )
}

function RangeRow({ label, desc, value, min, max, step, display, onChange }) {
  return h('div', { className: 'vp-row' },
    h('div', { className: 'vp-row-head' },
      h('span', { className: 'vp-label' }, label),
      h('span', { className: 'vp-value' }, display),
    ),
    h('input', {
      type: 'range', className: 'vp-range', min, max, step, value,
      onChange: event => onChange(Number(event.target.value)),
    }),
    desc ? h('div', { className: 'vp-desc' }, desc) : null,
  )
}

function Section({ title, children }) {
  const list = Array.isArray(children) ? children : (children === undefined || children === null ? [] : [children])
  return h('section', { className: 'vp-section' },
    title ? h('div', { className: 'vp-section-title' }, title) : null,
    ...list,
  )
}

function HotkeyInput({ action, combo, hotkeys, onChange, onCaptureChange }) {
  const [capturing, setCapturing] = useState(false)
  const [error, setError] = useState('')
  const fieldRef = useRef(null)

  const stopCapture = useCallback(() => {
    setCapturing(false)
    setError('')
    onCaptureChange(null)
  }, [onCaptureChange])

  useEffect(() => {
    if (!capturing) return undefined
    const onKey = event => {
      if (event.repeat) { event.preventDefault(); event.stopPropagation(); return }
      if (event.isComposing) return
      const isPlain = !event.ctrlKey && !event.altKey && !event.shiftKey && !event.metaKey
      if (/^(Control|Alt|Shift|Meta|OS)(Left|Right)$/.test(event.code)) {
        event.preventDefault(); event.stopPropagation(); return
      }
      event.preventDefault()
      event.stopPropagation()
      if (event.code === 'Escape' && isPlain) { stopCapture(); return }
      if ((event.code === 'Backspace' || event.code === 'Delete') && isPlain) {
        onChange('')
        setCapturing(false); setError(''); onCaptureChange(null)
        return
      }
      const next = comboFromEvent(event)
      if (!next || !comboIsUsable(next, action)) { setError(t('hotkeyInvalid')); return }
      for (const [otherAction, otherCombo] of Object.entries(hotkeys || {})) {
        if (otherAction === action) continue
        if (otherCombo && otherCombo === next) {
          setError(t('hotkeyConflict', { name: t('action' + otherAction.charAt(0).toUpperCase() + otherAction.slice(1)) }))
          return
        }
      }
      setError('')
      onChange(next)
      setCapturing(false)
      onCaptureChange(null)
    }
    const onPointerDown = event => {
      if (fieldRef.current && !fieldRef.current.contains(event.target)) stopCapture()
    }
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('keyup', onKey, true)
    window.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('keyup', onKey, true)
      window.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [capturing, action, hotkeys, onChange, onCaptureChange, stopCapture])

  useEffect(() => () => { if (capturing) onCaptureChange(null) }, [capturing, onCaptureChange])

  const caps = comboKeycaps(combo)
  let content
  if (capturing) content = [h('span', { key: 'press' }, t('hotkeyPress'))]
  else if (caps.length === 0) content = [h('span', { key: 'none', style: { opacity: 0.55 } }, t('hotkeyNotSet'))]
  else {
    content = []
    caps.forEach((cap, index) => {
      if (index > 0) content.push(h('span', { key: `p${index}`, className: 'vp-kbd-plus' }, '+'))
      content.push(h('span', { key: `k${index}`, className: 'vp-kbd' }, cap))
    })
  }
  return h('div', { className: 'vp-row' },
    h('button', {
      type: 'button', ref: fieldRef,
      className: `vp-hotkey-field${capturing ? ' vp-capturing' : ''}`,
      'data-vp-hotkey': action,
      onClick: () => { setError(''); setCapturing(true); onCaptureChange(action) },
    }, ...content),
    error ? h('div', { className: 'vp-err-text' }, error) : null,
  )
}

/* ---------------------------------------------------------------- settings drawer */

function historyDateTime(timestamp) {
  try {
    const d = new Date(timestamp)
    const p = n => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  } catch { return '' }
}

function shortSessionId(sessionId) {
  const raw = String(sessionId || '')
  const stripped = raw.replace(/^session[-_]/i, '')
  return (stripped || raw).slice(0, 8)
}

function historyFileStamp(timestamp) {
  try {
    const d = new Date(timestamp)
    const p = n => String(n).padStart(2, '0')
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`
  } catch { return String(timestamp) }
}

function historyStatusLabel(status) {
  const value = String(status || 'pending')
  return t(`status${value.charAt(0).toUpperCase()}${value.slice(1)}`)
}

function historyMarkdown(title, entries, exportedAt) {
  const lines = [
    `# ${t('recentTitle')} · ${title}`,
    '',
    `- ${t('historyCountSummary', { count: entries.length, sessions: new Set(entries.map(item => item.sessionId || '')).size })}`,
    `- ${historyDateTime(exportedAt)}`,
    '',
  ]
  for (const item of entries) {
    const meta = [historyDateTime(item.at), historyStatusLabel(item.status)]
    if (item.engine) {
      const label = engineName(item.engine)
      meta.push(item.model && item.model !== label ? `${label} · ${item.model}` : label)
    }
    if (Number.isFinite(item.inferenceSeconds)) meta.push(`${item.inferenceSeconds.toFixed(2)}s`)
    lines.push(`## ${meta.join(' · ')}`, '', String(item.text || ''), '')
  }
  return `${lines.join('\n').trim()}\n`
}

function downloadTextFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.style.display = 'none'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => { try { URL.revokeObjectURL(url) } catch { /* ignore */ } }, 1500)
}

function SettingsDrawer({ voice, actions }) {
  const open = voice.settingsOpen
  const [tab, setTab] = useState('general')
  const [historySearch, setHistorySearch] = useState('')
  const bodyRef = useRef(null)
  const [replaceText, setReplaceText] = useState('')
  const [replaceDirty, setReplaceDirty] = useState(false)
  const [replaceApplied, setReplaceApplied] = useState(false)
  const [capturingAction, setCapturingAction] = useState(null)
  const [busy, setBusy] = useState(null)
  const [copiedId, setCopiedId] = useState(null)
  const [modelPathDraft, setModelPathDraft] = useState('')
  const [customRepo, setCustomRepo] = useState('')
  const [customFolder, setCustomFolder] = useState('')
  const [customFiles, setCustomFiles] = useState(null)
  const [customChecked, setCustomChecked] = useState(() => new Set())
  const [customInspecting, setCustomInspecting] = useState(false)
  const [customError, setCustomError] = useState('')
  const [vocabularyText, setVocabularyText] = useState('')
  const [vocabularyDirty, setVocabularyDirty] = useState(false)
  const [vocabularyApplied, setVocabularyApplied] = useState(false)
  const [confirm, setConfirm] = useState(null)

  useEffect(() => {
    if (!open) return
    const settings = voice.settings
    setReplaceText((settings.replacements || []).map(rule => `${rule.from}=>${rule.to}`).join('\n'))
    setReplaceDirty(false)
    setReplaceApplied(false)
    setCapturingAction(null)
    setModelPathDraft(settings.modelPath || '')
    setVocabularyText((Array.isArray(settings.vocabulary) ? settings.vocabulary : []).join('\n'))
    setVocabularyDirty(false)
    setVocabularyApplied(false)
    setHistorySearch('')
    setConfirm(null)
  }, [open])

  useEffect(() => {
    if (!open) return
    setModelPathDraft(voice.settings.modelPath || '')
  }, [voice.settings.modelPath, open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = event => {
      if (event.key === 'Escape' && !event.ctrlKey && !event.altKey && !event.shiftKey && !event.metaKey) {
        event.preventDefault()
        event.stopPropagation()
        if (confirm) setConfirm(null)
        else actions.closeSettings()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, actions, confirm])

  const onCaptureChange = useCallback(value => {
    setCapturingAction(value)
    actions.setHotkeyCapture(value !== null)
  }, [actions])

  if (!open) return null

  const settings = voice.settings
  const engines = voice.engines || []
  const models = voice.models || []
  const active = voice.active || null
  const hotkeys = settings.hotkeys || {}
  const hotkeysInfo = voice.hotkeysInfo || null

  const save = patch => actions.saveSettings(patch)

  const applyReplacements = () => {
    const rules = []
    for (const rawLine of replaceText.split(/\r?\n/)) {
      const line = rawLine.trim()
      if (!line) continue
      const index = line.indexOf('=>')
      if (index <= 0) continue
      const from = line.slice(0, index).trim()
      const to = line.slice(index + 2).trim()
      if (from) rules.push({ from, to })
    }
    save({ replacements: rules })
    setReplaceDirty(false)
    setReplaceApplied(true)
    setTimeout(() => setReplaceApplied(false), 1800)
  }

  const applyVocabulary = () => {
    const terms = []
    const seen = new Set()
    for (const rawLine of vocabularyText.split(/\r?\n/)) {
      const term = rawLine.trim().replace(/\s+/g, ' ')
      if (!term) continue
      const key = term.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      terms.push(term)
      if (terms.length >= 200) break
    }
    save({ vocabulary: terms })
    setVocabularyDirty(false)
    setVocabularyApplied(true)
    setTimeout(() => setVocabularyApplied(false), 1800)
  }

  const commitModelPath = () => {
    const value = modelPathDraft.trim()
    if (value !== (settings.modelPath || '')) save({ modelPath: value })
  }

  const runBusy = async (key, fn) => {
    if (busy) return
    setBusy(key)
    try { await fn() } finally { setBusy(null) }
  }

  const copyText = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(current => current === id ? null : current), 1500)
    } catch {
      actions.notice('error', t('copyFailed'))
    }
  }

  const inspectCustomRepo = async () => {
    const input = customRepo.trim()
    if (!input) { setCustomError(t('customRepoRequired')); return }
    setCustomInspecting(true)
    setCustomError('')
    try {
      const data = await actions.inspectRepo(input)
      setCustomFiles(data)
      setCustomFolder(data.suggestedFolder || '')
      setCustomChecked(new Set(data.suggestedFiles || []))
    } catch (error) {
      setCustomFiles(null)
      setCustomChecked(new Set())
      setCustomError((error && error.message) || String(error))
    } finally {
      setCustomInspecting(false)
    }
  }

  const toggleCustomFile = path => {
    setCustomChecked(prev => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  const startCustomDownload = () => {
    if (!customFiles) return
    const selected = (customFiles.files || [])
      .filter(file => customChecked.has(file.path))
      .map(file => ({ path: file.path, sizeBytes: file.sizeBytes || 0 }))
    if (selected.length === 0) { setCustomError(t('customNothingSelected')); return }
    setCustomError('')
    actions.startCustomDownload({ repo: customFiles.repo, files: selected, folder: customFolder.trim() })
  }

  const statusClass = !voice.hostReady ? 'vp-warn' : (active && active.model && active.loaded && !active.error ? 'vp-ok' : (active && active.error ? 'vp-err' : 'vp-warn'))
  let statusLine
  if (!voice.hostReady) statusLine = voice.hostInitError ? voice.hostInitError : (voice.connected ? t('hostConnecting') : t('hostOffline'))
  else if (!active || !active.model) statusLine = (active && active.reason) || t('noModels')
  else if (active.error) statusLine = `${active.model.name} · ${active.error}`
  else if (active.loaded) {
    const suffix = active.loadMs ? ` · ${active.loadMs} ms` : ''
    const engineLabel = engineName(active.model.engine)
    const detail = active.model.name === engineLabel ? active.model.kind : `${engineLabel} / ${active.model.kind}`
    statusLine = `${t('modelLoaded')} · ${active.model.name} (${detail})${suffix}`
  } else if (active.loading) statusLine = `${t('modelLoading')} · ${active.model.name}`
  else {
    const engineLabel = engineName(active.model.engine)
    const detail = active.model.name === engineLabel ? active.model.kind : `${engineLabel} / ${active.model.kind}`
    statusLine = `${t('modelNotLoaded')} · ${active.model.name} (${detail})`
  }

  const engineOptions = [
    h('option', { key: 'auto', value: 'auto' }, t('engineAuto')),
    ...engines.map(engine => h('option', { key: engine.id, value: engine.id }, `${engine.name}${engine.available ? '' : ` · ${engine.checking ? t('modelLoading') : '×'}`}`)),
  ]
  const modelOptions = [h('option', { key: 'auto', value: 'auto' }, t('modelAuto'))]
  if (settings.modelId !== 'auto' && !models.some(model => model.id === settings.modelId)) {
    modelOptions.push(h('option', { key: 'missing', value: settings.modelId }, `${settings.modelId} (?)`))
  }
  for (const model of models) {
    modelOptions.push(h('option', { key: model.id, value: model.id }, `${model.label || model.name}${model.available ? '' : ' ×'}`))
  }

  const engineChips = engines.map(engine => h('span', {
    key: engine.id, className: `vp-chip${engine.available ? ' vp-chip-ok' : ' vp-chip-off'}`, title: `${engine.detail || ''}\n${engine.hint || ''}`,
  }, h('span', { className: 'vp-chip-dot' }), `${engine.name}${engine.checking ? '…' : ''}`))

  const insertModes = [['cursor', 'insertCursor'], ['append', 'insertAppend'], ['replace', 'insertReplace']]

  const downloads = voice.downloads || null
  const dlActive = downloads && downloads.active ? downloads.active : null
  const dlBusy = !!(dlActive && dlActive.active)
  const dlSources = (downloads && downloads.sources && downloads.sources.length)
    ? downloads.sources
    : [{ id: 'hf-mirror' }, { id: 'huggingface' }]
  const dlPresets = (downloads && downloads.presets) || []
  const dlSourceValue = settings.downloadSource || 'hf-mirror'
  const sourceLabel = source => {
    const label = localizedText(source.labels, { zh: source.label, en: source.labelEn || source.label })
    if (label) return label
    return source.id === 'huggingface' ? t('downloadSourceHuggingFace') : t('downloadSourceHfMirror')
  }
  const presetName = preset => localizedText(preset.names, { zh: preset.name, en: preset.nameEn || preset.name })
  const activePreset = dlActive ? dlPresets.find(preset => preset.id === dlActive.presetId) : null
  const dlActiveName = dlActive
    ? (activePreset ? presetName(activePreset) : (dlActive.name || ''))
    : ''
  const downloadStatusNode = dlActive ? (() => {
    if (dlActive.active) {
      return h('div', { className: 'vp-download-panel', 'data-vp-download-progress': '' },
        h('div', { className: 'vp-row-head' },
          h('span', { className: 'vp-label' }, `${dlActiveName} · ${t('downloadProgressFiles', { index: dlActive.fileIndex, count: dlActive.fileCount })}`),
          h('span', { className: 'vp-value' }, `${Number(dlActive.percent || 0).toFixed(1)}%`),
        ),
        h('div', { className: 'vp-progress-track' }, h('div', { className: 'vp-progress-fill', style: { width: `${Math.max(2, Math.min(100, Number(dlActive.percent) || 0))}%` } })),
        h('div', { className: 'vp-row-head' },
          h('span', { className: 'vp-desc vp-mono' }, `${dlActive.fileName || ''} · ${formatBytesLocal(dlActive.receivedBytes)} / ${formatBytesLocal(dlActive.totalBytes)} · ${formatBytesLocal(dlActive.speedBytesPerSec)}/s`),
          h('button', { type: 'button', className: 'vp-btn', 'data-vp-download-cancel': '', onClick: () => actions.cancelDownload() }, t('downloadCancel')),
        ),
      )
    }
    if (dlActive.phase === 'done') {
      return h('div', { className: 'vp-status-line', 'data-vp-download-status': 'done' },
        h('span', { className: 'vp-status-dot vp-ok' }),
        h('div', null, `${t('downloadDone')}${dlActiveName ? ` · ${dlActiveName}` : ''}`),
      )
    }
    if (dlActive.phase === 'error') {
      return h('div', { className: 'vp-status-line', 'data-vp-download-status': 'error' },
        h('span', { className: 'vp-status-dot vp-err' }),
        h('div', { className: 'vp-err-text' }, t('downloadFailed', { message: dlActive.error || '' })),
      )
    }
    if (dlActive.phase === 'cancelled') {
      return h('div', { className: 'vp-desc', 'data-vp-download-status': 'cancelled' }, t('downloadCancelled'))
    }
    return null
  })() : null
  const downloadList = dlPresets.length === 0
    ? h('div', { className: 'vp-desc' }, t('downloadNoPresets'))
    : h('div', { className: 'vp-download-list' }, ...dlPresets.map(preset => {
      const installed = !!preset.installed
      const isCurrent = dlBusy && dlActive.presetId === preset.id
      return h('div', { key: preset.id, className: 'vp-download-item', 'data-vp-preset': preset.id },
        h('div', { className: 'vp-download-info' },
          h('div', { className: 'vp-download-name' }, presetName(preset)),
          h('div', { className: 'vp-download-desc' }, localizedText(preset.descriptions, { zh: preset.description, en: preset.descriptionEn || preset.description })),
          h('div', { className: 'vp-download-meta' }, `${engineName(preset.engine)} · ${String(preset.format || '').toUpperCase()} · ${formatBytesLocal(preset.sizeBytes)} · ${preset.repo}`),
        ),
        installed
          ? h('span', { className: 'vp-chip vp-chip-ok', 'data-vp-download-installed': preset.id }, t('downloadInstalled'))
          : h('button', {
            type: 'button', className: 'vp-btn vp-primary', 'data-vp-download': preset.id, disabled: dlBusy,
            onClick: () => actions.startDownload(preset.id),
          }, isCurrent ? t('downloading') : t('downloadBtn')),
      )
    }))

  const installState = voice.install || null
  const installing = !!(installState && installState.active)
  const installAction = installState && installState.action === 'uninstall' ? 'uninstall' : 'install'
  const installableEngines = engines.filter(engine => engine.installable)
  const engineInstallNode = installableEngines.length === 0 ? null : h('div', { className: 'vp-engine-install' },
    h('div', { className: 'vp-desc' }, t('engineInstallNote')),
    ...installableEngines.map(engine => {
      const isThis = !!(installState && installState.engine === engine.id)
      const taskActive = installing && isThis
      const thisInstalling = taskActive && installAction === 'install'
      const thisUninstalling = taskActive && installAction === 'uninstall'
      let action
      if (thisInstalling || thisUninstalling) {
        action = h('button', { type: 'button', className: 'vp-btn', 'data-vp-install-cancel': '', onClick: () => actions.cancelEngineInstall() },
          thisUninstalling ? t('engineUninstallCancel') : t('engineInstallCancel'))
      } else if (engine.available) {
        action = h('div', { className: 'vp-engine-actions' },
          h('span', { className: 'vp-chip vp-chip-ok', 'data-vp-engine-ready': engine.id }, t('engineReadyBadge')),
          h('button', {
            type: 'button', className: 'vp-btn vp-btn-danger-outline', 'data-vp-uninstall-engine': engine.id, disabled: installing || engine.checking,
            onClick: () => setConfirm({
              kind: 'engine', id: engine.id,
              title: t('engineUninstallConfirmTitle', { name: engine.name }),
              message: t('engineUninstallConfirmMessage', { name: engine.name, package: engine.packageName || engine.name }),
              detail: engine.detail || engine.packageName || '',
              confirmLabel: t('engineUninstall'),
            }),
          }, t('engineUninstall')),
        )
      } else {
        action = h('button', {
          type: 'button', className: 'vp-btn vp-primary', 'data-vp-install-engine': engine.id, disabled: installing || engine.checking,
          onClick: () => actions.installEngine(engine.id),
        }, installing ? t('engineInstalling') : t('installEngine'))
      }
      let desc = engine.hint
      if (thisInstalling) desc = installState.line || t('engineInstalling')
      else if (thisUninstalling) desc = installState.line || t('engineUninstalling')
      else if (!engine.available && engine.checking) desc = t('modelLoading')
      const stateLabel = engine.available
        ? (thisUninstalling ? t('engineUninstalling') : t('engineReadyBadge'))
        : (thisInstalling ? t('engineInstalling') : t('engineNeedInstall'))
      return h('div', { key: engine.id, className: 'vp-engine-row', 'data-vp-engine-row': engine.id },
        h('div', { style: { minWidth: 0, flex: 1 } },
          h('div', { className: 'vp-engine-name' }, engine.name, h('span', { className: 'vp-engine-state' }, stateLabel)),
          h('div', { className: 'vp-desc vp-engine-desc' }, desc),
        ),
        action,
      )
    }),
    installState && !installState.active && installState.phase === 'done'
      ? h('div', { className: 'vp-status-line', 'data-vp-install-status': 'done' }, h('span', { className: 'vp-status-dot vp-ok' }), h('div', null, installAction === 'uninstall' ? t('engineUninstallDone') : t('engineInstallDone')))
      : null,
    installState && !installState.active && installState.phase === 'error'
      ? h('div', { className: 'vp-status-line', 'data-vp-install-status': 'error' }, h('span', { className: 'vp-status-dot vp-err' }), h('div', { className: 'vp-err-text' }, installAction === 'uninstall' ? t('engineUninstallFailed', { message: installState.error || '' }) : t('engineInstallFailed', { message: installState.error || '' })))
      : null,
  )

  const modelList = models.length === 0 ? null : h('div', { className: 'vp-model-list', 'data-vp-model-list': '' },
    h('div', { className: 'vp-desc' }, t('installedModelsTitle', { count: models.length })),
    ...models.map(model => {
      const deletable = model.deletable !== false
      const isActive = !!(active && active.model && active.model.id === model.id)
      return h('div', { key: model.id, className: 'vp-model-item', 'data-vp-model-row': model.id },
        h('div', { className: 'vp-model-info' },
          h('div', { className: 'vp-model-name' },
            h('span', null, model.name),
            model.recommended ? h('span', { className: 'vp-chip vp-chip-accent', 'data-vp-model-recommended': model.id }, t('qualityRecommended')) : null,
            isActive ? h('span', { className: 'vp-chip vp-chip-ok', 'data-vp-model-active': model.id }, t('modelActiveBadge')) : null,
            model.quality === 'low' ? h('span', { className: 'vp-chip vp-chip-warn', 'data-vp-model-quality': 'low' }, t('qualityLow')) : null,
          ),
          h('div', { className: 'vp-model-meta' }, `${engineName(model.engine)} · ${model.kind}${model.sizeBytes > 0 ? ` · ${formatBytesLocal(model.sizeBytes)}` : ''}`),
          h('div', { className: 'vp-model-path vp-mono', title: model.path }, model.path),
        ),
        h('button', {
          type: 'button', className: 'vp-btn vp-btn-danger-outline', 'data-vp-delete-model': model.id,
          disabled: !deletable,
          title: deletable ? model.path : (model.deletableReason || ''),
          onClick: () => setConfirm({
            kind: 'model', id: model.id,
            title: t('modelDeleteConfirmTitle', { name: model.name }),
            message: t('modelDeleteConfirmMessage', { size: formatBytesLocal(model.sizeBytes || 0) }),
            detail: model.path,
            confirmLabel: t('modelDelete'),
          }),
        }, t('modelDelete')),
      )
    }),
  )

  const activeModelInfo = active && active.model ? models.find(model => model.id === active.model.id) || null : null
  const activeIsLowQuality = !!((active && active.model && active.model.quality === 'low') || (activeModelInfo && activeModelInfo.quality === 'low'))
  const bestSenseVoice = models.find(model => model.engine === 'sherpa-onnx' && model.kind === 'sensevoice' && model.available) || null
  const lowQualityHint = activeIsLowQuality ? h('div', { className: 'vp-status-line vp-status-warn', 'data-vp-quality-hint': '' },
    h('span', { className: 'vp-status-dot vp-warn' }),
    h('div', { style: { flex: 1, minWidth: 0 } },
      h('div', null, t('lowQualityHint')),
      h('div', { className: 'vp-btn-row', style: { marginTop: '6px' } },
        bestSenseVoice
          ? h('button', {
            type: 'button', className: 'vp-btn vp-primary', 'data-vp-switch-recommended': '',
            onClick: () => save({ modelId: bestSenseVoice.id, modelPath: '' }),
          }, t('switchToRecommended'))
          : h('button', {
            type: 'button', className: 'vp-btn vp-primary', 'data-vp-download-recommended': '', disabled: dlBusy,
            onClick: () => actions.startDownload('sensevoice-small'),
          }, t('downloadRecommended')),
      ),
    ),
  ) : null

  const usingCloud = settings.engine === 'deepseek-asr'
  const iconStyleOptions = [['classic', 'iconStyleClassic'], ['minimal', 'iconStyleMinimal'], ['soft', 'iconStyleSoft']]
  const soundThemeOptions = [['soft', 'soundThemeSoft'], ['crisp', 'soundThemeCrisp'], ['tech', 'soundThemeTech'], ['chime', 'soundThemeChime']]
  const audioProcessingOptions = [['compat', 'audioProcessingCompat'], ['standard', 'audioProcessingStandard'], ['raw', 'audioProcessingRaw']]

  const history = Array.isArray(voice.history) ? voice.history : []
  const historyQuery = historySearch.trim().toLowerCase()
  const filteredHistory = history.filter(item => {
    if (!historyQuery) return true
    const hay = `${item.text || ''} ${item.model || ''} ${item.engine || ''} ${item.sessionId || ''}`.toLowerCase()
    return hay.includes(historyQuery)
  })
  const historyGroupMap = new Map()
  for (const item of filteredHistory) {
    const key = item.sessionId || ''
    if (!historyGroupMap.has(key)) historyGroupMap.set(key, [])
    historyGroupMap.get(key).push(item)
  }
  const historyGroups = [...historyGroupMap.entries()]
    .map(([sessionId, entries]) => ({ sessionId, entries, latestAt: entries[0]?.at || 0 }))
    .sort((a, b) => b.latestAt - a.latestAt)
  const historySessionCount = new Set(history.map(item => item.sessionId || '')).size
  const currentSessionId = voice.currentSessionId || ''
  const currentSessionEntries = currentSessionId ? history.filter(item => item.sessionId === currentSessionId) : []
  const historyRetention = settings.historyRetention || 'both'
  const showHistoryMaxItems = historyRetention === 'count' || historyRetention === 'both'
  const showHistoryMaxDays = historyRetention === 'days' || historyRetention === 'both'

  const exportHistoryMarkdown = (entries, scope, sessionId = '') => {
    if (!entries || entries.length === 0) { actions.notice('info', t('historyExportEmpty')); return }
    try {
      const exportedAt = Date.now()
      const sessionLabel = scope === 'session'
        ? (sessionId ? t('historySessionLabel', { id: shortSessionId(sessionId) }) : t('historyNoSession'))
        : t('recentTitle')
      const markdown = historyMarkdown(sessionLabel, entries, exportedAt)
      const suffix = scope === 'session'
        ? `session-${sessionId ? shortSessionId(sessionId).replace(/[^a-zA-Z0-9_-]/g, '') || 'none' : 'none'}`
        : 'all'
      downloadTextFile(`voice-plus-${suffix}-${historyFileStamp(exportedAt)}.md`, markdown, 'text/markdown;charset=utf-8')
      actions.notice('ok', t('historyExportDone', { count: entries.length }))
    } catch (error) {
      actions.notice('error', t('historyExportFailed', { message: (error && error.message) || String(error) }))
    }
  }

  const exportHistoryJson = entries => {
    if (!entries || entries.length === 0) { actions.notice('info', t('historyExportEmpty')); return }
    try {
      const exportedAt = Date.now()
      const payload = { exportedAt: new Date(exportedAt).toISOString(), scope: 'all', count: entries.length, entries }
      downloadTextFile(`voice-plus-history-${historyFileStamp(exportedAt)}.json`, `${JSON.stringify(payload, null, 2)}\n`, 'application/json;charset=utf-8')
      actions.notice('ok', t('historyExportDone', { count: entries.length }))
    } catch (error) {
      actions.notice('error', t('historyExportFailed', { message: (error && error.message) || String(error) }))
    }
  }

  const allSections = [
    h(Section, { key: 'general', title: t('generalTitle') },
      h('div', { className: 'vp-row vp-row-inline' },
        h('div', { style: { minWidth: 0, flex: 1 } },
          h('div', { className: 'vp-label' }, t('uiLanguageLabel')),
          h('div', { className: 'vp-desc' }, t('uiLanguageHint')),
        ),
        h('select', {
          className: 'vp-select', style: { width: '168px', flex: 'none' }, 'data-vp-ui-language': '',
          value: settings.uiLanguage || 'auto',
          onChange: event => save({ uiLanguage: event.target.value }),
        },
          h('option', { key: 'auto', value: 'auto' }, t('uiLanguageAuto')),
          ...UI_LOCALES.map(code => h('option', { key: code, value: code }, UI_LANGUAGE_NATIVE_LABELS[code])),
        ),
      ),
    ),

    h(Section, { key: 'appearance', title: t('appearanceTitle') },
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('micIconStyleLabel')),
        h('div', { className: 'vp-style-grid', 'data-vp-icon-style-grid': '', role: 'radiogroup', 'aria-label': t('micIconStyleLabel') },
          ...iconStyleOptions.map(([value, key]) => {
            const selected = (settings.micIconStyle || 'classic') === value
            return h('button', {
              key: value, type: 'button', role: 'radio', 'aria-checked': selected,
              className: `vp-style-option${selected ? ' vp-active' : ''}`, 'data-vp-icon-style': value,
              onClick: () => save({ micIconStyle: value }),
            },
              h('span', { className: 'vp-style-preview' }, h(MicIcon, { style: value, state: selected ? 'listening' : 'idle', size: 20 })),
              h('span', { className: 'vp-style-name' }, t(key)),
            )
          }),
        ),
        h('div', { className: 'vp-desc' }, t('micIconStyleDesc')),
      ),
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('soundThemeLabel')),
        h('div', { className: 'vp-sound-row' },
          h('select', {
            className: 'vp-select', 'data-vp-sound-theme': '', value: settings.soundTheme || 'soft',
            onChange: event => save({ soundTheme: event.target.value }),
          }, ...soundThemeOptions.map(([value, key]) => h('option', { key: value, value }, t(key)))),
          h('button', {
            type: 'button', className: 'vp-btn', 'data-vp-sound-preview': '', disabled: settings.sounds === false,
            onClick: () => actions.previewSound('sent'),
          }, t('soundPreview')),
        ),
        h('div', { className: 'vp-desc' }, t('soundThemeDesc')),
      ),
      h(RangeRow, {
        label: t('soundVolumeLabel'), min: 0, max: 100, step: 5, value: Number.isFinite(Number(settings.soundVolume)) ? Number(settings.soundVolume) : 60,
        display: `${Number.isFinite(Number(settings.soundVolume)) ? Number(settings.soundVolume) : 60}%`,
        onChange: value => save({ soundVolume: value }),
      }),
    ),

    h(Section, { key: 'engine', title: t('engineTitle') },
      h('div', { className: 'vp-chip' + '', style: { display: 'flex', gap: '6px', alignItems: 'center', background: 'transparent', padding: 0, whiteSpace: 'normal', flexWrap: 'wrap' } }, ...engineChips),
      engineInstallNode,
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('engineLabel')),
        h('select', { className: 'vp-select', 'data-vp-engine': '', value: settings.engine, onChange: event => save({ engine: event.target.value }) }, ...engineOptions),
        usingCloud ? h('div', { className: 'vp-desc', 'data-vp-cloud-note': '' }, t('cloudEngineNote')) : null,
      ),
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, `${t('modelLabel')}${models.length ? ` · ${t('modelsFound', { count: models.length })}` : ''}`),
        h('select', { className: 'vp-select', 'data-vp-model': '', value: settings.modelId, disabled: usingCloud, onChange: event => save({ modelId: event.target.value }) }, ...modelOptions),
      ),
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('modelPathLabel')),
        h('input', {
          className: 'vp-input', 'data-vp-model-path': '', value: modelPathDraft, placeholder: t('modelPathPlaceholder'), spellCheck: false, disabled: usingCloud,
          onChange: event => setModelPathDraft(event.target.value),
          onBlur: commitModelPath,
          onKeyDown: event => { if (event.key === 'Enter') { event.preventDefault(); commitModelPath() } },
        }),
      ),
      h('div', { className: 'vp-row vp-row-inline' },
        h('div', { style: { flex: '1 1 0', minWidth: 0 } },
          h('div', { className: 'vp-label' }, t('languageLabel')),
        ),
        h('select', { className: 'vp-select', style: { width: '150px', flex: 'none' }, 'data-vp-language': '', value: settings.language, onChange: event => save({ language: event.target.value }) },
          ...SUPPORTED_LANGUAGES.map(code => h('option', { key: code, value: code }, languageName(code))),
        ),
      ),
      h('div', { className: 'vp-row vp-row-inline' },
        h('span', { className: 'vp-label' }, t('threadsLabel')),
        h('input', {
          type: 'number', className: 'vp-input', style: { width: '92px', flex: 'none' }, min: 0, max: 64, step: 1,
          value: settings.threads, onChange: event => {
            const value = Number(event.target.value)
            if (Number.isFinite(value)) save({ threads: Math.max(0, Math.min(64, Math.round(value))) })
          },
        }),
      ),
      h('div', { className: 'vp-status-line' },
        h('span', { className: `vp-status-dot ${statusClass}` }),
        h('div', { style: { minWidth: 0 } },
          h('div', { 'data-vp-active-status': '' }, statusLine),
          active && active.model && active.model.path ? h('div', { className: 'vp-mono', style: { opacity: 0.72, marginTop: '3px' } }, active.model.path) : null,
          active && active.model && active.model.format ? h('div', { className: 'vp-mono', style: { opacity: 0.6, marginTop: '2px' } }, `${engineName(active.model.engine)} · ${active.model.kind}${active.model.format !== active.model.kind ? ` · ${active.model.format}` : ''}`) : null,
        ),
      ),
      h('div', { className: 'vp-btn-row' },
        h('button', { type: 'button', className: 'vp-btn vp-primary', 'data-vp-warmup': '', disabled: !active || !active.model || busy !== null, onClick: () => runBusy('warmup', () => actions.warmup()) }, busy === 'warmup' ? t('modelLoading') : t('warmup')),
        h('button', { type: 'button', className: 'vp-btn', disabled: busy !== null || !active || !active.model, onClick: () => runBusy('unload', () => actions.unloadModel()) }, t('unload')),
        h('button', { type: 'button', className: 'vp-btn', 'data-vp-scan': '', disabled: busy !== null, onClick: () => runBusy('scan', () => actions.rescan()) }, busy === 'scan' ? t('scanning') : t('scan')),
        h('button', { type: 'button', className: 'vp-btn', onClick: () => actions.openModelsFolder() }, h(IconFolder, { size: 13 }), t('openFolder')),
      ),
      !voice.hostReady ? null : (models.length === 0 ? h('div', { className: 'vp-desc' }, t('noModels')) : null),
      modelList,
      lowQualityHint,
    ),

    h(Section, { key: 'download', title: t('downloadTitle') },
      h('div', { className: 'vp-row vp-row-inline' },
        h('div', { style: { minWidth: 0 } },
          h('div', { className: 'vp-label' }, t('downloadSourceLabel')),
          h('div', { className: 'vp-desc' }, t('downloadSourceHint')),
        ),
        h('select', {
          className: 'vp-select', style: { width: '205px', flex: 'none' }, 'data-vp-download-source': '', value: dlSourceValue,
          onChange: event => save({ downloadSource: event.target.value }),
        }, ...dlSources.map(source => h('option', { key: source.id, value: source.id }, sourceLabel(source)))),
      ),
      h('div', { className: 'vp-desc' }, t('downloadDesc')),
      downloadStatusNode,
      downloadList,
    ),

    h(Section, { key: 'custom-download', title: t('customTitle') },
      h('div', { className: 'vp-desc' }, t('customDesc')),
      h('div', { className: 'vp-custom-row' },
        h('input', {
          className: 'vp-input', 'data-vp-custom-repo': '', value: customRepo, placeholder: t('customPlaceholder'), spellCheck: false,
          onChange: event => { setCustomRepo(event.target.value); setCustomError('') },
          onKeyDown: event => { if (event.key === 'Enter') { event.preventDefault(); void inspectCustomRepo() } },
        }),
        h('button', {
          type: 'button', className: 'vp-btn vp-primary', style: { flex: 'none' }, 'data-vp-custom-inspect': '', disabled: customInspecting,
          onClick: () => { void inspectCustomRepo() },
        }, customInspecting ? t('customInspecting') : t('customInspect')),
      ),
      customError ? h('div', { className: 'vp-err-text', 'data-vp-custom-error': '' }, customError) : null,
      customFiles ? h('div', { className: 'vp-custom-box', 'data-vp-custom-files': customFiles.repo },
        h('div', { className: 'vp-row-head' },
          h('span', { className: 'vp-label' }, `${customFiles.repo} · ${t('customFilesSelected', { selected: customChecked.size, total: (customFiles.files || []).length })}`),
          h('div', { className: 'vp-btn-row' },
            h('button', { type: 'button', className: 'vp-link-btn', 'data-vp-custom-all': '', onClick: () => setCustomChecked(new Set((customFiles.files || []).map(file => file.path))) }, t('customSelectAll')),
            h('button', { type: 'button', className: 'vp-link-btn', onClick: () => setCustomChecked(new Set()) }, t('customSelectNone')),
          ),
        ),
        h('div', { className: 'vp-file-list' }, ...(customFiles.files || []).map(file => h('label', { key: file.path, className: 'vp-file-item', title: file.path },
          h('input', { type: 'checkbox', checked: customChecked.has(file.path), onChange: () => toggleCustomFile(file.path) }),
          h('span', { className: 'vp-file-name' }, file.path),
          h('span', { className: 'vp-file-size' }, file.sizeBytes > 0 ? formatBytesLocal(file.sizeBytes) : ''),
        ))),
        h('div', { className: 'vp-row' },
          h('span', { className: 'vp-label' }, t('customFolderLabel')),
          h('input', {
            className: 'vp-input', 'data-vp-custom-folder': '', value: customFolder, placeholder: customFiles.suggestedFolder || '', spellCheck: false,
            onChange: event => setCustomFolder(event.target.value),
          }),
          h('div', { className: 'vp-desc' }, t('customFolderHint')),
        ),
        h('div', { className: 'vp-btn-row' },
          h('button', {
            type: 'button', className: 'vp-btn vp-primary', 'data-vp-custom-download': '', disabled: dlBusy || customChecked.size === 0,
            onClick: startCustomDownload,
          }, dlBusy && dlActive && String(dlActive.presetId || '').startsWith('custom:') ? t('downloading') : t('customDownload', { count: customChecked.size })),
        ),
      ) : null,
    ),

    h(Section, { key: 'hotkeys', title: t('hotkeyTitle') },
      ...['hold', 'toggle', 'continuous', 'cancel'].map(action => h('div', { key: action, className: 'vp-row vp-row-inline', style: { alignItems: 'flex-start' } },
        h('div', { style: { minWidth: 0, paddingTop: '4px' } },
          h('div', { className: 'vp-label' }, t(`hotkey${action.charAt(0).toUpperCase()}${action.slice(1)}`)),
        ),
        h(HotkeyInput, {
          action, combo: hotkeys[action] || '', hotkeys, onChange: value => save({ hotkeys: { [action]: value } }),
          onCaptureChange: value => { if (value === action) onCaptureChange(action); else if (value === null && capturingAction === action) onCaptureChange(null) },
        }),
      )),
      h(ToggleRow, {
        label: t('globalHotkeys'),
        desc: hotkeysInfo && hotkeysInfo.globalSupported === false
          ? t('globalHotkeysUnsupported', { reason: hotkeysInfo.globalError || '' })
          : t('globalHotkeysDesc'),
        checked: settings.globalHotkeys && !(hotkeysInfo && hotkeysInfo.globalSupported === false),
        disabled: hotkeysInfo && hotkeysInfo.globalSupported === false ? '' : undefined,
        onChange: value => save({ globalHotkeys: value }),
      }),
      h('div', { className: 'vp-desc' }, t('hotkeyHint')),
    ),

    h(Section, { key: 'voice', title: t('voiceTitle') },
      h(ToggleRow, {
        label: t('autoSend'), desc: t('autoSendDesc'),
        checked: settings.autoSend !== false,
        onChange: value => save({ autoSend: value }),
      }),
      settings.autoSend === false ? h('div', { className: 'vp-row vp-row-inline' },
        h('span', { className: 'vp-label' }, t('insertModeLabel')),
        h('select', { className: 'vp-select', style: { width: '168px', flex: 'none' }, value: settings.insertMode, onChange: event => save({ insertMode: event.target.value }) },
          ...insertModes.map(([value, key]) => h('option', { key: value, value }, t(key))),
        ),
      ) : null,
      h(ToggleRow, {
        label: t('pauseWhileRunning'), desc: t('pauseWhileRunningDesc'),
        checked: settings.pauseWhileRunning !== false,
        onChange: value => save({ pauseWhileRunning: value }),
      }),
    ),

    h(Section, { key: 'vad', title: t('vadTitle') },
      h(RangeRow, {
        label: t('silenceLabel'), min: 0.4, max: 6, step: 0.1, value: settings.silenceSeconds,
        display: t('silenceUnit', { seconds: Number(settings.silenceSeconds).toFixed(1) }),
        onChange: value => save({ silenceSeconds: value }),
      }),
      h(RangeRow, {
        label: t('sensitivityLabel'), desc: t('sensitivityHint'), min: 0, max: 100, step: 1, value: settings.vadSensitivity,
        display: String(settings.vadSensitivity),
        onChange: value => save({ vadSensitivity: value }),
      }),
      h(RangeRow, {
        label: t('maxSegmentLabel'), min: 5, max: 60, step: 1, value: settings.maxSegmentSeconds,
        display: t('maxSegmentUnit', { seconds: settings.maxSegmentSeconds }),
        onChange: value => save({ maxSegmentSeconds: value }),
      }),
      h(ToggleRow, { label: t('livePreview'), desc: t('livePreviewDesc'), checked: settings.livePreview !== false, onChange: value => save({ livePreview: value }) }),
      h(ToggleRow, { label: t('smartEndpoint'), desc: t('smartEndpointDesc'), checked: settings.smartEndpoint !== false, onChange: value => save({ smartEndpoint: value }) }),
    ),

    h(Section, { key: 'post', title: t('postTitle') },
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('vocabularyLabel')),
        h('textarea', {
          className: 'vp-textarea', 'data-vp-vocabulary': '', value: vocabularyText, spellCheck: false, placeholder: t('vocabularyPlaceholder'),
          onChange: event => { setVocabularyText(event.target.value); setVocabularyDirty(true); setVocabularyApplied(false) },
        }),
        h('div', { className: 'vp-desc' }, t('vocabularyDesc')),
        h('div', { className: 'vp-btn-row' },
          h('button', { type: 'button', className: 'vp-btn', 'data-vp-vocabulary-apply': '', disabled: !vocabularyDirty, onClick: applyVocabulary }, t('vocabularyApply')),
          vocabularyApplied ? h('span', { className: 'vp-ok-text' }, t('vocabularyApplied')) : null,
          Array.isArray(settings.vocabulary) && settings.vocabulary.length > 0
            ? h('span', { className: 'vp-inline-note', 'data-vp-vocabulary-count': String(settings.vocabulary.length) }, t('vocabularyCount', { count: settings.vocabulary.length }))
            : null,
        ),
      ),
      h(ToggleRow, { label: t('stripFillers'), checked: settings.stripFillers === true, onChange: value => save({ stripFillers: value }) }),
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('replacementsLabel')),
        h('textarea', {
          className: 'vp-textarea', value: replaceText, spellCheck: false,
          onChange: event => { setReplaceText(event.target.value); setReplaceDirty(true); setReplaceApplied(false) },
        }),
        h('div', { className: 'vp-btn-row' },
          h('button', { type: 'button', className: 'vp-btn', disabled: !replaceDirty, onClick: applyReplacements }, t('replacementsApply')),
          replaceApplied ? h('span', { className: 'vp-ok-text' }, t('replacementsApplied')) : null,
        ),
      ),
      h(ToggleRow, { label: t('sounds'), checked: settings.sounds !== false, onChange: value => save({ sounds: value }) }),
    ),

    h(Section, { key: 'mic', title: t('micSection') },
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('micDevice')),
        h('div', { style: { display: 'flex', gap: '6px', alignItems: 'center' } },
          h('select', {
            className: 'vp-select', 'data-vp-mic-select': '', value: voice.microphoneId || '',
            onChange: event => actions.setMicrophoneId(event.target.value),
          },
            h('option', { value: '' }, t('micDefault')),
            ...(voice.micDevices || []).filter(device => device.deviceId && device.deviceId !== 'default').map(device => h('option', { key: device.deviceId, value: device.deviceId }, device.label)),
            voice.microphoneId && !(voice.micDevices || []).some(device => device.deviceId === voice.microphoneId)
              ? h('option', { value: voice.microphoneId }, `${voice.microphoneId.slice(0, 10)}…`)
              : null,
          ),
          h('button', { type: 'button', className: 'vp-btn', style: { flex: 'none' }, onClick: () => actions.refreshDevices() }, h(IconRefresh, { size: 12 }), t('micRefresh')),
        ),
      ),
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('audioProcessingLabel')),
        h('select', {
          className: 'vp-select', 'data-vp-audio-processing': '', value: settings.audioProcessing || 'compat',
          onChange: event => save({ audioProcessing: event.target.value }),
        }, ...audioProcessingOptions.map(([value, key]) => h('option', { key: value, value }, t(key)))),
        h('div', { className: 'vp-desc' }, t('audioProcessingHint')),
      ),
    ),

    h(Section, { key: 'recent', title: t('recentTitle') },
      h(ToggleRow, {
        label: t('historyEnabled'), desc: t('historyEnabledDesc'),
        checked: settings.historyEnabled !== false,
        onChange: value => save({ historyEnabled: value }),
      }),
      settings.historyEnabled === false
        ? h('div', { className: 'vp-desc', 'data-vp-history-disabled': '' }, t('historyDisabledNote'))
        : null,
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('historyRetentionLabel')),
        h('select', {
          className: 'vp-select', 'data-vp-history-retention': '', value: historyRetention,
          onChange: event => save({ historyRetention: event.target.value }),
        },
          ...[['both', 'historyRetentionBoth'], ['count', 'historyRetentionCount'], ['days', 'historyRetentionDays'], ['forever', 'historyRetentionForever']]
            .map(([value, key]) => h('option', { key: value, value }, t(key))),
        ),
        (showHistoryMaxItems || showHistoryMaxDays) ? h('div', { className: 'vp-retention-row' },
          showHistoryMaxItems ? h('label', { className: 'vp-retention-field' },
            h('span', { className: 'vp-inline-note' }, t('historyMaxItems')),
            h('input', {
              type: 'number', className: 'vp-input', 'data-vp-history-max-items': '', min: 5, max: 2000, step: 5,
              value: Number.isFinite(Number(settings.historyMaxItems)) ? Number(settings.historyMaxItems) : 200,
              onChange: event => {
                const value = Number(event.target.value)
                if (Number.isFinite(value)) save({ historyMaxItems: Math.max(5, Math.min(2000, Math.round(value))) })
              },
            }),
            h('span', { className: 'vp-inline-note' }, t('historyUnitItems', { count: Number(settings.historyMaxItems ?? 200) })),
          ) : null,
          showHistoryMaxDays ? h('label', { className: 'vp-retention-field' },
            h('span', { className: 'vp-inline-note' }, t('historyMaxDays')),
            h('input', {
              type: 'number', className: 'vp-input', 'data-vp-history-max-days': '', min: 1, max: 3650, step: 1,
              value: Number.isFinite(Number(settings.historyMaxDays)) ? Number(settings.historyMaxDays) : 30,
              onChange: event => {
                const value = Number(event.target.value)
                if (Number.isFinite(value)) save({ historyMaxDays: Math.max(1, Math.min(3650, Math.round(value))) })
              },
            }),
            h('span', { className: 'vp-inline-note' }, t('historyUnitDays', { count: Number(settings.historyMaxDays ?? 30) })),
          ) : null,
        ) : null,
        h('div', { className: 'vp-desc' }, t('historyRetentionHint')),
      ),
      h('div', { className: 'vp-row-head', 'data-vp-history-summary': '' },
        h('span', { className: 'vp-inline-note' }, history.length > 0
          ? t('historyCountSummary', { count: history.length, sessions: historySessionCount })
          : t('recentEmpty')),
        h('div', { className: 'vp-btn-row' },
          currentSessionEntries.length > 0
            ? h('button', { type: 'button', className: 'vp-btn', 'data-vp-history-export-current': '', onClick: () => exportHistoryMarkdown(currentSessionEntries, 'session', currentSessionId) }, t('historyExportCurrent'))
            : null,
          h('button', { type: 'button', className: 'vp-btn', 'data-vp-history-export-md': '', disabled: history.length === 0, onClick: () => exportHistoryMarkdown(history, 'all') }, t('historyExportAllMd')),
          h('button', { type: 'button', className: 'vp-btn', 'data-vp-history-export-json': '', disabled: history.length === 0, onClick: () => exportHistoryJson(history) }, t('historyExportAllJson')),
          h('button', {
            type: 'button', className: 'vp-btn vp-btn-danger-outline', 'data-vp-history-clear': '', disabled: history.length === 0,
            onClick: () => setConfirm({
              kind: 'history-clear',
              title: t('historyClearTitle'),
              message: t('historyClearMessage', { count: history.length }),
              detail: null,
              confirmLabel: t('historyClear'),
            }),
          }, t('historyClear')),
        ),
      ),
      history.length === 0
        ? h('div', { className: 'vp-desc' }, t('historyEmptyHint'))
        : h(React.Fragment, null,
          h('div', { className: 'vp-history-toolbar' },
            h('input', {
              className: 'vp-input', 'data-vp-history-search': '', value: historySearch, spellCheck: false,
              placeholder: t('historySearchPlaceholder'),
              onChange: event => setHistorySearch(event.target.value),
            }),
          ),
          filteredHistory.length === 0
            ? h('div', { className: 'vp-desc' }, t('historyNoMatch'))
            : h('div', { className: 'vp-model-list', 'data-vp-history-list': '' },
              ...historyGroups.map(group => {
                const isCurrent = !!group.sessionId && group.sessionId === currentSessionId
                const label = group.sessionId
                  ? t('historySessionLabel', { id: shortSessionId(group.sessionId) })
                  : t('historyNoSession')
                return h('div', { key: group.sessionId || '__none__', className: 'vp-history-group', 'data-vp-history-group': group.sessionId || 'none' },
                  h('div', { className: 'vp-history-group-head' },
                    h('div', { className: 'vp-history-group-title' },
                      h('span', null, label),
                      isCurrent ? h('span', { className: 'vp-chip vp-chip-accent', 'data-vp-history-current-session': '' }, t('historyCurrentSession')) : null,
                      h('span', { className: 'vp-history-group-meta' }, t('historyUnitItems', { count: group.entries.length })),
                    ),
                    h('button', {
                      type: 'button', className: 'vp-link-btn', 'data-vp-history-export-session': group.sessionId || 'none',
                      onClick: () => exportHistoryMarkdown(group.entries, 'session', group.sessionId),
                    }, t('historyExportSession')),
                  ),
                  h('div', { className: 'vp-history' }, ...group.entries.map(item => h('div', { key: item.id, className: 'vp-history-item', 'data-vp-history-item': item.id },
                    h('div', { style: { flex: 1, minWidth: 0 } },
                      h('div', { className: 'vp-history-text' }, item.text),
                      h('div', { className: 'vp-history-meta' },
                        h('span', null, historyDateTime(item.at)),
                        h('span', null, historyStatusLabel(item.status)),
                        item.engine ? h('span', null, `${engineName(item.engine)}${item.model && item.model !== engineName(item.engine) ? ` · ${item.model}` : ''}`) : null,
                        Number.isFinite(item.inferenceSeconds) ? h('span', null, `${item.inferenceSeconds.toFixed(2)}s`) : null,
                      ),
                    ),
                    h('button', { type: 'button', className: 'vp-link-btn', onClick: () => copyText(item.id, item.text) }, copiedId === item.id ? t('copied') : t('copy')),
                    h('button', {
                      type: 'button', className: 'vp-icon-btn', 'data-vp-history-delete': item.id,
                      title: t('historyDeleteItem'), 'aria-label': t('historyDeleteItem'),
                      onClick: () => actions.deleteHistory(item.id),
                    }, h(IconTrash, { size: 13 })),
                  ))),
                )
              }),
            ),
        ),
    ),
  ]

  const tabs = [
    { id: 'general', label: t('tabGeneral') },
    { id: 'models', label: t('tabModels') },
    { id: 'voice', label: t('tabVoice') },
    { id: 'history', label: t('tabHistory'), count: history.length },
  ]
  const tabSections = {
    general: ['general', 'appearance', 'mic'],
    models: ['engine', 'download', 'custom-download'],
    voice: ['hotkeys', 'voice', 'vad', 'post'],
    history: ['recent'],
  }
  const activeTab = tabSections[tab] ? tab : 'general'
  const body = allSections.filter(section => tabSections[activeTab].includes(section.key))
  const switchTab = next => {
    setTab(next)
    requestAnimationFrame(() => { if (bodyRef.current) bodyRef.current.scrollTop = 0 })
  }
  const tabBar = h('div', { className: 'vp-tabs', role: 'tablist', 'data-vp-tabs': '' },
    ...tabs.map(item => h('button', {
      key: item.id, type: 'button', role: 'tab', 'aria-selected': activeTab === item.id,
      className: `vp-tab${activeTab === item.id ? ' vp-active' : ''}`, 'data-vp-tab': item.id,
      onClick: () => switchTab(item.id),
    },
      h('span', null, item.label),
      item.count > 0 ? h('span', { className: 'vp-tab-count', 'data-vp-tab-count': item.id }, String(item.count)) : null,
    )),
  )

  const panel = h('div', {
    className: 'vp-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('settings'), tabIndex: -1,
    onMouseDown: event => event.stopPropagation(),
  },
    h('div', { className: 'vp-drawer-header' },
      h('div', { className: 'vp-drawer-title' }, h(IconMic, { size: 18 }), h('span', null, t('settings'))),
      voice.saving ? h('span', { className: 'vp-inline-note' }, t('saving')) : null,
      h('button', { type: 'button', className: 'vp-icon-btn', 'aria-label': t('close'), title: t('close'), onClick: () => actions.closeSettings() }, h(IconClose, { size: 16 })),
    ),
    tabBar,
    h('div', { className: 'vp-drawer-body', ref: bodyRef }, ...body),
    h('div', { className: 'vp-drawer-footer' },
      h('span', { style: { minWidth: 0 } }, t('hostSettingsNote')),
      h('span', { style: { whiteSpace: 'nowrap' } }, `v${voice.version || '0.1.0'}`),
    ),
  )
  const confirmNode = confirm ? h('div', {
    className: 'vp-modal-overlay', 'data-vp-confirm': confirm.kind,
    onMouseDown: event => { if (event.target === event.currentTarget) setConfirm(null) },
  },
    h('div', { className: 'vp-modal', role: 'alertdialog', 'aria-modal': 'true', 'data-vp-confirm-id': confirm.id },
      h('div', { className: 'vp-modal-title' }, confirm.title),
      h('div', { className: 'vp-modal-text' }, confirm.message),
      confirm.detail ? h('div', { className: 'vp-modal-path vp-mono', 'data-vp-confirm-detail': '' }, confirm.detail) : null,
      h('div', { className: 'vp-modal-actions' },
        h('button', { type: 'button', className: 'vp-btn', 'data-vp-confirm-cancel': '', autoFocus: true, onClick: () => setConfirm(null) }, t('cancel')),
        h('button', {
          type: 'button', className: 'vp-btn vp-btn-danger', 'data-vp-confirm-ok': '',
          onClick: () => {
            const target = confirm
            setConfirm(null)
            if (target.kind === 'engine') void actions.uninstallEngine(target.id)
            else if (target.kind === 'history-clear') void actions.clearHistory()
            else void actions.deleteModel(target.id)
          },
        }, confirm.confirmLabel),
      ),
    ),
  ) : null

  return ReactDOM.createPortal(
    h(React.Fragment, null,
      h('div', { className: 'vp-overlay', onMouseDown: event => { if (event.target === event.currentTarget) actions.closeSettings() } }, panel),
      confirmNode,
    ),
    document.body,
  )
}

/* ---------------------------------------------------------------- activity slot component */

const noopSessionHook = selector => selector(undefined)
const noopInputHook = selector => selector(undefined)

function VoiceActivity(props) {
  const { sessionId, inputActions, locked, onActiveChange, useSession, useInput, useVoice, actions } = props
  const voice = useVoice(state => state)
  const [menuPos, setMenuPos] = useState(null)
  const useSessionHook = typeof useSession === 'function' ? useSession : noopSessionHook
  const running = useSessionHook(snapshot => !!(snapshot && snapshot.running))
  const useInputHook = typeof useInput === 'function' ? useInput : noopInputHook
  const draft = useInputHook(state => (state && typeof state.draft === 'string') ? state.draft : '')

  useEffect(() => {
    actions.bindSession({ sessionId, locked: !!locked, running, inputActions, draft })
  }, [sessionId, locked, running, inputActions, draft, actions])

  useEffect(() => () => { actions.unbindSession(sessionId) }, [sessionId, actions])

  const pending = voice.pendingDelivery
  useEffect(() => {
    if (!pending || locked) return
    const { id, text, kind, insertMode } = pending
    try {
      if (kind === 'send') {
        const base = (draft || '').trim()
        if (base === '') {
          inputActions.setDraft(text)
        } else {
          const separator = needsSpaceBetween(draft, text) ? ' ' : ''
          const span = inputActions.captureInsertion()
          const ok = inputActions.insertText(separator + text, span)
          if (!ok) inputActions.setDraft(base + separator + text)
        }
        actions.deliveryDone(id, 'sent')
        setTimeout(() => {
          try { inputActions.submit() } catch (error) { actions.submitFailed(id, (error && error.message) || String(error)) }
        }, 0)
      } else {
        let ok = false
        if (insertMode === 'replace') {
          inputActions.setDraft(text)
          ok = true
        } else if (insertMode === 'append') {
          const base = draft || ''
          const separator = needsSpaceBetween(base, text) ? ' ' : ''
          inputActions.setDraft(base + separator + text)
          ok = true
        } else {
          const span = inputActions.captureInsertion()
          ok = inputActions.insertText(text, span)
          if (!ok) {
            const base = draft || ''
            const separator = needsSpaceBetween(base, text) ? ' ' : ''
            inputActions.setDraft(base + separator + text)
            ok = true
          }
        }
        actions.deliveryDone(id, ok === false ? 'failed' : 'inserted')
      }
    } catch (error) {
      actions.deliveryDone(id, 'failed', (error && error.message) || String(error))
    }
  }, [pending && pending.id, locked, sessionId, actions])

  useEffect(() => {
    if (typeof onActiveChange === 'function') onActiveChange(false)
  }, [onActiveChange])

  useEffect(() => {
    if (!menuPos) return undefined
    const close = () => setMenuPos(null)
    const onDown = event => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('.vp-menu')) return
      close()
    }
    const onKey = event => { if (event.key === 'Escape') close() }
    window.addEventListener('mousedown', onDown, true)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('blur', close)
    window.addEventListener('resize', close)
    window.addEventListener('scroll', close, true)
    return () => {
      window.removeEventListener('mousedown', onDown, true)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('blur', close)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [menuPos])

  const hotkeys = voice.settings.hotkeys || {}
  const cancelHint = comboText(hotkeys.cancel) || 'Esc'
  const micState = (voice.mode === 'continuous' || voice.continuous)
    ? 'continuous'
    : (voice.mode === 'toggle' || voice.mode === 'ptt') ? 'listening' : 'idle'
  const micTitle = micState === 'continuous'
    ? t('micTooltipContinuous', { cancel: cancelHint })
    : micState === 'listening'
      ? t('micTooltipListening', { cancel: cancelHint })
      : t('micTooltipIdle', { hold: comboText(hotkeys.hold) || '—' })
  const iconStyle = voice.settings.micIconStyle || 'classic'
  const micClass = `vp-icon-btn vp-mic-btn${micState === 'listening' ? ' vp-mic-listening' : micState === 'continuous' ? ' vp-mic-continuous' : ''}`
  const micIcon = h(MicIcon, { style: iconStyle, state: micState, size: micState === 'continuous' ? 19 : 18 })
  const openMenu = event => {
    event.preventDefault()
    event.stopPropagation()
    const menuWidth = 224
    const menuHeight = 200
    const x = Math.max(8, Math.min(event.clientX, window.innerWidth - menuWidth - 8))
    const y = Math.max(8, Math.min(event.clientY, window.innerHeight - menuHeight - 8))
    setMenuPos({ x, y })
  }
  const main = h('span', { className: 'vp-trigger-group', 'data-vp-mic-state': micState },
    h('button', {
      type: 'button', className: micClass, 'data-vp-mic': '', 'aria-pressed': micState !== 'idle',
      'aria-label': micTitle, title: `${micTitle}\n${t('micMenuHint')}`,
      onMouseDown: event => event.preventDefault(),
      onClick: actions.toggleRecording,
      onContextMenu: openMenu,
    }, micIcon),
    h('button', {
      type: 'button', className: 'vp-icon-btn vp-gear-trigger', 'data-vp-gear': '', 'aria-label': t('settings'), title: t('settings'),
      onMouseDown: event => event.preventDefault(),
      onClick: actions.openSettings,
    }, h(IconSettings, { size: 15 })),
  )

  const chooseState = target => {
    setMenuPos(null)
    actions.setMicState(target)
  }
  const menuItem = (target, label, desc, icon) => h('button', {
    key: target, type: 'button', role: 'menuitemradio', 'aria-checked': micState === target,
    className: `vp-menu-item${micState === target ? ' vp-active' : ''}`, 'data-vp-menu-state': target,
    onClick: () => chooseState(target),
  },
    h('span', { className: 'vp-menu-icon' }, icon),
    h('span', { className: 'vp-menu-text' },
      h('span', { className: 'vp-menu-label' }, label),
      h('span', { className: 'vp-menu-desc' }, desc),
    ),
    micState === target ? h('span', { className: 'vp-menu-check' }, h(IconCheck, { size: 13 })) : null,
  )
  const menu = menuPos ? ReactDOM.createPortal(h('div', {
    className: 'vp-menu', role: 'menu', 'data-vp-menu': '',
    style: { left: `${menuPos.x}px`, top: `${menuPos.y}px` },
    onContextMenu: event => event.preventDefault(),
  },
    menuItem('idle', t('micMenuIdle'), t('micMenuIdleDesc'), h('span', { className: 'vp-dot vp-idle' })),
    menuItem('listening', t('micMenuListening'), t('micMenuListeningDesc'), h(MicIcon, { style: iconStyle, state: 'listening', size: 15 })),
    menuItem('continuous', t('micMenuContinuous'), t('micMenuContinuousDesc'), h(MicIcon, { style: iconStyle, state: 'continuous', size: 16 })),
    h('div', { className: 'vp-menu-sep' }),
    h('button', {
      type: 'button', className: 'vp-menu-item', 'data-vp-menu-settings': '',
      onClick: () => { setMenuPos(null); actions.openSettings() },
    },
      h('span', { className: 'vp-menu-icon' }, h(IconSettings, { size: 14 })),
      h('span', { className: 'vp-menu-text' }, h('span', { className: 'vp-menu-label' }, t('micMenuSettings'))),
    ),
  ), document.body) : null

  return h(React.Fragment, null,
    main,
    menu,
    h(FloatingHud, { voice }),
    h(SettingsDrawer, { voice, actions }),
  )
}

/* ---- entry.js ---- */
/* ---------------------------------------------------------------- client plugin entry */

exports.inject = ['slots']

exports.apply = function apply(ctx) {
  const controller = new VoiceController()
  const actions = controller.buildActions()
  ctx.effect(() => {
    controller.mount()
    return () => { controller.dispose() }
  })
  ctx.slots.inject('conversation.input.activity', () => ctx.slots.register({
    name: 'conversation.input.activity',
    inject: () => ({ hooks: { voice: controller.store }, actions }),
  }, VoiceActivity))
}

    return module.exports;
  },
});
