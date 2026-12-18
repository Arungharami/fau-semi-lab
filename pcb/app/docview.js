// Original-drawing viewer. Loads the vector SVG converted 1:1 from the KiCad PDF plus the PDF text index
// (exact word positions) so components and net labels can be located without inventing coordinates.
import { BASE, BOARDS, esc, panZoom } from './core.js'

const cache = new Map()
export async function loadIndex(i) { if (!cache.has(i)) cache.set(i, fetch(`${BASE}vector/${i}.json`).then(r => { if (!r.ok) throw new Error('index ' + r.status); return r.json() })); return cache.get(i) }
const svgCache = new Map()
async function loadSVG(url) { if (!svgCache.has(url)) svgCache.set(url, fetch(url).then(r => { if (!r.ok) throw new Error('drawing ' + r.status); return r.text() })); return svgCache.get(url) }

// Words in the PDF that exactly equal a part reference or net name of this board
export function locate(index, sheet, page, board) {
  const pg = index.sheets[sheet]?.pages?.[page]; if (!pg) return { refs: {}, nets: {} }
  const refs = new Set(board.parts.map(p => p.ref)), nets = new Set(board.parts.flatMap(p => p.pads.map(q => q.net)).filter(Boolean))
  const out = { refs: {}, nets: {} }
  for (const [t, x0, y0, x1, y1] of pg.words) {
    if (refs.has(t)) (out.refs[t] ||= []).push([x0, y0, x1, y1])
    else if (nets.has(t)) (out.nets[t] ||= []).push([x0, y0, x1, y1])
  }
  return out
}

export async function mountDoc(host, { i, sheet = 0, page = 0, onPick, interactive = true, fitMode = 'page' } = {}) {
  host.innerHTML = `<div class="pz" aria-label="Drawing canvas. Drag to pan, scroll or pinch to zoom, plus and minus keys zoom, zero fits."><div class="pz-content"><div class="doc-page"><div class="skeleton" style="position:absolute;inset:0"></div></div></div></div><div class="canvas-hud"></div>`
  const pz = host.firstElementChild, content = pz.firstElementChild, docEl = content.firstElementChild, hud = host.querySelector('.canvas-hud')
  const index = await loadIndex(i), pg = index.sheets[sheet].pages[page]
  docEl.style.width = pg.w + 'px'; docEl.style.height = pg.h + 'px'
  const view = panZoom(pz, content, { min: .15, max: 24, onChange: s => hud.textContent = Math.round(s.k * 100) + '% · ' + (sheet ? 'Layout drawing' : 'KiCad schematic') + (index.sheets[sheet].pages.length > 1 ? ` · page ${page + 1}/${index.sheets[sheet].pages.length}` : '') })
  const svg = await loadSVG(`${BASE}vector/${i}-${sheet}-${page}.svg`)
  docEl.innerHTML = svg.replace('<svg ', `<svg aria-label="${esc(BOARDS[i].name)} ${sheet ? 'layout drawing' : 'schematic'}, page ${page + 1}" role="img" `) + '<div class="doc-overlay"></div>'
  const overlay = docEl.querySelector('.doc-overlay'), loc = locate(index, sheet, page, BOARDS[i])
  if (interactive) for (const [ref, boxes] of Object.entries(loc.refs)) for (const [x0, y0, x1, y1] of boxes) {
    const hit = document.createElement('button'); hit.className = 'hl-hit'; hit.type = 'button'; hit.title = ref; hit.setAttribute('aria-label', 'Select ' + ref)
    hit.style.cssText = `left:${x0 - 3}px;top:${y0 - 3}px;width:${x1 - x0 + 6}px;height:${y1 - y0 + 6}px;border:0;background:transparent`
    hit.onclick = e => { e.stopPropagation(); onPick?.(ref) }; overlay.append(hit)
  }
  requestAnimationFrame(() => view.fit(false, fitMode))
  let marks = []
  const api = {
    view, index, loc, pages: index.sheets[sheet].pages.length,
    highlight({ refs = [], nets = [] } = {}, focus = true) {
      marks.forEach(m => m.remove()); marks = []
      const add = (b, cls) => { const [x0, y0, x1, y1] = b, m = document.createElement('div'); m.className = 'hl-box ' + cls; m.style.cssText = `left:${x0 - 4}px;top:${y0 - 4}px;width:${x1 - x0 + 8}px;height:${y1 - y0 + 8}px`; overlay.append(m); marks.push(m); return b }
      const boxes = [...refs.flatMap(r => (loc.refs[r] || []).map(b => add(b, ''))), ...nets.flatMap(n => (loc.nets[n] || []).map(b => add(b, 'net')))]
      if (focus && boxes.length && refs.length) { const [x0, y0, x1, y1] = boxes[0]; view.focus(x0 - 40, y0 - 40, x1 - x0 + 80, y1 - y0 + 80) }
      return boxes.length
    },
    search(text) { const t = text.trim().toLowerCase(); if (!t) return 0; const hits = pg.words.filter(w => w[0].toLowerCase() === t || (t.length > 2 && w[0].toLowerCase().includes(t))); marks.forEach(m => m.remove()); marks = []; hits.forEach(([, x0, y0, x1, y1]) => { const m = document.createElement('div'); m.className = 'hl-box'; m.style.cssText = `left:${x0 - 4}px;top:${y0 - 4}px;width:${x1 - x0 + 8}px;height:${y1 - y0 + 8}px`; overlay.append(m); marks.push(m) }); if (hits[0]) view.focus(hits[0][1] - 40, hits[0][2] - 40, 100, 60); return hits.length },
  }
  return api
}
