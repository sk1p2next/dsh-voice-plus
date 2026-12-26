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
