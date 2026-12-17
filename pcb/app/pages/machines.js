import { $, $$, esc, icon, BASE, BOARDS, ALL, boardSVG, boardUrl, dims, fmtMM, badge, store, saveFile, setTitle, registerCommands, toast } from '../core.js'

const FAB = 'https://www.fau.edu/engineering/resources/labs/fablab/'
const READ = 'Read on December 16, 2026'
// Existing equipment as listed on FAU's public Fab Lab page. Nothing below is inferred beyond that page.
const EXISTING = [
  { id: 'fau-mill', name: 'Four-axis milling machine', maker: 'Not named on the page', model: 'Not named', kind: 'PCB milling', pcb: true, documented: ['High-precision four-axis mill capable of machining metals', 'Precise enough to cut printed circuit boards'], ill: 'mill' },
  { id: 'fau-pnp', name: 'Pick-and-place system', maker: 'Manncorp', model: 'Not named', kind: 'Assembly automation', pcb: true, documented: ['PCB assemblies can be automated with the Manncorp pick-and-place system'], ill: 'pnp' },
  { id: 'fau-solder', name: 'Solder station', maker: 'HAKKO', model: 'FX-951', kind: 'Hand soldering', pcb: true, documented: ['Listed as “HAKO FX-951 Solder Station”', 'Soldering iron (FM-2027) with quick-change composite tips', 'Lockout key card prevents unauthorized temperature changes'], ill: 'iron' },
  { id: 'fau-scope', name: 'Oscilloscope', maker: 'SIGLENT', model: 'SDS1104X-E', kind: 'Bench measurement', pcb: false, documented: ['Listed on the Fab Lab page. Specifications are not stated there.'], ill: 'scope' },
  { id: 'fau-stations', name: 'Electronics stations (×4)', maker: 'Not named', model: 'Not named', kind: 'Repair and testing', pcb: false, documented: ['Four electronics stations for electronic repair and testing'], ill: 'bench' },
]
// Proposed purchases from the FAU Semiconductor Lab Phase 1 proposal (not owned). Specs from the proposal’s sourced datasheets.
const PROPOSED = [
  { id: 'T2', name: 'Source measure unit', maker: 'Keithley (Tektronix)', model: '2450', img: 'T2', specs: 'One channel · 20 W power envelope · 200 V and 1 A range limits', pdf: 'https://download.tek.com/datasheet/1KW-60904-2_2450_Datasheet_020321.pdf', vid: 'PiBKeba5P4E', vidTitle: 'Model 2450 current–voltage measurements (KeithleyInst)', credit: 'https://www.testequity.com/product/21323-1-2450', creditBy: 'TestEquity', use: 'Current–voltage sweeps, such as the Diode IV Comparator (AM-04).' },
  { id: 'T4', name: 'Benchtop LCR meter', maker: 'B&K Precision', model: '891', img: 'T4', specs: '20 Hz–300 kHz · 300-point sweep · 0.05 % best impedance accuracy', pdf: 'https://bkpmedia.s3.us-west-1.amazonaws.com/downloads/datasheets/en-us/891_datasheet.pdf', vid: 'G1fSgu3irNs', vidTitle: 'Model 891 overview (B&K Precision)', credit: 'https://www.tequipment.net/BK/891/LCR-Meters/', creditBy: 'TEquipment', use: 'Characterizing capacitors and filter parts, such as the Passive Bandpass Analyzer (AM-03).' },
  { id: 'I3', name: 'Stereo zoom microscope', maker: 'AmScope', model: 'SM-3T-144-5M3-B', img: 'I3', specs: '7–45× optical zoom · 5 MP camera · single-arm boom stand', pdf: 'https://bpb-us-w2.wpmucdn.com/muse.union.edu/dist/c/690/files/2021/08/AmScope_SM-3_Manual.pdf', vid: 'uOVgAuYPucg', vidTitle: 'SM-3T with a Bresser camera (independent review, variant)', credit: 'https://amscope.com/products/sm-3t-144-5m3-b', creditBy: 'AmScope', use: 'Inspecting solder joints, pad edges and track isolation.' },
]
const ILL = {
  mill: '<rect x="14" y="70" width="92" height="12" rx="2"/><rect x="24" y="16" width="10" height="54"/><rect x="24" y="16" width="60" height="10"/><rect x="66" y="26" width="14" height="22" rx="2"/><path d="M73 48v10"/><rect x="40" y="60" width="50" height="10" fill="#0B5E4C" stroke="none"/>',
  pnp: '<rect x="10" y="64" width="100" height="16" rx="2"/><path d="M14 22h92M14 22v42M106 22v42"/><rect x="50" y="22" width="18" height="12"/><path d="M59 34v14"/><circle cx="59" cy="50" r="2"/><rect x="34" y="56" width="52" height="8" fill="#0B5E4C" stroke="none"/>',
  iron: '<rect x="14" y="52" width="40" height="28" rx="3"/><circle cx="34" cy="64" r="6"/><path d="M54 62c14 0 20-8 30-20l14-16"/><path d="M98 26l6-6"/>',
  scope: '<rect x="12" y="18" width="96" height="60" rx="4"/><rect x="20" y="26" width="56" height="40" fill="#0C1B2C" stroke="none"/><path d="M22 50c6 0 6-14 12-14s6 14 12 14 6-14 12-14 6 14 12 14" stroke="#00B8D9"/><circle cx="90" cy="34" r="4"/><circle cx="90" cy="52" r="4"/>',
  bench: '<rect x="10" y="50" width="100" height="6"/><path d="M18 56v24M102 56v24"/><rect x="22" y="30" width="30" height="20" rx="2"/><rect x="62" y="34" width="34" height="16" rx="2"/>',
}
const illus = k => `<svg viewBox="0 0 120 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" style="width:70%;height:70%;color:var(--text-2)" role="img" aria-label="Schematic illustration, not a photograph">${ILL[k]}</svg>`

function requirements(b) {
  const minTrack = Math.min(...b.tracks.map(t => t[4])), minDrill = Math.min(...b.parts.flatMap(p => p.pads.map(q => q.hole?.[0] || Infinity))), maxDrill = Math.max(...b.parts.flatMap(p => p.pads.map(q => q.hole?.[0] || 0)))
  const minPad = Math.min(...b.parts.flatMap(p => p.pads.map(q => Math.min(...q.size))))
  return { w: b.size[0], h: b.size[1], layers: b.layers, minTrack, minDrill, maxDrill, minPad, holes: b.parts.reduce((a, p) => a + p.pads.filter(q => q.hole?.[0]).length, 0), smd: b.parts.some(p => p.pads.some(q => !q.hole?.[0])) }
}
const FIELDS = [['bedW', 'Usable bed width (mm)'], ['bedH', 'Usable bed height (mm)'], ['minTrack', 'Minimum reliable track width (mm)'], ['minClear', 'Minimum isolation / cutter width (mm)'], ['minDrill', 'Smallest available drill (mm)'], ['maxDrill', 'Largest available drill (mm)'], ['twoSided', 'Two-sided registration supported (yes/no)'], ['source', 'Source of these limits (URL or document)']]

export default async function machines({ main }) {
  setTitle('Machine Lab')
  const st = store.get('compat', { board: 0, machine: 'fau-mill', vals: {} })
  main.innerHTML = `<div class="container"><header class="page-head"><div class="stack"><p class="eyebrow">FAU Machine Lab</p><h1 class="h-page">Can our lab make this board?</h1><p class="lead">Equipment explorer connected to the PCB library. Every statement below comes from a public FAU page or a sourced proposal document. Anything not documented is shown as missing.</p></div></header>
  <section class="section-tight" style="padding-top:0"><div class="section-head"><div class="stack"><h2 class="h-section">Existing at FAU</h2><p class="small muted">Source: <a href="${FAB}" target="_blank" rel="noopener">FAU College of Engineering Fab Lab ↗</a> · ${READ} · Engineering East (EE-96), Gangal Hall · appointments via the Fab Lab page or fablab@fau.edu</p></div></div>
    <div class="mach-grid">${EXISTING.map(m => `<article class="card mach"><figure>${illus(m.ill)}</figure><div class="body"><div class="row">${badge('Existing · FAU Fab Lab', 'ok')}${m.pcb ? badge('PCB process', 'brand', false) : badge('Measurement', 'info', false)}</div><h3 class="h-card">${esc(m.name)}</h3><dl class="kv"><dt>Manufacturer</dt><dd>${esc(m.maker)}</dd><dt>Model</dt><dd>${esc(m.model)}</dd><dt>Category</dt><dd>${esc(m.kind)}</dd></dl><div><p class="label" style="margin-bottom:6px">Documented on the FAU page</p><ul class="small" style="margin:0;padding-left:1.1em">${m.documented.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><p class="xs muted">No verified photograph on file, so a labelled illustration is shown. The page states no capabilities, supported materials, file formats or training requirements beyond the list above. Ask lab staff.</p><button class="btn btn-sm" data-pick="${m.id}">Use in compatibility check</button></div></article>`).join('')}</div></section>
  <section class="section-tight"><div class="section-head"><div class="stack"><h2 class="h-section">Proposed purchases</h2><p class="small muted">From the FAU Semiconductor Lab Phase 1 equipment proposal (faculty review, no purchase commitment). Not available at FAU today.</p></div><a class="btn btn-ghost" href="https://fau-semi-lab.vercel.app/#catalog" target="_blank" rel="noopener">Full proposal catalog ↗</a></div>
    <div class="mach-grid">${PROPOSED.map(m => `<article class="card mach"><figure><img src="${BASE}machines/img/${m.img}.webp" alt="${esc(m.maker + ' ' + m.model)} product photograph" loading="lazy" width="740" height="740"></figure><div class="body"><div class="row">${badge('Proposed · not purchased', 'warn')}${badge('Bench measurement', 'info', false)}</div><h3 class="h-card">${esc(m.maker)} ${esc(m.model)}</h3><p class="small muted">${esc(m.name)}</p><p class="small"><b>Published specifications:</b> ${esc(m.specs)}</p><p class="small"><b>Relevant designs:</b> ${esc(m.use)}</p><div class="row"><a class="btn btn-sm" href="${m.pdf}" target="_blank" rel="noopener">Datasheet ↗</a><a class="btn btn-sm" href="https://www.youtube.com/watch?v=${m.vid}" target="_blank" rel="noopener" title="${esc(m.vidTitle)}">${icon('play')}Video ↗</a></div><p class="xs muted">Photo: <a href="${m.credit}" target="_blank" rel="noopener">${esc(m.creditBy)}</a>. Training requirements: to be set by the lab.</p></div></article>`).join('')}</div></section>
  <section class="section-tight" id="compat"><div class="section-head"><div class="stack"><p class="eyebrow">Interactive workflow</p><h2 class="h-section">Compatibility check</h2></div></div>
    <ol class="flow" id="flow">${['Select PCB', 'Select machine', 'Review documented capabilities', 'Identify missing information', 'Generate report'].map((t, k) => `<li><b>STEP ${k + 1}</b>${t}</li>`).join('')}</ol>
    <div class="perspectives side-380">
      <div class="card card-pad stack">
        <div class="row" style="align-items:flex-end"><label class="field" style="flex:1;min-width:220px">1 · PCB<select class="select" id="c-board">${ALL.map(m => `<option value="${m.i}"${m.i === st.board ? ' selected' : ''}>${m.id} · ${esc(m.name)}</option>`).join('')}</select></label><label class="field" style="flex:1;min-width:220px">2 · Machine<select class="select" id="c-machine">${EXISTING.filter(m => m.pcb).map(m => `<option value="${m.id}"${m.id === st.machine ? ' selected' : ''}>${esc(m.maker === 'Not named on the page' ? m.name : m.maker + ' ' + m.name)} (FAU)</option>`).join('')}<option value="other"${st.machine === 'other' ? ' selected' : ''}>Another machine (enter its documented limits)</option></select></label></div>
        <div><p class="label" style="margin-bottom:8px">3 · Documented capabilities: enter only values you can cite</p><div class="grid-12" style="gap:12px">${FIELDS.map(([k, t]) => `<label class="field" style="grid-column:span ${k === 'source' ? 12 : 4}">${t}<input class="input input-sm" data-v="${k}" value="${esc(st.vals[k] || '')}" ${k === 'source' || k === 'twoSided' ? '' : 'type="number" min="0" step="any"'}></label>`).join('')}</div></div>
        <div id="c-result" aria-live="polite"></div>
        <div class="row"><button class="btn btn-primary" id="c-report">${icon('download')}5 · Generate report</button><button class="btn" id="c-print">Print</button><button class="btn btn-ghost" id="c-reset">Clear values</button></div>
      </div>
      <aside class="stack"><div class="card" style="overflow:hidden"><div style="background:var(--pcb-canvas);padding:12px;aspect-ratio:4/3" id="c-preview"></div><div class="card-pad" id="c-req"></div></div></aside>
    </div></section></div>`

  const draw = () => {
    const i = +$('#c-board').value, b = BOARDS[i], r = requirements(b), v = st.vals, num = k => v[k] === '' || v[k] == null ? null : +v[k]
    $('#c-preview').innerHTML = boardSVG(b, { attrs: 'style="width:100%;height:100%"' })
    $('#c-req').innerHTML = `<p class="label" style="margin-bottom:8px">Board requirements · from layout data</p><dl class="kv"><dt>Outline</dt><dd>${dims(b)}</dd><dt>Copper layers</dt><dd>${r.layers}</dd><dt>Min track width</dt><dd>${r.minTrack} mm</dd><dt>Min pad size</dt><dd>${r.minPad} mm</dd><dt>Drill range</dt><dd>${r.minDrill}–${r.maxDrill} mm</dd><dt>Through-holes</dt><dd>${r.holes}</dd><dt>Surface-mount pads</dt><dd>${r.smd ? 'Yes' : 'None'}</dd></dl><a class="small" href="${boardUrl(i)}" style="display:inline-block;margin-top:10px">Open board workspace →</a>`
    const rows = [], missing = []
    const cmp = (label, ok, have, need) => rows.push([label, ok == null ? 'unknown' : ok ? 'pass' : 'fail', have, need])
    const fit = num('bedW') != null && num('bedH') != null ? (num('bedW') >= r.w && num('bedH') >= r.h) || (num('bedW') >= r.h && num('bedH') >= r.w) : null
    cmp('Board fits the bed', fit, num('bedW') != null ? `${v.bedW} × ${v.bedH ?? '?'} mm` : '—', dims(b))
    cmp('Track width', num('minTrack') == null ? null : num('minTrack') <= r.minTrack, num('minTrack') != null ? v.minTrack + ' mm' : '—', '≥ ' + r.minTrack + ' mm needed')
    cmp('Smallest drill', num('minDrill') == null ? null : num('minDrill') <= r.minDrill, num('minDrill') != null ? v.minDrill + ' mm' : '—', r.minDrill + ' mm holes')
    cmp('Largest drill', num('maxDrill') == null ? null : num('maxDrill') >= r.maxDrill, num('maxDrill') != null ? v.maxDrill + ' mm' : '—', r.maxDrill + ' mm holes')
    cmp('Two-sided registration', r.layers === 1 ? true : !v.twoSided ? null : /^y/i.test(v.twoSided), r.layers === 1 ? 'Not required' : v.twoSided || '—', r.layers === 2 ? 'Required' : 'Single-sided')
    FIELDS.forEach(([k, t]) => { if (!v[k] && !(k === 'twoSided' && r.layers === 1)) missing.push(t) })
    if (num('minClear') == null) missing.push('Cutter width versus the board’s narrowest net-to-net clearance (see the board inspector)')
    const anyFail = rows.some(x => x[1] === 'fail'), anyUnknown = rows.some(x => x[1] === 'unknown') || !v.source
    const verdict = anyFail ? ['Outside documented limits', 'warn'] : anyUnknown ? ['Unknown · information missing', 'info'] : ['Preliminary fit · staff review required', 'ok']
    $('#c-result').innerHTML = `<div class="stack" style="gap:12px"><div class="row"><b>Result</b>${badge(verdict[0], verdict[1])}</div><div class="table-wrap"><table class="data"><thead><tr><th>Check</th><th>Status</th><th>Machine</th><th>Board</th></tr></thead><tbody>${rows.map(([l, s, h, n]) => `<tr><td>${l}</td><td>${badge(s, s === 'pass' ? 'ok' : s === 'fail' ? 'warn' : '', false)}</td><td class="num">${esc(h)}</td><td class="num">${esc(n)}</td></tr>`).join('')}</tbody></table></div>${missing.length ? `<div class="notice notice-warn">${icon('alert')}<div><strong>4 · Missing information</strong><ul style="margin:6px 0 0;padding-left:1.1em">${missing.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>` : ''}<p class="xs muted">This check never assumes a capability. Material compatibility, tooling, CAM settings, operating parameters and staff authorization must be confirmed with the Fab Lab.</p></div>`
    $$('#flow li').forEach((li, k) => li.dataset.on = k === (missing.length ? 3 : 4) || k < 3)
    st.board = i; st.machine = $('#c-machine').value; store.set('compat', st)
    return { i, b, r, rows, missing, verdict }
  }
  main.addEventListener('input', e => { if (e.target.dataset.v) { st.vals[e.target.dataset.v] = e.target.value; draw() } })
  main.addEventListener('change', e => { if (e.target.id === 'c-board' || e.target.id === 'c-machine') draw() })
  main.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return
    if (t.dataset.pick) { $('#c-machine').value = t.dataset.pick; draw(); $('#compat').scrollIntoView({ behavior: 'smooth' }) }
    if (t.id === 'c-reset') { st.vals = {}; $$('[data-v]').forEach(x => x.value = ''); draw() }
    if (t.id === 'c-print') print()
    if (t.id === 'c-report') {
      const R = draw(), mach = EXISTING.find(m => m.id === st.machine), m = ALL[R.i]
      const md = `# PCB compatibility report\n\nGenerated ${new Date().toISOString()} by PCB Design Hub (FAU Semiconductor Virtual Lab).\n\n## Board\n${m.id} · ${R.b.name}\n- Outline: ${dims(R.b)}\n- Copper layers: ${R.r.layers}\n- Minimum track width: ${R.r.minTrack} mm\n- Drill range: ${R.r.minDrill}–${R.r.maxDrill} mm (${R.r.holes} holes)\n\n## Machine\n${mach ? `${mach.maker} · ${mach.name} · model: ${mach.model}\nDocumented source: ${FAB} (${READ})` : 'User-specified machine'}\n\nEntered limits:\n${FIELDS.map(([k, t]) => `- ${t}: ${st.vals[k] || 'MISSING'}`).join('\n')}\n\n## Checks\n${R.rows.map(([l, s, h, n]) => `- ${l}: ${s.toUpperCase()} (machine ${h}; board ${n})`).join('\n')}\n\n## Result\n${R.verdict[0]}\n\n## Missing information\n${R.missing.map(x => '- ' + x).join('\n') || '- None entered as missing'}\n\nThis report does not infer machine capabilities, settings or authorization. Confirm everything with FAU Fab Lab staff before fabrication.\n\nProject Lead & Faculty Advisor: Dr. María Mercedes Larrondo-Petrie\nResearch & Development: Arun Kumar Gharami\n`
      saveFile(`compatibility-${m.slug}.md`, md, 'text/markdown')
    }
  })
  registerCommands([{ title: 'Run compatibility check', sub: 'Machine Lab workflow', ico: 'tool', run: () => $('#compat').scrollIntoView({ behavior: 'smooth' }) }])
  draw()
  if (location.hash === '#compat') setTimeout(() => $('#compat').scrollIntoView(), 50)
}
