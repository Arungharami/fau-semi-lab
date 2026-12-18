import { $, $$, esc, icon, BASE, BOARDS, ALL, CATS, boardSVG, panZoom, dims, fmtMM, kindOf, kindColor, drafts, toast, saveFile, setTitle, registerCommands, badge, prefs, csvCell } from '../core.js'

const SCHEMA = 'pcb-design-hub/draft@1'
// Concept footprints use standard KiCad library footprint names and pitches.
const LIB = [
  { k: 'R', name: 'Resistor', fp: 'Resistor_THT · R_Axial_DIN0207_L6.3mm_D2.5mm_P7.62mm_Horizontal', value: '10k', role: 'Sets a current or voltage relationship between its two connected points.', pads: [[0, 0, 1.6, .8, 'ellipse', '1'], [7.62, 0, 1.6, .8, 'ellipse', '2']], box: [-1.075, -1.525, 9.77, 3.05] },
  { k: 'C', name: 'Ceramic capacitor', fp: 'Capacitor_THT · C_Disc_D5.0mm_W2.5mm_P2.50mm', value: '100nF', role: 'Stores charge. Bypasses supply noise or sets a time constant with a resistor.', pads: [[0, 0, 1.6, .8, 'ellipse', '1'], [2.5, 0, 1.6, .8, 'ellipse', '2']], box: [-1.525, -1.525, 5.55, 3.05] },
  { k: 'C', name: 'Electrolytic capacitor', fp: 'Capacitor_THT · CP_Radial_D5.0mm_P2.00mm', value: '10uF', role: 'Polarized bulk capacitance. Observe the + marking.', pads: [[0, 0, 1.6, .8, 'rect', '+'], [2, 0, 1.6, .8, 'ellipse', '-']], box: [-1.6, -2.6, 5.2, 5.2] },
  { k: 'D', name: 'Diode', fp: 'Diode_THT · D_DO-35_SOD27_P7.62mm_Horizontal', value: '1N4148', role: 'Conducts from anode to cathode. The band marks the cathode.', pads: [[0, 0, 1.6, .8, 'rect', 'K'], [7.62, 0, 1.6, .8, 'ellipse', 'A']], box: [-1.075, -1.275, 9.77, 2.55] },
  { k: 'D', name: 'LED 3 mm', fp: 'LED_THT · LED_D3.0mm', value: 'Red LED', role: 'Emits light when forward current flows from anode to cathode.', pads: [[0, 0, 1.8, .9, 'rect', 'K'], [2.54, 0, 1.8, .9, 'ellipse', 'A']], box: [-1.0, -2.0, 4.54, 4.0] },
  { k: 'Q', name: 'NPN transistor', fp: 'Package_TO_SOT_THT · TO-92_Inline_Wide', value: '2N3904', role: 'Base current controls the collector–emitter current.', pads: [[0, 0, 1.5, .8, 'rect', 'E'], [2.54, 0, 1.5, .8, 'ellipse', 'B'], [5.08, 0, 1.5, .8, 'ellipse', 'C']], box: [-1.0, -2.6, 7.1, 4.8] },
  { k: 'Q', name: 'N-MOSFET', fp: 'Package_TO_SOT_THT · TO-92_Inline_Wide', value: '2N7000', role: 'Gate voltage controls the drain–source channel.', pads: [[0, 0, 1.5, .8, 'rect', 'S'], [2.54, 0, 1.5, .8, 'ellipse', 'G'], [5.08, 0, 1.5, .8, 'ellipse', 'D']], box: [-1.0, -2.6, 7.1, 4.8] },
  { k: 'U', name: 'DIP-8 IC', fp: 'Package_DIP · DIP-8_W7.62mm', value: 'NE555', role: 'Integrated circuit. Check the datasheet pinout and decouple the supply.', pads: [0, 1, 2, 3].map(n => [0, n * 2.54, 1.6, .8, n ? 'ellipse' : 'rect', String(n + 1)]).concat([3, 2, 1, 0].map((n, j) => [7.62, n * 2.54, 1.6, .8, 'ellipse', String(5 + j)])), box: [-1.0, -1.33, 9.62, 10.28] },
  { k: 'J', name: 'Header 1×2', fp: 'Connector_PinHeader_2.54mm · PinHeader_1x02_P2.54mm_Vertical', value: 'Header', role: 'Connects external supplies, signals or instruments.', pads: [[0, 0, 1.7, 1, 'rect', '1'], [0, 2.54, 1.7, 1, 'ellipse', '2']], box: [-1.795, -1.795, 3.59, 6.13] },
  { k: 'J', name: 'Header 1×4', fp: 'Connector_PinHeader_2.54mm · PinHeader_1x04_P2.54mm_Vertical', value: 'Header', role: 'Connects external supplies, signals or instruments.', pads: [0, 1, 2, 3].map(n => [0, n * 2.54, 1.7, 1, n ? 'ellipse' : 'rect', String(n + 1)]), box: [-1.795, -1.795, 3.59, 11.21] },
  { k: 'J', name: 'Screw terminal 2-pin', fp: 'TerminalBlock_Phoenix · TerminalBlock_Phoenix_MKDS-1,5-2-5.08_1x02_P5.08mm_Horizontal', value: 'PWR IN', role: 'Screw terminal for supply wires.', pads: [[0, 0, 2.6, 1.3, 'rect', '1'], [0, 5.08, 2.6, 1.3, 'ellipse', '2']], box: [-5.39, -3.065, 11.125, 11.22] },
  { k: 'RV', name: 'Potentiometer', fp: 'Potentiometer_THT · Potentiometer_Bourns_3296W_Vertical', value: '10k', role: 'Adjustable divider; the wiper sits between the two ends.', pads: [[0, 0, 1.44, .8, 'rect', '1'], [2.54, 0, 1.44, .8, 'ellipse', '2'], [5.08, 0, 1.44, .8, 'ellipse', '3']], box: [-2.3, -2.4, 9.7, 4.8] },
  { k: 'SW', name: 'Push button', fp: 'Button_Switch_THT · SW_PUSH_6mm', value: 'Button', role: 'Momentary switch. Pads 1–2 and 3–4 are internally joined in this footprint.', pads: [[0, 0, 2, 1.1, 'rect', '1'], [6.5, 0, 2, 1.1, 'ellipse', '2'], [0, 4.5, 2, 1.1, 'ellipse', '3'], [6.5, 4.5, 2, 1.1, 'ellipse', '4']], box: [-1.25, -1.25, 9, 7] },
]
const libPart = (L, ref, x, y) => ({ ref, value: L.value, role: L.role, footprint: L.fp, side: 'front', box: [x + L.box[0], y + L.box[1], L.box[2], L.box[3]], pads: L.pads.map(([px, py, s, h, shape, pin]) => ({ pin, name: pin, net: '', at: [x + px, y + py], size: [s, s], hole: [h, h], angle: 0, shape, layers: ['front', 'back'] })) })
const newId = () => 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
const clone = o => structuredClone(o)

export function validateDraft(d) {
  const err = []
  if (!d || typeof d !== 'object') return ['Not an object']
  if (!Array.isArray(d.size) || d.size.length !== 2 || d.size.some(n => !(n >= 5 && n <= 500))) err.push('size must be [width, height] in mm (5–500)')
  if (![1, 2].includes(d.layers)) err.push('layers must be 1 or 2')
  if (!Array.isArray(d.parts)) err.push('parts must be an array')
  else d.parts.forEach((p, k) => { if (!p.ref || !Array.isArray(p.box) || p.box.length !== 4 || !Array.isArray(p.pads)) err.push(`part ${k} is missing ref, box or pads`); else p.pads.forEach((q, j) => { if (!Array.isArray(q.at) || q.at.length !== 2 || q.at.some(n => typeof n !== 'number')) err.push(`${p.ref} pad ${j} has an invalid position`) }) })
  if (!Array.isArray(d.tracks) || d.tracks.some(t => !Array.isArray(t) || t.length !== 7 || !['front', 'back'].includes(t[5]))) err.push('tracks must be [x1,y1,x2,y2,width,layer,net] with layer front|back')
  return err
}

export default async function designer({ params, main }) {
  setTitle('PCB Studio')
  if (params.get('template') != null && BOARDS[+params.get('template')]) {
    const i = +params.get('template'), src = BOARDS[i], d = { ...clone(src), id: newId(), name: src.name + ' · copy', description: 'Custom copy of ' + ALL[i].id, template: i, created: Date.now(), revisions: [], rev: 0 }
    delete d.slug; await drafts.put(d); history.replaceState(null, '', BASE + 'designer?draft=' + d.id); toast('Copy created. Your edits save automatically.'); return editor(main, d)
  }
  if (params.get('draft')) { const d = await drafts.get(params.get('draft')); if (d) return editor(main, d); toast('Draft not found on this browser', 'alert') }
  if (params.has('new')) return wizard(main)
  return studioHome(main)
}

async function studioHome(main) {
  const list = await drafts.all()
  main.innerHTML = `<div class="container"><header class="page-head"><div class="stack"><p class="eyebrow">PCB Studio</p><h1 class="h-page">Create your own PCB</h1><p class="lead">Start from a blank board or one of ${BOARDS.length} verified layouts, then place parts and route tracks. Drafts stay on this browser.</p></div><div class="row"><label class="btn" for="import-json">${icon('upload')}Import JSON</label><input id="import-json" type="file" accept="application/json,.json" hidden><a class="btn btn-primary btn-lg" href="${BASE}designer?new=1">${icon('plus')}Create PCB</a></div></header>
    <div class="notice notice-warn" style="margin-bottom:24px">${icon('alert')}<div><strong>Concept drafts.</strong> Browser designs help you plan placement and connectivity. They are not fabrication files until you recreate and validate them in KiCad (ERC, DRC and staff review).</div></div>
    <section><div class="section-head"><h2 class="h-section">Your drafts</h2><span class="small muted">${list.length} saved · stored on this browser</span></div>
    ${list.length ? `<div class="board-grid">${list.map(d => `<article class="card bcard"><div class="preview">${boardSVG(d, { margin: 1.5, layers: { labels: false } })}<span class="bid">REV ${d.rev || 0}</span></div><div class="body"><h3><a href="${BASE}designer?draft=${d.id}">${esc(d.name)}</a></h3><p>${esc(d.description || 'Custom concept board')}</p><div class="specs"><div><b>${fmtMM(d.size[0])}×${fmtMM(d.size[1])}</b><span>mm</span></div><div><b>${d.layers}</b><span>layers</span></div><div><b>${d.parts.length}</b><span>parts</span></div></div><span class="xs muted">Updated ${new Date(d.updated).toLocaleString()}</span></div><div class="actions" style="grid-template-columns:1fr auto auto"><a class="btn btn-primary btn-sm" href="${BASE}designer?draft=${d.id}">Open</a><button class="btn btn-sm" data-dup="${d.id}" aria-label="Duplicate draft">${icon('copy')}</button><button class="btn btn-sm" data-del="${d.id}" aria-label="Delete draft">${icon('trash')}</button></div></article>`).join('')}</div>` : `<div class="empty"><p><b>No drafts yet.</b></p><p class="small" style="margin-top:6px">Create a board or customize any design from the library.</p></div>`}</section>
    <section class="section-tight"><div class="section-head"><h2 class="h-section">Start from a template</h2><a href="${BASE}explore">Browse all designs →</a></div><div class="board-grid">${[0, 8, 25, 40].map(i => ALL[i]).map(m => `<a class="card feature" href="${BASE}designer?template=${m.i}" style="padding:0;overflow:hidden"><div style="aspect-ratio:16/10;background:var(--pcb-canvas);padding:12px">${boardSVG(m.b, { margin: 1, layers: { labels: false }, attrs: 'style="width:100%;height:100%"' })}</div><div style="padding:16px" class="stack"><span class="num muted">${m.id}</span><b>${esc(m.name)}</b><span class="more">Customize a copy ${icon('arrowR')}</span></div></a>`).join('')}</div></section></div>`
  main.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return
    if (t.dataset.del) { if (confirm('Delete this draft from this browser? This cannot be undone.')) { await drafts.del(t.dataset.del); toast('Draft deleted', 'trash'); studioHome(main) } }
    if (t.dataset.dup) { const d = await drafts.get(t.dataset.dup); const c = { ...clone(d), id: newId(), name: d.name + ' · copy', created: Date.now() }; await drafts.put(c); toast('Draft duplicated'); studioHome(main) }
  })
  $('#import-json').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const j = JSON.parse(await f.text()), d = j.schema === SCHEMA ? j.draft : j, err = validateDraft(d); if (err.length) throw new Error(err.slice(0, 3).join('; ')); d.id = newId(); d.name ||= f.name.replace(/\.json$/, ''); d.revisions ||= []; await drafts.put(d); location.href = BASE + 'designer?draft=' + d.id } catch (er) { toast('Import failed: ' + er.message, 'alert') } }
}

function wizard(main) {
  setTitle('Create PCB')
  const W = { step: 0, name: '', description: '', template: null, layers: 1, size: [60, 40], parts: {} }
  const STEPS = ['Project', 'Starting point', 'Layers', 'Dimensions', 'Components', 'Open workspace']
  const PRESETS = [[40, 30, 'Small coupon'], [50, 50, 'Square 50'], [60, 40, 'Standard'], [80, 60, 'Large'], [100, 80, 'Eurocard quarter (approx.)']]
  const body = () => {
    const s = W.step
    if (s === 0) return `<div class="stack"><label class="field">Project name<input class="input" id="w-name" value="${esc(W.name)}" placeholder="e.g. LED driver practice board" maxlength="80" required></label><label class="field">Description <small>What should the board do?</small><textarea class="input" id="w-desc" maxlength="400" placeholder="Switch an LED from a 3.3 V logic input…">${esc(W.description)}</textarea></label></div>`
    if (s === 1) return `<div class="choice-grid"><button class="choice" data-tpl="" aria-pressed="${W.template === null}"><b>Blank board</b><span>Empty outline. Place every part yourself.</span></button>${ALL.map(m => `<button class="choice" data-tpl="${m.i}" aria-pressed="${W.template === m.i}"><span class="num">${m.id}</span><b>${esc(m.name)}</b><span>${m.parts} parts · ${dims(m.b)}</span></button>`).join('')}</div>`
    if (s === 2) return `<div class="choice-grid">${[[1, 'Single-sided', 'Copper on the back layer only. The simplest boards to mill and assemble. Recommended for beginners.'], [2, 'Double-sided', 'Front and back copper. Unplated stock needs an interconnect wherever a net changes layer.']].map(([n, t, d]) => `<button class="choice" data-layers="${n}" aria-pressed="${W.layers === n}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>${W.template !== null ? `<p class="small muted" style="margin-top:12px">The template uses ${BOARDS[W.template].layers} layer(s).</p>` : ''}`
    if (s === 3) return `<div class="stack"><div class="choice-grid">${PRESETS.map(([w, h, t]) => `<button class="choice" data-size="${w},${h}" aria-pressed="${W.size[0] === w && W.size[1] === h}"><b>${w} × ${h} mm</b><span>${t}</span></button>`).join('')}</div><div class="row"><label class="field">Width (mm)<input class="input" type="number" id="w-w" min="10" max="250" step="0.5" value="${W.size[0]}"></label><label class="field">Height (mm)<input class="input" type="number" id="w-h" min="10" max="250" step="0.5" value="${W.size[1]}"></label></div><p class="xs muted">Supported range in the browser editor: 10–250 mm. Confirm the stock size and machine bed with lab staff.</p></div>`
    if (s === 4) return `<div class="stack"><p class="small muted">${W.template !== null ? 'The template’s parts are included. Add extra starter parts if you need them.' : 'Choose starter parts. They will be placed in a row for you to arrange.'}</p><div class="choice-grid">${LIB.map((L, n) => `<div class="choice" style="cursor:default"><b>${L.name}</b><span class="mono xs">${esc(L.fp.split(' · ')[1])}</span><div class="row" style="margin-top:6px"><button class="btn btn-sm btn-icon" data-dec="${n}" aria-label="Fewer ${L.name}">−</button><b class="num" style="min-width:24px;text-align:center" aria-live="polite">${W.parts[n] || 0}</b><button class="btn btn-sm btn-icon" data-inc="${n}" aria-label="More ${L.name}">+</button></div></div>`).join('')}</div></div>`
    const total = Object.values(W.parts).reduce((a, n) => a + n, 0) + (W.template !== null ? BOARDS[W.template].parts.length : 0)
    return `<div class="card card-pad stack"><h3 class="h-card">${esc(W.name || 'Untitled board')}</h3><dl class="kv" style="max-width:420px"><dt>Start</dt><dd>${W.template === null ? 'Blank board' : ALL[W.template].id + ' ' + esc(ALL[W.template].name)}</dd><dt>Layers</dt><dd>${W.layers}</dd><dt>Size</dt><dd>${W.size.join(' × ')} mm</dd><dt>Components</dt><dd>${total}</dd></dl><div class="notice notice-warn">${icon('alert')}<div>This is a concept draft. Validate it in KiCad before fabrication.</div></div></div>`
  }
  const draw = () => {
    main.innerHTML = `<div class="container section-tight"><div class="wizard"><p class="eyebrow">Create PCB · step ${W.step + 1} of 6</p><h1 class="h-page" style="margin:10px 0 24px">${['Name your project', 'Choose a starting point', 'Single or double-sided?', 'Board dimensions', 'Select components', 'Ready to design'][W.step]}</h1>
      <ol class="steps" aria-label="Progress">${STEPS.map((t, n) => `<li data-state="${n < W.step ? 'done' : n === W.step ? 'current' : ''}"${n === W.step ? ' aria-current="step"' : ''}>${t}</li>`).join('')}</ol>
      <div id="wbody">${body()}</div>
      <div class="row" style="margin-top:32px;justify-content:space-between"><button class="btn" id="w-back"${W.step ? '' : ' disabled'}>Back</button><button class="btn btn-primary btn-lg" id="w-next">${W.step === 5 ? 'Open the editing workspace' : 'Continue'} ${icon('arrowR')}</button></div></div></div>`
    $('#w-name')?.focus()
  }
  const capture = () => { if ($('#w-name')) { W.name = $('#w-name').value.trim(); W.description = $('#w-desc').value.trim() } if ($('#w-w')) W.size = [+$('#w-w').value, +$('#w-h').value] }
  main.onclick = async e => {
    const t = e.target.closest('button'); if (!t) return
    if (t.id === 'w-back') { capture(); W.step--; draw() }
    else if (t.id === 'w-next') {
      capture()
      if (W.step === 0 && !W.name) { toast('Give your project a name', 'alert'); $('#w-name').focus(); return }
      if (W.step === 3 && W.size.some(n => !(n >= 10 && n <= 250))) { toast('Width and height must be 10–250 mm', 'alert'); return }
      if (W.step < 5) { W.step++; draw(); return }
      const base = W.template !== null ? clone(BOARDS[W.template]) : { parts: [], tracks: [], summary: '' }
      const d = { ...base, id: newId(), name: W.name, description: W.description, layers: W.layers, size: W.size, template: W.template, created: Date.now(), revisions: [], rev: 0 }
      delete d.slug
      let x = 6, y = d.size[1] - 8
      Object.entries(W.parts).forEach(([n, c]) => { const L = LIB[n]; for (let k = 0; k < c; k++) { let r = 1; while (d.parts.some(p => p.ref === L.k + r)) r++; d.parts.push(libPart(L, L.k + r, Math.min(x, d.size[0] - 10), Math.max(4, y))); x += L.box[2] + 3; if (x > d.size[0] - 10) { x = 6; y -= 8 } } })
      await drafts.put(d); location.href = BASE + 'designer?draft=' + d.id
    }
    else if (t.dataset.tpl !== undefined) { W.template = t.dataset.tpl === '' ? null : +t.dataset.tpl; if (W.template !== null) { W.layers = BOARDS[W.template].layers; W.size = [...BOARDS[W.template].size]; if (!W.name) W.name = BOARDS[W.template].name + ' · custom' } draw() }
    else if (t.dataset.layers) { W.layers = +t.dataset.layers; draw() }
    else if (t.dataset.size) { W.size = t.dataset.size.split(',').map(Number); draw() }
    else if (t.dataset.inc) { W.parts[t.dataset.inc] = Math.min(12, (W.parts[t.dataset.inc] || 0) + 1); draw() }
    else if (t.dataset.dec) { W.parts[t.dataset.dec] = Math.max(0, (W.parts[t.dataset.dec] || 0) - 1); draw() }
  }
  draw()
}

/* ======================= Editor ======================= */
function editor(main, d) {
  setTitle(d.name + ' · PCB Studio')
  d.revisions ||= []
  const E = { sel: new Set(), track: -1, tool: 'select', grid: prefs.get('grid', 1.27), layer: d.layers === 2 ? 'front' : 'back', route: null, hoverNet: '', undo: [], redo: [], clip: null, dirty: false, saving: false, savedAt: d.updated, vis: { front: true, back: true, ratsnest: true, labels: true } }
  main.innerHTML = `<div class="ws" id="ws" style="--left:260px;--right:300px;--drawer:180px">
    <div class="ws-top" role="toolbar" aria-label="Editor toolbar">
      <a class="btn btn-ghost btn-sm" href="${BASE}designer" aria-label="Back to PCB Studio">${icon('board')}</a>
      <div class="ws-title"><label class="sr-only" for="e-name">Project name</label><input class="input input-sm" id="e-name" value="${esc(d.name)}" style="width:220px;font-weight:600" maxlength="80"></div>
      <span class="save-state" id="save-state" aria-live="polite"><i class="dot"></i><span>Saved</span></span>
      <span class="vsep"></span>
      <button class="btn btn-ghost btn-icon btn-sm" data-cmd="undo" title="Undo (Ctrl+Z)" aria-label="Undo">${icon('undo')}</button><button class="btn btn-ghost btn-icon btn-sm" data-cmd="redo" title="Redo (Ctrl+Y)" aria-label="Redo">${icon('redo')}</button>
      <span class="vsep"></span>
      <div class="seg" role="group" aria-label="Tool"><button data-tool="select" aria-pressed="true" title="Select and move (V)">Select</button><button data-tool="route" aria-pressed="false" title="Route a track between two pads (W)">Route</button></div>
      <label class="small muted" for="e-grid">Grid</label><select class="select input-sm" id="e-grid">${[[.635, '0.635'], [1.27, '1.27'], [2.54, '2.54'], [1, '1.00'], [0, 'Off']].map(([v, t]) => `<option value="${v}"${E.grid === v ? ' selected' : ''}>${t}${v ? ' mm' : ''}</option>`).join('')}</select>
      ${d.layers === 2 ? `<label class="small muted" for="e-layer">Route on</label><select class="select input-sm" id="e-layer"><option value="front">Front</option><option value="back">Back</option></select>` : '<span class="badge">Back copper only</span>'}
      <span class="vsep"></span>
      <button class="btn btn-ghost btn-icon btn-sm" data-cmd="rotate" title="Rotate 90° (R)" aria-label="Rotate">${icon('rotate')}</button><button class="btn btn-ghost btn-icon btn-sm" data-cmd="duplicate" title="Duplicate (Ctrl+D)" aria-label="Duplicate">${icon('copy')}</button><button class="btn btn-ghost btn-icon btn-sm" data-cmd="delete" title="Delete (Del)" aria-label="Delete">${icon('trash')}</button>
      <span class="spacer"></span>
      <button class="btn btn-sm" data-cmd="revision">${icon('save')}<span>Save revision</span></button>
      <details class="dl-menu" style="position:relative"><summary class="btn btn-sm">More</summary><div class="card" style="position:absolute;right:0;top:calc(100% + 6px);z-index:20;min-width:230px;padding:6px;display:grid;gap:2px;box-shadow:var(--shadow-3)">
        <button class="btn btn-ghost btn-sm" style="justify-content:flex-start" data-cmd="saveas">Save as new project</button><button class="btn btn-ghost btn-sm" style="justify-content:flex-start" data-cmd="compare">Compare revisions</button><button class="btn btn-ghost btn-sm" style="justify-content:flex-start" data-cmd="export">Export project JSON</button><button class="btn btn-ghost btn-sm" style="justify-content:flex-start" data-cmd="bom">Export BOM CSV</button><button class="btn btn-ghost btn-sm" style="justify-content:flex-start" data-cmd="svg">Export SVG</button><button class="btn btn-ghost btn-sm" style="justify-content:flex-start" data-cmd="resize">Board size and layers…</button></div></details>
    </div>
    <aside class="ws-side ws-left" aria-label="Component library and layers"><div class="ws-section"><h2>Components</h2><input class="input input-sm" id="lib-q" type="search" placeholder="Search library…" style="width:100%;margin-bottom:8px" aria-label="Search component library"><div class="palette" id="palette"></div><p class="xs muted" style="margin-top:8px">Drag onto the board, or click to drop at the centre.</p></div><div class="ws-section" id="e-layers"></div><div class="ws-section" id="e-tree"></div></aside>
    <section class="ws-center" aria-label="Board editor canvas"><div class="ws-viewbar"><span class="badge badge-warn"><i class="dot"></i>Concept draft · validate in KiCad</span><span class="spacer"></span><span class="xs muted" id="e-hint">V select · W route · R rotate · Del delete · Ctrl+C/V copy/paste · Shift+click multi-select</span></div><div class="canvas-wrap editor-canvas" id="e-canvas"><div class="pz"><div class="pz-content"></div></div><div class="canvas-hud" id="e-hud"></div><div class="zoom-ui"><button class="btn btn-icon btn-sm" data-z="in" aria-label="Zoom in">${icon('zoomin')}</button><button class="btn btn-icon btn-sm" data-z="out" aria-label="Zoom out">${icon('zoomout')}</button><button class="btn btn-icon btn-sm" data-z="fit" aria-label="Fit">${icon('fit')}</button></div></div></section>
    <aside class="ws-side ws-right" aria-label="Properties" id="e-insp"></aside>
    <div class="ws-drawer" id="drawer"><div class="tabs" role="tablist"><button role="tab" data-d="checks" aria-selected="true">Connection checks <span class="count" id="chk-n">0</span></button><button role="tab" data-d="nets" aria-selected="false">Netlist</button><button role="tab" data-d="revs" aria-selected="false">Revisions <span class="count">${d.revisions.length}</span></button></div><div class="drawer-body" id="e-drawer"></div></div>
  </div>`
  const host = $('#e-canvas .pz'), content = host.firstElementChild, PX = 12
  const view = panZoom(host, content, { min: .1, max: 30, onChange: s => hud() })
  let drawerTab = 'checks'

  /* --- connectivity --- */
  const near = (a, b) => Math.abs(a[0] - b[0]) < .02 && Math.abs(a[1] - b[1]) < .02
  function unrouted() {
    // Union-find over pads joined by track chains; pads sharing a net but not joined are unrouted pairs
    const pads = d.parts.flatMap(p => p.pads.map(q => ({ p, q }))), pts = []
    const key = a => a[0].toFixed(3) + ',' + a[1].toFixed(3), parent = new Map(), find = x => { while (parent.get(x) !== x) { parent.set(x, parent.get(parent.get(x))); x = parent.get(x) } return x }, uni = (a, b) => { parent.set(find(a), find(b)) }
    const add = a => { const k = key(a); if (!parent.has(k)) parent.set(k, k); return k }
    pads.forEach(({ q }) => add(q.at)); d.tracks.forEach(t => uni(add([t[0], t[1]]), add([t[2], t[3]])))
    const out = [], byNet = new Map(); pads.forEach(x => { if (x.q.net) byNet.set(x.q.net, [...(byNet.get(x.q.net) || []), x]) })
    byNet.forEach(list => { for (let k = 1; k < list.length; k++) { const a = list[k - 1], b = list[k]; if (find(key(a.q.at)) !== find(key(b.q.at))) out.push([a, b]) } })
    return out
  }
  function checks() {
    const out = [], [w, h] = d.size
    d.parts.forEach(p => { const [x, y, bw, bh] = p.box; if (x < 0 || y < 0 || x + bw > w || y + bh > h) out.push(['warn', `${p.ref} extends beyond the board outline`]); p.pads.forEach(q => { if (!q.net) out.push(['info', `${p.ref} pin ${q.pin} has no net`]) }) })
    for (let i = 0; i < d.parts.length; i++) for (let j = i + 1; j < d.parts.length; j++) { const a = d.parts[i].box, b = d.parts[j].box; if (a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]) out.push(['warn', `${d.parts[i].ref} and ${d.parts[j].ref} envelopes overlap`]) }
    unrouted().forEach(([a, b]) => out.push(['warn', `Unrouted: ${a.p.ref}.${a.q.pin} → ${b.p.ref}.${b.q.pin} (${a.q.net})`]))
    if (d.layers === 1 && d.tracks.some(t => t[5] === 'front')) out.push(['warn', 'Front copper on a single-sided board'])
    const nets = new Map(); d.parts.forEach(p => p.pads.forEach(q => q.net && nets.set(q.net, (nets.get(q.net) || 0) + 1))); nets.forEach((n, k) => n === 1 && out.push(['info', `Net ${k} has only one pad`]))
    return out
  }

  /* --- render --- */
  function render() {
    const [w, h] = d.size, m = 4, g = E.grid || 1.27
    const selNets = new Set([...E.sel].flatMap(r => d.parts.find(p => p.ref === r)?.pads.map(q => q.net).filter(Boolean) || [])); if (E.hoverNet) selNets.add(E.hoverNet)
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-m} ${-m} ${w + 2 * m} ${h + 2 * m}" width="${(w + 2 * m) * PX}" height="${(h + 2 * m) * PX}"><defs><pattern id="grid" width="${g}" height="${g}" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r=".07" fill="rgba(255,255,255,.28)"/></pattern></defs>
      <rect width="${w}" height="${h}" rx=".6" fill="var(--pcb-substrate)" stroke="var(--pcb-substrate-edge)" stroke-width=".2"/>${E.grid ? `<rect width="${w}" height="${h}" fill="url(#grid)" pointer-events="none"/>` : ''}`
    for (const layer of ['back', 'front']) { if (!E.vis[layer]) continue; d.tracks.forEach((t, k) => { if (t[5] !== layer) return; const hl = selNets.has(t[6]) || E.track === k; s += `<path data-track="${k}" d="M${t[0]} ${t[1]}L${t[2]} ${t[3]}" stroke="${E.track === k ? '#FFFFFF' : hl ? '#FFE45C' : layer === 'front' ? 'var(--pcb-front)' : 'var(--pcb-back)'}" stroke-width="${t[4]}" stroke-linecap="round" style="cursor:pointer"/>` }) }
    d.parts.forEach(p => { const [x, y, bw, bh] = p.box, on = E.sel.has(p.ref); s += `<g class="part${on ? ' sel' : ''}" data-ref="${esc(p.ref)}"><rect class="body" x="${x}" y="${y}" width="${bw}" height="${bh}" rx=".5" fill="${on ? 'rgba(255,228,92,.16)' : 'rgba(8,21,37,.5)'}" stroke="${on ? '#FFE45C' : 'rgba(244,247,250,.7)'}" stroke-width="${on ? .3 : .14}"/>${p.pads.map((q, j) => { const [px, py] = q.at, hl = q.net && selNets.has(q.net), isStart = E.route && E.route.ref === p.ref && E.route.j === j; return `<g data-pad="${esc(p.ref)}:${j}"><title>${esc(p.ref + '.' + q.pin + ' · ' + (q.net || 'no net'))}</title>${q.shape === 'rect' ? `<rect x="${px - q.size[0] / 2}" y="${py - q.size[1] / 2}" width="${q.size[0]}" height="${q.size[1]}" rx=".1"` : `<circle cx="${px}" cy="${py}" r="${q.size[0] / 2}"`} fill="${isStart ? '#FFFFFF' : hl ? '#FFE45C' : 'var(--pcb-pad)'}" ${E.tool === 'route' ? 'style="cursor:crosshair"' : ''}/><circle cx="${px}" cy="${py}" r="${(q.hole?.[0] || .8) / 2}" fill="var(--pcb-hole)" pointer-events="none"/></g>` }).join('')}${E.vis.labels ? `<text x="${x + bw / 2}" y="${y - .5}" font-size="1.3" text-anchor="middle" fill="${on ? '#FFE45C' : '#E2E8F0'}" font-family="JetBrains Mono,monospace" font-weight="600" pointer-events="none">${esc(p.ref)}</text>` : ''}</g>` })
    if (E.vis.ratsnest) unrouted().forEach(([a, b]) => { s += `<path d="M${a.q.at[0]} ${a.q.at[1]}L${b.q.at[0]} ${b.q.at[1]}" stroke="#E2E8F0" stroke-width=".12" stroke-dasharray=".5 .4" opacity=".8" pointer-events="none"/>` })
    if (E.route && E.cursor) { const a = d.parts.find(p => p.ref === E.route.ref).pads[E.route.j].at; s += `<path d="M${a[0]} ${a[1]}H${E.cursor[0]}V${E.cursor[1]}" stroke="${E.layer === 'front' ? 'var(--pcb-front)' : 'var(--pcb-back)'}" stroke-width=".5" opacity=".6" fill="none" pointer-events="none" stroke-dasharray="1 .5"/>` }
    content.style.width = (w + 2 * m) * PX + 'px'; content.style.height = (h + 2 * m) * PX + 'px'
    content.innerHTML = s + '</svg>'
    inspector(); panels(); drawer(); hud()
  }
  const hud = () => { const c = E.cursor ? `X ${fmtMM(E.cursor[0])}  Y ${fmtMM(E.cursor[1])} mm · ` : ''; $('#e-hud').textContent = `${c}${Math.round(view.st.k * 100)}% · ${d.size.join(' × ')} mm · ${d.layers}L · ${E.tool === 'route' ? (E.route ? 'pick second pad' : 'route: pick first pad') : E.sel.size + ' selected'}` }
  function panels() {
    $('#e-layers').innerHTML = `<h2>Layers</h2>${[['front', 'Front copper', 'var(--pcb-front)', d.layers === 2], ['back', 'Back copper', 'var(--pcb-back)', true], ['ratsnest', 'Ratsnest (unrouted)', '#E2E8F0', true], ['labels', 'Reference labels', '#94A3B8', true]].filter(x => x[3]).map(([k, t, c]) => `<div class="layer-row"><i class="swatch" style="background:${c}"></i><label for="v-${k}">${t}</label><button class="eye" id="v-${k}" data-vis="${k}" aria-pressed="${E.vis[k]}" aria-label="Show ${t}">${icon('eye')}</button></div>`).join('')}`
    $('#e-tree').innerHTML = `<h2>On this board <span class="num">${d.parts.length}</span></h2><ul class="tree">${d.parts.map(p => `<li><button data-pick="${esc(p.ref)}" aria-selected="${E.sel.has(p.ref)}"><i class="swatch" style="background:${kindColor(kindOf(p))}"></i><span class="ref">${esc(p.ref)}</span><span class="val">${esc(p.value)}</span></button></li>`).join('')}</ul>`
  }
  function inspector() {
    const el = $('#e-insp'), ps = [...E.sel].map(r => d.parts.find(p => p.ref === r)).filter(Boolean)
    if (E.track >= 0 && d.tracks[E.track]) { const t = d.tracks[E.track]; el.innerHTML = `<div class="ws-section"><h2>Track</h2><dl class="kv"><dt>Net</dt><dd>${esc(t[6])}</dd><dt>Layer</dt><dd>${t[5]}</dd><dt>Length</dt><dd>${fmtMM(Math.hypot(t[2] - t[0], t[3] - t[1]))} mm</dd></dl><label class="field" style="margin-top:12px">Width (mm)<input class="input input-sm" type="number" min="0.15" max="3" step="0.05" id="t-width" value="${t[4]}"></label>${d.layers === 2 ? `<button class="btn btn-sm" style="margin-top:8px" data-cmd="flip-track">Move to ${t[5] === 'front' ? 'back' : 'front'} layer</button>` : ''}<button class="btn btn-sm" style="margin-top:8px" data-cmd="delete">${icon('trash')}Delete track</button></div>`; return }
    if (!ps.length) { el.innerHTML = `<div class="ws-section"><h2>Board</h2><dl class="kv"><dt>Size</dt><dd>${d.size.join(' × ')} mm</dd><dt>Layers</dt><dd>${d.layers}</dd><dt>Parts</dt><dd>${d.parts.length}</dd><dt>Tracks</dt><dd>${d.tracks.length}</dd><dt>Revision</dt><dd>${d.rev || 0}</dd></dl></div><div class="ws-section"><h2>Description</h2><textarea class="input" id="e-desc" style="width:100%" maxlength="400">${esc(d.description || '')}</textarea></div><div class="ws-section"><p class="xs muted">Select a part to edit its value and pin nets. In Route mode, click two pads to connect them with an L-shaped track.</p></div>`; return }
    if (ps.length > 1) { el.innerHTML = `<div class="ws-section"><h2>${ps.length} parts selected</h2><p class="small">${ps.map(p => p.ref).join(', ')}</p><div class="row" style="margin-top:10px"><button class="btn btn-sm" data-cmd="rotate">Rotate each</button><button class="btn btn-sm" data-cmd="duplicate">Duplicate</button><button class="btn btn-sm" data-cmd="delete">Delete</button></div></div>`; return }
    const p = ps[0]
    el.innerHTML = `<div class="ws-section"><h2>Component</h2><div class="stack" style="gap:10px"><label class="field">Reference<input class="input input-sm" id="p-ref" value="${esc(p.ref)}" maxlength="12"></label><label class="field">Value<input class="input input-sm" id="p-val" value="${esc(p.value)}" maxlength="40"></label><dl class="kv"><dt>Type</dt><dd>${kindOf(p)}</dd><dt>Footprint</dt><dd>${esc(p.footprint)}</dd><dt>Position</dt><dd>${fmtMM(p.pads[0]?.at[0] ?? 0)}, ${fmtMM(p.pads[0]?.at[1] ?? 0)} mm (pin 1)</dd></dl><div class="row"><button class="btn btn-sm" data-cmd="rotate">${icon('rotate')}Rotate</button><button class="btn btn-sm" data-cmd="duplicate">${icon('copy')}Duplicate</button><button class="btn btn-sm" data-cmd="delete">${icon('trash')}Delete</button></div></div></div>
      <div class="ws-section"><h2>Pins and nets</h2><div class="stack" style="gap:6px">${p.pads.map((q, j) => `<label class="row" style="gap:8px;flex-wrap:nowrap"><span class="num" style="min-width:46px">Pin ${esc(q.pin)}</span><input class="input input-sm" data-netpin="${j}" value="${esc(q.net)}" placeholder="net name" list="net-names" style="flex:1;min-width:0" aria-label="Net for pin ${esc(q.pin)}"></label>`).join('')}<datalist id="net-names">${[...new Set(d.parts.flatMap(x => x.pads.map(q => q.net)).filter(Boolean))].map(n => `<option value="${esc(n)}">`).join('')}</datalist></div><p class="xs muted" style="margin-top:8px">Pins with the same net name are logically connected. A dashed ratsnest line shows each connection until you route it.</p></div>`
  }
  function drawer() {
    const c = checks(); $('#chk-n').textContent = c.length
    $('#e-drawer').innerHTML = drawerTab === 'checks' ? (c.length ? `<table class="data"><thead><tr><th>Type</th><th>Finding</th></tr></thead><tbody>${c.map(([s, t]) => `<tr><td>${badge(s, s === 'warn' ? 'warn' : 'info')}</td><td>${esc(t)}</td></tr>`).join('')}</tbody></table>` : `<div style="padding:14px">${badge('No findings', 'ok')} <span class="small muted">Every net is routed, and all parts lie inside the outline without overlapping.</span></div>`)
      : drawerTab === 'nets' ? `<table class="data"><thead><tr><th>Net</th><th>Pads</th><th>Tracks</th></tr></thead><tbody>${[...new Set(d.parts.flatMap(p => p.pads.map(q => q.net)).filter(Boolean))].sort().map(n => `<tr data-net-row="${esc(n)}" style="cursor:pointer"><td class="num"><b>${esc(n)}</b></td><td class="num">${d.parts.flatMap(p => p.pads.filter(q => q.net === n).map(q => p.ref + '.' + q.pin)).join(', ')}</td><td class="num">${d.tracks.filter(t => t[6] === n).length}</td></tr>`).join('')}</tbody></table>`
        : `<div style="padding:12px 14px">${d.revisions.length ? `<table class="data"><thead><tr><th>Rev</th><th>Saved</th><th>Note</th><th>Parts</th><th>Tracks</th><th></th></tr></thead><tbody>${d.revisions.map((r, k) => `<tr><td class="num">${r.n}</td><td>${new Date(r.t).toLocaleString()}</td><td>${esc(r.note)}</td><td class="num">${r.snap.parts.length}</td><td class="num">${r.snap.tracks.length}</td><td><button class="btn btn-sm" data-restore="${k}">Restore</button></td></tr>`).join('')}</tbody></table>` : '<p class="small muted">No revisions yet. Use <b>Save revision</b> to keep a snapshot you can compare and restore.</p>'}</div>`
  }

  /* --- mutations --- */
  const snapshot = () => clone({ parts: d.parts, tracks: d.tracks, size: d.size, layers: d.layers, name: d.name })
  function change(fn, label) { E.undo.push(snapshot()); if (E.undo.length > 120) E.undo.shift(); E.redo = []; fn(); markDirty(); render(); if (label) announce(label) }
  const restore = s => { Object.assign(d, clone(s)); E.sel = new Set([...E.sel].filter(r => d.parts.some(p => p.ref === r))); E.track = -1; render(); markDirty() }
  const announce = t => { $('#e-hint').textContent = t }
  const snap = v => E.grid ? Math.round(v / E.grid) * E.grid : Math.round(v * 100) / 100
  function movePart(p, dx, dy) { const old = p.pads.map(q => [...q.at]); p.box[0] += dx; p.box[1] += dy; p.pads.forEach(q => { q.at = [q.at[0] + dx, q.at[1] + dy] }); d.tracks.forEach(t => { old.forEach(o => { if (near([t[0], t[1]], o)) { t[0] += dx; t[1] += dy } if (near([t[2], t[3]], o)) { t[2] += dx; t[3] += dy } }) }) }
  function rotatePart(p) { const [x, y, w, h] = p.box, cx = x + w / 2, cy = y + h / 2, rot = ([a, b]) => [cx - (b - cy), cy + (a - cx)], old = p.pads.map(q => [...q.at]); p.pads.forEach(q => { q.at = rot(q.at).map(v => Math.round(v * 1000) / 1000); q.angle = ((q.angle || 0) + 90) % 360; q.size = [q.size[1], q.size[0]] }); p.box = [cx - h / 2, cy - w / 2, h, w]; d.tracks.forEach(t => old.forEach((o, k) => { if (near([t[0], t[1]], o)) [t[0], t[1]] = p.pads[k].at; if (near([t[2], t[3]], o)) [t[2], t[3]] = p.pads[k].at })) }
  const nextRef = pre => { let n = 1; while (d.parts.some(p => p.ref === pre + n)) n++; return pre + n }
  const prefix = r => (r.match(/^[A-Za-z]+/) || ['X'])[0]
  function addLib(n, x, y) { const L = LIB[n]; change(() => { const p = libPart(L, nextRef(L.k), 0, 0), dx = snap(x - p.pads[0].at[0]), dy = snap(y - p.pads[0].at[1]); movePart(p, dx, dy); d.parts.push(p); E.sel = new Set([p.ref]); E.track = -1 }, `Added ${L.name}`) }
  function duplicate(list = [...E.sel]) { const src = list.map(r => d.parts.find(p => p.ref === r)).filter(Boolean); if (!src.length) return; change(() => { E.sel = new Set(); src.forEach(p => { const c = clone(p); c.ref = nextRef(prefix(p.ref)); c.pads.forEach(q => q.net = ''); c.box[0] += 2.54; c.box[1] += 2.54; c.pads.forEach(q => q.at = [q.at[0] + 2.54, q.at[1] + 2.54]); d.parts.push(c); E.sel.add(c.ref) }) }, 'Duplicated') }
  function del() {
    if (E.track >= 0) { change(() => { d.tracks.splice(E.track, 1); E.track = -1 }, 'Track deleted'); return }
    if (!E.sel.size) return
    change(() => { const gone = d.parts.filter(p => E.sel.has(p.ref)), pts = gone.flatMap(p => p.pads.map(q => q.at)); d.tracks = d.tracks.filter(t => !pts.some(o => near([t[0], t[1]], o) || near([t[2], t[3]], o))); d.parts = d.parts.filter(p => !E.sel.has(p.ref)); E.sel.clear() }, 'Deleted')
  }
  function routePad(ref, j) {
    const p = d.parts.find(x => x.ref === ref), q = p.pads[j]
    if (!E.route) { E.route = { ref, j }; render(); return }
    const a = d.parts.find(x => x.ref === E.route.ref).pads[E.route.j]; if (a === q) { E.route = null; render(); return }
    if (a.net && q.net && a.net !== q.net) { toast(`Different nets (${a.net} and ${q.net}). Rename one pin's net first.`, 'alert'); E.route = null; render(); return }
    change(() => { const net = a.net || q.net || nextNet(); a.net = q.net = net; const layer = d.layers === 2 ? E.layer : 'back', w = .5; const [x1, y1] = a.at, [x2, y2] = q.at; if (Math.abs(x1 - x2) < .01 || Math.abs(y1 - y2) < .01) d.tracks.push([x1, y1, x2, y2, w, layer, net]); else { d.tracks.push([x1, y1, x2, y1, w, layer, net]); d.tracks.push([x2, y1, x2, y2, w, layer, net]) } E.route = null }, 'Track routed')
  }
  const nextNet = () => { let n = 1; const all = new Set(d.parts.flatMap(p => p.pads.map(q => q.net))); while (all.has('N' + n)) n++; return 'N' + n }

  /* --- save --- */
  let timer
  function markDirty() { E.dirty = true; setState('dirty'); clearTimeout(timer); timer = setTimeout(save, 700) }
  async function save() { setState('saving'); d.rev = d.rev || 0; await drafts.put(d); E.dirty = false; E.savedAt = Date.now(); setState('saved') }
  function setState(s) { const el = $('#save-state'); if (!el) return; el.className = 'save-state ' + (s === 'saved' ? '' : s); el.querySelector('span').textContent = s === 'dirty' ? 'Unsaved changes' : s === 'saving' ? 'Saving…' : 'Saved ' + new Date(E.savedAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  window.addEventListener('beforeunload', e => { if (E.dirty) { e.preventDefault(); e.returnValue = '' } })

  /* --- pointer interaction on canvas --- */
  const toMM = e => { const svg = content.querySelector('svg'), pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [pt.x, pt.y] }
  let drag = null
  content.addEventListener('pointerdown', e => {
    if (e.button) return
    const pad = e.target.closest('[data-pad]'), part = e.target.closest('[data-ref]'), tr = e.target.closest('[data-track]')
    if (E.tool === 'route' && pad) { e.stopPropagation(); const [r, j] = pad.dataset.pad.split(':'); routePad(r, +j); return }
    if (tr && !part) { e.stopPropagation(); E.track = +tr.dataset.track; E.sel.clear(); render(); return }
    if (!part) { if (!e.shiftKey && (E.sel.size || E.track >= 0)) { E.sel.clear(); E.track = -1; E.route = null; render() } return }
    e.stopPropagation(); const ref = part.dataset.ref; E.track = -1
    if (e.shiftKey) { E.sel.has(ref) ? E.sel.delete(ref) : E.sel.add(ref); render(); return }
    if (!E.sel.has(ref)) { E.sel = new Set([ref]); render() }
    const start = toMM(e), parts = [...E.sel].map(r => d.parts.find(p => p.ref === r)), anchor = parts[0].pads[0]?.at || [parts[0].box[0], parts[0].box[1]]
    drag = { start, before: snapshot(), parts, anchor: [...anchor], moved: [0, 0] }; host.setPointerCapture(e.pointerId)
  })
  host.addEventListener('pointermove', e => {
    E.cursor = toMM(e)
    if (drag) { const [x, y] = E.cursor, tx = snap(drag.anchor[0] + x - drag.start[0]) - drag.anchor[0], ty = snap(drag.anchor[1] + y - drag.start[1]) - drag.anchor[1], dx = tx - drag.moved[0], dy = ty - drag.moved[1]; if (dx || dy) { drag.parts.forEach(p => movePart(p, dx, dy)); drag.moved = [tx, ty]; requestAnimationFrame(render) } }
    else if (E.route) render(); else hud()
  })
  host.addEventListener('pointerup', () => { if (drag) { if (drag.moved[0] || drag.moved[1]) { E.undo.push(drag.before); E.redo = []; markDirty(); announce(`Moved ${drag.parts.map(p => p.ref).join(', ')} by ${fmtMM(drag.moved[0])}, ${fmtMM(drag.moved[1])} mm`) } drag = null; render() } })
  // Drag from palette
  const canvasWrap = $('#e-canvas')
  canvasWrap.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy' })
  canvasWrap.addEventListener('drop', e => { e.preventDefault(); const n = e.dataTransfer.getData('text/pcb-lib'); if (n !== '') { const [x, y] = toMM(e); addLib(+n, x, y) } })

  /* --- UI events --- */
  const drawPalette = q => { $('#palette').innerHTML = LIB.map((L, n) => ({ L, n })).filter(({ L }) => !q || (L.name + L.fp + L.value).toLowerCase().includes(q.toLowerCase())).map(({ L, n }) => `<button draggable="true" data-lib="${n}" title="${esc(L.fp)}">${esc(L.name)}<small>${esc(L.value)}</small></button>`).join('') }
  drawPalette('')
  $('#palette').addEventListener('dragstart', e => { const n = e.target.closest('[data-lib]')?.dataset.lib; if (n != null) e.dataTransfer.setData('text/pcb-lib', n) })
  $('#lib-q').addEventListener('input', e => drawPalette(e.target.value))
  const cmd = c => ({
    undo: () => { if (E.undo.length) { E.redo.push(snapshot()); restore(E.undo.pop()); announce('Undone') } },
    redo: () => { if (E.redo.length) { E.undo.push(snapshot()); restore(E.redo.pop()); announce('Redone') } },
    rotate: () => E.sel.size && change(() => [...E.sel].forEach(r => rotatePart(d.parts.find(p => p.ref === r))), 'Rotated 90°'),
    duplicate: () => duplicate(), delete: del,
    'flip-track': () => change(() => { d.tracks[E.track][5] = d.tracks[E.track][5] === 'front' ? 'back' : 'front' }, 'Track moved to the other layer'),
    revision: async () => { const note = prompt('Revision note (optional):', '') ?? null; if (note === null) return; d.rev = (d.rev || 0) + 1; d.revisions.push({ n: d.rev, t: Date.now(), note: note || 'Revision ' + d.rev, snap: snapshot() }); await save(); toast('Revision ' + d.rev + ' saved', 'save'); drawerTab = 'revs'; drawer() },
    saveas: async () => { const c = { ...clone(d), id: newId(), name: d.name + ' · new', created: Date.now(), revisions: [] }; await drafts.put(c); toast('Saved as a new project'); location.href = BASE + 'designer?draft=' + c.id },
    compare: compareRevisions,
    export: () => saveFile((d.name || 'board').replace(/[^\w-]+/g, '-') + '.pcbhub.json', JSON.stringify({ schema: SCHEMA, exported: new Date().toISOString(), note: 'Concept draft from PCB Design Hub. Validate in KiCad before fabrication.', draft: d }, null, 1), 'application/json'),
    bom: () => saveFile('bom.csv', [['Ref', 'Value', 'Type', 'Footprint'], ...d.parts.map(p => [p.ref, p.value, kindOf(p), p.footprint])].map(r => r.map(csvCell).join(',')).join('\r\n'), 'text/csv'),
    svg: () => saveFile('board.svg', boardSVG(d, { theme: 'paper' }), 'image/svg+xml'),
    resize: () => { const v = prompt('Board width × height in mm (10–250), e.g. 60x40', d.size.join('x')); if (!v) return; const [w, h] = v.split(/[x×, ]+/).map(Number); if (!(w >= 10 && w <= 250 && h >= 10 && h <= 250)) { toast('Enter two numbers between 10 and 250', 'alert'); return } change(() => { d.size = [w, h] }, 'Board resized'); view.fit(true) },
  })[c]?.()
  main.addEventListener('click', e => {
    const t = e.target.closest('button,[data-net-row]'); if (!t) return; const ds = t.dataset
    if (ds.cmd) cmd(ds.cmd)
    else if (ds.tool) { E.tool = ds.tool; E.route = null; $$('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === E.tool)); content.style.cursor = E.tool === 'route' ? 'crosshair' : ''; render() }
    else if (ds.lib) { const [w, h] = d.size; addLib(+ds.lib, w / 2, h / 2) }
    else if (ds.vis) { E.vis[ds.vis] = !E.vis[ds.vis]; render() }
    else if (ds.pick) { E.sel = e.shiftKey ? new Set([...E.sel, ds.pick]) : new Set([ds.pick]); E.track = -1; render() }
    else if (ds.d) { drawerTab = ds.d; $$('#drawer [data-d]').forEach(b => b.setAttribute('aria-selected', b.dataset.d === drawerTab)); drawer() }
    else if (ds.restore) { const r = d.revisions[+ds.restore]; if (confirm(`Restore revision ${r.n}? Current changes stay in undo history.`)) change(() => Object.assign(d, clone(r.snap)), 'Revision ' + r.n + ' restored') }
    else if (ds.netRow) { E.hoverNet = E.hoverNet === ds.netRow ? '' : ds.netRow; render() }
    else if (ds.z) ({ in: () => view.zoom(1.3), out: () => view.zoom(.77), fit: () => view.fit(true) })[ds.z]()
  })
  main.addEventListener('change', e => {
    const t = e.target, p = d.parts.find(x => E.sel.size === 1 && E.sel.has(x.ref))
    if (t.id === 'e-name') change(() => { d.name = t.value.trim() || 'Untitled board'; setTitle(d.name + ' · PCB Studio') }, 'Renamed')
    else if (t.id === 'e-desc') change(() => d.description = t.value, 'Description updated')
    else if (t.id === 'e-grid') { E.grid = +t.value; prefs.set('grid', E.grid); render() }
    else if (t.id === 'e-layer') E.layer = t.value
    else if (t.id === 't-width' && E.track >= 0) { const v = +t.value; if (v >= .15 && v <= 3) change(() => d.tracks[E.track][4] = v, 'Track width ' + v + ' mm') }
    else if (t.id === 'p-val' && p) change(() => p.value = t.value, p.ref + ' value updated')
    else if (t.id === 'p-ref' && p) { const r = t.value.trim().toUpperCase(); if (!/^[A-Z]+\d+$/.test(r)) { toast('Use a letter prefix and number, e.g. R12', 'alert'); t.value = p.ref; return } if (d.parts.some(x => x.ref === r && x !== p)) { toast(r + ' already exists', 'alert'); t.value = p.ref; return } change(() => { p.ref = r; E.sel = new Set([r]) }, 'Renamed to ' + r) }
    else if (t.dataset.netpin != null && p) { const v = t.value.trim().toUpperCase().replace(/[^A-Z0-9_+\-]/g, ''); change(() => { const q = p.pads[+t.dataset.netpin], old = q.net; q.net = v; if (old && old !== v) d.tracks.forEach(tr => { if (tr[6] === old && (near([tr[0], tr[1]], q.at) || near([tr[2], tr[3]], q.at))) tr[6] = v || old }) }, 'Net updated') }
  })
  document.addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.querySelector('dialog[open]')) return
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey
    if (mod && k === 'z') { e.preventDefault(); cmd(e.shiftKey ? 'redo' : 'undo') }
    else if (mod && k === 'y') { e.preventDefault(); cmd('redo') }
    else if (mod && k === 's') { e.preventDefault(); save().then(() => toast('Saved to this browser', 'save')) }
    else if (mod && k === 'c') { E.clip = [...E.sel]; if (E.clip.length) toast(`Copied ${E.clip.length} part(s)`, 'copy') }
    else if (mod && k === 'v') { if (E.clip?.length) duplicate(E.clip) }
    else if (mod && k === 'd') { e.preventDefault(); cmd('duplicate') }
    else if (mod && k === 'a') { e.preventDefault(); E.sel = new Set(d.parts.map(p => p.ref)); render() }
    else if (k === 'delete' || k === 'backspace') { e.preventDefault(); del() }
    else if (k === 'r' && !mod) cmd('rotate')
    else if (k === 'w') $('[data-tool=route]').click()
    else if (k === 'v' && !mod) $('[data-tool=select]').click()
    else if (k === 'escape') { E.route = null; E.sel.clear(); E.track = -1; render() }
    else if (k.startsWith('arrow') && E.sel.size) { e.preventDefault(); const s = E.grid || .1, [dx, dy] = { arrowleft: [-s, 0], arrowright: [s, 0], arrowup: [0, -s], arrowdown: [0, s] }[k]; change(() => [...E.sel].forEach(r => movePart(d.parts.find(p => p.ref === r), dx, dy)), 'Nudged') }
  })
  function compareRevisions() {
    if (!d.revisions.length) { toast('Save a revision first', 'info'); return }
    const opts = d.revisions.map((r, k) => `<option value="${k}">Rev ${r.n} · ${esc(r.note)}</option>`).join('')
    const dlg = document.createElement('dialog'); dlg.innerHTML = `<div class="modal" style="width:min(760px,calc(100vw - 24px))"><div class="modal-head"><h2 class="h-card">Compare revisions</h2><button class="btn btn-ghost btn-icon" data-x aria-label="Close">${icon('x')}</button></div><div class="modal-body"><div class="row"><select class="select" id="ra">${opts}</select><span>→</span><select class="select" id="rb"><option value="cur">Current design</option>${opts}</select></div><div id="rdiff" style="margin-top:16px"></div></div></div>`
    document.body.append(dlg); dlg.showModal(); dlg.addEventListener('close', () => dlg.remove()); dlg.querySelector('[data-x]').onclick = () => dlg.close()
    const run = () => {
      const A = d.revisions[+$('#ra', dlg).value].snap, B = $('#rb', dlg).value === 'cur' ? snapshot() : d.revisions[+$('#rb', dlg).value].snap
      const ma = new Map(A.parts.map(p => [p.ref, p])), mb = new Map(B.parts.map(p => [p.ref, p])), rows = []
      mb.forEach((p, r) => { const a = ma.get(r); if (!a) rows.push(['Added', r, p.value]); else { if (a.value !== p.value) rows.push(['Value', r, `${a.value} → ${p.value}`]); const dx = p.pads[0].at[0] - a.pads[0].at[0], dy = p.pads[0].at[1] - a.pads[0].at[1]; if (Math.hypot(dx, dy) > .01) rows.push(['Moved', r, `Δ ${fmtMM(dx)}, ${fmtMM(dy)} mm`]); const na = a.pads.map(q => q.net).join(), nb = p.pads.map(q => q.net).join(); if (na !== nb) rows.push(['Nets', r, `${na} → ${nb}`]) } })
      ma.forEach((p, r) => { if (!mb.has(r)) rows.push(['Removed', r, p.value]) })
      $('#rdiff', dlg).innerHTML = `<div class="row" style="margin-bottom:12px">${badge(`Parts ${A.parts.length} → ${B.parts.length}`, '', false)}${badge(`Tracks ${A.tracks.length} → ${B.tracks.length}`, '', false)}${badge(`Size ${A.size.join('×')} → ${B.size.join('×')} mm`, '', false)}</div>` + (rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Change</th><th>Ref</th><th>Detail</th></tr></thead><tbody>${rows.map(r => `<tr><td>${badge(r[0], r[0] === 'Removed' ? 'warn' : r[0] === 'Added' ? 'ok' : 'info', false)}</td><td class="num">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>` : '<p class="small muted">No component changes.</p>')
    }
    dlg.addEventListener('change', run); run()
  }
  registerCommands([['Add resistor', 0], ['Add LED', 4], ['Add header 1×2', 8]].map(([t, n]) => ({ title: t, sub: 'Place at board centre', ico: 'plus', run: () => addLib(n, d.size[0] / 2, d.size[1] / 2) })).concat([{ title: 'Save revision', sub: 'Snapshot this draft', ico: 'save', run: () => cmd('revision') }, { title: 'Export project JSON', sub: 'Backup this draft', ico: 'download', run: () => cmd('export') }, { title: 'Route mode', sub: 'Connect two pads (W)', ico: 'net', run: () => $('[data-tool=route]').click() }]))
  render(); setState('saved'); requestAnimationFrame(() => view.fit(false))
}
