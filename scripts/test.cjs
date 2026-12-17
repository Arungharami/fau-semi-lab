const fs=require('fs'),assert=require('node:assert/strict');
const js=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const elements={},document={getElementById:id=>elements[id]??={value:"",dataset:{},addEventListener(){},showModal(){},close(){},style:{},classList:{toggle(){}},setAttribute(){},removeAttribute(){}},querySelectorAll:()=>[],addEventListener(){},createElement:()=>({click(){}})};
const window={addEventListener(){}},location={hash:''};
let exported;
const URL={createObjectURL(x){exported=x},revokeObjectURL(){}};
eval(js+`
assert.equal(data.length,11);
assert.equal(Object.keys(photographs).length,data.length);
const gallery=el('cards').innerHTML;
assert.equal((gallery.match(/<img /g)||[]).length,data.length);
assert.equal((gallery.match(/videoBtn/g)||[]).length,data.length);
el('homeGroup').value='P';catalog();
assert.equal((el('cards').innerHTML.match(/<img /g)||[]).length,3);
el('homeGroup').value='';catalog('2450');
assert.equal((el('cards').innerHTML.match(/<img /g)||[]).length,1);
assert.ok(el('cards').innerHTML.includes('photos/T2.jpg'));
catalog();

for (const [idx,d] of data.entries()){
 const m=media[d.id],p=photographs[d.id];
 assert.match(p.page,/^https:/);
 assert.equal(fs.readFileSync(p.local).readUInt16BE(0),0xffd8);
 for(const item of [d.model,p.local,m.pdf,youtube(m),machinePDF(d)])assert.ok(gallery.includes(item),item);
 assert.ok(fs.existsSync(machinePDF(d)));
 assert.match(m.vid,/^[A-Za-z0-9_-]{11}$/);
 assert.ok(m.pdf.startsWith('https://'));
 location.hash='#machine-'+d.id;
 openRoute();
 assert.ok(el('detail').innerHTML.includes(youtube(m)));
 assert.ok(el('detail').innerHTML.includes(m.pdf));
 assert.ok(el('detail').innerHTML.includes(p.local));
 assert.ok(el('collection').innerHTML.includes(p.local));
}
el('videoFilter').value='Exact model';el('videoFilter').onchange();
assert.match(el('catalogCount').textContent,/6 of 11/);
assert.equal(sum(),sum("P")+sum("I")+sum("T"));assert.equal(units(),18);assert.equal(sum('P')+sum('I')+sum('T'),sum());
for(const name of ['lab','catalog','budget','buy']){
 render(name);
 assert.doesNotMatch(Object.values(elements).map(x=>x.innerHTML||'').join(' '),/763,?250[.]21|267,?749[.]79|unallocated/i);
}
reset('shared');assert.equal(sum(),62825021);reset('auto');assert.equal(sum(),95636021);assert.match(el('stress').innerHTML,/20,996.23 above/);
reset('base');lines[3].q=2;update();assert.match(el('budgetStatus').innerHTML,/182,250.21/);
reset('base');el('export').onclick(); exported.text().then(s=>{assert.doesNotMatch(s,/763250[.]21|267749[.]79|unallocated/i);data.forEach(d=>assert.ok(s.includes(youtube(media[d.id]))));console.log('Catalog, routes, CSV and totals passed')});
`);
