// Generated engineering drawing sheets. All geometry is the board's layout data in millimetres, drawn to a
// stated scale on an A4-landscape sheet (297 × 210 mm) with border, zones and title block.
import { ALL, BOARDS, CREDITS, esc, fmtMM } from './core.js'

export const SHEET = { w: 297, h: 210 }
const AREA = { x: 14, y: 14, w: 196, h: 150 } // drawing field left of the notes column and above the title block
export const KINDS = {
  overview: 'Overview', placement: 'Component placement', front: 'Front copper', back: 'Back copper', drill: 'Drill drawing',
}
const SCALES = [10, 8, 5, 4, 3, 2.5, 2, 1.5, 1, .75, .5]

export function holeTable(b) {
  const t = new Map()
  for (const p of b.parts) for (const q of p.pads) { const d = q.hole?.[0]; if (!d) continue; const k = d.toFixed(2); t.set(k, (t.get(k) || 0) + 1) }
  return [...t.entries()].sort((a, z) => a[0] - z[0]).map(([d, n], k) => ({ d: +d, n, sym: 'ABCDEFGH'[k] }))
}

export function drawingSheet(i, kind, theme = 'paper') {
  const b = BOARDS[i], m = ALL[i], [W, H] = b.size
  const scale = SCALES.find(s => W * s <= AREA.w - 24 && H * s <= AREA.h - 24) || .5
  const ox = AREA.x + (AREA.w - W * s(scale)) / 2, oy = AREA.y + (AREA.h - H * s(scale)) / 2 + 2
  function s(x) { return x }
  const bp = theme === 'blueprint', ink = bp ? '#BFF3FC' : '#0F172A', ink2 = bp ? '#7FE3F5' : '#475569', faint = bp ? 'rgba(127,227,245,.35)' : '#CBD5E1', paper = bp ? '#0B2545' : '#FFFFFF'
  const cu = { front: bp ? '#FDBA74' : '#C2410C', back: bp ? '#7FE3F5' : '#1D4ED8' }
  const X = x => ox + x * scale, Y = y => oy + y * scale
  const lw = .25, thin = .13
  let g = ''
  // Board outline
  g += `<rect x="${X(0)}" y="${Y(0)}" width="${W * scale}" height="${H * scale}" fill="none" stroke="${ink}" stroke-width="${lw * 1.6}"/>`
  // Copper
  const copper = layer => b.tracks.filter(t => t[5] === layer).map(([x, y, x2, y2, w]) => `<path d="M${X(x)} ${Y(y)}L${X(x2)} ${Y(y2)}" stroke="${cu[layer]}" stroke-width="${Math.max(w * scale, .2)}" stroke-linecap="round" fill="none"/>`).join('')
  const pads = (fill = true) => b.parts.flatMap(p => p.pads.map(q => { const [x, y] = q.at, [pw, ph] = q.size; return q.shape === 'rect' ? `<rect x="${X(x - pw / 2)}" y="${Y(y - ph / 2)}" width="${pw * scale}" height="${ph * scale}" fill="${fill ? ink2 : 'none'}" stroke="${ink}" stroke-width="${thin}"/>` : `<ellipse cx="${X(x)}" cy="${Y(y)}" rx="${pw * scale / 2}" ry="${ph * scale / 2}" fill="${fill ? ink2 : 'none'}" stroke="${ink}" stroke-width="${thin}"/>` })).join('')
  const holes = () => b.parts.flatMap(p => p.pads.filter(q => q.hole?.[0]).map(q => `<circle cx="${X(q.at[0])}" cy="${Y(q.at[1])}" r="${q.hole[0] * scale / 2}" fill="${paper}" stroke="${ink}" stroke-width="${thin}"/>`)).join('')
  const envelopes = (labels = true) => b.parts.map(p => { const [x, y, w, h] = p.box, fs = Math.min(3.2, Math.max(1.6, Math.min(w, h) * scale * .5)); return `<rect x="${X(x)}" y="${Y(y)}" width="${w * scale}" height="${h * scale}" fill="none" stroke="${ink}" stroke-width="${thin}" stroke-dasharray="1 .6"/>${labels ? `<text x="${X(x + w / 2)}" y="${Y(y + h / 2) + fs * .35}" font-size="${fs}" text-anchor="middle" fill="${ink}" font-weight="600">${esc(p.ref)}</text>` : ''}` }).join('')
  const pin1 = () => b.parts.map(p => { const q = p.pads[0]; return q ? `<path d="M${X(q.at[0]) - 1.6} ${Y(q.at[1]) - 1.6}l1 0l-1 1z" fill="${ink}"/>` : '' }).join('')

  if (kind === 'overview') g += `<g opacity=".55">${copper('back')}${copper('front')}</g>` + pads() + holes() + envelopes()
  else if (kind === 'placement') g += pads(false) + holes() + envelopes() + pin1()
  else if (kind === 'front') g += copper('front') + pads() + holes()
  else if (kind === 'back') g += copper('back') + pads() + holes()
  else if (kind === 'drill') {
    const table = holeTable(b), symOf = d => table.find(t => Math.abs(t.d - d) < .005)?.sym
    g += b.parts.flatMap(p => p.pads.filter(q => q.hole?.[0]).map(q => { const cx = X(q.at[0]), cy = Y(q.at[1]), r = Math.max(q.hole[0] * scale / 2, .8); return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ink}" stroke-width="${thin}"/><path d="M${cx - r * 1.4} ${cy}h${r * 2.8}M${cx} ${cy - r * 1.4}v${r * 2.8}" stroke="${ink2}" stroke-width=".1"/><text x="${cx + r + .6}" y="${cy - r - .2}" font-size="2" fill="${ink}">${symOf(q.hole[0])}</text>` })).join('')
    const tx = 214, ty = 104
    g += `<g font-size="2.6" fill="${ink}"><text x="${tx}" y="${ty}" font-weight="700">HOLE TABLE</text>${table.map((t, k) => `<text x="${tx}" y="${ty + 5 + k * 4}">${t.sym}  Ø ${t.d.toFixed(2)} mm  ×${t.n}</text>`).join('')}<text x="${tx}" y="${ty + 7 + table.length * 4}" fill="${ink2}" font-size="2.2">Total ${table.reduce((a, t) => a + t.n, 0)} holes · finished sizes from layout</text></g>`
  }
  // Dimensions
  const dimY = Y(H) + 7, dimX = X(W) + 7
  const arrow = (x, y, dx, dy) => `<path d="M${x} ${y}l${dx * 1.6 - dy * .5} ${dy * 1.6 - dx * .5}l${dy * 1} ${-dx * 1}z" fill="${ink}"/>`
  g += `<g stroke="${ink}" stroke-width="${thin}" fill="none"><path d="M${X(0)} ${Y(H) + 1}V${dimY + 1.5}M${X(W)} ${Y(H) + 1}V${dimY + 1.5}M${X(0)} ${dimY}H${X(W)}"/><path d="M${X(W) + 1} ${Y(0)}H${dimX + 1.5}M${X(W) + 1} ${Y(H)}H${dimX + 1.5}M${dimX} ${Y(0)}V${Y(H)}"/></g>`
    + arrow(X(0), dimY, 1, 0) + arrow(X(W), dimY, -1, 0) + arrow(dimX, Y(0), 0, 1) + arrow(dimX, Y(H), 0, -1)
    + `<text x="${(X(0) + X(W)) / 2}" y="${dimY - 1.2}" font-size="2.8" text-anchor="middle" fill="${ink}">${fmtMM(W)}</text><text transform="translate(${dimX - 1.2} ${(Y(0) + Y(H)) / 2}) rotate(-90)" font-size="2.8" text-anchor="middle" fill="${ink}">${fmtMM(H)}</text>`
    + `<g stroke="${ink2}" stroke-width=".18"><path d="M${X(0) - 3} ${Y(0)}h6M${X(0)} ${Y(0) - 3}v6"/></g><text x="${X(0) - 4}" y="${Y(0) - 3.5}" font-size="2" fill="${ink2}">0,0</text>`

  // Notes column
  const notes = {
    overview: ['All dimensions in millimetres.', 'Copper shown at 55 % for context.', 'Origin: top-left board corner, +X right, +Y down.', `${b.parts.length} components · ${new Set(b.parts.flatMap(p => p.pads.map(q => q.net)).filter(Boolean)).size} nets.`],
    placement: ['Dashed boxes: component envelopes.', 'Triangle marks pin 1 of each part.', 'Verify polarity of diodes, LEDs and connectors.'],
    front: ['Front copper (F.Cu), viewed from the top side.', b.layers === 1 ? 'Single-sided design: no front copper expected.' : 'Coral = front copper.'],
    back: ['Back copper (B.Cu), viewed from the top side (not mirrored).', 'For bottom-side fabrication artwork, mirror horizontally.'],
    drill: ['Finished hole sizes from layout data.', 'Plating: confirm with fabrication process. Unplated stock needs an interconnect at every layer change.'],
  }[kind]
  g += `<g font-size="2.4" fill="${ink}"><text x="214" y="22" font-weight="700" letter-spacing=".3">NOTES</text>${notes.map((n, k) => wrap(n, 32).map((l, j) => `<text x="214" y="${28 + k * 9 + j * 3.2}">${k + 1 === 1 && j === 0 ? '' : ''}${j === 0 ? (k + 1) + '. ' : '   '}${esc(l)}</text>`).join('')).join('')}</g>`

  // Frame, zones, title block
  const fr = `<rect x="5" y="5" width="${SHEET.w - 10}" height="${SHEET.h - 10}" fill="none" stroke="${ink}" stroke-width=".5"/><rect x="9" y="9" width="${SHEET.w - 18}" height="${SHEET.h - 18}" fill="none" stroke="${ink}" stroke-width=".25"/>`
    + [...Array(6)].map((_, k) => { const x = 9 + (SHEET.w - 18) / 6 * (k + .5); return `<text x="${x}" y="8" font-size="2.4" text-anchor="middle" fill="${ink2}">${k + 1}</text><text x="${x}" y="${SHEET.h - 6}" font-size="2.4" text-anchor="middle" fill="${ink2}">${k + 1}</text>` }).join('')
    + [...Array(4)].map((_, k) => { const y = 9 + (SHEET.h - 18) / 4 * (k + .5); return `<text x="7" y="${y}" font-size="2.4" text-anchor="middle" fill="${ink2}">${'ABCD'[k]}</text><text x="${SHEET.w - 7}" y="${y}" font-size="2.4" text-anchor="middle" fill="${ink2}">${'ABCD'[k]}</text>` }).join('')
  const tbx = 168, tby = 166, tbw = SHEET.w - 9 - tbx, tbh = SHEET.h - 9 - tby
  const did = `PDH-${m.id}-${String(Object.keys(KINDS).indexOf(kind) + 1).padStart(2, '0')}`
  const tb = `<g font-size="2.2" fill="${ink}"><rect x="${tbx}" y="${tby}" width="${tbw}" height="${tbh}" fill="${paper}" stroke="${ink}" stroke-width=".35"/>
    <path d="M${tbx} ${tby + 9}h${tbw}M${tbx} ${tby + 18}h${tbw}M${tbx} ${tby + 27}h${tbw}M${tbx + 60} ${tby + 18}v${tbh - 18}M${tbx + 90} ${tby + 18}v9" stroke="${ink}" stroke-width=".18"/>
    <text x="${tbx + 2}" y="${tby + 3.2}" font-size="1.7" fill="${ink2}">TITLE</text><text x="${tbx + 2}" y="${tby + 7.4}" font-size="3.6" font-weight="700">${esc(b.name)}</text>
    <text x="${tbx + 2}" y="${tby + 12.2}" font-size="1.7" fill="${ink2}">SHEET</text><text x="${tbx + 2}" y="${tby + 16.4}" font-size="3">${KINDS[kind]}</text>
    <text x="${tbx + 2}" y="${tby + 21.2}" font-size="1.7" fill="${ink2}">DRAWING ID</text><text x="${tbx + 2}" y="${tby + 25.4}" font-size="2.8" font-family="JetBrains Mono,monospace">${did}</text>
    <text x="${tbx + 62}" y="${tby + 21.2}" font-size="1.7" fill="${ink2}">SCALE</text><text x="${tbx + 62}" y="${tby + 25.4}" font-size="2.8">${scale >= 1 ? scale + ' : 1' : '1 : ' + fmtMM(1 / scale)}</text>
    <text x="${tbx + 92}" y="${tby + 21.2}" font-size="1.7" fill="${ink2}">UNITS · REV</text><text x="${tbx + 92}" y="${tby + 25.4}" font-size="2.8">mm · ${m.cat.key === 'advanced' ? '0.1' : 'A'}</text>
    <text x="${tbx + 2}" y="${tby + 30.4}" font-size="1.7" fill="${ink2}">ACADEMIC CREDITS</text>
    <text x="${tbx + 2}" y="${tby + 33.4}" font-size="1.85">${esc(CREDITS[0].name)} · ${esc(CREDITS[0].role)}</text>
    <text x="${tbx + 2}" y="${tby + 36.2}" font-size="1.85">${esc(CREDITS[1].name)} · ${esc(CREDITS[1].role)}</text>
    <text x="${tbx + 62}" y="${tby + 30.4}" font-size="1.7" fill="${ink2}">STATUS</text>
  </g>
  <text x="${tbx + 62}" y="${tby + 33.6}" font-size="1.9" fill="${m.cat.key === 'advanced' ? (bp ? '#86EFAC' : '#047857') : (bp ? '#FCD34D' : '#B45309')}" font-weight="700">${m.cat.key === 'advanced' ? 'KICAD ERC/DRC PASSED' : 'STUDY DRAWING'}</text>
  <text x="${tbx + 62}" y="${tby + 36.4}" font-size="1.7" fill="${ink2}">Generated · not for fabrication</text>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SHEET.w} ${SHEET.h}" width="${SHEET.w * 4}" height="${SHEET.h * 4}" font-family="Geist,Inter,Arial,sans-serif" role="img" aria-label="${esc(b.name)} · ${KINDS[kind]} · generated drawing ${did}"><rect width="${SHEET.w}" height="${SHEET.h}" fill="${paper}"/>${fr}${g}${tb}<text x="14" y="${SHEET.h - 12}" font-size="2" fill="${ink2}">FAU Semiconductor Virtual Lab · PCB Design Hub · generated from KiCad-derived layout data</text></svg>`
  return { svg, scale, ox, oy, did, toBoard: (sx, sy) => [(sx - ox) / scale, (sy - oy) / scale] }
}
function wrap(t, n) { const out = []; let l = ''; for (const w of t.split(' ')) { if ((l + ' ' + w).trim().length > n) { out.push(l.trim()); l = w } else l += ' ' + w } if (l.trim()) out.push(l.trim()); return out }
