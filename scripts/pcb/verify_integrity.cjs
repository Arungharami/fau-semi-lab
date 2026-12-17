// Verifies that the redesign preserved every engineering asset.
// Compares board data, the 176 sheet files and the 4 KiCad packages with
// scripts/pcb/baseline.json (hashes recorded from commit be0f1d5, before the redesign),
// then checks that every derived file the site links to exists.
// Usage: node scripts/pcb/verify_integrity.cjs
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto')
const root = path.join(__dirname, '..', '..'), pcb = path.join(root, 'pcb')
const sha = b => crypto.createHash('sha256').update(b).digest('hex')
const base = JSON.parse(fs.readFileSync(path.join(__dirname, 'baseline.json'), 'utf8'))
let fail = 0; const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fail++ }

const ctx = {}; vm.createContext(ctx)
vm.runInContext(fs.readFileSync(path.join(pcb, 'data.js'), 'utf8') + '\n' + fs.readFileSync(path.join(pcb, 'app', 'data-advanced.js'), 'utf8') + '\n;globalThis.__b = boards', ctx)
const boards = ctx.__b
check(boards.length === base.boards, `board count ${boards.length} (baseline ${base.boards})`)
check(sha(JSON.stringify(boards)) === base.boardsSha256, 'board geometry, parts, pads, tracks and nets identical to baseline')

let bad = base.sheets.filter(([f, h]) => !fs.existsSync(path.join(pcb, 'sheets', f)) || sha(fs.readFileSync(path.join(pcb, 'sheets', f))) !== h)
check(!bad.length, `${base.sheets.length - bad.length}/${base.sheets.length} sheet files (88 PDFs + 88 previews) byte-identical${bad.length ? ': ' + bad.map(b => b[0]).join(', ') : ''}`)
bad = base.kits.filter(([f, h]) => !fs.existsSync(path.join(pcb, 'kits', f)) || sha(fs.readFileSync(path.join(pcb, 'kits', f))) !== h)
check(!bad.length, `${base.kits.length - bad.length}/${base.kits.length} KiCad packages byte-identical`)

const missing = []
boards.forEach((b, i) => {
  for (const s of [0, 1]) {
    const pdf = path.join(pcb, 'sheets', `${i}-${s}.pdf`); if (!fs.existsSync(pdf)) missing.push(pdf)
    if (!fs.existsSync(path.join(pcb, 'vector', `${i}-${s}-0.svg`))) missing.push(`vector/${i}-${s}-0.svg`)
  }
  if (!fs.existsSync(path.join(pcb, 'vector', `${i}.json`))) missing.push(`vector/${i}.json`)
})
check(!missing.length, `vector previews and text indexes present for all ${boards.length} boards${missing.length ? ': ' + missing.slice(0, 5).join(', ') : ''}`)
const routes = ['', 'explore', 'single-sided', 'double-sided', 'advanced', 'blueprints', 'designer', 'learn', 'introduction', 'workflow', 'machines', 'workspace', 'about']
const noShell = routes.filter(r => !fs.existsSync(path.join(pcb, r, 'index.html')))
check(!noShell.length, `${routes.length} route shells present (existing URLs kept)${noShell.length ? ': ' + noShell.join(', ') : ''}`)
const v = JSON.parse(fs.readFileSync(path.join(pcb, 'app', 'validation.json'), 'utf8'))
check(Object.keys(v).length === 4, `validation reports for ${Object.keys(v).length} KiCad packages`)
process.exit(fail ? 1 : 0)
