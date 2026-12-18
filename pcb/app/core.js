// PCB Design Hub · core runtime: data model, storage, shell, theme, command palette, 2D board renderer.
export const $ = (s, r = document) => r.querySelector(s)
export const $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
export const BASE = '/pcb/'
export const CREDITS = [
  { name: 'Dr. María Mercedes Larrondo-Petrie', role: 'Project Lead & Faculty Advisor', detail: 'Professor of Computer Engineering, Florida Atlantic University' },
  { name: 'Arun Kumar Gharami', role: 'Research & Development', detail: 'Ph.D. Student in Computer Engineering, Florida Atlantic University' },
]
export const CREDIT_LINE = CREDITS.map(c => c.name + ' · ' + c.role).join(' | ')

/* ---------- Icons (original 24px line set) ---------- */
const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  board: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="7.5" cy="8.5" r="1.3"/><circle cx="16.5" cy="15.5" r="1.3"/><path d="M7.5 9.8V13h9v1.2M11 8.5h5.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Z"/><path d="M4 19V5M8 7h7"/>',
  blueprint: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15h18M15 15v6M7 7h6v4H7z"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>',
  tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3.5 17.3a1.8 1.8 0 0 0 2.6 2.6l5.8-5.8a4 4 0 0 0 5.2-5.4l-2.4 2.4-2.4-.6-.6-2.4Z"/>',
  home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  alert: '<path d="M12 3 2 20h20Z"/><path d="M12 10v4M12 17h.01"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  fit: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  zoomin: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6M11 8v6"/>',
  zoomout: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/>',
  max: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  panelL: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  panelR: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
  panelB: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15h18"/>',
  rotate: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  save: '<path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M8 3v5h7M8 21v-7h8v7"/>',
  cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  schematic: '<path d="M2 12h4l2-4 3 8 3-8 2 4h6"/>',
  compare: '<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/>',
  arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  filter: '<path d="M4 5h16l-6 7.5V19l-4 2v-8.5Z"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  ruler: '<path d="M3 17 17 3l4 4L7 21Z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.5"/>',
  upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  graduation: '<path d="m2 9 10-5 10 5-10 5Z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',
  net: '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 12h5l5-5M12 12l5 5"/>',
  command: '<path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3Z"/>',
}
export const icon = (n, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`
export const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="8" fill="#081525"/><rect x="1.5" y="1.5" width="29" height="29" rx="7.5" fill="none" stroke="#2A4567"/><path d="M9 22V14.5a3 3 0 0 1 3-3h8" fill="none" stroke="#00B8D9" stroke-width="2" stroke-linecap="round"/><path d="M14 22v-3.5a2 2 0 0 1 2-2h7" fill="none" stroke="#C98245" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="22.5" r="2.3" fill="#081525" stroke="#E8EEF6" stroke-width="1.6"/><circle cx="20.5" cy="11.5" r="2.3" fill="#081525" stroke="#E8EEF6" stroke-width="1.6"/><circle cx="23" cy="16.5" r="1.6" fill="#2CC4A0"/></svg>`

/* ---------- Board data model ---------- */
/* global boards, advanced */
export const BOARDS = typeof boards !== 'undefined' ? boards : (window.boards || [])
export const BRIEFS = typeof advanced !== 'undefined' ? advanced : []
export const CATS = {
  single: { key: 'single', label: 'Single-sided', code: 'SS', route: 'single-sided', tier: 'Beginner', blurb: 'One copper layer on the back side. The best place to learn the schematic-to-layout workflow.' },
  double: { key: 'double', label: 'Double-sided', code: 'DS', route: 'double-sided', tier: 'Intermediate', blurb: 'Front and back copper with layer transitions. Introduces crossing nets and registration.' },
  advanced: { key: 'advanced', label: 'Advanced measurement', code: 'AM', route: 'advanced', tier: 'Advanced', blurb: 'Two copper layers with complete KiCad packages and bundled ERC/DRC reports. A separate curriculum category for measurement work.' },
}
export const catOf = i => i < 20 ? CATS.single : i < 40 ? CATS.double : CATS.advanced
const KIND = [
  [/^RV/, 'Potentiometer'], [/^R/, 'Resistor'], [/^C/, 'Capacitor'], [/^LED|^D\d/, null], [/^Q/, 'Transistor'], [/^M/, 'MOSFET'],
  [/^U/, 'Integrated circuit'], [/^J|^P\d/, 'Connector'], [/^SW|^S\d/, 'Switch'], [/^TH|^NTC/, 'Thermistor'], [/^F/, 'Fuse'], [/^Y|^X/, 'Crystal'], [/^L/, 'Inductor'], [/^BT/, 'Battery'],
]
export function kindOf(p) {
  const fp = (p.footprint || '').toLowerCase(), ref = p.ref || '', val = (p.value || '').toLowerCase()
  if (/^D/.test(ref)) return /led/.test(fp + val) ? 'LED' : 'Diode'
  if (/^Q/.test(ref) && /mosfet|2n7000|bs170|irl|fet/.test(val + fp)) return 'MOSFET'
  for (const [re, k] of KIND) if (re.test(ref) && k) return k
  if (/ldr|photo|thermistor|ntc/.test(val)) return 'Sensor'
  return 'Other'
}
export const kindColor = k => ({ Resistor: '#C98245', Capacitor: '#2CC4A0', LED: '#F87171', Diode: '#A78BFA', Transistor: '#60A5FA', MOSFET: '#38BDF8', 'Integrated circuit': '#94A3B8', Connector: '#FBBF24', Switch: '#F472B6', Potentiometer: '#FB923C' }[k] || '#9CA3AF')
export const nets = b => [...new Set(b.parts.flatMap(p => p.pads.map(q => q.net)).filter(Boolean))].sort((a, z) => a.localeCompare(z, undefined, { numeric: true }))
export const fmtMM = n => (Math.round(n * 100) / 100).toString()
export const dims = b => fmtMM(b.size[0]) + ' × ' + fmtMM(b.size[1]) + ' mm'
const EXT = 'https://github.com/Arungharami/semiconductor-pcb-lab/raw/refs/heads/main/site/downloads/'
let VALIDATION = {}
export async function loadValidation() { if (Object.keys(VALIDATION).length) return VALIDATION; try { VALIDATION = await (await fetch(BASE + 'app/validation.json')).json() } catch { } return VALIDATION }
export function meta(i) {
  const b = BOARDS[i], c = catOf(i), n = c === CATS.single ? i + 1 : c === CATS.double ? i - 19 : i - 39
  const kinds = [...new Set(b.parts.map(kindOf))]
  const advanced = c === CATS.advanced
  return {
    i, b, cat: c, id: c.code + '-' + String(n).padStart(2, '0'), name: b.name, slug: b.slug, kinds, parts: b.parts.length, nets: nets(b).length,
    tracks: b.tracks.length, area: b.size[0] * b.size[1], difficulty: c.tier, layers: b.layers,
    files: {
      schematicPdf: `${BASE}sheets/${i}-0.pdf`, blueprintPdf: `${BASE}sheets/${i}-1.pdf`,
      kicad: advanced ? `${BASE}kits/${b.slug}.zip` : EXT + (i ? `kicad/${b.slug}-kicad.zip` : 'transistor-switch-kit.zip'),
      kicadLocal: advanced, lesson: advanced ? null : `${EXT}boards/${b.slug}.pdf`,
    },
    validation: advanced
      ? { level: 'kicad', label: 'KiCad ERC/DRC passed', tone: 'ok', detail: 'Bundled KiCad 10 reports: 0 ERC errors, 0 DRC violations, 0 unconnected pads. Fabrication and bench testing pending.' }
      : { level: 'study', label: 'Study layout', tone: 'info', detail: 'Layout data reviewed for pad-to-track continuity in the browser. KiCad source and lesson PDF are in the curriculum repository. Rule-check reports are not bundled here.' },
    objective: b.goal || b.summary,
  }
}
export const ALL = BOARDS.map((_, i) => meta(i))
export const boardUrl = (i, q = '') => `${BASE}blueprints?id=${i}${q}`

/* ---------- Storage ---------- */
const NS = 'pdh:'
export const store = {
  get(k, d) { try { const v = localStorage.getItem(NS + k); return v == null ? d : JSON.parse(v) } catch { return d } },
  set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)) } catch { } },
  del(k) { try { localStorage.removeItem(NS + k) } catch { } },
}
export const favorites = {
  all: () => store.get('favorites', []),
  has: i => favorites.all().includes(i),
  toggle(i) { const f = favorites.all(), on = !f.includes(i); store.set('favorites', on ? [...f, i] : f.filter(x => x !== i)); toast(on ? 'Added to favorites' : 'Removed from favorites'); return on },
}
export function touchRecent(i) { const r = store.get('recent', []).filter(x => x.i !== i); r.unshift({ i, t: Date.now() }); store.set('recent', r.slice(0, 12)) }
export function logDownload(label, href) { const d = store.get('downloads', []); d.unshift({ label, href, t: Date.now() }); store.set('downloads', d.slice(0, 40)) }
export const prefs = { get: (k, d) => store.get('pref:' + k, d), set: (k, v) => store.set('pref:' + k, v) }

// IndexedDB for custom drafts (larger and structured)
let dbp
function db() {
  if (!dbp) dbp = new Promise((res, rej) => { const r = indexedDB.open('pcb-design-hub', 1); r.onupgradeneeded = () => r.result.createObjectStore('drafts', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error) })
  return dbp
}
const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('drafts', mode), s = t.objectStore('drafts'), r = fn(s); t.oncomplete = () => res(r?.result); t.onerror = () => rej(t.error) }) }
export const drafts = {
  all: async () => { try { return ((await tx('readonly', s => s.getAll())) || []).sort((a, b) => b.updated - a.updated) } catch { return store.get('drafts-fallback', []) } },
  get: async id => { try { return await tx('readonly', s => s.get(id)) } catch { return store.get('drafts-fallback', []).find(d => d.id === id) } },
  put: async d => { d.updated = Date.now(); try { await tx('readwrite', s => s.put(d)) } catch { const a = store.get('drafts-fallback', []).filter(x => x.id !== d.id); a.push(d); store.set('drafts-fallback', a) } return d },
  del: async id => { try { await tx('readwrite', s => s.delete(id)) } catch { store.set('drafts-fallback', store.get('drafts-fallback', []).filter(x => x.id !== id)) } },
}

/* ---------- Theme ---------- */
export function applyTheme(t) {
  const r = document.documentElement
  if (t === 'light' || t === 'dark') r.dataset.theme = t; else delete r.dataset.theme
  prefs.set('theme', t)
  const b = $('#theme-btn'); if (b) { b.innerHTML = icon(t === 'dark' ? 'moon' : t === 'light' ? 'sun' : 'monitor'); b.setAttribute('aria-label', 'Appearance: ' + (t || 'system') + '. Change appearance') }
  window.dispatchEvent(new CustomEvent('themechange'))
}
export const currentTheme = () => prefs.get('theme', 'system')
export const isDark = () => document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches)
function cycleTheme() { const order = ['system', 'light', 'dark'], n = order[(order.indexOf(currentTheme()) + 1) % 3]; applyTheme(n); toast('Appearance: ' + n[0].toUpperCase() + n.slice(1)) }

/* ---------- Toasts ---------- */
export function toast(msg, ico = 'check') {
  let host = $('.toasts'); if (!host) { host = document.createElement('div'); host.className = 'toasts'; host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite'); document.body.append(host) }
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = icon(ico) + '<span>' + esc(msg) + '</span>'; host.append(t)
  setTimeout(() => { t.classList.add('leave'); setTimeout(() => t.remove(), 300) }, 2600)
}
export function saveFile(name, data, type = 'application/octet-stream') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })); a.download = name; document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); logDownload(name, ''); toast('Downloaded ' + name, 'download')
}
export const csvCell = x => '"' + String(x ?? '').replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"'

/* ---------- Shell ---------- */
export const NAV = [
  ['explore', 'Explore', 'grid'], ['learn', 'Learn', 'graduation'], ['designer', 'PCB Studio', 'board'], ['blueprints', 'Blueprints', 'blueprint'], ['machines', 'Machine Lab', 'tool'],
]
const ROUTE_GROUP = { '': '', explore: 'explore', 'single-sided': 'explore', 'double-sided': 'explore', advanced: 'explore', learn: 'learn', introduction: 'learn', workflow: 'learn', designer: 'designer', blueprints: 'blueprints', machines: 'machines', workspace: 'workspace', about: 'about' }
export function renderShell(page) {
  const group = ROUTE_GROUP[page] ?? page, hasId = new URLSearchParams(location.search).has('id')
  const cur = r => (r === group && !(r === 'blueprints' && hasId && false)) ? ' aria-current="page"' : ''
  $('#app-header').outerHTML = `<header class="site-header"><div class="container">
    <a class="brand" href="${BASE}" aria-label="PCB Design Hub home">${LOGO}<span>PCB Design Hub<small>FAU Semiconductor Virtual Lab</small></span></a>
    <nav class="primary-nav" aria-label="Primary">${NAV.map(([r, t]) => `<a href="${BASE}${r}"${cur(r)}>${t}</a>`).join('')}</nav>
    <div class="header-actions">
      <button class="search-trigger" id="search-btn" aria-label="Search designs, components and lessons (Ctrl+K)">${icon('search')}<span>Search</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd></button>
      <button class="btn btn-ghost btn-icon" id="theme-btn"></button>
      <a class="btn btn-primary create-btn" href="${BASE}designer?new=1" aria-label="Create PCB">${icon('plus')}<span>Create PCB</span></a>
      <button class="btn btn-ghost btn-icon menu-btn" id="menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="drawer">${icon('menu')}</button>
    </div></div></header>
  <div class="drawer" id="drawer"><div class="drawer-scrim" data-close></div><div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Menu">
    <div class="row"><b>Menu</b><span class="spacer"></span><button class="btn btn-ghost btn-icon" data-close aria-label="Close menu">${icon('x')}</button></div>
    ${[['', 'Home'], ...NAV, ['workspace', 'My Workspace'], ['about', 'About']].map(([r, t]) => `<a href="${BASE}${r}"${cur(r)}>${t}</a>`).join('')}
  </div></div>`
  $('#app-footer').outerHTML = `<footer class="site-footer no-print"><div class="container">
    <div><a class="brand" href="${BASE}">${LOGO}<span>PCB Design Hub<small>FAU Semiconductor Virtual Lab</small></span></a>
      <p class="small muted" style="margin-top:16px;max-width:38ch">An interactive engineering education platform for printed circuit board design, built around verified KiCad projects.</p></div>
    <div><h2>Project leadership</h2>${CREDITS.map(c => `<div class="credit"><b>${c.name}</b><span>${c.role}</span></div>`).join('')}</div>
    <div><h2>Platform</h2><ul><li><a href="${BASE}explore">Explore designs</a></li><li><a href="${BASE}learn">Learning path</a></li><li><a href="${BASE}designer">PCB Studio</a></li><li><a href="${BASE}blueprints">Blueprints</a></li><li><a href="${BASE}machines">Machine Lab</a></li></ul></div>
    <div><h2>Resources</h2><ul><li><a href="${BASE}workspace">My Workspace</a></li><li><a href="${BASE}about">About the project</a></li><li><a href="https://github.com/Arungharami/fau-semi-lab">Source on GitHub</a></li><li><a href="https://fau-semi-lab.vercel.app/">Semiconductor Lab planner</a></li></ul></div>
  </div><div class="container footer-base"><span>Florida Atlantic University · Academic prototype for engineering education</span><span>Study material. Validate every design in KiCad before fabrication.</span></div></footer>
  <nav class="bottom-nav no-print" aria-label="Primary mobile">${[['', 'Home', 'home'], ['explore', 'Explore', 'grid'], ['designer', 'Studio', 'board'], ['learn', 'Learn', 'graduation'], ['workspace', 'Mine', 'user']].map(([r, t, ic]) => `<a href="${BASE}${r}"${r === group ? ' aria-current="page"' : ''}>${icon(ic)}${t}</a>`).join('')}</nav>`
  applyTheme(currentTheme())
  $('#theme-btn').onclick = cycleTheme
  $('#search-btn').onclick = () => openPalette()
  const drawer = $('#drawer'), mb = $('#menu-btn')
  mb.onclick = () => { drawer.setAttribute('open', ''); mb.setAttribute('aria-expanded', 'true'); drawer.querySelector('a').focus() }
  drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) { drawer.removeAttribute('open'); mb.setAttribute('aria-expanded', 'false'); mb.focus() } })
  drawer.addEventListener('keydown', e => { if (e.key === 'Escape') drawer.querySelector('[data-close]').click() })
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => window.dispatchEvent(new CustomEvent('themechange')))
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette() }
    else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) { e.preventDefault(); openPalette() }
  })
}

/* ---------- Command palette ---------- */
const extraCommands = []
export const registerCommands = cmds => { extraCommands.length = 0; extraCommands.push(...cmds) }
function paletteItems() {
  const items = [...extraCommands.map(c => ({ ...c, group: 'This page' }))]
  items.push(
    { group: 'Actions', title: 'Create new board', sub: 'Start the PCB creation wizard', ico: 'plus', href: BASE + 'designer?new=1' },
    { group: 'Actions', title: 'Open R2R DAC', sub: 'AM-01 · Four-bit R–2R DAC workspace', ico: 'board', href: boardUrl(40) },
    { group: 'Actions', title: 'Show bottom copper', sub: 'R2R DAC · back copper layer', ico: 'layers', href: boardUrl(40, '&view=back') },
    { group: 'Actions', title: 'Open schematic', sub: 'R2R DAC · KiCad schematic viewer', ico: 'schematic', href: boardUrl(40, '&sheet=0') },
    { group: 'Actions', title: 'Download blueprint', sub: 'R2R DAC · original layout PDF', ico: 'download', href: BASE + 'sheets/40-1.pdf', download: 'four-bit-r2r-dac-layout.pdf' },
    { group: 'Actions', title: 'Open machine lab', sub: 'Equipment explorer and compatibility', ico: 'tool', href: BASE + 'machines' },
    { group: 'Actions', title: 'Toggle appearance', sub: 'System · Light · Dark', ico: 'moon', run: cycleTheme },
    { group: 'Actions', title: 'My Workspace', sub: 'Saved boards, favorites and progress', ico: 'user', href: BASE + 'workspace' },
  )
  ALL.forEach(m => items.push({ group: 'PCB designs', title: m.name, sub: `${m.id} · ${m.cat.label} · ${m.parts} parts · ${dims(m.b)}`, ico: 'board', href: boardUrl(m.i), keys: m.slug + ' ' + m.kinds.join(' ') + ' ' + m.objective }))
  ALL.forEach(m => items.push({ group: 'Schematics & blueprints', title: m.name + ' · schematic', sub: m.id + ' · KiCad schematic', ico: 'schematic', href: boardUrl(m.i, '&sheet=0') }, { group: 'Schematics & blueprints', title: m.name + ' · blueprint', sub: m.id + ' · engineering blueprint', ico: 'blueprint', href: boardUrl(m.i, '&sheet=1') }))
  const seen = new Map()
  ALL.forEach(m => m.b.parts.forEach(p => { const k = kindOf(p) + ' ' + p.value; if (!seen.has(k)) seen.set(k, { group: 'Components', title: `${kindOf(p)} · ${p.value}`, sub: `e.g. ${p.ref} on ${m.name}`, ico: 'chip', href: boardUrl(m.i, '&ref=' + p.ref), keys: p.footprint + ' find ' + kindOf(p) }) }))
  items.push(...seen.values())
  LEARN_INDEX.forEach((t, n) => items.push({ group: 'Learning modules', title: `${String(n + 1).padStart(2, '0')} · ${t}`, sub: 'Learning path', ico: 'graduation', href: BASE + 'learn?m=' + (n + 1) }))
  items.push({ group: 'Documentation', title: 'About PCB Design Hub', sub: 'Leadership, scope and data sources', ico: 'info', href: BASE + 'about' }, { group: 'Equipment', title: 'Machine compatibility workflow', sub: 'Select PCB → machine → report', ico: 'tool', href: BASE + 'machines#compat' })
  return items
}
export const LEARN_INDEX = ['Electronics Fundamentals', 'Understanding Components', 'Reading Schematics', 'First Single-Sided PCB', 'Double-Sided PCB', 'Advanced Measurement Boards', 'Create Your Own Design', 'Machine Compatibility', 'Laboratory Preparation', 'Final Project']
let palette
export async function openPalette() {
  if (!palette) {
    palette = document.createElement('dialog'); palette.className = 'cmdk'; palette.setAttribute('aria-label', 'Command palette')
    palette.innerHTML = `<div class="modal"><div class="cmdk-input">${icon('search')}<input role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list" placeholder="Search designs, components, lessons or type a command…" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div><div class="cmdk-list" id="cmdk-list" role="listbox"></div><div class="cmdk-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div></div>`
    document.body.append(palette)
    const input = $('input', palette), list = $('.cmdk-list', palette); let sel = 0, shown = []
    const all = paletteItems()
    const draw = () => {
      const q = input.value.trim().toLowerCase(), terms = q.split(/\s+/).filter(Boolean)
      const score = it => { const hay = (it.title + ' ' + it.sub + ' ' + (it.keys || '')).toLowerCase(); if (!terms.every(t => hay.includes(t))) return -1; return (it.title.toLowerCase().startsWith(q) ? 3 : 0) + (it.title.toLowerCase().includes(q) ? 2 : 0) + (it.group === 'This page' ? 1 : 0) }
      shown = (terms.length ? all.map(it => [score(it), it]).filter(x => x[0] >= 0).sort((a, b) => b[0] - a[0]).map(x => x[1]) : all.filter(it => ['This page', 'Actions'].includes(it.group))).slice(0, 60)
      sel = Math.min(sel, Math.max(0, shown.length - 1)); let g = '', html = ''
      shown.forEach((it, n) => { if (it.group !== g) { g = it.group; html += `<div class="cmdk-group" role="presentation">${esc(g)}</div>` } html += `<button class="cmdk-item" role="option" id="cmdk-${n}" aria-selected="${n === sel}" data-n="${n}">${icon(it.ico)}<span><b>${esc(it.title)}</b><small>${esc(it.sub)}</small></span></button>` })
      list.innerHTML = html || `<div class="empty" style="margin:8px">No matches for “${esc(input.value)}”.</div>`
      input.setAttribute('aria-activedescendant', 'cmdk-' + sel)
    }
    const go = n => { const it = shown[n]; if (!it) return; palette.close(); if (it.run) it.run(); else if (it.download) { const a = document.createElement('a'); a.href = it.href; a.download = it.download; a.click(); logDownload(it.download, it.href) } else location.href = it.href }
    input.oninput = () => { sel = 0; draw() }
    input.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % Math.max(1, shown.length); draw(); $('#cmdk-' + sel)?.scrollIntoView({ block: 'nearest' }) }
      else if (e.key === 'Enter') { e.preventDefault(); go(sel) }
    }
    list.onclick = e => { const b = e.target.closest('[data-n]'); if (b) go(+b.dataset.n) }
    palette.addEventListener('click', e => { if (e.target === palette) palette.close() })
    palette._draw = draw
  }
  $('input', palette).value = ''; palette._draw(); palette.showModal(); $('input', palette).focus()
}

/* ---------- Accurate 2D board renderer ----------
   Geometry comes straight from the KiCad-derived layout data: board outline (mm), track segments
   [x1,y1,x2,y2,width,layer,net], pads (position, size, drill, layers, net) and part envelopes. */
export const DEFAULT_LAYERS = { front: true, back: true, pads: true, drill: true, parts: true, labels: true, outline: true }
export function boardSVG(b, o = {}) {
  const L = { ...DEFAULT_LAYERS, ...(o.layers || {}) }, [w, h] = b.size, m = o.margin ?? 3, sel = o.sel || '', net = o.net || '', mirror = !!o.mirror
  const paper = o.theme === 'paper', bp = o.theme === 'blueprint'
  const C = paper ? { sub: '#FFFFFF', edge: '#0F172A', front: '#C2410C', back: '#1D4ED8', pad: '#B45309', hole: '#FFFFFF', holeStroke: '#0F172A', silk: '#0F172A', part: 'none', partStroke: '#334155' }
    : bp ? { sub: '#0B2545', edge: '#7FE3F5', front: '#FDBA74', back: '#7FE3F5', pad: '#BFF3FC', hole: '#0B2545', holeStroke: '#7FE3F5', silk: '#BFF3FC', part: 'none', partStroke: '#7FE3F5' }
      : { sub: 'var(--pcb-substrate)', edge: 'var(--pcb-substrate-edge)', front: 'var(--pcb-front)', back: 'var(--pcb-back)', pad: 'var(--pcb-pad)', hole: 'var(--pcb-hole)', holeStroke: 'none', silk: 'var(--pcb-silk)', part: 'rgba(8,21,37,.55)', partStroke: 'rgba(244,247,250,.75)' }
  const dim = net ? .28 : 1
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-m} ${-m} ${w + 2 * m} ${h + 2 * m}" role="img" aria-label="${esc(b.name)} · ${fmtMM(w)} by ${fmtMM(h)} millimetre board${o.view ? ' · ' + o.view : ''}" ${o.attrs || ''}><g${mirror ? ` transform="translate(${w} 0) scale(-1 1)"` : ''}>`
  if (L.outline) s += `<rect class="substrate" width="${w}" height="${h}" rx=".6" fill="${C.sub}" stroke="${C.edge}" stroke-width="${paper ? .25 : .2}"/>`
  const layerOrder = mirror ? ['front', 'back'] : ['back', 'front']
  for (const layer of layerOrder) {
    if (!L[layer]) continue
    s += `<g class="copper-${layer}" stroke-linecap="round">`
    for (const [x, y, X, Y, tw, l, n] of b.tracks) if (l === layer) {
      const hl = net && n === net
      s += `<path data-net="${esc(n)}" d="M${x} ${y}L${X} ${Y}" stroke="${hl ? 'var(--pcb-select,#FFE45C)' : C[layer]}" stroke-width="${tw}" opacity="${hl ? 1 : dim * (paper || bp ? 1 : .92)}"/>`
    }
    s += '</g>'
  }
  for (const p of b.parts) {
    const [x, y, W, H] = p.box, isSel = sel === p.ref
    if (L.parts) s += `<rect class="part-box" data-ref="${esc(p.ref)}" x="${x}" y="${y}" width="${W}" height="${H}" rx=".5" fill="${isSel ? 'rgba(255,228,92,.18)' : C.part}" stroke="${isSel ? '#FFE45C' : C.partStroke}" stroke-width="${isSel ? .35 : .14}" ${paper || bp ? 'stroke-dasharray=".6 .35"' : ''} style="cursor:pointer"/>`
    if (L.pads) p.pads.forEach((q, j) => {
      const [X, Y] = q.at, hl = net && q.net === net, [pw, ph] = q.size, r = q.hole?.[0] ? q.hole[0] / 2 : 0
      const shape = q.shape === 'rect' ? `<rect x="${X - pw / 2}" y="${Y - ph / 2}" width="${pw}" height="${ph}" rx=".12"` : `<ellipse cx="${X}" cy="${Y}" rx="${pw / 2}" ry="${ph / 2}"`
      s += `<g data-pin="${esc(p.ref)}:${j}" style="cursor:pointer"><title>${esc(p.ref + ' pin ' + q.pin + (q.name && q.name !== q.pin ? ' (' + q.name + ')' : '') + ' · ' + (q.net || 'unconnected'))}</title>${shape} fill="${hl ? '#FFE45C' : C.pad}" opacity="${net && !hl ? .55 : 1}"/>${L.drill && r ? `<circle cx="${X}" cy="${Y}" r="${r}" fill="${C.hole}" stroke="${C.holeStroke}" stroke-width=".08"/>` : ''}</g>`
    })
    else if (L.drill) p.pads.forEach(q => { const r = q.hole?.[0] / 2; if (r) s += `<circle cx="${q.at[0]}" cy="${q.at[1]}" r="${r}" fill="${paper ? '#0F172A' : bp ? '#7FE3F5' : '#E2E8F0'}"/>` })
  }
  if (L.labels) for (const p of b.parts) {
    const [x, y, W, H] = p.box, fs = Math.max(1, Math.min(1.7, Math.min(W, H) * .55)), cx = x + W / 2, cy = y + H / 2 + fs * .35
    s += `<text pointer-events="none" x="${cx}" y="${cy}" font-size="${fs}" font-family="JetBrains Mono,monospace" font-weight="600" text-anchor="middle" fill="${sel === p.ref ? '#FFE45C' : C.silk}"${mirror ? ` transform="translate(${2 * cx} 0) scale(-1 1)"` : ''}>${esc(p.ref)}</text>`
  }
  return s + '</g></svg>'
}

/* ---------- Pan / zoom surface (mouse wheel, trackpad pinch, touch, keyboard) ---------- */
export function panZoom(host, content, { min = .1, max = 40, onChange } = {}) {
  const st = { x: 0, y: 0, k: 1 }, pts = new Map(); let last = null, startDist = 0, startK = 1, moved = false
  const apply = (anim = false) => { host.classList.toggle('animate', anim); content.style.transform = `translate(${st.x}px,${st.y}px) scale(${st.k})`; onChange?.(st) }
  const zoomAt = (f, cx, cy, anim, user = true) => { if (user) api._userMoved = true; const k = Math.min(max, Math.max(min, st.k * f)); st.x = cx - (cx - st.x) * k / st.k; st.y = cy - (cy - st.y) * k / st.k; st.k = k; apply(anim) }
  host.addEventListener('wheel', e => { e.preventDefault(); const r = host.getBoundingClientRect(); const f = Math.exp(-e.deltaY * (e.ctrlKey ? .012 : .0018)); zoomAt(f, e.clientX - r.left, e.clientY - r.top) }, { passive: false })
  host.addEventListener('pointerdown', e => { if (e.button > 0) return; host.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; moved = false; if (pts.size === 2) { const [a, b] = [...pts.values()]; startDist = Math.hypot(a[0] - b[0], a[1] - b[1]); startK = st.k } host.classList.add('grabbing') })
  host.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY])
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = host.getBoundingClientRect(); zoomAt(startK * d / startDist / st.k, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); moved = true; return }
    const dx = e.clientX - last[0], dy = e.clientY - last[1]; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; if (!moved) return
    st.x += dx; st.y += dy; last = [e.clientX, e.clientY]; api._userMoved = true; apply()
  })
  const up = e => { pts.delete(e.pointerId); if (!pts.size) host.classList.remove('grabbing'); if (pts.size === 1) last = [...pts.values()][0] }
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up)
  host.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false } }, true)
  host.tabIndex = 0
  host.addEventListener('keydown', e => {
    const r = host.getBoundingClientRect(), c = [r.width / 2, r.height / 2]
    const map = { '+': () => zoomAt(1.25, ...c, true), '=': () => zoomAt(1.25, ...c, true), '-': () => zoomAt(.8, ...c, true), '0': () => api.fit(true), ArrowLeft: () => { st.x += 40; apply() }, ArrowRight: () => { st.x -= 40; apply() }, ArrowUp: () => { st.y += 40; apply() }, ArrowDown: () => { st.y -= 40; apply() } }
    if (map[e.key] && !e.ctrlKey && !e.metaKey) { e.preventDefault(); map[e.key]() }
  })
  const api = {
    st,
    zoom: f => { const r = host.getBoundingClientRect(); zoomAt(f, r.width / 2, r.height / 2, true) },
    fit(anim, mode = 'page', pad = 24) { api._userMoved = false; const r = host.getBoundingClientRect(), w = content.offsetWidth, h = content.offsetHeight; if (!w || !h || !r.width) return; st.k = mode === 'width' ? (r.width - 2 * pad) / w : Math.min((r.width - 2 * pad) / w, (r.height - 2 * pad) / h); st.x = (r.width - w * st.k) / 2; st.y = mode === 'width' ? pad : (r.height - h * st.k) / 2; apply(anim) },
    focus(x, y, w, h, anim = true) { const r = host.getBoundingClientRect(); const k = Math.min(max, Math.max(st.k, Math.min(r.width / (w * 4), r.height / (h * 4)))); st.k = k; st.x = r.width / 2 - (x + w / 2) * k; st.y = r.height / 2 - (y + h / 2) * k; apply(anim) },
    get k() { return st.k },
  }
  new ResizeObserver(() => { if (!api._userMoved) api.fit(false) }).observe(host)
  return api
}

export function setTitle(t) { document.title = t ? t + ' · PCB Design Hub' : 'PCB Design Hub · FAU Semiconductor Virtual Lab' }
export function badge(text, tone = '', dot = true) { return `<span class="badge${tone ? ' badge-' + tone : ''}">${dot ? '<i class="dot"></i>' : ''}${esc(text)}</span>` }
export function supportsWebGL() { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))) } catch { return false } }
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
