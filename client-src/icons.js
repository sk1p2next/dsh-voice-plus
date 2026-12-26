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
