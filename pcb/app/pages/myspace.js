import { $, esc, icon, BASE, ALL, boardUrl, store, prefs, favorites, drafts, saveFile, toast, setTitle, applyTheme, currentTheme, LEARN_INDEX, badge } from '../core.js'
import { validateDraft } from './designer.js'

const BACKUP = 'pcb-design-hub/backup@1'
const KEYS = ['favorites', 'recent', 'downloads', 'comparisons', 'learn', 'compat', 'compare-sel', 'pref:theme', 'pref:ws', 'pref:lib-view', 'pref:lib-sort', 'pref:grid', 'pref:learn-eng', 'pref:learn-simple']

export default async function myspace({ main }) {
  setTitle('My Workspace')
  const list = await drafts.all(), favs = favorites.all(), recent = store.get('recent', []), dls = store.get('downloads', []), cmps = store.get('comparisons', []), learn = store.get('learn', { done: [], last: 1 })
  const ago = t => { const s = (Date.now() - t) / 1000; return s < 90 ? 'just now' : s < 5400 ? Math.round(s / 60) + ' min ago' : s < 129600 ? Math.round(s / 3600) + ' h ago' : new Date(t).toLocaleDateString() }
  const ws = prefs.get('ws', {})
  main.innerHTML = `<div class="container"><header class="page-head"><div class="stack"><p class="eyebrow">Personal</p><h1 class="h-page">My Workspace</h1><p class="lead">Your boards, progress and preferences. No account needed.</p></div>
    <div class="row"><button class="btn" id="backup">${icon('download')}Back up</button><label class="btn" for="restore">${icon('upload')}Restore</label><input type="file" id="restore" accept=".json,application/json" hidden></div></header>
  <div class="notice notice-info" style="margin-bottom:24px">${icon('info')}<div><strong>Stored on this browser only.</strong> Drafts use IndexedDB and everything else uses local storage. Clearing site data or switching devices removes it, so back up regularly. The backup file is JSON and is validated before restore.</div></div>
  <div class="ws-grid">
    <section class="card card-pad" style="grid-column:span 2"><div class="section-head" style="margin-bottom:12px"><h2 class="h-card">Saved boards · custom drafts</h2><a class="btn btn-sm btn-primary" href="${BASE}designer?new=1">${icon('plus')}New</a></div>${list.length ? `<ul class="mini-list">${list.map(d => `<li>${icon('board')}<a href="${BASE}designer?draft=${d.id}">${esc(d.name)}</a><span class="xs muted">Rev ${d.rev || 0} · ${d.parts.length} parts · ${ago(d.updated)}</span></li>`).join('')}</ul>` : '<p class="small muted">No drafts yet. Customize any design or create one.</p>'}</section>
    <section class="card card-pad"><h2 class="h-card" style="margin-bottom:12px">Learning progress</h2><div class="row" style="margin-bottom:10px"><b style="font-size:28px">${learn.done.length}/10</b><span class="small muted">modules complete</span></div><div class="progress"><i style="width:${learn.done.length * 10}%"></i></div><a class="btn btn-sm" style="margin-top:14px" href="${BASE}learn?m=${learn.last || 1}">${icon('play')}Resume: ${esc(LEARN_INDEX[(learn.last || 1) - 1])}</a></section>
    <section class="card card-pad"><h2 class="h-card" style="margin-bottom:12px">Favorite designs</h2>${favs.length ? `<ul class="mini-list">${favs.filter(i => ALL[i]).map(i => `<li>${icon('star')}<a href="${boardUrl(i)}">${esc(ALL[i].name)}</a><span class="num muted">${ALL[i].id}</span></li>`).join('')}</ul>` : '<p class="small muted">Star boards in the library to collect them here.</p>'}</section>
    <section class="card card-pad"><h2 class="h-card" style="margin-bottom:12px">Recently opened</h2>${recent.length ? `<ul class="mini-list">${recent.filter(r => ALL[r.i]).map(r => `<li>${icon('clock')}<a href="${boardUrl(r.i)}">${esc(ALL[r.i].name)}</a><span class="xs muted">${ago(r.t)}</span></li>`).join('')}</ul>` : '<p class="small muted">Boards you open appear here.</p>'}</section>
    <section class="card card-pad"><h2 class="h-card" style="margin-bottom:12px">Saved comparisons</h2>${cmps.length ? `<ul class="mini-list">${cmps.map(c => `<li>${icon('compare')}<a href="${BASE}explore" data-cmp="${c.ids.join(',')}">${c.ids.map(i => ALL[i]?.id).join(' · ')}</a><span class="xs muted">${ago(c.t)}</span></li>`).join('')}</ul>` : '<p class="small muted">Compare boards in the library and save the result.</p>'}</section>
    <section class="card card-pad" style="grid-column:span 2"><h2 class="h-card" style="margin-bottom:12px">Download history</h2>${dls.length ? `<ul class="mini-list">${dls.slice(0, 12).map(d => `<li>${icon('download')}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(d.label)}</span><span class="xs muted">${ago(d.t)}</span></li>`).join('')}</ul>` : '<p class="small muted">Files you download are listed here.</p>'}</section>
    <section class="card card-pad"><h2 class="h-card" style="margin-bottom:12px">Preferences</h2><div class="stack" style="gap:12px"><label class="field">Appearance<select class="select" id="p-theme">${['system', 'light', 'dark'].map(t => `<option value="${t}"${currentTheme() === t ? ' selected' : ''}>${t[0].toUpperCase() + t.slice(1)}</option>`).join('')}</select></label><label class="field">Library view<select class="select" id="p-view">${['grid', 'list', 'table'].map(t => `<option${prefs.get('lib-view', 'grid') === t ? ' selected' : ''}>${t}</option>`).join('')}</select></label><div class="field">Workspace layout<span class="small muted">Left ${ws.left || 240}px · inspector ${ws.right || 320}px · drawing theme ${ws.theme || 'paper'}</span><button class="btn btn-sm" id="reset-layout" style="align-self:flex-start">Reset layout</button></div></div></section>
  </div>
  <section class="section-tight"><div class="card card-pad row" style="justify-content:space-between"><div><b>Clear local data</b><p class="small muted">Removes favorites, history, progress, preferences and all drafts from this browser.</p></div><button class="btn" id="wipe" style="color:var(--error)">${icon('trash')}Clear everything</button></div></section></div>`

  main.addEventListener('change', async e => {
    if (e.target.id === 'p-theme') applyTheme(e.target.value)
    if (e.target.id === 'p-view') { prefs.set('lib-view', e.target.value); toast('Library view saved') }
    if (e.target.id === 'restore') {
      const f = e.target.files[0]; if (!f) return
      try {
        const j = JSON.parse(await f.text())
        if (j.schema !== BACKUP || typeof j.data !== 'object' || !Array.isArray(j.drafts)) throw new Error('not a PCB Design Hub backup')
        const bad = j.drafts.map((d, k) => [k, validateDraft(d)]).filter(([, e]) => e.length)
        if (bad.length) throw new Error(`draft ${bad[0][0] + 1}: ${bad[0][1][0]}`)
        for (const k of Object.keys(j.data)) if (!KEYS.includes(k)) throw new Error('unexpected key ' + k)
        if (!confirm(`Restore ${j.drafts.length} drafts and your saved data from ${new Date(j.created).toLocaleString()}? Existing items with the same IDs will be replaced.`)) return
        Object.entries(j.data).forEach(([k, v]) => store.set(k, v)); for (const d of j.drafts) await drafts.put(d)
        toast('Backup restored'); setTimeout(() => location.reload(), 600)
      } catch (er) { toast('Restore failed: ' + er.message, 'alert') }
    }
  })
  main.addEventListener('click', async e => {
    const t = e.target.closest('button,a'); if (!t) return
    if (t.id === 'backup') { const data = {}; KEYS.forEach(k => { const v = store.get(k); if (v !== undefined) data[k] = v }); saveFile(`pcb-design-hub-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ schema: BACKUP, created: Date.now(), note: 'Local data from PCB Design Hub. Restore it from My Workspace.', data, drafts: await drafts.all() }, null, 1), 'application/json') }
    if (t.id === 'reset-layout') { store.del('pref:ws'); toast('Workspace layout reset'); setTimeout(() => location.reload(), 500) }
    if (t.dataset.cmp) store.set('compare-sel', t.dataset.cmp.split(',').map(Number))
    if (t.id === 'wipe' && confirm('Clear all PCB Design Hub data from this browser? Back up first if you need it.')) { Object.keys(localStorage).filter(k => k.startsWith('pdh:') || /^step\d+-\d+$/.test(k)).forEach(k => localStorage.removeItem(k)); for (const d of await drafts.all()) await drafts.del(d.id); toast('Local data cleared', 'trash'); setTimeout(() => location.reload(), 600) }
  })
}
