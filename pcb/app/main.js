// PCB Design Hub · router. Every existing URL is preserved; each maps to a lazily imported page module.
import { renderShell, $, esc, BASE } from './core.js'

const parts = location.pathname.replace(/\/+$/, '').split('/')
const page = parts[1] === 'pcb' ? (parts[2] || '') : ''
const params = new URLSearchParams(location.search)
const ROUTES = {
  '': 'home', explore: 'library', 'single-sided': 'library', 'double-sided': 'library', advanced: 'library',
  blueprints: params.has('id') ? 'board' : 'library',
  designer: 'designer', learn: 'learn', introduction: 'learn', workflow: 'learn',
  machines: 'machines', workspace: 'myspace', about: 'about',
}
renderShell(page)
const mod = ROUTES[page]
const main = $('#main')
if (!mod) {
  main.innerHTML = `<div class="container section"><p class="eyebrow">404</p><h1 class="h-page" style="margin:12px 0">This page does not exist</h1><p class="lead">Try the <a href="${BASE}explore">design library</a> or press <kbd>Ctrl</kbd> <kbd>K</kbd> to search.</p></div>`
} else {
  import(`./pages/${mod}.js`).then(m => m.default({ page, params, main })).then(() => main.classList.add('page-enter')).catch(err => {
    console.error(err)
    main.innerHTML = `<div class="container section"><h1 class="h-page">Something went wrong</h1><p class="lead" style="margin-top:12px">${esc(err.message)}</p><p style="margin-top:16px"><a class="btn" href="">Reload</a></p></div>`
  })
}
