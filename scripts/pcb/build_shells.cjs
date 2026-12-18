// Writes the identical static HTML shell to pcb/index.html and every route folder.
// Run: node scripts/pcb/build_shells.cjs
const fs = require('fs'), path = require('path')
const root = path.join(__dirname, '..', '..', 'pcb')
const routes = ['', 'explore', 'single-sided', 'double-sided', 'advanced', 'blueprints', 'designer', 'learn', 'introduction', 'workflow', 'machines', 'workspace', 'about']
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>PCB Design Hub · FAU Semiconductor Virtual Lab</title>
<meta name="description" content="Learn PCB engineering through interactive schematics, editable designs, downloadable KiCad projects and laboratory-ready learning workflows. 44 board designs from Florida Atlantic University.">
<meta name="theme-color" content="#081525">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/pcb/app/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/pcb/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/pcb/app/tokens.css">
<link rel="stylesheet" href="/pcb/app/app.css">
<link rel="modulepreload" href="/pcb/app/core.js">
<script>try{var t=JSON.parse(localStorage.getItem('pdh:pref:theme'));if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div id="app-header"></div>
<main id="main" tabindex="-1"><noscript><div style="padding:48px 24px;max-width:720px;margin:auto"><h1>PCB Design Hub</h1><p>This interactive engineering platform needs JavaScript. The original drawings remain available: schematic and layout PDFs are in <code>/pcb/sheets/</code>.</p></div></noscript></main>
<div id="app-footer"></div>
<script src="/pcb/data.js" defer></script>
<script src="/pcb/app/data-advanced.js" defer></script>
<script type="module" src="/pcb/app/main.js"></script>
</body>
</html>
`
for (const r of routes) { const dir = path.join(root, r); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html) }
console.log('wrote', routes.length, 'shells')
