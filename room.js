/* The room always models the proposed baseline. Editing the budget is independent. */
(function(root){
 const key='chip-hub-room-v1', {model,ids}=root.LabGeometry, {camera,viewer,glb}=root.RoomView;
 const checks=['Footprint and bench reviewed','Utilities and access reviewed','Training and acceptance planned'];
 const zones={P:'Packaging',I:'Integration',T:'Testing'};
 const groups=[[0,1,2],[3,4],[5,6],[7,8,9],[10,11,12,13],[14,15,16,17]];
 const machine=id=>id.split('-')[0];
 const stops=[
  ['P2','Compare sample surfaces'],['I2','Compare adhesive deposits'],['I1','Check die placement'],
  ['P3','Review curing records'],['P1','Trace the wire connections'],['I3-1','Inspect a wire loop'],
  ['T1','Locate electrical contacts'],['T2-1','Read a current–voltage curve'],['T4-1','Compare impedance'],
  ['T5','Review changes after thermal exposure'],['T3','Review bond strength on a separate sample']
 ];
 function defaults(){return {w:12,d:10,order:ids.slice(),checks:{}}}
 function load(){
  const state=defaults();
  try{
   const saved=JSON.parse(root.localStorage.getItem(key));
   if(!saved)return state;
   if(saved.w>=12&&saved.w<=18&&saved.d>=10&&saved.d<=14&&[saved.w,saved.d].every(n=>Number.isInteger(n*2))
      &&Array.isArray(saved.order)&&saved.order.length===ids.length&&new Set(saved.order).size===ids.length
      &&groups.every(g=>g.every(i=>g.some(j=>ids[j]===saved.order[i])))){
    state.w=saved.w;state.d=saved.d;state.order=saved.order
   }
   for(const id of ids)state.checks[id]=checks.map((_,k)=>saved.checks?.[id]?.[k]===true)
  }catch{}
  return state
 }
 function download(blob,name){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='FAU-concept-'+name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),8000)
 }
 function csv(scene,byID,tasks){
  const rows=[['Concept unit','Proposed machine','Model','Zone','Bench','Room width (m)','Room depth (m)','Bench center from west (m)','Bench center from north (m)',...checks,'Vendor acceptance request','Supplier URL']];
  scene.order.forEach((id,i)=>{
   const d=byID[machine(id)],b=scene.bays[i];
   rows.push([id,d.name,d.model,zones[id[0]],b.name,scene.w,scene.d,(b.x+scene.w/2).toFixed(3),(b.z+scene.d/2).toFixed(3),...checks.map((_,j)=>tasks[id]?.[j]?'Checked locally':'Pending'),d.acceptance,d.url])
  });
  return rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')
 }
 function startRoom(host,data,media,photos){
  const byID=Object.fromEntries(data.map(d=>[d.id,d])),state=load(),el=id=>document.getElementById(id);
  const options=ids.map(id=>'<option value="'+id+'">'+id+' · '+byID[machine(id)].name+'</option>').join('');
  const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
  const tool=(id,label,path)=>'<button title="'+label+'" aria-label="'+label+'" id="'+id+'">'+icon(path)+'</button>';
  host.innerHTML=`
   <div class="roomHead">
    <div><h2>3D lab room</h2><p>18 proposed units · 11 machine types · 3 work zones</p></div>
    <div class="roomActions"><button id="layoutToggle" aria-expanded="false" aria-controls="layoutEdit">${icon('M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z')}Edit layout</button>
     <button id="roomCSV">Setup CSV</button><button id="glb" class="solid">${icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4')}3D model</button></div>
   </div>
   <form id="layoutEdit" class="box" hidden>
    <div class="roomActions">
     <label>Width (m)<input id="rw" required type="number" min="12" max="18" step=".5"></label>
     <label>Depth (m)<input id="rd" required type="number" min="10" max="14" step=".5"></label>
     <label>Swap selected unit with<select id="swap"></select></label>
     <button class="solid">Apply layout</button><button id="restore" type="button">Restore layout</button>
    </div>
    <p>Try widths of 12–18 m and depths of 10–14 m in 0.5 m steps. Swaps stay within a bench group. Resizing clears placement and utility checks for every unit. Swapping clears these checks for the two moved units. The budget stays separate.</p>
   </form>
   <div class="roomGrid">
    <section class="roomLeft">
     <div class="box roomBox">
      <div class="roomBar"><div class="modes">
       <button id="orbit" aria-pressed="true">3D view</button><button id="plan" aria-pressed="false">Floor plan</button></div>
       <div class="roomTools">
       ${tool('turnL','Rotate left','M3 11a9 9 0 1 1 2 7M3 4v7h7')}${tool('turnR','Rotate right','M21 11a9 9 0 1 0-2 7M21 4v7h-7')}
       ${tool('minus','Zoom out','M5 12h14')}${tool('plus','Zoom in','M5 12h14M12 5v14')}${tool('homeCam','Reset view','M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6')}
       </div>
      </div>
      <div id="stage3d" role="group" aria-label="Interactive room with selectable equipment">
       <img id="still" src="assets/room.jpg" alt="Concept cutaway of the proposed semiconductor lab with two student islands and perimeter benches">
       <canvas id="gpu" hidden aria-hidden="true"></canvas><canvas id="flat" hidden aria-hidden="true"></canvas>
       <div id="pins"></div>
      </div>
      <div class="roomLegend">${Object.entries(zones).map(([k,v])=>'<span class="z'+k+'">'+v+'</span>').join('')}
       <label><input type="checkbox" id="labels" checked>Labels</label></div>
      <div class="roomHint"><b id="size"></b> <span id="gesture"></span></div>
     </div>
     <div class="tour box">
      <div><span class="roomKicker">Simulated class tour</span><h3 id="lesson" aria-live="polite">Explore the 11 machine types</h3></div>
      <div class="roomActions"><button id="play" class="solid">Start tour</button><button id="next">Next</button></div>
     </div>
    </section>
    <aside class="roomDetail box">
     <label for="unit" class="roomKicker">Selected station</label>
     <select id="unit">${options}</select>
     <div id="snapshot" aria-live="polite"></div>
     <div id="readiness">
      <div class="flex"><h3>Setup checklist</h3><b id="checked"></b></div>
      ${checks.map((text,k)=>'<label><input id="task'+k+'" type="checkbox">'+text+'</label>').join('')}
      <progress id="allChecks" max="${ids.length*checks.length}" value="0"></progress>
      <p id="progress"></p><p id="storage">Changes stay in this browser</p>
     </div>
    </aside>
   </div>
   <div class="note roomNote"><strong>Concept layout for faculty review.</strong> The room starts at an assumed 12 × 10 m. Equipment shapes, clearances, windows, entry and utility locations are illustrative. Confirm the site survey, vendor drawings, power, exhaust, accessibility and emergency routes with FAU Facilities and Environmental Health &amp; Safety before installation. The tour uses example outputs. No hardware is connected.</div>`;
  const stage=el('stage3d'),view=viewer(el('gpu'),el('flat'));
  let scene,selected='I1',a=.365,p=.606,zoom=1,plan=false,drag,frame=0,step=-1,timer,missing=false;
  const save=()=>{
   try{root.localStorage.setItem(key,JSON.stringify(state))}
   catch{el('storage').textContent='Storage unavailable · Export CSV before leaving'}
  };
  const active=()=>state.order.indexOf(selected);
  const pressed=(id,on)=>el(id).setAttribute('aria-pressed',String(on));
  function draw(){
   const photo=!missing&&!plan&&a===.365&&p===.606&&zoom===1&&state.w===12&&state.d===10&&ids.every((v,i)=>v===state.order[i]);
   const c=camera(scene,plan?0:a,plan?Math.PI/2:p,zoom,photo,scene.bays[active()]);
   el('still').hidden=!photo;
   if(photo){el('gpu').hidden=true;el('flat').hidden=true}
   else view.draw(scene,c);
   scene.bays.forEach((b,i)=>{
    const unit=scene.order[i],pin=el('pin'+i);
    const [x,y]=c.project([b.x,unit.startsWith('T2')?1.5:unit==='T5'?2.2:1.9,b.z]);
    pin.style.left=x*100+'%';pin.style.top=y*100+'%';
    pin.hidden=x<.02||x>.98||y<.04||y>.96;
    pressed(pin.id,unit===selected)
   });
   pressed('plan',plan);pressed('orbit',!plan);
   el('turnL').disabled=el('turnR').disabled=plan;
   el('plus').disabled=zoom>=2;el('minus').disabled=zoom<=.75;
   el('gesture').textContent=plan?'North up · Select a label':zoom>1?'Reset view to see all stations':'Drag to rotate · Select a label'
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
  function resetCamera(floor=false){plan=floor;a=.365;p=.606;zoom=1;draw()}
  function updateTasks(){
   let n=0,sum=0;
   checks.forEach((_,i)=>{
    const on=!!state.checks[selected]?.[i];el('task'+i).checked=on;if(on)n++;
    ids.forEach(id=>{if(state.checks[id]?.[i])sum++})
   });
   el('checked').textContent=n+' / '+checks.length;
   el('allChecks').value=sum;el('progress').textContent=sum+' of '+(ids.length*checks.length)+' planning checks across all units'
  }
  function inspect(){
   const i=active(),b=scene.bays[i],m=machine(selected),d=byID[m],photo=photos[m];
   el('unit').value=selected;
   el('snapshot').innerHTML=`
    <div class="stationPhoto"><img src="${photo.local}" alt="${d.name}"><a target="_blank" rel="noopener" href="${photo.page}">Photo source ↗</a></div>
    <div class="roomKicker z${m[0]}">${zones[m[0]]} · ${b.name}</div>
    <h3>${d.model}</h3><p><b>Example output</b> · ${media[m].output}</p>
    <details class="roomReview"><summary>What to confirm with the supplier</summary><p>${d.acceptance}</p></details>
    <button class="moreUnit" data-index="${data.indexOf(d)}">Machine details, PDFs &amp; video ↗</button>`;
   el('swap').innerHTML=groups.find(g=>g.includes(i)).map(j=>'<option value="'+j+'">'+(j===i?'Keep '+b.name:scene.bays[j].name+' · '+scene.order[j])+'</option>').join('');
   el('swap').value=String(i);updateTasks()
  }
  function choose(id){
   selected=id;inspect();if(zoom>1)zoom=1;draw()
  }
  function layout(){
   scene=model(state.w,state.d,state.order.slice());
   el('rw').value=state.w;el('rd').value=state.d;
   el('size').textContent=state.w+' × '+state.d+' m · '+state.w*state.d+' m²';
   el('pins').innerHTML=scene.order.map((id,i)=>{
    const title=id+' · '+byID[machine(id)].name;
    return '<button class="pin z'+id[0]+'" id="pin'+i+'" title="'+title+'" aria-label="'+title+'">'+id+'</button>'
   }).join('');
   scene.order.forEach((id,i)=>el('pin'+i).onclick=()=>{endTour();choose(id)});
   inspect();resetCamera(plan)
  }
  function endTour(){
   clearInterval(timer);timer=null;step=-1;
   el('play').textContent='Start tour';el('lesson').textContent='Explore the 11 machine types'
  }
  function pause(){clearInterval(timer);timer=null;el('play').textContent='Resume'}
  function advance(){
   step=(step+1)%stops.length;
   const [id,lesson]=stops[step];
   el('labels').checked=true;el('pins').hidden=false;
   choose(id);el('lesson').textContent=(step+1)+' / '+stops.length+' · '+lesson;
   if(step===stops.length-1){pause();el('play').textContent='Replay'}
   else if(!timer)el('play').textContent='Play'
  }
  el('play').onclick=()=>{
   if(timer){pause();return}
   if(step===-1||step===stops.length-1)advance();
   timer=setInterval(advance,6500);el('play').textContent='Pause'
  };
  el('next').onclick=advance;
  el('snapshot').onclick=()=>{if(timer)pause()};
  el('unit').onchange=e=>{endTour();choose(e.target.value)};
  checks.forEach((_,k)=>el('task'+k).onchange=e=>{
   if(timer)pause();
   (state.checks[selected]??=[])[k]=e.target.checked;save();updateTasks()
  });
  el('layoutToggle').onclick=()=>{
   if(timer)pause();
   const form=el('layoutEdit');form.hidden=!form.hidden;
   el('layoutToggle').setAttribute('aria-expanded',String(!form.hidden))
  };
  el('layoutEdit').onsubmit=e=>{
   e.preventDefault();endTour();
   const i=active(),j=Number(el('swap').value),w=el('rw').valueAsNumber,d=el('rd').valueAsNumber;
   for(const k of ids){
    if(w!==state.w||d!==state.d||i!==j&&[state.order[i],state.order[j]].includes(k)){
     const t=state.checks[k];if(t){t[0]=false;t[1]=false}
    }
   }
   state.w=w;state.d=d;[state.order[i],state.order[j]]=[state.order[j],state.order[i]];save();layout()
  };
  el('restore').onclick=()=>{
   endTour();const base=defaults();
   if(state.w!==base.w||state.d!==base.d||state.order.some((id,i)=>id!==ids[i])){
    for(const t of Object.values(state.checks)){t[0]=false;t[1]=false}
   }
   state.w=base.w;state.d=base.d;state.order=base.order;save();layout()
  };
  el('glb').onclick=()=>download(new Blob([glb(scene)],{type:'model/gltf-binary'}),'room.glb');
  el('roomCSV').onclick=()=>download(new Blob(['\uFEFF'+csv(scene,byID,state.checks)],{type:'text/csv;charset=utf-8'}),'setup.csv');
  el('labels').onchange=e=>el('pins').hidden=!e.target.checked;
  el('orbit').onclick=()=>resetCamera();el('plan').onclick=()=>resetCamera(true);
  el('turnL').onclick=()=>{a-=Math.PI/6;draw()};el('turnR').onclick=()=>{a+=Math.PI/6;draw()};
  el('plus').onclick=()=>{zoom=Math.min(2,zoom+.25);draw()};
  el('minus').onclick=()=>{zoom=Math.max(.75,zoom-.25);draw()};
  el('homeCam').onclick=()=>resetCamera();
  stage.onpointerdown=e=>{
   if(plan||e.target.closest('button')||e.button!==0)return;
   stage.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,a,p}
  };
  stage.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   a=drag.a-(e.clientX-drag.x)*.01;p=Math.max(.38,Math.min(1.46,drag.p+(e.clientY-drag.y)*.007));schedule()
  };
  stage.onlostpointercapture=()=>{drag=null};
  el('still').ondragstart=()=>false;
  el('still').onerror=()=>{missing=true;draw()};
  if(el('still').complete&&!el('still').naturalWidth)missing=true;
  el('gpu').addEventListener('webglcontextlost',e=>{e.preventDefault();schedule()});
  el('gpu').addEventListener('webglcontextrestored',schedule);
  layout();
  root.addEventListener('resize',schedule);
  return ()=>{clearInterval(timer);cancelAnimationFrame(frame);root.removeEventListener('resize',schedule);view.dispose()}
 }
 root.startRoom=startRoom;
})(typeof window==='undefined'?globalThis:window);
