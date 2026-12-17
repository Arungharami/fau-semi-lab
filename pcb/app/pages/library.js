import { $, $$, esc, icon, BASE, BOARDS, BRIEFS, ALL, CATS, boardSVG, boardUrl, dims, fmtMM, badge, favorites, store, prefs, setTitle, registerCommands, logDownload, toast } from '../core.js'

const TOPICS = [
  ['Switching & control', /switch|mosfet|transistor|button|reed|logic|pwm|enable/i],
  ['Voltage division & references', /divider|reference|potentiometer|bridge|dac|ladder/i],
  ['Filtering & timing', /\brc\b|filter|bandpass|low-pass|high-pass|555|pulse|schmitt|reservoir|decoupling/i],
  ['Indicators & LEDs', /led|indicator|colou?r/i],
  ['Protection', /protect|polarity|clamp/i],
  ['Measurement & test', /measure|test|fixture|comparator|coupon|analy[sz]er|continuity|iv\b|current/i],
  ['Interfaces & buses', /i2c|spi|uart|trs|header|breakout|adapter|audio/i],
  ['Amplification & sensing', /amplifier|buffer|sensor|thermistor|light|comparator/i],
  ['Power distribution', /power|rail|supply/i],
]
const topicsOf = m => TOPICS.filter(([, re]) => re.test(m.name + ' ' + m.objective)).map(([t]) => t)
const sizeBucket = m => { const s = Math.max(...m.b.size); return s <= 40 ? 'Compact (≤ 40 mm)' : s <= 65 ? 'Standard (40–65 mm)' : 'Large (> 65 mm)' }
const minTrack = b => b.tracks.length ? Math.min(...b.tracks.map(t => t[4])) : null
const minDrill = b => Math.min(...b.parts.flatMap(p => p.pads.map(q => q.hole?.[0] || Infinity)))
const ROUTE_CAT = { 'single-sided': 'single', 'double-sided': 'double', advanced: 'advanced' }
const SORTS = {
  recommended: ['Recommended', (a, b) => a.i - b.i],
  beginner: ['Beginner first', (a, b) => (order(a) - order(b)) || a.parts - b.parts],
  advanced: ['Advanced first', (a, b) => (order(b) - order(a)) || b.parts - a.parts],
  updated: ['Recently updated', (a, b) => (rev(b) - rev(a)) || a.i - b.i],
  alpha: ['Alphabetical', (a, b) => a.name.localeCompare(b.name)],
  parts: ['Component count', (a, b) => b.parts - a.parts || a.i - b.i],
}
function order(m) { return { single: 0, double: 1, advanced: 2 }[m.cat.key] }
function rev(m) { return m.cat.key === 'advanced' ? 2 : 1 } // advanced boards were added in the most recent catalogue revision

export default async function library({ page, main }) {
  const blueprints = page === 'blueprints', fixedCat = ROUTE_CAT[page]
  const enriched = ALL.map(m => ({ ...m, topics: topicsOf(m), sizeB: sizeBucket(m), kicadLabel: m.files.kicadLocal ? 'Bundled KiCad package' : 'KiCad source in curriculum repository' }))
  const S = {
    q: '', cats: new Set(fixedCat ? [fixedCat] : []), diff: new Set(), kinds: new Set(), layers: new Set(), sizes: new Set(), topics: new Set(), kicad: new Set(), valid: new Set(),
    favOnly: false, sort: prefs.get('lib-sort', 'recommended'), view: prefs.get('lib-view', 'grid'), compare: new Set(store.get('compare-sel', [])),
  }
  const title = blueprints ? 'Engineering Blueprints' : fixedCat ? CATS[fixedCat].label + ' designs' : 'Explore PCB Designs'
  setTitle(title)
  const facet = (key, label, valuesOf, opts) => ({ key, label, valuesOf, opts })
  const FACETS = [
    facet('diff', 'Difficulty', m => [m.difficulty], ['Beginner', 'Intermediate', 'Advanced']),
    facet('kinds', 'Component type', m => m.kinds, [...new Set(enriched.flatMap(m => m.kinds))].sort()),
    facet('layers', 'Copper layers', m => [m.layers + (m.layers === 1 ? ' layer' : ' layers')], ['1 layer', '2 layers']),
    facet('sizes', 'Board dimensions', m => [m.sizeB], ['Compact (≤ 40 mm)', 'Standard (40–65 mm)', 'Large (> 65 mm)']),
    facet('topics', 'Learning objective', m => m.topics, TOPICS.map(t => t[0])),
    facet('kicad', 'KiCad availability', m => [m.kicadLabel], ['Bundled KiCad package', 'KiCad source in curriculum repository']),
    facet('valid', 'Validation status', m => [m.validation.label], ['KiCad ERC/DRC passed', 'Study layout']),
  ]
  const matches = (m, skip) => {
    const q = S.q.trim().toLowerCase()
    if (q && !(m.name + ' ' + m.id + ' ' + m.objective + ' ' + m.kinds.join(' ') + ' ' + m.b.parts.map(p => p.ref + ' ' + p.value).join(' ')).toLowerCase().includes(q)) return false
    if (skip !== 'cats' && S.cats.size && !S.cats.has(m.cat.key)) return false
    if (S.favOnly && !favorites.has(m.i)) return false
    for (const f of FACETS) if (f.key !== skip && S[f.key].size && !f.valuesOf(m).some(v => S[f.key].has(v))) return false
    return true
  }
  const counts = k => enriched.filter(m => m.cat.key === k).length

  main.innerHTML = `<div class="container">
    <header class="page-head"><div class="stack"><p class="eyebrow">${blueprints ? 'Drawings · schematics · fabrication views' : 'Project library'}</p><h1 class="h-page">${title}</h1>
      <p class="lead">${blueprints ? 'Every board has an original KiCad schematic and an original layout drawing, plus generated fabrication views. Open a board to read them in the blueprint viewer.' : fixedCat ? esc(CATS[fixedCat].blurb) : 'Verified layouts from the FAU curriculum. Filter by what you want to learn, then open any board as a full engineering workspace.'}</p></div>
      <div class="row"><button class="btn" id="fav-only" aria-pressed="false">${icon('star')}Favorites</button><a class="btn btn-primary" href="${BASE}designer?new=1">${icon('plus')}New board</a></div></header>
    <div class="count-tabs" role="group" aria-label="Board categories">
      <button class="count-tab" data-cat="" aria-pressed="${!S.cats.size}"><b>${BOARDS.length}</b><span>Total designs</span></button>
      ${['single', 'double', 'advanced'].map(k => `<button class="count-tab" data-cat="${k}" aria-pressed="${S.cats.has(k)}"><b>${counts(k)}</b><span>${k === 'advanced' ? 'Advanced measurement · 2 layers' : CATS[k].label}</span></button>`).join('')}
    </div>
    <div id="recent-strip"></div>
    <div class="lib-layout">
      <aside class="card filters" id="filters" aria-label="Filters"></aside>
      <section aria-label="Results">
        <div class="lib-toolbar">
          <label class="sr-only" for="q">Search by project name</label><input class="input" id="q" type="search" placeholder="Search by name, ID, component or value…" autocomplete="off">
          <button class="btn filters-toggle" id="filters-toggle" aria-controls="filters" aria-expanded="false" style="display:none">${icon('filter')}Filters</button>
          <label class="sr-only" for="sort">Sort</label><select class="select" id="sort">${Object.entries(SORTS).map(([k, [t]]) => `<option value="${k}"${S.sort === k ? ' selected' : ''}>${t}</option>`).join('')}</select>
          <div class="seg" role="group" aria-label="View">${[['grid', 'grid', 'Grid'], ['list', 'list', 'List'], ['table', 'table', 'Table']].map(([k, ic, t]) => `<button data-view="${k}" aria-pressed="${S.view === k}" title="${t} view" aria-label="${t} view" style="display:inline-flex;align-items:center;gap:6px">${icon(ic)}<span class="hide-sm">${t}</span></button>`).join('')}</div>
        </div>
        <p class="small muted" id="result-count" aria-live="polite" style="margin-bottom:12px"></p>
        <div id="results"></div>
        <div class="compare-bar" id="compare-bar" hidden></div>
        ${page === 'advanced' && BRIEFS.length ? `<section class="section-tight"><div class="section-head"><div class="stack"><p class="eyebrow">Planning concepts</p><h2 class="h-section">Future design briefs</h2><p class="muted">Concepts only. They have no schematic, layout or validation yet. Start from a related verified board.</p></div></div><div class="board-grid">${BRIEFS.map((n, k) => `<div class="card card-pad stack" style="gap:8px"><span class="label">Concept ${String(k + 1).padStart(2, '0')}</span><b>${esc(n)}</b>${badge('Not yet designed', 'warn')}</div>`).join('')}</div></section>` : ''}
      </section>
    </div></div>`

  const filtersEl = $('#filters'), results = $('#results')
  const drawFilters = () => {
    filtersEl.innerHTML = FACETS.map(f => { const opts = f.opts.map(v => [v, enriched.filter(m => matches(m, f.key) && f.valuesOf(m).includes(v)).length]); return `<fieldset><legend>${f.label}</legend>${opts.map(([v, n]) => `<label class="check"><input type="checkbox" data-f="${f.key}" value="${esc(v)}"${S[f.key].has(v) ? ' checked' : ''}${!n && !S[f.key].has(v) ? ' disabled' : ''}><span>${esc(v)}</span><em>${n}</em></label>`).join('')}</fieldset>` }).join('')
      + `<fieldset><legend>Blueprint availability</legend><label class="check"><input type="checkbox" checked disabled><span>Original schematic + layout PDF</span><em>${BOARDS.length}</em></label></fieldset>`
      + `<fieldset><legend>Machine compatibility</legend><p class="xs muted">Not yet verified for any board. FAU machine models and limits are unconfirmed. <a href="${BASE}machines#compat">Run a compatibility check</a>.</p></fieldset>`
      + `<button class="btn btn-sm" id="clear-filters">Clear all filters</button>`
  }
  const fileIcons = m => `<span class="row" style="gap:4px" aria-label="Files available">${badge('SCH PDF', '', false)}${badge('LAYOUT PDF', '', false)}${badge(m.files.kicadLocal ? 'KiCad ZIP' : 'KiCad ↗', m.files.kicadLocal ? 'brand' : '', false)}</span>`
  const dl = m => `<details class="dl-menu" style="position:relative"><summary class="btn btn-sm" aria-label="Download files for ${esc(m.name)}">${icon('download')}</summary><div class="card" style="position:absolute;right:0;bottom:calc(100% + 6px);z-index:10;min-width:220px;padding:6px;display:grid;gap:2px;box-shadow:var(--shadow-3)">
      <a class="btn btn-ghost btn-sm" style="justify-content:flex-start" download="${m.slug}-schematic.pdf" href="${m.files.schematicPdf}" data-log="${esc(m.name)} schematic PDF">Schematic PDF</a>
      <a class="btn btn-ghost btn-sm" style="justify-content:flex-start" download="${m.slug}-layout.pdf" href="${m.files.blueprintPdf}" data-log="${esc(m.name)} layout PDF">Layout / blueprint PDF</a>
      <a class="btn btn-ghost btn-sm" style="justify-content:flex-start" href="${m.files.kicad}" ${m.files.kicadLocal ? 'download' : 'target="_blank" rel="noopener"'} data-log="${esc(m.name)} KiCad">${m.files.kicadLocal ? 'KiCad package (ZIP)' : 'KiCad source ↗'}</a>
      ${m.files.lesson ? `<a class="btn btn-ghost btn-sm" style="justify-content:flex-start" href="${m.files.lesson}" target="_blank" rel="noopener" data-log="${esc(m.name)} lesson">Lesson PDF ↗</a>` : ''}</div></details>`
  const card = m => `<article class="card bcard">
      <div class="preview"><a href="${boardUrl(m.i, blueprints ? '&sheet=1' : '')}" aria-label="Open ${esc(m.name)}" style="display:contents">${boardSVG(m.b, { margin: 1.5, layers: { labels: false } })}</a><span class="bid">${m.id}</span>
        <button class="fav-btn fav" data-fav="${m.i}" aria-pressed="${favorites.has(m.i)}" aria-label="Favorite ${esc(m.name)}">${icon('star')}</button></div>
      <div class="body">
        <div class="meta">${badge(m.difficulty, m.difficulty === 'Advanced' ? 'warn' : m.difficulty === 'Intermediate' ? 'info' : 'brand', false)}${badge(m.validation.label, m.validation.tone)}</div>
        <h2 class="card-title"><a href="${boardUrl(m.i)}">${esc(m.name)}</a></h2>
        <p>${esc(m.objective)}</p>
        <div class="specs"><div><b>${fmtMM(m.b.size[0])}×${fmtMM(m.b.size[1])}</b><span>mm</span></div><div><b>${m.layers}</b><span>${m.layers === 1 ? 'layer' : 'layers'}</span></div><div><b>${m.parts}</b><span>components</span></div></div>
        ${fileIcons(m)}
      </div>
      <div class="actions"><a class="btn btn-primary btn-sm" href="${boardUrl(m.i, blueprints ? '&sheet=1' : '')}">${blueprints ? 'Blueprint' : 'Explore'}</a><a class="btn btn-sm" href="${BASE}designer?template=${m.i}" title="Customize a copy" aria-label="Customize a copy of ${esc(m.name)}">${icon('board')}</a>${dl(m)}<button class="btn btn-sm" data-cmp="${m.i}" aria-pressed="${S.compare.has(m.i)}" title="Compare" aria-label="Compare ${esc(m.name)}">${icon('compare')}</button></div>
    </article>`
  const row = m => `<article class="card lrow"><a class="preview" href="${boardUrl(m.i)}" aria-label="Open ${esc(m.name)}">${boardSVG(m.b, { margin: 1, layers: { labels: false } })}</a>
      <div class="stack" style="gap:6px;min-width:0"><div class="row"><span class="num muted">${m.id}</span>${badge(m.difficulty, '', false)}${badge(m.validation.label, m.validation.tone)}</div><h3 class="h-card"><a href="${boardUrl(m.i)}" style="color:var(--text)">${esc(m.name)}</a></h3><p class="small muted">${esc(m.objective)}</p><p class="num muted">${dims(m.b)} · ${m.layers}L · ${m.parts} parts · ${m.nets} nets</p></div>
      <div class="row lrow-actions"><button class="fav-btn" style="background:var(--bg-sunken);color:var(--text-2)" data-fav="${m.i}" aria-pressed="${favorites.has(m.i)}" aria-label="Favorite">${icon('star')}</button><a class="btn btn-sm" href="${BASE}designer?template=${m.i}">Customize</a>${dl(m)}<button class="btn btn-sm" data-cmp="${m.i}" aria-pressed="${S.compare.has(m.i)}">Compare</button><a class="btn btn-primary btn-sm" href="${boardUrl(m.i)}">Explore</a></div></article>`
  const table = list => `<div class="table-wrap"><table class="data"><thead><tr><th>ID</th><th>Design</th><th>Category</th><th>Size (mm)</th><th>Layers</th><th>Parts</th><th>Nets</th><th>Min track</th><th>Min drill</th><th>Validation</th><th></th></tr></thead><tbody>${list.map(m => `<tr><td class="num">${m.id}</td><td><a href="${boardUrl(m.i)}"><b>${esc(m.name)}</b></a></td><td>${m.cat.label}</td><td class="num">${fmtMM(m.b.size[0])} × ${fmtMM(m.b.size[1])}</td><td class="num">${m.layers}</td><td class="num">${m.parts}</td><td class="num">${m.nets}</td><td class="num">${minTrack(m.b) ?? '—'} mm</td><td class="num">${minDrill(m.b)} mm</td><td>${badge(m.validation.label, m.validation.tone)}</td><td><button class="btn btn-sm" data-cmp="${m.i}" aria-pressed="${S.compare.has(m.i)}">Compare</button></td></tr>`).join('')}</tbody></table></div>`

  const draw = () => {
    const list = enriched.filter(m => matches(m)).sort(SORTS[S.sort][1])
    $('#result-count').textContent = `${list.length} of ${BOARDS.length} designs`
    results.innerHTML = !list.length ? `<div class="empty"><p><b>No designs match these filters.</b></p><p class="small" style="margin-top:6px">Clear a filter or search for a component value such as “10k”.</p></div>`
      : S.view === 'table' ? table(list) : S.view === 'list' ? `<div class="board-list">${list.map(row).join('')}</div>` : `<div class="board-grid">${list.map(card).join('')}</div>`
    $$('.count-tab').forEach(t => t.setAttribute('aria-pressed', t.dataset.cat ? S.cats.has(t.dataset.cat) : !S.cats.size))
    drawFilters(); drawCompare(); store.set('compare-sel', [...S.compare])
  }
  const drawCompare = () => {
    const bar = $('#compare-bar'); bar.hidden = !S.compare.size
    bar.innerHTML = `<b>${S.compare.size} selected</b><span class="small" style="color:#B9C7D8">${[...S.compare].map(i => ALL[i].id).join(' · ')}</span><span class="spacer"></span><button class="btn btn-sm" id="cmp-clear" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.25)">Clear</button><button class="btn btn-sm btn-primary" id="cmp-open"${S.compare.size < 2 ? ' disabled' : ''}>Compare ${S.compare.size < 2 ? '(pick 2–3)' : ''}</button>`
  }
  const openCompare = () => {
    const ms = [...S.compare].map(i => ALL[i]), rows = [['Category', m => m.cat.label], ['Difficulty', m => m.difficulty], ['Board size', m => dims(m.b)], ['Area', m => fmtMM(m.area) + ' mm²'], ['Copper layers', m => m.layers], ['Components', m => m.parts], ['Nets', m => m.nets], ['Track segments', m => m.tracks], ['Minimum track width', m => (minTrack(m.b) ?? '—') + ' mm'], ['Minimum drill', m => minDrill(m.b) + ' mm'], ['Component types', m => m.kinds.join(', ')], ['Validation', m => m.validation.label], ['KiCad', m => m.kicadLabel]]
    const d = document.createElement('dialog'); d.innerHTML = `<div class="modal" style="width:min(1100px,calc(100vw - 24px))"><div class="modal-head"><h2 class="h-card">Compare boards</h2><button class="btn btn-ghost btn-icon" data-x aria-label="Close">${icon('x')}</button></div><div class="modal-body"><div class="table-wrap"><table class="data compare-table"><thead><tr><th></th>${ms.map(m => `<th>${m.id}</th>`).join('')}</tr></thead><tbody><tr><td></td>${ms.map(m => `<td><div style="background:var(--pcb-canvas);border-radius:8px;padding:8px;aspect-ratio:4/3">${boardSVG(m.b, { margin: 1, layers: { labels: false }, attrs: 'style="width:100%;height:100%"' })}</div><b style="display:block;margin-top:8px">${esc(m.name)}</b></td>`).join('')}</tr>${rows.map(([t, f]) => `<tr><th scope="row" style="position:static">${t}</th>${ms.map(m => `<td>${esc(f(m))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div><div class="modal-foot"><button class="btn" id="cmp-save">${icon('save')}Save comparison</button>${ms.map(m => `<a class="btn btn-sm" href="${boardUrl(m.i)}">Open ${m.id}</a>`).join('')}</div></div>`
    document.body.append(d); d.showModal(); d.addEventListener('close', () => d.remove()); d.querySelector('[data-x]').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close() })
    d.querySelector('#cmp-save').onclick = () => { const s = store.get('comparisons', []); s.unshift({ ids: ms.map(m => m.i), t: Date.now() }); store.set('comparisons', s.slice(0, 20)); toast('Comparison saved to My Workspace') }
  }
  const recent = store.get('recent', []).filter(r => ALL[r.i]).slice(0, 6)
  if (recent.length && !fixedCat) $('#recent-strip').innerHTML = `<div class="row" style="margin-bottom:20px;gap:8px"><span class="label" style="margin-right:4px">${icon('clock')} Recently viewed</span>${recent.map(r => `<a class="chip" href="${boardUrl(r.i)}">${ALL[r.i].id} · ${esc(ALL[r.i].name)}</a>`).join('')}</div>`

  main.addEventListener('change', e => { const t = e.target; if (t.dataset.f) { S[t.dataset.f][t.checked ? 'add' : 'delete'](t.value); draw() } if (t.id === 'sort') { S.sort = t.value; prefs.set('lib-sort', S.sort); draw() } })
  let deb; $('#q').addEventListener('input', e => { clearTimeout(deb); deb = setTimeout(() => { S.q = e.target.value; draw() }, 120) })
  main.addEventListener('click', e => {
    const t = e.target.closest('button,a'); if (!t) return
    if (t.dataset.cat !== undefined && t.classList.contains('count-tab')) { const k = t.dataset.cat; if (!k) S.cats.clear(); else if (S.cats.has(k)) S.cats.delete(k); else { S.cats.clear(); S.cats.add(k) } draw() }
    else if (t.dataset.view) { S.view = t.dataset.view; prefs.set('lib-view', S.view); $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === S.view)); draw() }
    else if (t.dataset.fav) { e.preventDefault(); const on = favorites.toggle(+t.dataset.fav); t.setAttribute('aria-pressed', on); if (S.favOnly) draw() }
    else if (t.dataset.cmp) { const i = +t.dataset.cmp; if (S.compare.has(i)) S.compare.delete(i); else if (S.compare.size >= 3) { toast('Compare up to three boards at a time', 'info'); return } else S.compare.add(i); t.setAttribute('aria-pressed', S.compare.has(i)); drawCompare(); store.set('compare-sel', [...S.compare]) }
    else if (t.id === 'cmp-clear') { S.compare.clear(); draw() }
    else if (t.id === 'cmp-open') openCompare()
    else if (t.id === 'clear-filters') { FACETS.forEach(f => S[f.key].clear()); if (!fixedCat) S.cats.clear(); S.q = ''; $('#q').value = ''; S.favOnly = false; $('#fav-only').setAttribute('aria-pressed', false); draw() }
    else if (t.id === 'fav-only') { S.favOnly = !S.favOnly; t.setAttribute('aria-pressed', S.favOnly); draw() }
    else if (t.id === 'filters-toggle') { const o = filtersEl.classList.toggle('open'); t.setAttribute('aria-expanded', o) }
    else if (t.dataset.log) logDownload(t.dataset.log, t.getAttribute('href'))
  })
  const mq = matchMedia('(max-width:1023px)'), syncToggle = () => $('#filters-toggle').style.display = mq.matches ? '' : 'none'; mq.addEventListener('change', syncToggle); syncToggle()
  registerCommands([{ title: 'Show favorites only', sub: 'Filter the library', ico: 'star', run: () => $('#fav-only').click() }, { title: 'Switch to table view', sub: 'Compact engineering table', ico: 'table', run: () => $('[data-view=table]').click() }, { title: 'Clear all filters', sub: 'Show every design', ico: 'filter', run: () => $('#clear-filters').click() }])
  draw()
}
