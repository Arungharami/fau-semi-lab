// PCB Design Hub · WebGL board viewer (three.js, loaded on demand).
// Board outline, drill holes, copper tracks and pads use the KiCad-derived layout geometry in millimetres.
// Component bodies are simplified, clearly labelled representations derived from footprint names.
import * as T from '../vendor/three.min.js'
import { kindOf } from './core.js'

const BOARD_T = 1.6, CU = .035, MASK = '#0A5C45'
const BAND = ['#1a1a1a', '#7a4a21', '#d22f27', '#ef7d1a', '#f5d90a', '#2f9e44', '#1c64d8', '#7b3fbf', '#8a8a8a', '#f2f2f2']
const GOLD = '#c7a13b', SILVER = '#b8bcc2'

function resistorBands(value) {
  const m = String(value).match(/([\d.]+)\s*([kKmMR]?)/); if (!m) return null
  let ohms = parseFloat(m[1]) * ({ k: 1e3, K: 1e3, M: 1e6, m: 1e6 }[m[2]] || 1)
  const tol = (String(value).match(/([\d.]+)\s*%/) || [])[1], t = tol ? parseFloat(tol) : 5
  const digits = t <= 1 ? 3 : 2
  if (!(ohms > 0)) return null
  let exp = Math.floor(Math.log10(ohms)) - (digits - 1), sig = Math.round(ohms / 10 ** exp)
  if (sig >= 10 ** digits) { sig /= 10; exp++ }
  const bands = String(sig).padStart(digits, '0').split('').map(d => BAND[+d])
  bands.push(exp >= 0 ? BAND[exp] : exp === -1 ? GOLD : SILVER)
  bands.push(t <= .1 ? BAND[7] : t <= .25 ? BAND[6] : t <= .5 ? BAND[5] : t <= 1 ? BAND[1] : t <= 2 ? BAND[2] : t <= 5 ? GOLD : SILVER)
  return bands
}

export function create3D(host, board, opts = {}) {
  const [W, H] = board.size, R = Math.max(W, H)
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
  const mobile = matchMedia('(max-width: 767px)').matches
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2))
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap
  host.append(renderer.domElement)
  renderer.domElement.setAttribute('role', 'img'); renderer.domElement.setAttribute('aria-label', `Interactive 3D model of ${board.name}, ${W} by ${H} millimetres. Drag to orbit, scroll to zoom.`)
  const scene = new T.Scene()
  const pmrem = new T.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = .55
  const camera = new T.PerspectiveCamera(32, 1, .5, R * 30)
  const controls = new T.OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true; controls.dampingFactor = .09; controls.minDistance = R * .45; controls.maxDistance = R * 6; controls.screenSpacePanning = true
  controls.autoRotateSpeed = 1.1

  scene.add(new T.HemisphereLight('#dfefff', '#20303f', .55))
  const key = new T.DirectionalLight('#ffffff', 2.1); key.position.set(R * .7, R * 1.6, R * .9); key.castShadow = true
  key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: R * 5 }); key.shadow.bias = -.0004
  scene.add(key)
  const rim = new T.DirectionalLight('#7fdcff', .6); rim.position.set(-R, R * .5, -R); scene.add(rim)
  const ground = new T.Mesh(new T.PlaneGeometry(R * 6, R * 6), new T.ShadowMaterial({ opacity: .28 }))
  ground.rotation.x = -Math.PI / 2; ground.position.y = -BOARD_T / 2 - 4; ground.receiveShadow = true; scene.add(ground)

  // Groups that separate for the exploded view
  const G = { back: new T.Group(), substrate: new T.Group(), front: new T.Group(), pads: new T.Group(), drill: new T.Group(), parts: new T.Group() }
  const root = new T.Group(); Object.values(G).forEach(g => root.add(g)); scene.add(root)
  const X = x => x - W / 2, Z = y => y - H / 2
  const mat = {
    mask: new T.MeshPhysicalMaterial({ color: MASK, roughness: .42, metalness: 0, clearcoat: .6, clearcoatRoughness: .35, transparent: true, opacity: 1 }),
    fr4: new T.MeshStandardMaterial({ color: '#cbb98a', roughness: .8 }),
    copper: new T.MeshStandardMaterial({ color: '#d0874f', metalness: .9, roughness: .32 }),
    pad: new T.MeshStandardMaterial({ color: '#dcc06a', metalness: .95, roughness: .25 }),
    barrel: new T.MeshStandardMaterial({ color: '#c8b06a', metalness: .9, roughness: .3, side: T.DoubleSide }),
    lead: new T.MeshStandardMaterial({ color: '#d7dbe0', metalness: 1, roughness: .22 }),
    goldPin: new T.MeshStandardMaterial({ color: '#e2c25a', metalness: 1, roughness: .2 }),
    plastic: new T.MeshStandardMaterial({ color: '#16181c', roughness: .55 }),
    hl: new T.MeshStandardMaterial({ color: '#ffe45c', emissive: '#7a6500', metalness: .3, roughness: .4 }),
  }

  // Substrate with real drill holes
  const shape = new T.Shape(); shape.moveTo(0, 0); shape.lineTo(W, 0); shape.lineTo(W, H); shape.lineTo(0, H); shape.lineTo(0, 0)
  const holes = board.parts.flatMap(p => p.pads.filter(q => q.hole?.[0]).map(q => ({ p, q })))
  holes.forEach(({ q }) => { const h = new T.Path(); h.absarc(q.at[0], q.at[1], q.hole[0] / 2, 0, Math.PI * 2, true); shape.holes.push(h) })
  const subGeo = new T.ExtrudeGeometry(shape, { depth: BOARD_T, bevelEnabled: false, curveSegments: 18 })
  subGeo.rotateX(Math.PI / 2); subGeo.translate(-W / 2, BOARD_T / 2, -H / 2)
  const substrate = new T.Mesh(subGeo, [mat.mask, mat.fr4]); substrate.castShadow = substrate.receiveShadow = true; G.substrate.add(substrate)

  // Copper tracks: one box per segment plus round end caps, on the correct side
  const netMeshes = new Map(), addNet = (n, m) => { if (!n) return; if (!netMeshes.has(n)) netMeshes.set(n, []); netMeshes.get(n).push(m) }
  for (const [x1, y1, x2, y2, tw, layer, n] of board.tracks) {
    const g = layer === 'front' ? G.front : G.back, y = layer === 'front' ? BOARD_T / 2 + CU / 2 + .01 : -BOARD_T / 2 - CU / 2 - .01
    const len = Math.hypot(x2 - x1, y2 - y1), m = mat.copper.clone()
    if (len > .001) { const seg = new T.Mesh(new T.BoxGeometry(len, CU, tw), m); seg.position.set(X((x1 + x2) / 2), y, Z((y1 + y2) / 2)); seg.rotation.y = -Math.atan2(y2 - y1, x2 - x1); g.add(seg); addNet(n, seg) }
    for (const [cx, cy] of [[x1, y1], [x2, y2]]) { const cap = new T.Mesh(new T.CylinderGeometry(tw / 2, tw / 2, CU, 14), m); cap.position.set(X(cx), y, Z(cy)); g.add(cap); addNet(n, cap) }
  }
  // Pads (both faces for through-hole) and plated barrels
  const padMeshes = []
  for (const p of board.parts) p.pads.forEach((q, j) => {
    const [px, py] = q.at, [sw, sh] = q.size, r = (q.hole?.[0] || 0) / 2
    const s = new T.Shape()
    if (q.shape === 'rect') { s.moveTo(-sw / 2, -sh / 2); s.lineTo(sw / 2, -sh / 2); s.lineTo(sw / 2, sh / 2); s.lineTo(-sw / 2, sh / 2); s.lineTo(-sw / 2, -sh / 2) }
    else s.absellipse(0, 0, sw / 2, sh / 2, 0, Math.PI * 2, false)
    if (r) { const hp = new T.Path(); hp.absarc(0, 0, r, 0, Math.PI * 2, true); s.holes.push(hp) }
    const geo = new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false, curveSegments: 16 }); geo.rotateX(Math.PI / 2)
    const faces = (q.layers || ['front', 'back']).includes('back') && r ? ['front', 'back'] : [p.side === 'back' ? 'back' : 'front']
    for (const f of faces) {
      const m = new T.Mesh(geo, mat.pad.clone()); m.position.set(X(px), f === 'front' ? BOARD_T / 2 + .06 : -BOARD_T / 2 - .01, Z(py)); m.userData = { ref: p.ref, pin: j, net: q.net }; G.pads.add(m); padMeshes.push(m); addNet(q.net, m)
    }
    if (r) { const b = new T.Mesh(new T.CylinderGeometry(r, r, BOARD_T + .02, 18, 1, true), mat.barrel); b.position.set(X(px), 0, Z(py)); G.drill.add(b) }
  })

  // Simplified component bodies
  const partGroups = new Map()
  const lead = (a, b, d = .55) => { const len = a.distanceTo(b); const m = new T.Mesh(new T.CylinderGeometry(d / 2, d / 2, len, 8), mat.lead); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); m.castShadow = true; return m }
  for (const p of board.parts) {
    const g = new T.Group(); g.userData.ref = p.ref; const top = BOARD_T / 2, k = kindOf(p), fp = p.footprint || ''
    const pads = p.pads.map(q => new T.Vector3(X(q.at[0]), top, Z(q.at[1])))
    const [bx, by, bw, bh] = p.box, cx = X(bx + bw / 2), cz = Z(by + bh / 2)
    const axial = /Axial|DO-35|DO-41|DO-204/i.test(fp) && pads.length === 2
    if (axial) {
      const [a, b] = pads, mid = a.clone().add(b).multiplyScalar(.5), dir = b.clone().sub(a), span = dir.length(); dir.normalize()
      const L = parseFloat((fp.match(/_L([\d.]+)mm/) || [])[1]) || (/DO-35/.test(fp) ? 3.8 : span * .6), D = parseFloat((fp.match(/_D([\d.]+)mm/) || [])[1]) || (/DO-35/.test(fp) ? 1.9 : 2.3)
      const len = Math.min(L, span - 1.2), cy = top + D / 2 + .25
      const body = new T.Group(); body.position.set(mid.x, cy, mid.z); body.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir)
      if (k === 'Resistor') {
        const precision = /0\.1%|0\.05%|1%/.test(p.value)
        const bm = new T.MeshPhysicalMaterial({ color: precision ? '#5b8fc9' : '#d9c39a', roughness: .5, clearcoat: .4 })
        const core = new T.Mesh(new T.CylinderGeometry(D / 2 * .86, D / 2 * .86, len * .72, 24), bm); body.add(core)
        for (const s of [-1, 1]) { const cap = new T.Mesh(new T.SphereGeometry(D / 2, 24, 12), bm); cap.scale.set(1, .55, 1); cap.position.y = s * len * .36; body.add(cap) }
        const bands = resistorBands(p.value) || []
        bands.forEach((c, n) => { const isTol = n === bands.length - 1, y = isTol ? len * .3 : -len * .3 + n * len * .13; const band = new T.Mesh(new T.CylinderGeometry(D / 2 * .9, D / 2 * .9, len * .07, 24), new T.MeshStandardMaterial({ color: c, roughness: .45, metalness: c === GOLD || c === SILVER ? .8 : 0 })); band.position.y = y; body.add(band) })
      } else {
        const glass = new T.MeshPhysicalMaterial({ color: k === 'Diode' ? '#e2662a' : '#4b5563', roughness: .15, transmission: k === 'Diode' ? .35 : 0, thickness: 1, clearcoat: 1 })
        body.add(new T.Mesh(new T.CylinderGeometry(D / 2, D / 2, len, 24), glass))
        const kIdx = p.pads.findIndex(q => /^K$/i.test(q.name)), sgn = kIdx === 0 ? -1 : 1
        const band = new T.Mesh(new T.CylinderGeometry(D / 2 + .02, D / 2 + .02, len * .14, 24), new T.MeshStandardMaterial({ color: '#111', roughness: .4 })); band.position.y = sgn * len * .36; body.add(band)
      }
      body.traverse(o => o.castShadow = true); g.add(body)
      for (const [pt, s] of [[a, -1], [b, 1]]) { const end = mid.clone().add(dir.clone().multiplyScalar(s * len / 2)); const knee = new T.Vector3(pt.x, cy, pt.z); g.add(lead(new T.Vector3(pt.x, -top - .8, pt.z), knee)); g.add(lead(knee, new T.Vector3(end.x, cy, end.z))) }
    } else if (k === 'LED' && pads.length === 2) {
      const mid = pads[0].clone().add(pads[1]).multiplyScalar(.5), dia = /D5\.0/.test(fp) ? 5 : 3, h = dia * 1.3 + 1
      const red = /green/i.test(p.value) ? '#22c55e' : /blue/i.test(p.value) ? '#3b82f6' : /yellow/i.test(p.value) ? '#facc15' : '#ef4444'
      const lm = new T.MeshPhysicalMaterial({ color: red, roughness: .1, transmission: .45, thickness: 2, emissive: red, emissiveIntensity: .25, clearcoat: 1 })
      const rimm = new T.Mesh(new T.CylinderGeometry(dia / 2 + .4, dia / 2 + .4, 1, 28), lm); rimm.position.set(mid.x, top + 2.5, mid.z)
      const cyl = new T.Mesh(new T.CylinderGeometry(dia / 2, dia / 2, h - dia / 2, 28), lm); cyl.position.set(mid.x, top + 2 + (h - dia / 2) / 2, mid.z)
      const dome = new T.Mesh(new T.SphereGeometry(dia / 2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), lm); dome.position.set(mid.x, top + 2 + h - dia / 2, mid.z)
      g.add(rimm, cyl, dome); pads.forEach(pt => g.add(lead(new T.Vector3(pt.x, -top - .8, pt.z), new T.Vector3(pt.x, top + 2.2, pt.z), .5)))
    } else if (k === 'Capacitor' && /Disc/i.test(fp) && pads.length === 2) {
      const mid = pads[0].clone().add(pads[1]).multiplyScalar(.5), D = parseFloat((fp.match(/_D([\d.]+)mm/) || [])[1]) || 5, Wd = parseFloat((fp.match(/_W([\d.]+)mm/) || [])[1]) || 2.5
      const disc = new T.Mesh(new T.CylinderGeometry(D / 2, D / 2, Wd * .8, 32), new T.MeshPhysicalMaterial({ color: '#d98a2b', roughness: .5, clearcoat: .5 }))
      disc.rotation.z = Math.PI / 2; disc.rotation.y = -Math.atan2(pads[1].z - pads[0].z, pads[1].x - pads[0].x); disc.rotation.order = 'YXZ'
      disc.position.set(mid.x, top + 1.6 + D / 2, mid.z); disc.castShadow = true; g.add(disc)
      pads.forEach(pt => g.add(lead(new T.Vector3(pt.x, -top - .8, pt.z), new T.Vector3((pt.x + mid.x) / 2, top + 1.8 + D * .25, (pt.z + mid.z) / 2), .5)))
    } else if (k === 'Capacitor' && /CP_Radial|Radial/i.test(fp)) {
      const mid = pads.reduce((a, b) => a.add(b), new T.Vector3()).multiplyScalar(1 / pads.length), D = parseFloat((fp.match(/_D([\d.]+)mm/) || [])[1]) || 5
      const can = new T.Mesh(new T.CylinderGeometry(D / 2, D / 2, D * 1.6, 32), new T.MeshPhysicalMaterial({ color: '#1d3557', roughness: .4, clearcoat: .7 })); can.position.set(mid.x, top + .5 + D * .8, mid.z); can.castShadow = true; g.add(can)
      const lid = new T.Mesh(new T.CylinderGeometry(D / 2 - .2, D / 2 - .2, .05, 32), new T.MeshStandardMaterial({ color: '#c9ced6', metalness: .9, roughness: .3 })); lid.position.set(mid.x, top + .5 + D * 1.6 + .03, mid.z); g.add(lid)
      pads.forEach(pt => g.add(lead(new T.Vector3(pt.x, -top - .8, pt.z), new T.Vector3(pt.x, top + .6, pt.z), .5)))
    } else if (/PinHeader|PinSocket/i.test(fp)) {
      const base = new T.Mesh(new T.BoxGeometry(bw * .92, 2.5, bh * .92), mat.plastic); base.position.set(cx, top + 1.25, cz); base.castShadow = true; g.add(base)
      pads.forEach(pt => { const pin = new T.Mesh(new T.BoxGeometry(.64, 11.5, .64), mat.goldPin); pin.position.set(pt.x, top + 11.5 / 2 - 3, pt.z); pin.castShadow = true; g.add(pin) })
    } else if (/TerminalBlock/i.test(fp)) {
      const blk = new T.Mesh(new T.BoxGeometry(bw * .95, 9.8, bh * .95), new T.MeshStandardMaterial({ color: '#1f7a4d', roughness: .55 })); blk.position.set(cx, top + 4.9, cz); blk.castShadow = true; g.add(blk)
      pads.forEach(pt => { const sc = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, .6, 20), mat.lead); sc.position.set(pt.x, top + 9.85, pt.z); g.add(sc) })
    } else if (/TO-92/i.test(fp)) {
      const mid = pads.reduce((a, b) => a.add(b), new T.Vector3()).multiplyScalar(1 / pads.length)
      const ang = Math.atan2(pads.at(-1).z - pads[0].z, pads.at(-1).x - pads[0].x)
      const s = new T.Shape(); s.absarc(0, 0, 2.4, Math.PI, 0, true); s.lineTo(2.4, -.4); s.lineTo(-2.4, -.4); s.lineTo(-2.4, 0)
      const geo = new T.ExtrudeGeometry(s, { depth: 4.6, bevelEnabled: false, curveSegments: 20 }); geo.rotateX(Math.PI / 2)
      const body = new T.Mesh(geo, mat.plastic); body.rotation.y = -ang; body.position.set(mid.x, top + 7.6, mid.z); body.castShadow = true; g.add(body)
      pads.forEach(pt => g.add(lead(new T.Vector3(pt.x, -top - .8, pt.z), new T.Vector3(pt.x + (mid.x - pt.x) * .4, top + 3.1, pt.z + (mid.z - pt.z) * .4), .45)))
    } else if (/DIP|SOIC/i.test(fp)) {
      const body = new T.Mesh(new T.BoxGeometry(bw * .78, 3.3, bh * .9), mat.plastic); body.position.set(cx, top + 2.2, cz); body.castShadow = true; g.add(body)
      pads.forEach(pt => g.add(lead(new T.Vector3(pt.x, -top - .6, pt.z), new T.Vector3(pt.x, top + 1.4, pt.z), .5)))
      const dot = new T.Mesh(new T.CylinderGeometry(.4, .4, .05, 16), new T.MeshStandardMaterial({ color: '#555' })); dot.position.set(pads[0].x, top + 3.9, pads[0].z); g.add(dot)
    } else {
      const hgt = k === 'Switch' ? 3.5 : k === 'Potentiometer' ? 6 : 2.5
      const body = new T.Mesh(new T.BoxGeometry(Math.max(bw * .9, 1), hgt, Math.max(bh * .9, 1)), new T.MeshStandardMaterial({ color: k === 'Potentiometer' ? '#2563eb' : '#2b2f36', roughness: .5 })); body.position.set(cx, top + hgt / 2 + .3, cz); body.castShadow = true; g.add(body)
      pads.forEach(pt => g.add(lead(new T.Vector3(pt.x, -top - .6, pt.z), new T.Vector3(pt.x, top + .4, pt.z), .5)))
    }
    if (p.side === 'back') { g.scale.y = -1 }
    g.traverse(o => { if (o.isMesh) o.userData.ref = p.ref })
    G.parts.add(g); partGroups.set(p.ref, g)
  }

  // Labels as crisp HTML overlay
  const labelLayer = document.createElement('div'); labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'; host.append(labelLayer)
  const labels = board.parts.map(p => { const el = document.createElement('span'); el.className = 'v3-label'; el.textContent = p.ref; labelLayer.append(el); const g = partGroups.get(p.ref); const bb = new T.Box3().setFromObject(g); return { el, ref: p.ref, pos: new T.Vector3((bb.min.x + bb.max.x) / 2, bb.max.y + .4, (bb.min.z + bb.max.z) / 2), g } })

  // State and animation
  const state = { explode: 0, explodeTarget: 0, labels: opts.labels ?? true, sel: '', net: '', transparent: false, visible: { front: true, back: true, pads: true, drill: true, parts: true, substrate: true } }
  let tween = null, raf = 0, dirty = true, running = true, inView = true
  const views = { iso: [.75, .95, 1.05], top: [0, 1.9, .001], bottom: [0, -1.9, .001], front: [0, .55, 1.6], rear: [0, .55, -1.6], side: [1.7, .5, 0] }
  function setView(name, anim = true) {
    const v = views[name] || views.iso, aspect = renderer.domElement.clientWidth / Math.max(1, renderer.domElement.clientHeight), half = 16 * Math.PI / 180, hHalf = Math.atan(Math.tan(half) * aspect), rad = Math.hypot(W, H) / 2 + 4
    // bounding-sphere fit: the whole board (plus part height) stays in frame for any view and aspect
    const to = new T.Vector3(...v).normalize().multiplyScalar(rad * .94 / Math.sin(Math.min(half, hHalf))), target = new T.Vector3(0, 0, 0)
    if (name === 'bottom') camera.up.set(0, 0, -1); else camera.up.set(0, 1, 0)
    if (!anim || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(to); controls.target.copy(target); controls.update(); dirty = true; return }
    tween = { from: camera.position.clone(), to, tf: controls.target.clone(), tt: target, t0: performance.now(), d: 600 }; dirty = true
  }
  function applyExplode(e) {
    G.back.position.y = -e * 6; G.substrate.position.y = 0; G.drill.position.y = 0
    G.front.position.y = e * 6; G.pads.position.y = 0; G.parts.position.y = e * 14
    G.pads.children.forEach(m => { m.position.y = (m.position.y > 0 ? BOARD_T / 2 + .06 : -BOARD_T / 2 - .01) + (m.position.y > 0 ? e * 3 : -e * 3) })
  }
  function applyHighlight() {
    const { sel, net } = state
    netMeshes.forEach((arr, n) => arr.forEach(m => { const on = net && n === net; m.material.emissive?.set(on ? '#7a6500' : '#000'); if (m.material.color) m.material.color.set(on ? '#ffe45c' : (padMeshes.includes(m) ? '#dcc06a' : '#d0874f')); m.material.transparent = !!net && !on; m.material.opacity = net && !on ? .35 : 1 }))
    partGroups.forEach((g, ref) => g.traverse(o => { if (!o.isMesh) return; if (!o.userData.base) o.userData.base = { t: o.material.transparent, op: o.material.opacity }; const fade = sel && ref !== sel && state.isolate; o.material.transparent = fade || o.userData.base.t; o.material.opacity = fade ? .12 : o.userData.base.op }))
    labels.forEach(l => l.el.classList.toggle('sel', l.ref === sel))
    dirty = true
  }
  function resize() { const r = host.getBoundingClientRect(); if (!r.width || !r.height) return; renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); dirty = true }
  const ro = new ResizeObserver(resize); ro.observe(host)
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) loop() }); io.observe(host)
  const vis = () => { if (!document.hidden) loop() }; document.addEventListener('visibilitychange', vis)
  controls.addEventListener('change', () => dirty = true)
  const v = new T.Vector3()
  function updateLabels() {
    const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight
    labels.forEach(l => { const show = state.labels && state.visible.parts; l.el.style.display = show ? '' : 'none'; if (!show) return; v.copy(l.pos); v.y += G.parts.position.y; v.project(camera); l.el.style.left = ((v.x + 1) / 2 * w) + 'px'; l.el.style.top = ((1 - v.y) / 2 * h) + 'px'; l.el.style.opacity = v.z < 1 ? 1 : 0 })
  }
  function loop() {
    if (raf || !running) return
    const tick = now => {
      raf = 0; if (!running || !inView || document.hidden) return
      if (tween) { const t = Math.min(1, (now - tween.t0) / tween.d), e = 1 - Math.pow(1 - t, 3); camera.position.lerpVectors(tween.from, tween.to, e); controls.target.lerpVectors(tween.tf, tween.tt, e); if (t >= 1) tween = null; dirty = true }
      if (Math.abs(state.explode - state.explodeTarget) > .001) { state.explode += (state.explodeTarget - state.explode) * .14; applyExplode(state.explode); dirty = true }
      const moving = controls.update() || controls.autoRotate
      if (dirty || moving) { renderer.render(scene, camera); updateLabels(); dirty = false }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }
  // Picking
  const ray = new T.Raycaster(), ptr = new T.Vector2(); let down = null
  renderer.domElement.addEventListener('pointerdown', e => down = [e.clientX, e.clientY])
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return
    const r = renderer.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, camera)
    const hit = ray.intersectObjects([...G.pads.children, ...G.parts.children], true).find(h => h.object.visible && h.object.userData.ref)
    if (hit) opts.onSelect?.(hit.object.userData.ref, hit.object.userData.net ?? null); else opts.onSelect?.('', null)
  })

  resize(); setView('iso', false); applyHighlight(); loop()
  const api = {
    setView, renderer,
    explode(on) { state.explodeTarget = on ? 1 : 0; loop() },
    get exploded() { return state.explodeTarget > 0 },
    setLayer(name, on) { state.visible[name] = on; if (name === 'substrate') G.substrate.visible = on; else if (G[name]) G[name].visible = on; if (name === 'drill') { mat.barrel.color.set(on ? '#c8b06a' : '#c8b06a') } dirty = true; loop() },
    setDrillHighlight(on) { mat.barrel.emissive = new T.Color(on ? '#00b8d9' : '#000'); mat.barrel.emissiveIntensity = on ? .9 : 0; dirty = true; loop() },
    setTransparent(on) { state.transparent = on; mat.mask.opacity = on ? .3 : 1; mat.mask.depthWrite = !on; mat.fr4.transparent = on; mat.fr4.opacity = on ? .3 : 1; dirty = true; loop() },
    setLabels(on) { state.labels = on; dirty = true; loop() },
    select(ref, isolate = false) { state.sel = ref || ''; state.isolate = isolate; applyHighlight(); loop() },
    highlightNet(n) { state.net = n || ''; applyHighlight(); loop() },
    autoRotate(on) { controls.autoRotate = on; loop() },
    focusPart(ref) { const g = partGroups.get(ref); if (!g) return; const bb = new T.Box3().setFromObject(g), c = bb.getCenter(new T.Vector3()); const dir = camera.position.clone().sub(controls.target).normalize(); tween = { from: camera.position.clone(), to: c.clone().add(dir.multiplyScalar(R * 1.1)), tf: controls.target.clone(), tt: c, t0: performance.now(), d: 560 }; loop() },
    screenshot(name = board.slug + '-3d.png') { renderer.render(scene, camera); return new Promise(res => renderer.domElement.toBlob(b => res({ blob: b, name }), 'image/png')) },
    reset() { state.explodeTarget = 0; api.select(''); api.highlightNet(''); api.setTransparent(false); controls.autoRotate = false; setView('iso') },
    destroy() { running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis); controls.dispose(); scene.traverse(o => { o.geometry?.dispose?.() }); renderer.dispose(); pmrem.dispose(); renderer.domElement.remove(); labelLayer.remove() },
  }
  return api
}
