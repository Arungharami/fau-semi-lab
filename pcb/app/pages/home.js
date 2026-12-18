import { $, $$, esc, icon, BASE, BOARDS, ALL, CATS, CREDITS, boardSVG, boardUrl, dims, kindOf, kindColor, setTitle, supportsWebGL, registerCommands, nets, LEARN_INDEX } from '../core.js'
import { mountDoc } from '../docview.js'

const FEATURED = 40 // AM-01 · Four Bit R2R DAC (KiCad package with ERC/DRC reports)
// Per-part explanations for the featured board. Every connection below is taken from the board netlist.
const R2R = {
  J1: { fn: 'Digital input header. Pins 1–4 carry D3 (MSB) to D0 (LSB); pin 5 is ground.', tip: 'Drive every input to 0 V or 3.3 V. A floating input makes the output undefined.' },
  J2: { fn: 'Analog output header. Pin 1 is OUT, pin 2 is ground.', tip: 'Measure with a high-impedance meter. The ladder output resistance is 10 kΩ, so a load changes the reading.' },
  R1: { fn: '2R leg for the most significant bit. Connects D3 directly to OUT.', tip: 'D3 alone produces half of the full-scale output because it sees the shortest path to OUT.' },
  R2: { fn: '2R leg for D2. Connects D2 to ladder node N2.', tip: 'Each step down the ladder halves the bit’s contribution to OUT.' },
  R3: { fn: '2R leg for D1. Connects D1 to ladder node N1.', tip: 'Matched 0.1 % values keep the 16 levels evenly spaced.' },
  R4: { fn: '2R leg for the least significant bit. Connects D0 to ladder node N0.', tip: 'D0 contributes 1/16 of full scale: about 0.206 V at 3.3 V logic.' },
  R5: { fn: 'R rung between OUT and N2.', tip: 'The 10 kΩ rungs are exactly half of the 20 kΩ legs. That 1 : 2 ratio is what gives the R–2R ladder its name.' },
  R6: { fn: 'R rung between N2 and N1.', tip: 'Looking into any node toward the LSB end, the ladder presents 2R. That makes every node behave identically.' },
  R7: { fn: 'R rung between N1 and N0.', tip: 'Precision rungs matter as much as the legs. A 1 % error here distorts the middle codes.' },
  R8: { fn: '2R termination from N0 to ground.', tip: 'Without this termination the LSB end would not present 2R and every weight would shift.' },
}
const DATASHEET = p => {
  const fp = p.footprint || '', r = []
  const L = fp.match(/_L([\d.]+)mm/), D = fp.match(/_D([\d.]+)mm/), Pt = fp.match(/_P([\d.]+)mm/)
  if (/DIN0207/.test(fp)) r.push(['Package', 'DIN 0207 axial (through-hole)'])
  if (L) r.push(['Body length', L[1] + ' mm']); if (D) r.push(['Body diameter', D[1] + ' mm']); if (Pt) r.push(['Lead pitch', Pt[1] + ' mm'])
  const tol = (p.value.match(/([\d.]+\s*%)/) || [])[1]; if (tol) r.push(['Tolerance', '±' + tol.replace(/\s/g, '')])
  r.push(['Drill (from layout)', [...new Set(p.pads.map(q => q.hole?.[0]).filter(Boolean))].map(h => h + ' mm').join(', ') || '—'])
  return r
}

export default async function home({ main }) {
  setTitle('')
  const b = BOARDS[FEATURED], m = ALL[FEATURED]
  const count = k => ALL.filter(x => x.cat === CATS[k]).length
  main.innerHTML = `
  <section class="hero" aria-labelledby="hero-title"><div class="container">
    <div>
      <p class="eyebrow">Interactive engineering platform</p>
      <h1 class="h-hero" id="hero-title">Design circuits.<br><em>Explore every layer.</em></h1>
      <p class="lead">Learn PCB engineering through interactive schematics, editable designs, downloadable KiCad projects and laboratory-ready learning workflows.</p>
      <div class="hero-cta"><a class="btn btn-primary btn-lg" href="${BASE}designer?new=1">${icon('plus')}Start Designing</a><a class="btn btn-lg" href="${BASE}explore">Explore ${BOARDS.length} Boards ${icon('arrowR')}</a></div>
      <div class="hero-stats"><div><b>${BOARDS.length}</b><span>PCB designs</span></div><div><b>${BOARDS.length * 2}</b><span>Original drawings</span></div><div><b>${count('advanced')}</b><span>KiCad packages · ERC/DRC</span></div></div>
    </div>
    <div>
      <div class="viewer3d" id="hero3d">
        <div class="v3-fallback" id="hero-fallback">${boardSVG(b, { margin: 2, layers: { labels: true } })}</div>
        <div class="v3-tag"><b>${m.id}</b> · ${esc(b.name.replace('R2R', 'R–2R'))} · ${dims(b)} · ${b.layers} copper layers</div>
        <div class="v3-bar"><div class="seg seg-dark" role="toolbar" aria-label="3D view controls" id="hero-ctl">
          <button data-a="rotate" aria-pressed="false">${''}Rotate</button><button data-a="explode" aria-pressed="false">Explode</button><button data-a="top">Top</button><button data-a="bottom">Bottom</button><button data-a="schematic" aria-pressed="false">Schematic</button><button data-a="blueprint" aria-pressed="false">Blueprint</button><button data-a="reset">Reset</button>
        </div></div>
      </div>
      <p class="xs" style="color:#8DA2BA;margin-top:10px" id="hero-note">Board outline, drill holes, copper and pads from the KiCad layout. Component bodies are simplified representations.</p>
    </div>
  </div></section>

  <section class="section" aria-labelledby="persp-title"><div class="container">
    <div class="section-head"><div class="stack"><p class="eyebrow">Featured project · ${m.id}</p><h2 class="h-section" id="persp-title">One board. Every perspective.</h2><p class="muted" style="max-width:64ch">The same four-bit R–2R digital-to-analog converter, shown five ways. Select a part in any view and every other view follows.</p></div>
      <a class="btn" href="${boardUrl(FEATURED)}">Open in workspace ${icon('arrowR')}</a></div>
    <div class="perspectives">
      <div class="stack" style="gap:12px">
        <div class="seg" role="tablist" aria-label="Perspective" id="persp-tabs">${[['schematic', 'Circuit schematic'], ['placement', 'Component placement'], ['copper', 'Copper layout'], ['3d', '3D assembly'], ['blueprint', 'Engineering blueprint']].map(([k, t], n) => `<button role="tab" aria-selected="${n === 0}" aria-controls="pane-${k}" data-p="${k}">${t}</button>`).join('')}</div>
        <div class="persp-stage" id="persp-stage">
          <div class="pane active canvas-wrap paper" id="pane-schematic" role="tabpanel" style="margin:0;border:0;border-radius:0"></div>
          <div class="pane" id="pane-placement" role="tabpanel"></div>
          <div class="pane" id="pane-copper" role="tabpanel"></div>
          <div class="pane" id="pane-3d" role="tabpanel"><div class="v3-loading">Loading 3D assembly…</div></div>
          <div class="pane canvas-wrap paper" id="pane-blueprint" role="tabpanel" style="margin:0;border:0;border-radius:0"></div>
        </div>
        <p class="xs muted" id="persp-caption"></p>
      </div>
      <aside class="persp-side" aria-label="Component details">
        <div class="tutorial" id="tutorial"><i class="pulse"></i><div><b>Click a resistor to discover how it works.</b><br><span class="muted">Try R1, the most significant bit, in the schematic or on the board.</span></div></div>
        <div class="card card-pad" id="persp-info" aria-live="polite"></div>
        <div class="table-wrap" style="max-height:300px"><table class="data" id="persp-bom"><thead><tr><th>Ref</th><th>Value</th><th>Nets</th></tr></thead><tbody>${b.parts.map(p => `<tr data-ref="${p.ref}" tabindex="0"><td class="num"><b>${p.ref}</b></td><td>${esc(p.value)}</td><td class="num">${p.pads.map(q => esc(q.net)).join(' · ')}</td></tr>`).join('')}</tbody></table></div>
      </aside>
    </div>
  </div></section>

  <section class="section-tight" style="padding-top:0"><div class="container">
    <div class="stat-band">${[[BOARDS.length, 'Total designs'], [count('single'), 'Single-sided boards'], [count('double'), 'Double-sided boards'], [count('advanced'), 'Advanced measurement boards']].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>
    <p class="xs muted" style="margin-top:10px">Advanced measurement boards also use two copper layers. They form a separate curriculum category with complete KiCad packages.</p>
  </div></section>

  <section class="section" style="padding-top:clamp(24px,3vw,48px)"><div class="container">
    <div class="section-head"><div class="stack"><p class="eyebrow">Platform</p><h2 class="h-section">Everything from first schematic to lab bench</h2></div></div>
    <div class="feature-grid">${[
      ['grid', 'Explore PCB designs', `Filter ${BOARDS.length} boards by difficulty, components, layers and validation. Compare up to three side by side.`, 'explore'],
      ['graduation', 'Guided learning path', 'Ten modules from electronics fundamentals to a final project, with quizzes and printable worksheets.', 'learn'],
      ['board', 'PCB Studio', 'Start from a template or a blank board, then place parts, route tracks and keep revisions. Drafts save automatically.', 'designer'],
      ['blueprint', 'Engineering blueprints', 'Read the original KiCad drawings, generated fabrication views, drill tables and validation in one viewer.', 'blueprints'],
      ['tool', 'Machine Lab', 'See which documented FAU equipment fits a board, and exactly what information is still missing.', 'machines'],
      ['user', 'My Workspace', 'Favorites, recent boards, drafts, progress and backups. Everything stays in this browser.', 'workspace'],
    ].map(([ic, t, d, r]) => `<a class="card feature" href="${BASE}${r}"><span class="ficon">${icon(ic)}</span><h3 class="h-card">${t}</h3><p>${d}</p><span class="more">Open ${icon('arrowR')}</span></a>`).join('')}</div>
  </div></section>

  <section class="section" style="background:var(--surface);border-block:1px solid var(--border)"><div class="container">
    <div class="section-head"><div class="stack"><p class="eyebrow">Learning path</p><h2 class="h-section">Ten modules. One working board at the end.</h2></div><a class="btn" href="${BASE}learn">Start learning ${icon('arrowR')}</a></div>
    <ol class="flow">${LEARN_INDEX.map((t, n) => `<li><b>${String(n + 1).padStart(2, '0')}</b><a href="${BASE}learn?m=${n + 1}" style="color:var(--text);font-weight:550">${t}</a></li>`).join('')}</ol>
  </div></section>

  <section class="section" aria-labelledby="academic"><div class="container">
    <div class="section-head"><div class="stack"><p class="eyebrow">Academic information</p><h2 class="h-section" id="academic">FAU Semiconductor Virtual Lab</h2></div><a class="btn btn-ghost" href="${BASE}about">About the project ${icon('arrowR')}</a></div>
    <div class="people">${CREDITS.map(c => `<div class="card person"><span class="avatar" aria-hidden="true">${c.name.replace('Dr. ', '').split(' ').filter(w => /^[A-Z]/.test(w)).map(w => w[0]).slice(0, 2).join('')}</span><div class="stack" style="gap:6px"><span class="role">${c.role}</span><b style="font-size:var(--fs-card)">${c.name}</b><span class="small muted">${c.detail}</span></div></div>`).join('')}</div>
  </div></section>`

  /* ---------- Hero 3D ---------- */
  const heroHost = $('#hero3d'), ctl = $('#hero-ctl'); let v3 = null, heroMode = '3d', heroDoc = null
  const loadHero3D = async () => {
    if (!supportsWebGL()) { $('#hero-note').textContent = 'WebGL is unavailable on this device. Showing the accurate 2D layout instead.'; return }
    try {
      const { create3D } = await import('../viewer3d.js')
      v3 = create3D(heroHost, b, { labels: true, onSelect: ref => ref && selectPart(ref, true) })
      heroHost.querySelector('canvas').style.cssText += ';position:absolute;inset:0'
      $('#hero-fallback').hidden = true
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { v3.autoRotate(true); ctl.querySelector('[data-a=rotate]').setAttribute('aria-pressed', 'true') }
    } catch (e) { console.warn('3D unavailable', e); $('#hero-note').textContent = '3D could not start on this device. Showing the accurate 2D layout instead.' }
  }
  // Start WebGL on first sign of intent, or once the page has settled and the viewer is on screen.
  // The accurate 2D layout is shown until then, so the main thread stays free while the page loads.
  let started = false, settled = false, visible = false
  const start = () => { if (started) return; started = true; INTENT.forEach(t => removeEventListener(t, start)); heroIO.disconnect(); loadHero3D() }
  const INTENT = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']
  INTENT.forEach(t => addEventListener(t, start, { once: true, passive: true }))
  const heroIO = new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); if (visible && settled) start() }); heroIO.observe(heroHost)
  const settle = () => setTimeout(() => { settled = true; if (visible) (window.requestIdleCallback || (f => f()))(start, { timeout: 1500 }) }, 8000)
  document.readyState === 'complete' ? settle() : addEventListener('load', settle, { once: true })
  ctl.addEventListener('pointerenter', start, { once: true })
  const showHeroDoc = async sheet => {
    if (!heroDoc) { heroDoc = document.createElement('div'); heroDoc.className = 'canvas-wrap paper'; heroDoc.style.cssText = 'position:absolute;inset:0;margin:0;border:0;border-radius:inherit;z-index:2'; heroHost.append(heroDoc) }
    heroDoc.hidden = false; heroDoc._api = await mountDoc(heroDoc, { i: FEATURED, sheet, onPick: r => selectPart(r, true) })
  }
  ctl.addEventListener('click', async e => {
    const a = e.target.closest('button')?.dataset.a; if (!a) return
    const press = (k, on) => ctl.querySelector(`[data-a=${k}]`)?.setAttribute('aria-pressed', on)
    if (a === 'schematic' || a === 'blueprint') { const on = heroMode !== a; heroMode = on ? a : '3d'; press('schematic', heroMode === 'schematic'); press('blueprint', heroMode === 'blueprint'); if (on) await showHeroDoc(a === 'schematic' ? 0 : 1); else heroDoc.hidden = true; return }
    if (heroMode !== '3d') { heroMode = '3d'; heroDoc.hidden = true; press('schematic', false); press('blueprint', false) }
    if (!v3) return
    if (a === 'rotate') { const on = ctl.querySelector('[data-a=rotate]').getAttribute('aria-pressed') !== 'true'; v3.autoRotate(on); press('rotate', on) }
    if (a === 'explode') { const on = !v3.exploded; v3.explode(on); press('explode', on) }
    if (a === 'top' || a === 'bottom') { v3.autoRotate(false); press('rotate', false); v3.setView(a) }
    if (a === 'reset') { v3.reset(); press('rotate', false); press('explode', false) }
  })

  /* ---------- Perspectives ---------- */
  let sel = '', active = 'schematic', doc = null, bp = null, p3 = null
  const captions = {
    schematic: 'Original KiCad schematic (vector, from the exported PDF). Highlight boxes use the exact positions of reference designators and net labels in that PDF.',
    placement: 'Component placement from the KiCad layout: part envelopes, pads and reference designators. Dimensions in millimetres.',
    copper: 'Front copper (coral) and back copper (blue) tracks from the layout. The selected part’s nets are highlighted in yellow.',
    '3d': '3D assembly. Outline, drill holes, copper and pads from the layout. Component bodies are simplified representations.',
    blueprint: 'Original KiCad layout drawing (vector, from the exported PDF).',
  }
  const drawBoards = () => {
    const ns = sel ? b.parts.find(p => p.ref === sel).pads.map(q => q.net) : []
    $('#pane-placement').innerHTML = `<div style="position:absolute;inset:0;padding:4%;display:grid;place-items:center">${boardSVG(b, { sel, layers: { front: false, back: false }, attrs: 'style="width:100%;height:100%"' })}</div>`
    $('#pane-copper').innerHTML = `<div style="position:absolute;inset:0;padding:4%;display:grid;place-items:center">${boardSVG(b, { sel, net: ns[0] || '', layers: { parts: false }, attrs: 'style="width:100%;height:100%"' })}</div>`
    if (ns.length > 1) $$('#pane-copper path[data-net]').forEach(p => { if (ns.includes(p.dataset.net)) { p.setAttribute('stroke', '#FFE45C'); p.setAttribute('opacity', '1') } })
  }
  const renderInfo = () => {
    const p = b.parts.find(x => x.ref === sel), info = $('#persp-info')
    if (!p) { info.innerHTML = `<p class="label">Board</p><h3 class="h-card" style="margin:6px 0 8px">${esc(b.name.replace('R2R', 'R–2R'))}</h3><p class="small muted">${esc(b.goal)}</p><hr><dl class="kv"><dt>Board</dt><dd>${dims(b)}</dd><dt>Copper layers</dt><dd>${b.layers}</dd><dt>Components</dt><dd>${b.parts.length}</dd><dt>Nets</dt><dd>${nets(b).length}</dd><dt>Ideal output</dt><dd>3.3 V × code / 16</dd></dl>`; return }
    const x = R2R[p.ref] || {}, k = kindOf(p)
    info.innerHTML = `<div class="row" style="justify-content:space-between"><span class="label">Selected component</span><span class="badge" style="color:${kindColor(k)}"><i class="dot"></i>${k}</span></div>
      <div class="insp-title" style="margin:8px 0 6px"><b>${p.ref}</b><span class="muted">${esc(p.value)}</span></div>
      <p class="small"><b>Function.</b> ${esc(x.fn || p.role)}</p>${x.tip ? `<p class="small muted" style="margin-top:8px">${esc(x.tip)}</p>` : ''}
      <hr><p class="label" style="margin-bottom:8px">Connected nets</p><div class="row">${p.pads.map(q => `<span class="net-pill">${q.pin} → ${esc(q.net)}</span>`).join('')}</div>
      <hr><p class="label" style="margin-bottom:8px">Specifications · from footprint and value</p><dl class="kv">${DATASHEET(p).map(([a, v]) => `<dt>${a}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <p class="xs muted" style="margin-top:10px">Footprint: <span class="mono">${esc(p.footprint)}</span>. Confirm power rating and temperature coefficient on the purchased part’s datasheet.</p>`
  }
  const selectPart = (ref, fromHero = false) => {
    sel = sel === ref && !fromHero ? '' : ref; $('#tutorial').hidden = !!sel
    $$('#persp-bom tr[data-ref]').forEach(r => r.setAttribute('aria-selected', r.dataset.ref === sel))
    if (sel) $(`#persp-bom tr[data-ref="${sel}"]`)?.scrollIntoView({ block: 'nearest' })
    drawBoards(); renderInfo()
    const ns = sel ? b.parts.find(p => p.ref === sel).pads.map(q => q.net) : []
    doc?.highlight({ refs: sel ? [sel] : [], nets: ns }, active === 'schematic')
    heroDoc?._api?.highlight({ refs: sel ? [sel] : [], nets: ns })
    p3?.select(sel, false); p3?.highlightNet(ns[0] || '')
    v3?.select(sel)
    if (fromHero && active !== 'schematic' && !matchMedia('(max-width:1023px)').matches) { }
  }
  const activate = async k => {
    active = k; $$('#persp-tabs button').forEach(x => x.setAttribute('aria-selected', x.dataset.p === k)); $$('#persp-stage .pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + k)); $('#persp-caption').textContent = captions[k]
    if (k === 'blueprint' && !bp) bp = await mountDoc($('#pane-blueprint'), { i: FEATURED, sheet: 1, interactive: false })
    if (k === '3d' && !p3 && supportsWebGL()) { const { create3D } = await import('../viewer3d.js'); $('#pane-3d').innerHTML = ''; p3 = create3D($('#pane-3d'), b, { onSelect: r => r && selectPart(r, true) }); p3.select(sel); const ns = sel ? b.parts.find(p => p.ref === sel).pads.map(q => q.net) : []; p3.highlightNet(ns[0] || '') }
    else if (k === '3d' && !supportsWebGL()) $('#pane-3d').innerHTML = `<div style="position:absolute;inset:0;padding:4%;display:grid;place-items:center">${boardSVG(b, { sel })}</div>`
    if (k === 'schematic' && sel) doc?.highlight({ refs: [sel], nets: b.parts.find(p => p.ref === sel).pads.map(q => q.net) })
  }
  $('#persp-tabs').addEventListener('click', e => { const k = e.target.closest('[data-p]')?.dataset.p; if (k) activate(k) })
  $('#persp-tabs').addEventListener('keydown', e => { if (!/Arrow(Left|Right)/.test(e.key)) return; const t = $$('#persp-tabs button'), n = t.findIndex(x => x.getAttribute('aria-selected') === 'true'), nx = t[(n + (e.key === 'ArrowRight' ? 1 : -1) + t.length) % t.length]; nx.focus(); activate(nx.dataset.p) })
  $('#persp-stage').addEventListener('click', e => { const r = e.target.closest('[data-ref]')?.dataset.ref || e.target.closest('[data-pin]')?.dataset.pin?.split(':')[0]; if (r) selectPart(r) })
  $('#persp-bom').addEventListener('click', e => { const r = e.target.closest('tr[data-ref]')?.dataset.ref; if (r) selectPart(r) })
  $('#persp-bom').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const r = e.target.closest('tr[data-ref]')?.dataset.ref; if (r) selectPart(r) } })
  drawBoards(); renderInfo(); $('#persp-caption').textContent = captions.schematic
  const io = new IntersectionObserver(async ([en]) => { if (!en.isIntersecting) return; io.disconnect(); doc = await mountDoc($('#pane-schematic'), { i: FEATURED, sheet: 0, onPick: r => selectPart(r) }) }, { rootMargin: '200px' })
  io.observe($('#persp-stage'))
  registerCommands(b.parts.filter(p => /^R/.test(p.ref)).map(p => ({ title: 'Find resistor ' + p.ref, sub: `${p.value} · ${R2R[p.ref]?.fn || ''}`, ico: 'chip', run: () => { $('#persp-title').scrollIntoView({ behavior: 'smooth' }); activate('schematic').then(() => selectPart(p.ref, true)) } })))
}
