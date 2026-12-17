/* A shared triangle mesh drives the orbit viewer and the glTF download. */
(function(root){
 const {sin,cos,abs,PI}=Math, dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const minus=(a,b)=>a.map((x,i)=>x-b[i]);
 const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
 function triangles(s,emit){
  const [type,x,y,z,w,h,d,color,ry,rx]=s, center=[x,y,z],ca=cos(ry),sa=sin(ry),cp=cos(rx),sp=sin(rx);
  function vertex(a,b,c){
   a*=w/2;b*=h/2;c*=d/2;
   const q=b*sp+c*cp;
   return [x+a*ca+q*sa,y+b*cp-c*sp,z+q*ca-a*sa]
  }
  function face(a,b,c,e){
   const [i,j,k]=minus(b,a),[l,m,n]=minus(c,a);
   const cross=[j*n-k*m,k*l-i*n,i*m-j*l],flip=dot(cross,minus(a,center))<0;
   const scale=(flip?-1:1)/Math.hypot(...cross),normal=cross.map(v=>v*scale);
   let points=e?[a,b,c,e]:[a,b,c];if(flip)points.reverse();
   emit(points,normal,color)
  }
  if(type==='box'){
   const v=Array.from({length:8},(_,i)=>vertex(i&1?1:-1,i&2?1:-1,i&4?1:-1));
   for(const [a,b,c,e] of [[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[0,1,5,4],[2,3,7,6]])face(v[a],v[b],v[c],v[e])
  }else{
   const top=vertex(0,1,0),bottom=vertex(0,-1,0);
   let u=vertex(1,1,0),v=vertex(1,-1,0);
   for(let i=1;i<=12;i++){
    const a=i*PI/6,p=vertex(cos(a),1,sin(a)),q=vertex(cos(a),-1,sin(a));
    face(u,v,q,p);face(top,u,p);face(bottom,q,v);u=p;v=q
   }
  }
 }
 function mesh(scene){
  const groups=new Map(),raw=[],ranges=[];
  for(const s of scene.shapes){
   const name=s[11]||scene.order[s[10]]||'Room';
   if(!groups.has(name))groups.set(name,[]);
   groups.get(name).push(s)
  }
  for(const [name,list] of groups){
   const first=raw.length/9;
   for(const s of list){
    const color=rgb(s[7]);
    triangles(s,(p,n)=>{
     for(const i of p.length===4?[0,1,2,0,2,3]:[0,1,2])raw.push(...p[i],...n,...color)
    })
   }
   ranges.push({name,first,count:raw.length/9-first})
  }
  return {values:new Float32Array(raw),ranges}
 }
 function glb(scene){
  const {values,ranges}=mesh(scene);
  // glTF vertex colours are linear, while the screen renderer uses sRGB.
  for(let i=0;i<values.length;i+=9)for(let j=i+6;j<i+9;j++){
   let x=values[j];values[j]=x<=.04045?x/12.92:((x+.055)/1.055)**2.4
  }
  const g={asset:{version:'2.0',generator:'Chip Design Hub • conceptual room in metres'},scene:0,
   scenes:[{nodes:[]}],nodes:[],meshes:[],buffers:[{byteLength:values.byteLength}],bufferViews:[],accessors:[],
   materials:[{pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.76}}]};
  ranges.forEach(({name,first,count},i)=>{
   const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x);
   for(let k=first*9;k<(first+count)*9;k+=9)for(let j=0;j<3;j++){
    min[j]=Math.min(min[j],values[k+j]);max[j]=Math.max(max[j],values[k+j])
   }
   g.bufferViews.push({buffer:0,byteOffset:first*36,byteLength:count*36,byteStride:36,target:34962});
   const a=g.accessors.length;
   for(let j=0;j<3;j++)g.accessors.push({bufferView:i,byteOffset:j*12,componentType:5126,type:'VEC3',count,...(j?{}:{min,max})});
   g.meshes.push({name,primitives:[{attributes:{POSITION:a,NORMAL:a+1,COLOR_0:a+2},material:0}]});
   g.nodes.push({name,mesh:i});g.scenes[0].nodes.push(i)
  });
  const json=new TextEncoder().encode(JSON.stringify(g)),n=Math.ceil(json.length/4)*4;
  const bytes=new Uint8Array(28+n+values.byteLength),head=new DataView(bytes.buffer);
  [0x46546c67,2,bytes.length,n,0x4e4f534a].forEach((v,i)=>head.setUint32(4*i,v,true));
  bytes.fill(32,20,20+n);bytes.set(json,20);
  head.setUint32(20+n,values.byteLength,true);head.setUint32(24+n,0x004e4942,true);
  bytes.set(new Uint8Array(values.buffer),28+n);return bytes
 }
 function camera(scene,a,p,zoom,photo=false,bay){
  const {w,d}=scene,ca=cos(a),sa=sin(a),cp=cos(p),sp=sin(p);
  const right=[ca,0,-sa],up=[-sa*sp,cp,-ca*sp],depth=[sa*cp,sp,ca*cp];
  const span=(photo?16.4:Math.max(w*abs(ca)+d*abs(sa)+.9,1.52*((w*abs(sa)+d*abs(ca))*sp+3.25*cp+.85)))/zoom;
  // Keep the selected workbench in frame as magnification increases.
  const f=bay?Math.max(0,1-1/zoom):0;
  const origin=[f*(bay?.x||0),1.18,f*(bay?.z||0)];
  function project(v){
   const u=minus(v,origin);
   return [.5+dot(right,u)/span,.5-1.52*dot(up,u)/span]
  }
  function visible(name){
   return !(name==='left'&&sa<0||name==='right'&&sa>=0||name==='back'&&ca<0)
  }
  return {right,up,depth,span,project,visible,origin}
 }
 function webgl(canvas){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true});
  if(!gl)return;
  const program=gl.createProgram();
  function shader(type,src){
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(program,sh);gl.deleteShader(sh)
  }
  shader(gl.VERTEX_SHADER,`
   attribute vec3 pos,normal,color;
   uniform vec3 right,up,depth,origin;
   varying vec3 tint;
   void main(){
    vec3 v=pos-origin;
    gl_Position=vec4(dot(v,right),dot(v,up),-dot(v,depth)/32.,1.);
    float light=0.76+0.22*normal.y+0.14*dot(normal,vec3(-.64,.35,.68));
    tint=color*light;
   }`);
  shader(gl.FRAGMENT_SHADER,'precision mediump float; varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.0);}');
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clearColor(.88,.92,.96,1);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  ['pos','normal','color'].forEach((name,i)=>{
   const id=gl.getAttribLocation(program,name);
   gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,3,gl.FLOAT,false,36,i*12)
  });
  let prev,ranges;
  return {draw(scene,c){
   if(prev!==scene){
    const m=mesh(scene);ranges=m.ranges;gl.bufferData(gl.ARRAY_BUFFER,m.values,gl.STATIC_DRAW);prev=scene
   }
   gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   for(const [name,f] of [['right',2/c.span],['up',3.04/c.span],['depth',1],['origin',1]])
    gl.uniform3fv(gl.getUniformLocation(program,name),c[name].map(v=>f*v));
   for(const r of ranges)if(c.visible(r.name))gl.drawArrays(gl.TRIANGLES,r.first,r.count)
  },dispose(){gl.deleteBuffer(buf);gl.deleteProgram(program)}}
 }
 // Orthographic fallback for browsers where WebGL is disabled.
 function paint(canvas,scene,c){
  const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
  ctx.fillStyle='#e1ecf5';ctx.fillRect(0,0,W,H);
  const queue=[];
  for(const s of scene.shapes){
   if(!c.visible(s[11]))continue;
   const priority=s[11]?-50:s[2]<.05?-100+s[2]:dot(c.depth,s.slice(1,4));
   queue.push([priority,s])
  }
  queue.sort((a,b)=>a[0]-b[0]);
  for(const [,s] of queue)triangles(s,(points,n,color)=>{
   if(dot(c.depth,n)<=0)return;
   const light=.76+.22*n[1]+.14*dot(n,[-.64,.35,.68]);
   ctx.fillStyle='rgb('+rgb(color).map(x=>Math.round(x*light*255)).join(',')+')';
   ctx.beginPath();for(const v of points){const [x,y]=c.project(v);ctx.lineTo(x*W,y*H)}ctx.closePath();ctx.fill()
  })
 }
 function viewer(canvas,fallback){
  let renderer,attempted=false;
  canvas.addEventListener('webglcontextrestored',()=>{renderer=null;attempted=false});
  return {draw(scene,c){
   if(!attempted){attempted=true;try{renderer=webgl(canvas)}catch{}}
   const gpu=renderer&&!canvas.getContext('webgl').isContextLost();
   canvas.hidden=!gpu;fallback.hidden=!!gpu;
   const el=gpu?canvas:fallback,width=Math.min(2204,Math.max(760,Math.round(el.clientWidth*(window.devicePixelRatio||1))));
   if(el.width!==width){el.width=width;el.height=Math.round(width/1.52)}
   if(gpu)renderer.draw(scene,c);else paint(el,scene,c)
  },dispose(){renderer?.dispose()}}
 }
 root.RoomView={glb,mesh,camera,viewer}
})(typeof window==='undefined'?globalThis:window);
