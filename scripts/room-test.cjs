const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
assert.ok(html.includes('href="/pcb/"')&&html.includes('data-tab="room"'));
assert.equal(fs.readFileSync('assets/room.jpg').readUInt16BE(0),0xffd8);
const elements={},store=new Map(),ctx2D={fillRect(){},beginPath(){},lineTo(){},closePath(){},fill(){}};
let lastDownload,interval;
const el=id=>elements[id]??={id,value:'',style:{},dataset:{},clientWidth:390,naturalWidth:1824,complete:true,
 setAttribute(k,v){this[k]=v},addEventListener(){},classList:{toggle(){}},getContext(k){return k==='2d'?ctx2D:null}};
const app={window:null,TextEncoder,Blob,location:{hash:'#room'},
 document:{getElementById:el,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({click(){}})},
 URL:{createObjectURL(blob){lastDownload=blob;return 'blob:test'}},setTimeout(){},setInterval(fn){interval=fn;return 1},clearInterval(){interval=null},
 addEventListener(){},removeEventListener(){},cancelAnimationFrame(){},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}};
app.window=app;vm.createContext(app);
for(const file of ['room-model.js','room-view.js','room.js'])vm.runInContext(fs.readFileSync(file,'utf8'),app);
vm.runInContext(html.split('<script>')[1].split('</script>')[0]+';window.equipment=data',app);
const {LabGeometry:{model,ids},RoomView:{glb,mesh,camera},equipment}=app;
const codes=Array.from(ids,id=>id.split('-')[0]).sort();
assert.deepEqual(codes,Array.from(equipment).flatMap(d=>Array(d.qty).fill(d.id)).sort());
assert.equal(new Set(ids).size,18);
for(const [w,d] of [[12,10],[18,14],[14.5,11],[12,14]]){
 const scene=model(w,d),m=mesh(scene);
 assert.ok(m.values.every(Number.isFinite));assert.equal(m.values.length%27,0);
 const view=camera(scene,.365,.606,1,w===12&&d===10);
 const points=scene.bays.map(b=>view.project([b.x,1.9,b.z]));
 for(const [i,b] of scene.bays.entries()){
  assert.ok(m.ranges.some(r=>r.name===ids[i]&&r.count>0));
  assert.ok(Math.abs(b.x)<w/2&&Math.abs(b.z)<d/2);
  for(const a of [0,.365,2,3.8,5.1]){
   const cam=camera(scene,a,.606,2,false,b);
   assert.ok(cam.project([b.x,1.9,b.z]).every(v=>v>0&&v<1));
  }
  if(w===12&&d===10)for(const pt of points.slice(i+1)){
   const [x,y]=points[i];
   assert.ok(Math.abs(pt[0]-x)*330>26||Math.abs(pt[1]-y)*330/1.52>19,'Default mobile markers overlap')
  }
 }
 const bytes=Buffer.from(glb(scene)),length=bytes.readUInt32LE(12);
 assert.equal(bytes.toString('utf8',0,4),'glTF');assert.equal(bytes.readUInt32LE(4),2);
 assert.equal(bytes.readUInt32LE(8),bytes.length);assert.equal(bytes.readUInt32LE(20+length)+28+length,bytes.length);
 const json=JSON.parse(bytes.toString('utf8',20,20+length));
 assert.ok(ids.every(id=>json.nodes.some(n=>n.name===id)));
 assert.equal(json.buffers[0].byteLength,m.values.byteLength);
}
assert.equal(el('view').dataset.view,'room');
for(const [i,id] of ids.entries()){
 el('pin'+i).onclick();assert.equal(el('unit').value,id);
 const d=equipment.find(d=>d.id===id.split('-')[0]);
 assert.ok(el('snapshot').innerHTML.includes(d.model)&&el('snapshot').innerHTML.includes(d.acceptance));
}
el('plan').onclick();assert.equal(el('flat').hidden,false);assert.equal(el('turnL').disabled,true);
el('orbit').onclick();assert.equal(el('still').hidden,false);el('turnL').onclick();el('plus').onclick();
el('pin3').onclick();el('task0').onchange({target:{checked:true}});el('task2').onchange({target:{checked:true}});
assert.equal(el('allChecks').value,2);
el('rw').valueAsNumber=14;el('rd').valueAsNumber=11;el('swap').value=4;
el('layoutEdit').onsubmit({preventDefault(){}});
assert.match(el('size').textContent,/154 m²/);assert.match(el('snapshot').innerHTML,/North 2/);
assert.equal(el('allChecks').value,1);
app.render('lab');app.render('room');assert.match(el('snapshot').innerHTML,/North 2/);
assert.equal(el('task2').checked,true);el('glb').onclick();assert.equal(lastDownload.type,'model/gltf-binary');
el('roomCSV').onclick();
lastDownload.text().then(csv=>{
 assert.equal(csv.split('\r\n').length,19);
 assert.ok(csv.includes('Checked locally')&&csv.includes('North 2')&&csv.includes('Finetech'));
 assert.doesNotMatch(csv,/763,?250[.]21|267,?749[.]79|unallocated/i);
 console.log('Room geometry, 18 stations, mobile pin spacing, setup, storage, tour, GLB and CSV passed')
});
el('restore').onclick();assert.match(el('size').textContent,/120 m²/);
el('play').onclick();for(let i=1;i<11;i++)interval();assert.equal(interval,null);assert.match(el('lesson').textContent,/11 \/ 11/);
el('play').onclick();app.render('lab');assert.equal(interval,null);
