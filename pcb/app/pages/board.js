import { $, $$, esc, icon, BASE, BOARDS, ALL, boardSVG, panZoom, dims, fmtMM, kindOf, kindColor, nets as netList, badge, favorites, touchRecent, prefs, store, saveFile, csvCell, toast, setTitle, registerCommands, supportsWebGL, loadValidation, logDownload, DEFAULT_LAYERS } from '../core.js'
import { mountDoc } from '../docview.js'
import { drawingSheet, KINDS, holeTable, SHEET } from '../blueprint.js'

const STEPS = ['Define the requirement and expected output', 'Identify components and pinouts', 'Draw the schematic', 'Match symbols to physical footprints', 'Review electrical rules', 'Confirm the outline and dimensions', 'Place parts and check orientation', 'Route each net', 'Inspect clearances and run DRC', 'Check component fit in 3D', 'Review dimensioned drawings', 'Inspect CAM exports and orientation', 'Compare with verified machine limits', 'Request staff review and supervised preparation', 'Check assembly and polarity', 'Record approved electrical measurements', 'Compare readings with expected results', 'Save the revision, observations and report']
const BP_TABS = [['overview', '01', 'Overview'], ['schematic', '02', 'Schematic'], ['placement', '03', 'Component Placement'], ['front', '04', 'Front Copper'], ['back', '05', 'Back Copper'], ['drill', '06', 'Drill Drawing'], ['assembly', '07', 'Assembly'], ['bom', '08', 'Bill of Materials'], ['validation', '09', 'Validation'], ['downloads', '10', 'Downloads']]

// Browser checks on the layout data (not a substitute for KiCad ERC/DRC)
function browserChecks(b) {
  const out = [], [w, h] = b.size
  for (const p of b.parts) p.pads.forEach(q => {
    const [x, y] = q.at
    if (!q.net) out.push(['warn', `${p.ref} pin ${q.pin} has no net`])
    if (x < 0 || x > w || y < 0 || y > h) out.push(['error', `${p.ref} pin ${q.pin} lies outside the board outline`])
    if (q.net && !b.tracks.some(t => t[6] === q.net && ((Math.abs(t[0] - x) < .01 && Math.abs(t[1] - y) < .01) || (Math.abs(t[2] - x) < .01 && Math.abs(t[3] - y) < .01)))) {
      const shared = b.parts.flatMap(o => o.pads).filter(o => o.net === q.net).length
      if (shared > 1) out.push(['warn', `${p.ref} pin ${q.pin} (${q.net}) has no track ending on its pad`])
    }
  })
  if (b.layers === 1 && b.tracks.some(t => t[5] === 'front')) out.push(['warn', 'Front-copper tracks present on a single-sided design'])
  return out
}
function minClearance(b) {
  // Smallest edge-to-edge gap between track segments of different nets on the same layer (mm)
  const seg = b.tracks.filter(t => Math.hypot(t[2] - t[0], t[3] - t[1]) > .001)
  const d2 = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy, t = l ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l)) : 0; return Math.hypot(px - ax - t * vx, py - ay - t * vy) }
  let best = Infinity
  for (let i = 0; i < seg.length; i++) for (let j = i + 1; j < seg.length; j++) {
    const a = seg[i], c = seg[j]; if (a[5] !== c[5] || a[6] === c[6]) continue
    const d = Math.min(d2(a[0], a[1], c[0], c[1], c[2], c[3]), d2(a[2], a[3], c[0], c[1], c[2], c[3]), d2(c[0], c[1], a[0], a[1], a[2], a[3]), d2(c[2], c[3], a[0], a[1], a[2], a[3])) - a[4] / 2 - c[4] / 2
    if (d < best) best = d
  }
  return best === Infinity ? null : Math.max(0, best)
}

export default async function board({ params, main }) {
  const i = Math.min(BOARDS.length - 1, Math.max(0, Number(params.get('id')) || 0)), b = BOARDS[i], m = ALL[i]
  setTitle(`${m.id} ${b.name}`); touchRecent(i)
  const validation = (await loadValidation())[b.slug]
  const P = prefs.get('ws', { left: 240, right: 320, drawer: 200, hideL: false, hideR: false, drawerOpen: innerHeight > 760, theme: 'paper' })
  const sheetParam = params.get('sheet')
  const S = {
    view: sheetParam === '0' ? 'schematic' : sheetParam === '1' ? 'blueprint' : params.get('view') === '3d' ? '3d' : 'layout',
    lmode: ['front', 'back', 'drill'].includes(params.get('view')) ? params.get('view') : 'assembly',
    layers: { ...DEFAULT_LAYERS }, sel: params.get('ref') || '', net: '', bpTab: sheetParam === '1' ? 'assembly' : 'overview', bpPage: 0, drawer: 'bom', q: '',
  }
  if (S.lmode === 'back') S.layers.front = false; if (S.lmode === 'front') S.layers.back = false
  const nets = netList(b), checks = browserChecks(b), clearance = minClearance(b), holes = holeTable(b)
  const minTrack = b.tracks.length ? Math.min(...b.tracks.map(t => t[4])) : null
  const partOf = r => b.parts.find(p => p.ref === r)

  main.innerHTML = `<div class="ws${P.hideL ? ' no-left' : ''}${P.hideR ? ' no-right' : ''}" id="ws" style="--left:${P.hideL ? 0 : P.left}px;--right:${P.hideR ? 0 : P.right}px;--drawer:${P.drawer}px">
    <div class="ws-top" role="toolbar" aria-label="Workspace toolbar">
      <button class="btn btn-ghost btn-icon btn-sm" id="tg-left" aria-pressed="${!P.hideL}" title="Toggle left panel ([)" aria-label="Toggle component panel">${icon('panelL')}</button>
      <div class="ws-title"><span class="num">${m.id}</span><h1 title="${esc(b.name)}">${esc(b.name)}</h1></div>
      <span class="badge num opt-wide" title="Revision">Rev ${m.cat.key === 'advanced' ? '0.1' : 'A'}</span><span class="badge num opt-wide">${dims(b)}</span><span class="hide-sm">${badge(m.validation.label, m.validation.tone)}</span>
      <span class="vsep"></span>
      <div class="seg" role="tablist" aria-label="Workspace view" id="view-tabs">${[['layout', 'Layout'], ['schematic', 'Schematic'], ['blueprint', 'Blueprint'], ['3d', '3D'], ['compare', 'Compare']].map(([k, t]) => `<button role="tab" data-view="${k}" aria-selected="${S.view === k}">${t}</button>`).join('')}</div>
      <span class="spacer"></span>
      <button class="btn btn-ghost btn-icon btn-sm" id="fav" aria-pressed="${favorites.has(i)}" title="Favorite" aria-label="Favorite this board">${icon('star')}</button>
      <details class="dl-menu" style="position:relative"><summary class="btn btn-sm">${icon('download')}<span>Download</span></summary><div class="card" style="position:absolute;right:0;top:calc(100% + 6px);z-index:20;min-width:240px;padding:6px;display:grid;gap:2px;box-shadow:var(--shadow-3)">
        <a class="btn btn-ghost btn-sm" style="justify-content:flex-start" download="${b.slug}-schematic.pdf" href="${m.files.schematicPdf}" data-log="${esc(b.name)} schematic PDF">Original schematic PDF</a>
        <a class="btn btn-ghost btn-sm" style="justify-content:flex-start" download="${b.slug}-layout.pdf" href="${m.files.blueprintPdf}" data-log="${esc(b.name)} layout PDF">Original layout PDF</a>
        <a class="btn btn-ghost btn-sm" style="justify-content:flex-start" href="${m.files.kicad}" ${m.files.kicadLocal ? 'download' : 'target="_blank" rel="noopener"'} data-log="${esc(b.name)} KiCad">${m.files.kicadLocal ? 'KiCad package · ZIP' : 'KiCad source ↗'}</a>
        <button class="btn btn-ghost btn-sm" style="justify-content:flex-start" data-act="bom">BOM · CSV</button><button class="btn btn-ghost btn-sm" style="justify-content:flex-start" data-act="svg">Current layout view · SVG</button><button class="btn btn-ghost btn-sm" style="justify-content:flex-start" data-act="print">Print current view</button></div></details>
      <a class="btn btn-sm" href="${BASE}designer?template=${i}" aria-label="Customize a copy of this board" title="Customize a copy">${icon('board')}<span>Customize</span></a>
      <button class="btn btn-ghost btn-icon btn-sm" id="present" title="Presentation mode (P)" aria-label="Presentation mode">${icon('eye')}</button>
      <button class="btn btn-ghost btn-icon btn-sm" id="fullscreen" title="Fullscreen (F)" aria-label="Fullscreen">${icon('max')}</button>
      <button class="btn btn-ghost btn-icon btn-sm" id="tg-right" aria-pressed="${!P.hideR}" title="Toggle inspector (])" aria-label="Toggle inspector">${icon('panelR')}</button>
    </div>
    <aside class="ws-side ws-left" aria-label="Components, layers and nets" id="left"></aside>
    <section class="ws-center" aria-label="Engineering canvas"><div id="viewbar" class="ws-viewbar"></div><div class="canvas-wrap" id="canvas"></div>
      <div class="resizer" data-side="left" style="left:-4px" role="separator" aria-orientation="vertical" aria-label="Resize left panel"></div><div class="resizer" data-side="right" style="right:-4px" role="separator" aria-orientation="vertical" aria-label="Resize inspector"></div></section>
    <aside class="ws-side ws-right" aria-label="Inspector" id="right"></aside>
    <div class="ws-mobile-sheet" id="msheet"><div class="sheet-handle"></div><div class="seg" style="margin:8px 12px" role="tablist" id="mtabs">${['Inspect', 'Parts', 'Layers', 'Nets'].map((t, n) => `<button role="tab" data-m="${n}" aria-selected="${n === 0}">${t}</button>`).join('')}</div><div id="mbody" style="padding:0 0 8px"></div></div>
    <div class="ws-drawer${P.drawerOpen ? '' : ' collapsed'}" id="drawer"><div class="tabs"><div role="tablist" aria-label="Reports" style="display:contents">${[['bom', 'BOM', b.parts.length], ['erc', 'ERC', null], ['drc', 'DRC', null], ['warnings', 'Warnings', checks.length], ['history', 'Design history', null], ['checklist', 'Checklist', null], ['bench', 'Bench test', null]].map(([k, t, n]) => `<button role="tab" data-d="${k}" aria-selected="${S.drawer === k}">${t}${n != null ? `<span class="count">${n}</span>` : ''}</button>`).join('')}</div><span class="spacer"></span><button class="btn btn-ghost btn-icon btn-sm" id="tg-drawer" aria-label="Toggle report drawer" title="Toggle drawer (B)">${icon('panelB')}</button></div><div class="drawer-body" id="dbody"></div></div>
  </div>`
  const ws = $('#ws'), canvas = $('#canvas')

  /* ---------- Left panel ---------- */
  const kinds = [...new Set(b.parts.map(kindOf))]
  const leftHTML = () => `<div class="ws-section"><label class="sr-only" for="part-q">Search components</label><input class="input input-sm" id="part-q" type="search" placeholder="Search parts, values, nets…" value="${esc(S.q)}" style="width:100%"></div>
    <div class="ws-section"><h2>Components <span class="num">${b.parts.length}</span></h2><ul class="tree" aria-label="Components">${kinds.map(k => `<li class="label" style="padding:8px 8px 4px;display:flex;gap:6px;align-items:center"><i class="swatch" style="width:8px;height:8px;border-radius:2px;background:${kindColor(k)}"></i>${k}</li>${b.parts.filter(p => kindOf(p) === k && (!S.q || (p.ref + ' ' + p.value + ' ' + p.pads.map(q => q.net).join(' ')).toLowerCase().includes(S.q.toLowerCase()))).map(p => `<li><button data-ref="${p.ref}" aria-pressed="${S.sel === p.ref}"><span class="ref">${p.ref}</span><span class="val">${esc(p.value)}</span></button></li>`).join('')}`).join('')}</ul></div>
    <div class="ws-section"><h2>Layers</h2>${[['outline', 'Board outline', '#7FC3AE'], ['front', 'Front copper · F.Cu', 'var(--pcb-front)'], ['back', 'Back copper · B.Cu', 'var(--pcb-back)'], ['pads', 'Pads', 'var(--pcb-pad)'], ['drill', 'Drill holes', '#64748B'], ['parts', 'Component envelopes', '#94A3B8'], ['labels', 'Reference labels', '#E2E8F0']].map(([k, t, c]) => `<div class="layer-row"><i class="swatch" style="background:${c}"></i><label for="ly-${k}">${t}</label><button class="eye" id="ly-${k}" data-layer="${k}" aria-pressed="${S.layers[k]}" aria-label="Show ${t}">${icon('eye')}</button></div>`).join('')}${b.layers === 1 ? '<p class="xs muted" style="margin-top:6px">Single-sided: copper on the back layer only.</p>' : ''}</div>
    <div class="ws-section"><h2>Netlist <span class="num">${nets.length}</span></h2><ul class="tree">${nets.map(n => `<li><button data-net="${esc(n)}" aria-pressed="${S.net === n}"><span class="ref" style="min-width:auto">${esc(n)}</span><span class="val" style="text-align:right">${b.parts.flatMap(p => p.pads.filter(q => q.net === n).map(() => 1)).length} pads</span></button></li>`).join('')}</ul></div>`

  /* ---------- Inspector ---------- */
  const inspectorHTML = () => {
    const p = partOf(S.sel)
    if (!p) return `<div class="ws-section"><h2>Board</h2><p class="small">${esc(b.summary || b.goal)}</p></div>
      <div class="ws-section"><h2>Properties</h2><dl class="kv"><dt>Identifier</dt><dd>${m.id}</dd><dt>Category</dt><dd>${m.cat.label}</dd><dt>Difficulty</dt><dd>${m.difficulty}</dd><dt>Outline</dt><dd>${dims(b)}</dd><dt>Copper layers</dt><dd>${b.layers}</dd><dt>Components</dt><dd>${b.parts.length}</dd><dt>Nets</dt><dd>${nets.length}</dd><dt>Track segments</dt><dd>${b.tracks.length}</dd><dt>Min track width</dt><dd>${minTrack ?? '—'} mm</dd><dt>Min clearance*</dt><dd>${clearance == null ? '—' : fmtMM(clearance) + ' mm'}</dd><dt>Holes</dt><dd>${holes.reduce((a, h) => a + h.n, 0)} · ${holes.map(h => 'Ø' + h.d).join(' ')}</dd></dl><p class="xs muted" style="margin-top:8px">*Track-to-track, different nets, same layer. Computed in the browser.</p></div>
      ${b.layout ? `<div class="ws-section"><h2>Connections</h2><p class="small">${esc(b.layout)}</p></div>` : ''}
      ${b.test ? `<div class="ws-section"><h2>Expected bench result</h2><p class="small">${esc(b.test)}</p></div>` : ''}
      <div class="ws-section"><h2>Documentation</h2><div class="stack" style="gap:6px"><a href="${m.files.schematicPdf}" target="_blank" rel="noopener">Original schematic PDF ↗</a><a href="${m.files.blueprintPdf}" target="_blank" rel="noopener">Original layout PDF ↗</a>${m.files.lesson ? `<a href="${m.files.lesson}" target="_blank" rel="noopener">Lesson PDF ↗</a>` : ''}<a href="${m.files.kicad}" ${m.files.kicadLocal ? 'download' : 'target="_blank" rel="noopener"'}>${m.files.kicadLocal ? 'KiCad package (ZIP)' : 'KiCad source ↗'}</a></div></div>
      <div class="ws-section"><p class="xs muted">Select a component on the canvas, in the schematic or in the list to inspect it.</p></div>`
    const k = kindOf(p), [x, y, w, h] = p.box
    const others = n => b.parts.flatMap(o => o.pads.filter(q => q.net === n && o !== p).map(q => o.ref + '.' + q.pin))
    return `<div class="ws-section"><div class="row" style="justify-content:space-between"><span class="badge" style="color:${kindColor(k)}"><i class="dot"></i>${k}</span><button class="btn btn-ghost btn-sm" data-act="clear">Clear</button></div>
      <div class="insp-title" style="margin:10px 0 4px"><b>${p.ref}</b><span class="muted">${esc(p.value)}</span></div><p class="small">${esc(p.role)}</p></div>
      <div class="ws-section"><h2>Properties</h2><dl class="kv"><dt>Footprint</dt><dd>${esc(p.footprint)}</dd><dt>Side</dt><dd>${p.side || 'front'}</dd><dt>Centre (X, Y)</dt><dd>${fmtMM(x + w / 2)}, ${fmtMM(y + h / 2)} mm</dd><dt>Envelope</dt><dd>${fmtMM(w)} × ${fmtMM(h)} mm</dd><dt>Pads</dt><dd>${p.pads.length}</dd></dl></div>
      <div class="ws-section"><h2>Pin connections</h2><div class="pin-list">${p.pads.map((q, j) => `<button data-pin-net="${esc(q.net)}" aria-pressed="${S.net && S.net === q.net}"><span class="num">Pin ${esc(q.pin)}${q.name && q.name !== q.pin ? ' ' + esc(q.name) : ''}</span><span class="net-pill">${esc(q.net || 'open')}</span><span class="xs muted">${others(q.net).slice(0, 3).join(', ') || '—'}</span></button>`).join('')}</div></div>
      <div class="ws-section"><h2>Electrical explanation</h2><p class="small">${esc(p.ref)} connects ${p.pads.map(q => `<b>${esc(q.net || 'nothing')}</b>`).join(' and ')}. ${esc(explain(k))}</p></div>
      <div class="ws-section"><h2>Related documentation</h2><div class="stack" style="gap:6px"><button class="btn btn-sm" data-goto="schematic">Locate in schematic</button><button class="btn btn-sm" data-goto="3d">Show in 3D</button><a class="small" href="${m.files.schematicPdf}" target="_blank" rel="noopener">Schematic PDF ↗</a></div></div>`
  }
  const explain = k => ({ Resistor: 'Ohm’s law sets the current through it: I = V / R. The voltage across it is the difference between its two nets.', Capacitor: 'It blocks DC and passes changing signals. Its reactance falls as frequency rises: Xc = 1 / (2πfC).', LED: 'Current flows from anode to cathode and emits light. A series resistor must limit the current.', Diode: 'It conducts when the anode is roughly 0.6–0.7 V above the cathode for silicon, and blocks reverse voltage.', Transistor: 'A small base current controls a larger collector–emitter current.', MOSFET: 'The gate voltage controls the drain–source channel. The gate draws almost no DC current.', Connector: 'It brings external supplies, signals or instruments onto the board. Check the pin order before you connect.', Switch: 'It opens or closes a path. Pull-up or pull-down resistors define the open state.', Potentiometer: 'An adjustable divider. The wiper voltage varies between the two end nets.', 'Integrated circuit': 'Check the datasheet pinout. Supply and ground pins need decoupling.' }[k] || 'Review the datasheet for its electrical limits.')

  /* ---------- Drawer ---------- */
  const drawerHTML = () => {
    const d = S.drawer
    if (d === 'bom') { const groups = new Map(); b.parts.forEach(p => { const key = p.value + '|' + p.footprint; groups.set(key, [...(groups.get(key) || []), p]) }); return `<table class="data"><thead><tr><th>Qty</th><th>References</th><th>Value</th><th>Type</th><th>Footprint</th></tr></thead><tbody>${[...groups.values()].map(ps => `<tr data-ref="${ps[0].ref}" data-on="${ps.some(p => p.ref === S.sel)}" style="cursor:pointer"><td class="num">${ps.length}</td><td class="num"><b>${ps.map(p => p.ref).join(', ')}</b></td><td>${esc(ps[0].value)}</td><td>${kindOf(ps[0])}</td><td class="num">${esc(ps[0].footprint)}</td></tr>`).join('')}</tbody></table>` }
    if (d === 'erc' || d === 'drc') {
      if (validation) { const r = validation[d]; const rows = d === 'erc' ? [['Errors', r.errors], ['Warnings', r.warnings]] : [['DRC violations', r.violations], ['Unconnected pads', r.unconnected], ['Footprint errors', r.footprint_errors]]; return `<div style="padding:14px" class="stack"><div class="row">${badge('From bundled KiCad report', 'ok')}<span class="small muted">${esc(validation.tool)} · ${d === 'erc' ? 'erc.txt' : 'full-drc.txt'}</span></div><div class="row" style="gap:24px">${rows.map(([t, n]) => `<div><b style="font-size:24px">${n}</b><div class="xs muted">${t}</div></div>`).join('')}</div><p class="xs muted">Ignored checks in the report: ${r.ignored.map(esc).join(' · ')}</p><p class="xs muted">${esc(validation.note)}</p></div>` }
      return `<div style="padding:14px" class="stack"><div class="notice notice-info">${icon('info')}<div><strong>No KiCad ${d.toUpperCase()} report is bundled for this curriculum board.</strong> Open the KiCad source and run ${d === 'erc' ? 'Inspect → Electrical Rules Checker' : 'Inspect → Design Rules Checker'}. The browser checks below review the layout data only.</div></div><dl class="kv" style="max-width:420px"><dt>Pads checked</dt><dd>${b.parts.reduce((a, p) => a + p.pads.length, 0)}</dd><dt>Browser findings</dt><dd>${checks.length}</dd>${d === 'drc' ? `<dt>Min track width</dt><dd>${minTrack ?? '—'} mm</dd><dt>Min track clearance</dt><dd>${clearance == null ? '—' : fmtMM(clearance) + ' mm'}</dd>` : ''}</dl></div>`
    }
    if (d === 'warnings') return checks.length ? `<table class="data"><thead><tr><th>Severity</th><th>Finding</th></tr></thead><tbody>${checks.map(([s, t]) => `<tr><td>${badge(s, s === 'error' ? 'warn' : '')}</td><td>${esc(t)}</td></tr>`).join('')}</tbody></table>` : `<div style="padding:14px" class="row">${badge('No browser findings', 'ok')}<span class="small muted">Every connected pad has a track ending on it and all pads lie inside the outline. Run full ERC and DRC in KiCad before fabrication.</span></div>`
    if (d === 'history') return `<table class="data"><thead><tr><th>Revision</th><th>Event</th><th>Source</th></tr></thead><tbody>${m.cat.key === 'advanced' ? `<tr><td class="num">0.1</td><td>Routed two-layer layout with ERC/DRC reports</td><td>KiCad title block · bundled package</td></tr>` : `<tr><td class="num">A</td><td>Curriculum study layout published</td><td>semiconductor-pcb-lab viewer data</td></tr>`}<tr><td class="num">—</td><td>Original schematic and layout PDFs added (PR #3)</td><td>fau-semi-lab repository</td></tr><tr><td class="num">—</td><td>Vector previews generated from the original PDFs</td><td>scripts/pcb/build_assets.py</td></tr></tbody></table><p class="xs muted" style="padding:10px 14px">Your own edits live in PCB Studio drafts, with revision comparison.</p>`
    if (d === 'checklist') { const done = STEPS.filter((_, k) => localStorage['step' + i + '-' + k]).length; return `<div style="padding:12px 14px"><div class="row" style="margin-bottom:10px"><b class="small">${done} / ${STEPS.length} steps</b><div class="progress" style="flex:1;max-width:320px"><i style="width:${done / STEPS.length * 100}%"></i></div></div><div style="columns:2 320px;column-gap:24px">${STEPS.map((s, k) => `<label class="check" style="break-inside:avoid"><input type="checkbox" data-step="${k}"${localStorage['step' + i + '-' + k] ? ' checked' : ''}><span>${k + 1}. ${s}</span></label>`).join('')}</div></div>` }
    if (d === 'bench') return `<div style="padding:14px;max-width:80ch" class="stack" style="gap:10px">${b.layout ? `<p class="small"><b>Connections.</b> ${esc(b.layout)}</p>` : ''}${b.test ? `<p class="small"><b>Expected bench result.</b> ${esc(b.test)}</p>` : ''}<p class="xs muted">Record measurements only under supervised, approved laboratory procedures.</p></div>`
  }

  /* ---------- Canvas views ---------- */
  let pz = null, doc = null, v3 = null, measure = null
  const destroy3D = () => { v3?.destroy(); v3 = null }
  const viewbar = $('#viewbar')
  async function drawCanvas(keepView = false) {
    if (S.view !== '3d') destroy3D()
    canvas.className = 'canvas-wrap' + (['schematic', 'blueprint'].includes(S.view) ? (P.theme === 'blueprint' ? ' theme-blueprint' : ' paper') : '')
    if (S.view === 'layout') {
      viewbar.innerHTML = `<div class="seg" role="group" aria-label="Layout mode">${[['assembly', 'Assembly'], ['front', 'Front copper'], ['back', 'Back · mirrored'], ['drill', 'Drill']].map(([k, t]) => `<button data-lmode="${k}" aria-pressed="${S.lmode === k}">${t}</button>`).join('')}</div><span class="spacer"></span><span class="xs muted">Coral front · blue back · yellow selected net</span>`
      const prev = keepView && pz ? { ...pz.st } : null
      canvas.innerHTML = `<div class="pz"><div class="pz-content"></div></div><div class="canvas-hud" id="hud"></div><div class="zoom-ui"><button class="btn btn-icon btn-sm" data-z="in" aria-label="Zoom in">${icon('zoomin')}</button><button class="btn btn-icon btn-sm" data-z="out" aria-label="Zoom out">${icon('zoomout')}</button><button class="btn btn-icon btn-sm" data-z="fit" aria-label="Fit to screen">${icon('fit')}</button></div>`
      const host = canvas.firstElementChild, content = host.firstElementChild, [w, h] = b.size, px = 12
      const lay = { ...S.layers }; if (S.lmode === 'drill') Object.assign(lay, { front: false, back: false, pads: false, parts: false })
      content.style.width = (w + 6) * px + 'px'; content.style.height = (h + 6) * px + 'px'
      content.innerHTML = boardSVG(b, { sel: S.sel, net: S.net, layers: lay, mirror: S.lmode === 'back', attrs: `width="${(w + 6) * px}" height="${(h + 6) * px}"` })
      pz = panZoom(host, content, { min: .05, max: 20, onChange: st => $('#hud') && ($('#hud').textContent = `${Math.round(st.k * 100)}% · ${S.lmode === 'back' ? 'viewed from bottom' : 'viewed from top'} · ${dims(b)}`) })
      if (prev) { Object.assign(pz.st, prev); pz._userMoved = true; content.style.transform = `translate(${prev.x}px,${prev.y}px) scale(${prev.k})`; $('#hud').textContent = `${Math.round(prev.k * 100)}%` } else requestAnimationFrame(() => pz.fit(false))
      host.addEventListener('pointermove', e => { const svg = content.querySelector('svg'), pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); let x = pt.x; if (S.lmode === 'back') x = w - x; if ($('#hud') && x >= -3 && pt.y >= -3) $('#hud').textContent = `X ${fmtMM(x)}  Y ${fmtMM(pt.y)} mm · ${Math.round(pz.st.k * 100)}%` })
    } else if (S.view === 'schematic') {
      viewbar.innerHTML = `<label class="sr-only" for="sch-q">Search schematic</label><input class="input input-sm" id="sch-q" type="search" placeholder="Find ref or net, e.g. R1, GND" style="width:220px"><button class="btn btn-sm" data-z="fit">Fit page</button><button class="btn btn-sm" data-z="width">Fit width</button><span class="spacer"></span>${themeSeg()}<a class="btn btn-sm" href="${m.files.schematicPdf}" download="${b.slug}-schematic.pdf" data-log="${esc(b.name)} schematic PDF">${icon('download')}PDF</a><a class="btn btn-sm" href="${m.files.kicad}" ${m.files.kicadLocal ? 'download' : 'target="_blank" rel="noopener"'}>KiCad</a><span class="provenance original">${icon('check')}Original KiCad PDF · vector</span>`
      canvas.innerHTML = '<div class="skeleton" style="position:absolute;inset:16px"></div>'
      try { doc = await mountDoc(canvas, { i, sheet: 0, onPick: r => select(r, 'schematic') }); canvas.insertAdjacentHTML('beforeend', zoomUI()); applySchHighlight(true) }
      catch { canvas.innerHTML = `<iframe title="Schematic PDF" src="${m.files.schematicPdf}" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>` }
    } else if (S.view === 'blueprint') await drawBlueprint()
    else if (S.view === '3d') {
      viewbar.innerHTML = `<div class="seg" role="group" aria-label="Camera">${['iso', 'top', 'bottom', 'front', 'rear'].map(v => `<button data-cam="${v}">${{ iso: 'Isometric', top: 'Top', bottom: 'Bottom', front: 'Front', rear: 'Rear' }[v]}</button>`).join('')}</div>
        <div class="seg" role="group" aria-label="3D options">${[['explode', 'Explode'], ['transparent', 'Transparent'], ['copper', 'Copper', true], ['drill', 'Drills'], ['labels', 'Labels', true], ['isolate', 'Isolate'], ['rotate', 'Auto-rotate']].map(([k, t, on]) => `<button data-o3="${k}" aria-pressed="${!!on}">${t}</button>`).join('')}</div><span class="spacer"></span><button class="btn btn-sm" data-act="shot">${icon('camera')}Screenshot</button>`
      if (!supportsWebGL()) { canvas.innerHTML = `<div class="pz" style="display:grid;place-items:center;padding:24px">${boardSVG(b, { sel: S.sel, net: S.net })}</div><div class="canvas-hud">WebGL unavailable · 2D fallback</div>`; return }
      canvas.innerHTML = '<div class="v3-loading">Loading 3D assembly…</div><div class="canvas-hud">Outline, drills, copper and pads from layout · simplified component bodies</div>'
      const { create3D } = await import('../viewer3d.js'); if (S.view !== '3d') return
      canvas.querySelector('.v3-loading').remove()
      v3 = create3D(canvas, b, { onSelect: (r, n) => { if (n) { S.net = n } select(r || '', '3d') } })
      v3.select(S.sel, false); v3.highlightNet(S.net)
    } else if (S.view === 'compare') {
      viewbar.innerHTML = `<span class="small muted">Schematic and layout side by side. Selecting a part in either highlights it in both.</span>`
      canvas.innerHTML = `<div class="split-compare"><div class="paper" id="cmp-a" style="background:#EEF1F4"></div><div id="cmp-b"></div></div>`
      doc = await mountDoc($('#cmp-a'), { i, sheet: 0, onPick: r => select(r, 'compare') })
      drawCompareBoard(); applySchHighlight(false)
    }
  }
  const zoomUI = () => `<div class="zoom-ui"><button class="btn btn-icon btn-sm" data-z="in" aria-label="Zoom in">${icon('zoomin')}</button><button class="btn btn-icon btn-sm" data-z="out" aria-label="Zoom out">${icon('zoomout')}</button><button class="btn btn-icon btn-sm" data-z="fit" aria-label="Fit to screen">${icon('fit')}</button></div>`
  const themeSeg = () => `<div class="seg" role="group" aria-label="Drawing theme"><button data-theme-d="paper" aria-pressed="${P.theme !== 'blueprint'}">Engineering Paper</button><button data-theme-d="blueprint" aria-pressed="${P.theme === 'blueprint'}">Blueprint</button></div>`
  const drawCompareBoard = () => { const el = $('#cmp-b'); if (el) el.innerHTML = `<div style="position:absolute;inset:0;padding:12px;display:grid;place-items:center">${boardSVG(b, { sel: S.sel, net: S.net, attrs: 'style="width:100%;height:100%"' })}</div>` }
  const applySchHighlight = focus => { if (!doc) return; const p = partOf(S.sel); doc.highlight({ refs: S.sel ? [S.sel] : [], nets: S.net ? [S.net] : p ? p.pads.map(q => q.net).filter(Boolean) : [] }, focus) }

  async function drawBlueprint() {
    const tabs = `<div class="bp-tabs" role="tablist" aria-label="Blueprint sheets">${BP_TABS.map(([k, n, t]) => `<button role="tab" data-bp="${k}" aria-selected="${S.bpTab === k}"><span class="num">${n}</span>${t}</button>`).join('')}</div>`
    viewbar.innerHTML = ''; viewbar.style.padding = '0'
    const k = S.bpTab, generated = KINDS[k], original = k === 'schematic' || k === 'assembly'
    let tools = `<div class="ws-viewbar">${original || generated ? themeSeg() : ''}`
    if (generated) tools += `<button class="btn btn-sm" data-act="measure" aria-pressed="${!!measure}">${icon('ruler')}Measure</button><span class="provenance generated">Generated from layout data · mm</span>`
    if (original) tools += `<span class="provenance original">Original KiCad PDF · vector</span>`
    tools += `<span class="spacer"></span>`
    if (k === 'assembly') { const pages = (await (await import('../docview.js')).loadIndex(i)).sheets[1].pages.length; if (pages > 1) tools += `<div class="seg" role="group" aria-label="PDF page">${[...Array(pages)].map((_, n) => `<button data-page="${n}" aria-pressed="${S.bpPage === n}">Page ${n + 1}</button>`).join('')}</div>` }
    if (generated) tools += `<button class="btn btn-sm" data-act="sheet-svg">${icon('download')}SVG</button>`
    if (original) tools += `<a class="btn btn-sm" download href="${k === 'schematic' ? m.files.schematicPdf : m.files.blueprintPdf}" data-log="${esc(b.name)} ${k} PDF">${icon('download')}PDF</a>`
    tools += '</div>'
    $('#viewbar').innerHTML = tabs + tools
    canvas.className = 'canvas-wrap ' + (P.theme === 'blueprint' ? 'theme-blueprint' : 'paper')
    measure = measure && generated ? measure : null
    if (generated) {
      const sh = drawingSheet(i, k, P.theme)
      canvas.innerHTML = `<div class="pz"><div class="pz-content"><div class="doc-page drawing-sheet" style="width:${SHEET.w * 4}px;height:${SHEET.h * 4}px">${sh.svg}<svg class="measure-layer" viewBox="0 0 ${SHEET.w} ${SHEET.h}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></svg></div></div></div><div class="canvas-hud" id="hud">${sh.did}</div>${zoomUI()}`
      const host = canvas.firstElementChild; pz = panZoom(host, host.firstElementChild, { min: .1, max: 16 }); requestAnimationFrame(() => pz.fit(false))
      host.addEventListener('click', e => {
        if (!measure) return
        const svg = host.querySelector('.measure-layer'), pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), [bx, by] = sh.toBoard(pt.x, pt.y)
        measure.push([pt.x, pt.y, bx, by]); if (measure.length > 2) measure = [measure.at(-1)]
        let g = measure.map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#E11D48"/>`).join('')
        if (measure.length === 2) { const [a, c] = measure, d = Math.hypot(c[2] - a[2], c[3] - a[3]); g += `<path d="M${a[0]} ${a[1]}L${c[0]} ${c[1]}" stroke="#E11D48" stroke-width=".35"/><text x="${(a[0] + c[0]) / 2 + 1}" y="${(a[1] + c[1]) / 2 - 1}" font-size="3.4" fill="#E11D48" font-weight="700">${d.toFixed(2)} mm</text>`; $('#hud').textContent = `Distance ${d.toFixed(2)} mm · ΔX ${Math.abs(c[2] - a[2]).toFixed(2)} · ΔY ${Math.abs(c[3] - a[3]).toFixed(2)} mm (board coordinates)` }
        else $('#hud').textContent = `Point at X ${bx.toFixed(2)}, Y ${by.toFixed(2)} mm. Click a second point.`
        svg.innerHTML = g
      })
    } else if (original) {
      canvas.innerHTML = '<div class="skeleton" style="position:absolute;inset:16px"></div>'
      try { doc = await mountDoc(canvas, { i, sheet: k === 'schematic' ? 0 : 1, page: S.bpPage, onPick: r => select(r, 'blueprint'), interactive: k === 'schematic' }); canvas.insertAdjacentHTML('beforeend', zoomUI()); if (k === 'schematic') applySchHighlight(false) }
      catch { canvas.innerHTML = `<iframe title="PDF" src="${k === 'schematic' ? m.files.schematicPdf : m.files.blueprintPdf}" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>` }
    } else {
      canvas.className = 'canvas-wrap'; canvas.style.background = 'var(--surface)'
      const html = k === 'bom' ? `<div style="padding:20px">${drawerHTMLFor('bom')}</div>`
        : k === 'validation' ? `<div style="padding:24px;max-width:860px" class="stack"><h2 class="h-card">Validation</h2><div class="row">${badge(m.validation.label, m.validation.tone)}</div><p class="small">${esc(m.validation.detail)}</p>${validation ? `<dl class="kv" style="max-width:420px"><dt>Tool</dt><dd>${esc(validation.tool)}</dd><dt>ERC errors / warnings</dt><dd>${validation.erc.errors} / ${validation.erc.warnings}</dd><dt>DRC violations</dt><dd>${validation.drc.violations}</dd><dt>Unconnected pads</dt><dd>${validation.drc.unconnected}</dd><dt>Footprint errors</dt><dd>${validation.drc.footprint_errors}</dd></dl><p class="xs muted">Ignored DRC checks: ${validation.drc.ignored.map(esc).join(' · ')}</p>` : ''}<h3 class="small" style="margin-top:8px">Browser checks on layout data</h3>${drawerHTMLFor('warnings')}<div class="notice notice-warn">${icon('alert')}<div><strong>Generated sheets are study drawings.</strong> Fabricate only from validated KiCad outputs after staff review. Generated sheets carry a GENERATED tag, and original KiCad PDFs carry an ORIGINAL tag.</div></div></div>`
          : `<div style="padding:24px;max-width:860px" class="stack"><h2 class="h-card">Downloads</h2><div class="table-wrap"><table class="data"><thead><tr><th>File</th><th>Type</th><th>Provenance</th><th></th></tr></thead><tbody>
            <tr><td>Schematic</td><td>PDF</td><td>${badge('Original KiCad', 'ok', false)}</td><td><a class="btn btn-sm" download="${b.slug}-schematic.pdf" href="${m.files.schematicPdf}" data-log="${esc(b.name)} schematic PDF">Download</a></td></tr>
            <tr><td>Layout / blueprint</td><td>PDF</td><td>${badge('Original', 'ok', false)}</td><td><a class="btn btn-sm" download="${b.slug}-layout.pdf" href="${m.files.blueprintPdf}" data-log="${esc(b.name)} layout PDF">Download</a></td></tr>
            <tr><td>KiCad project</td><td>${m.files.kicadLocal ? 'ZIP' : 'External'}</td><td>${badge(m.files.kicadLocal ? 'Bundled package' : 'Curriculum repository', m.files.kicadLocal ? 'ok' : 'info', false)}</td><td><a class="btn btn-sm" href="${m.files.kicad}" ${m.files.kicadLocal ? 'download' : 'target="_blank" rel="noopener"'} data-log="${esc(b.name)} KiCad">${m.files.kicadLocal ? 'Download' : 'Open ↗'}</a></td></tr>
            ${Object.entries(KINDS).map(([kk, t]) => `<tr><td>${t}</td><td>SVG</td><td>${badge('Generated', 'info', false)}</td><td><button class="btn btn-sm" data-sheet-dl="${kk}">Download</button></td></tr>`).join('')}
            <tr><td>Bill of materials</td><td>CSV</td><td>${badge('From layout data', 'info', false)}</td><td><button class="btn btn-sm" data-act="bom">Download</button></td></tr></tbody></table></div></div>`
      canvas.innerHTML = `<div style="position:absolute;inset:0;overflow:auto">${html}</div>`
    }
    if (!(k === 'bom' || k === 'validation' || k === 'downloads')) canvas.style.background = ''
  }
  const drawerHTMLFor = d => { const keep = S.drawer; S.drawer = d; const h = drawerHTML(); S.drawer = keep; return `<div class="table-wrap">${h}</div>` }

  /* ---------- Rendering helpers ---------- */
  const renderPanels = () => {
    $('#left').innerHTML = leftHTML(); $('#right').innerHTML = inspectorHTML(); $('#dbody').innerHTML = drawerHTML(); renderMobile()
  }
  let mtab = 0
  const renderMobile = () => { $$('#mtabs button').forEach(x => x.setAttribute('aria-selected', +x.dataset.m === mtab)); const tmp = document.createElement('div'); tmp.innerHTML = mtab === 0 ? inspectorHTML() : leftHTML(); const secs = $$('.ws-section', tmp); $('#mbody').innerHTML = mtab === 0 ? inspectorHTML() : (secs[mtab]?.outerHTML || '') }
  const refreshCanvasSelection = () => {
    if (S.view === 'layout') drawCanvas(true)
    else if (S.view === 'schematic' || (S.view === 'blueprint' && S.bpTab === 'schematic')) applySchHighlight(true)
    else if (S.view === '3d' && v3) { v3.select(S.sel, $('[data-o3=isolate]')?.getAttribute('aria-pressed') === 'true'); v3.highlightNet(S.net) }
    else if (S.view === 'compare') { drawCompareBoard(); applySchHighlight(true) }
  }
  function select(ref, from) {
    S.sel = ref; if (!ref) S.net = ''
    renderPanels(); refreshCanvasSelection()
    if (ref && from !== 'left') $(`#left [data-ref="${ref}"]`)?.scrollIntoView({ block: 'nearest' })
    if (ref && matchMedia('(max-width:1023px)').matches && from !== 'list') { mtab = 0; renderMobile() }
  }
  const setNet = n => { S.net = S.net === n ? '' : n; renderPanels(); refreshCanvasSelection() }
  const savePrefs = () => prefs.set('ws', P)
  const applyLayout = () => { ws.classList.toggle('no-left', P.hideL); ws.classList.toggle('no-right', P.hideR); ws.style.setProperty('--left', (P.hideL ? 0 : P.left) + 'px'); ws.style.setProperty('--right', (P.hideR ? 0 : P.right) + 'px'); $('#tg-left').setAttribute('aria-pressed', !P.hideL); $('#tg-right').setAttribute('aria-pressed', !P.hideR); savePrefs(); setTimeout(() => pz?._userMoved || pz?.fit(true), 260) }
  const setView = v => { S.view = v; $$('#view-tabs button').forEach(x => x.setAttribute('aria-selected', x.dataset.view === v)); viewbar.style.padding = ''; const u = new URL(location); u.searchParams.delete('sheet'); u.searchParams.delete('view'); if (v === 'schematic') u.searchParams.set('sheet', '0'); if (v === 'blueprint') u.searchParams.set('sheet', '1'); if (v === '3d') u.searchParams.set('view', '3d'); history.replaceState(null, '', u); drawCanvas() }

  /* ---------- Events ---------- */
  main.addEventListener('click', async e => {
    const t = e.target.closest('button,a,[data-ref],[data-pin],tr[data-ref]'); if (!t) { const tr = e.target.closest('#canvas path[data-net]'); if (tr && S.view === 'layout') setNet(tr.dataset.net); else if (e.target.closest('#canvas svg') && S.view === 'layout') select('', 'canvas'); return }
    const ds = t.dataset
    if (ds.view) setView(ds.view)
    else if (ds.lmode) { S.lmode = ds.lmode; S.layers.front = ds.lmode !== 'back'; S.layers.back = ds.lmode !== 'front'; renderPanels(); drawCanvas() }
    else if (ds.layer) { S.layers[ds.layer] = !S.layers[ds.layer]; renderPanels(); if (S.view === 'layout') drawCanvas(true); if (v3) { const map = { front: 'front', back: 'back', pads: 'pads', drill: 'drill', parts: 'parts', outline: 'substrate' }; if (map[ds.layer]) v3.setLayer(map[ds.layer], S.layers[ds.layer]); if (ds.layer === 'labels') v3.setLabels(S.layers.labels) } }
    else if (ds.net !== undefined && t.closest('.tree')) setNet(ds.net)
    else if (ds.pinNet !== undefined) setNet(ds.pinNet)
    else if (ds.pin) { const [r, j] = ds.pin.split(':'); S.net = partOf(r).pads[+j].net; select(r, 'canvas') }
    else if (ds.ref) select(S.sel === ds.ref && t.closest('#canvas') ? '' : ds.ref, t.closest('.tree') ? 'left' : 'list')
    else if (ds.d) { S.drawer = ds.d; $$('#drawer [data-d]').forEach(x => x.setAttribute('aria-selected', x.dataset.d === ds.d)); if (ws.querySelector('#drawer').classList.contains('collapsed')) { P.drawerOpen = true; $('#drawer').classList.remove('collapsed'); savePrefs() } $('#dbody').innerHTML = drawerHTML() }
    else if (ds.m !== undefined) { mtab = +ds.m; renderMobile() }
    else if (ds.z) { const map = { in: () => (pz || doc?.view)?.zoom(1.35), out: () => (pz || doc?.view)?.zoom(.74), fit: () => (S.view === 'layout' || (S.view === 'blueprint' && KINDS[S.bpTab]) ? pz : doc?.view || pz)?.fit(true), width: () => doc?.view.fit(true, 'width') }; map[ds.z]?.() }
    else if (ds.themeD) { P.theme = ds.themeD; savePrefs(); drawCanvas() }
    else if (ds.bp) { S.bpTab = ds.bp; S.bpPage = 0; measure = null; drawBlueprint() }
    else if (ds.page) { S.bpPage = +ds.page; drawBlueprint() }
    else if (ds.goto) setView(ds.goto)
    else if (ds.cam) { v3?.setView(ds.cam) }
    else if (ds.o3 && v3) { const on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', on); ({ explode: () => v3.explode(on), transparent: () => v3.setTransparent(on), copper: () => { v3.setLayer('front', on); v3.setLayer('back', on) }, drill: () => v3.setDrillHighlight(on), labels: () => v3.setLabels(on), isolate: () => v3.select(S.sel, on), rotate: () => v3.autoRotate(on) })[ds.o3]() }
    else if (ds.sheetDl) saveFile(`${b.slug}-${ds.sheetDl}-${P.theme}.svg`, drawingSheet(i, ds.sheetDl, P.theme).svg, 'image/svg+xml')
    else if (ds.step !== undefined) { }
    else if (ds.log) logDownload(ds.log, t.getAttribute('href'))
    else if (ds.act) ({
      clear: () => select('', 'list'),
      bom: () => saveFile(`${b.slug}-bom.csv`, [['Ref', 'Value', 'Type', 'Footprint', 'Nets'], ...b.parts.map(p => [p.ref, p.value, kindOf(p), p.footprint, p.pads.map(q => q.pin + ':' + q.net).join(' ')])].map(r => r.map(csvCell).join(',')).join('\r\n'), 'text/csv'),
      svg: () => saveFile(`${b.slug}-${S.lmode}.svg`, boardSVG(b, { layers: S.layers, mirror: S.lmode === 'back', theme: 'paper' }), 'image/svg+xml'),
      print: () => print(),
      shot: async () => { if (!v3) return; const { blob, name } = await v3.screenshot(); saveFile(name, blob) },
      measure: () => { measure = measure ? null : []; drawBlueprint(); toast(measure ? 'Measure: click two points on the drawing' : 'Measure off', 'ruler') },
      'sheet-svg': () => saveFile(`${b.slug}-${S.bpTab}-${P.theme}.svg`, drawingSheet(i, S.bpTab, P.theme).svg, 'image/svg+xml'),
    })[ds.act]?.()
    else if (t.id === 'tg-left') { P.hideL = !P.hideL; applyLayout() }
    else if (t.id === 'tg-right') { P.hideR = !P.hideR; applyLayout() }
    else if (t.id === 'tg-drawer') { P.drawerOpen = !$('#drawer').classList.toggle('collapsed'); savePrefs(); setTimeout(() => pz?._userMoved || pz?.fit(true), 260) }
    else if (t.id === 'present') togglePresent()
    else if (t.id === 'fullscreen') toggleFull()
    else if (t.id === 'fav') t.setAttribute('aria-pressed', favorites.toggle(i))
  })
  main.addEventListener('change', e => { const k = e.target.dataset.step; if (k !== undefined) { localStorage['step' + i + '-' + k] = e.target.checked ? 1 : ''; $('#dbody').innerHTML = drawerHTML() } })
  main.addEventListener('input', e => {
    if (e.target.id === 'part-q') { S.q = e.target.value; const pos = e.target.selectionStart; $('#left').innerHTML = leftHTML(); const q = $('#part-q'); q.focus(); q.setSelectionRange(pos, pos) }
    if (e.target.id === 'sch-q' && doc) { const n = doc.search(e.target.value); e.target.setAttribute('aria-label', `Search schematic, ${n} matches`) }
  })
  const togglePresent = () => { ws.classList.toggle('present'); toast(ws.classList.contains('present') ? 'Presentation mode · press P or Esc to exit' : 'Presentation mode off', 'eye'); setTimeout(() => pz?.fit(true), 260) }
  const toggleFull = () => { if (document.fullscreenElement) document.exitFullscreen(); else ws.requestFullscreen?.().catch(() => toast('Fullscreen is not available', 'info')) }
  document.addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return
    const k = e.key
    if (k === '[') { P.hideL = !P.hideL; applyLayout() } else if (k === ']') { P.hideR = !P.hideR; applyLayout() } else if (k === 'b' || k === 'B') $('#tg-drawer').click();
    else if (k === 'p' || k === 'P') togglePresent(); else if (k === 'f' || k === 'F') toggleFull()
    else if (k === 'Escape') { if (ws.classList.contains('present')) togglePresent(); else select('', 'list') }
    else if (/^[1-5]$/.test(k)) setView(['layout', 'schematic', 'blueprint', '3d', 'compare'][+k - 1])
    else if (k === 'n' || k === 'N') { const n = b.parts.findIndex(p => p.ref === S.sel); select(b.parts[(n + 1) % b.parts.length].ref, 'list') }
    else return
    e.preventDefault()
  })
  // Resizable side panels
  $$('.resizer').forEach(r => r.addEventListener('pointerdown', e => {
    const side = r.dataset.side; if ((side === 'left' && P.hideL) || (side === 'right' && P.hideR)) return
    r.setPointerCapture(e.pointerId); r.classList.add('active'); const x0 = e.clientX, w0 = P[side]
    const mv = ev => { P[side] = Math.max(200, Math.min(480, w0 + (side === 'left' ? 1 : -1) * (ev.clientX - x0))); ws.style.setProperty('--' + side, P[side] + 'px') }
    const up = () => { r.classList.remove('active'); r.removeEventListener('pointermove', mv); savePrefs(); pz?.fit(true) }
    r.addEventListener('pointermove', mv); r.addEventListener('pointerup', up, { once: true })
  }))
  registerCommands([
    ['Show layout', 'layout', 'board'], ['Open schematic', 'schematic', 'schematic'], ['Open blueprint', 'blueprint', 'blueprint'], ['Open 3D view', '3d', 'cube'], ['Compare schematic and PCB', 'compare', 'compare'],
  ].map(([t, v, ic]) => ({ title: t, sub: `${m.id} · ${b.name}`, ico: ic, run: () => setView(v) })).concat(
    [{ title: 'Show bottom copper', sub: 'Back copper, mirrored', ico: 'layers', run: () => { setView('layout'); main.querySelector('[data-lmode=back]')?.click() } }, { title: 'Download BOM', sub: 'CSV from layout data', ico: 'download', run: () => main.querySelector('[data-act=bom]').click() }, { title: 'Toggle presentation mode', sub: 'Hide panels (P)', ico: 'eye', run: togglePresent }],
    b.parts.map(p => ({ title: `Find ${p.ref} · ${p.value}`, sub: kindOf(p) + ' on ' + b.name, ico: 'chip', run: () => select(p.ref, 'list') })),
    nets.map(n => ({ title: 'Highlight net ' + n, sub: 'Net on ' + b.name, ico: 'net', run: () => setNet(n) })),
  ))
  renderPanels(); await drawCanvas()
  if (S.sel) select(S.sel, 'list')
}
