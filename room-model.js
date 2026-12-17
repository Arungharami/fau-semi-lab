/* Coordinate system: metres, Y up. All sizes are illustrative. */
(function(root){
 const pi=Math.PI, navy='#102b47', dark='#243e57', steel='#8397ab', pale='#dee7ee', white='#f7fafc', teal='#0c9e99', blue='#2873ce', purple='#7660cb', gold='#edac41', lcd='#58e4da', black='#112534';
 const colors={P:teal,I:blue,T:purple};
 const ids=['P2','P3','P1','I1','I2','T1','T3','T5','T4-1','T4-2','I3-1','I3-2','I3-3','I3-4','T2-1','T2-2','T2-3','T2-4'];
 function positions(w,d){
  const bays=[];
  function add(x,z,r,l,zone,name){bays.push({x,z,r,l,zone,name})}
  [-.215,0,.215].forEach((v,i)=>add(-w/2+.78,d*v,pi/2,1.8,'P','West '+(i+1)));
  [-.26,-.09,.09,.26].forEach((v,i)=>add(w*v,-d/2+.77,0,1.96,i<2?'I':'T','North '+(i+1)));
  [-.215,0,.215].forEach((v,i)=>add(w/2-.78,d*v,-pi/2,1.8,'T','East '+(i+1)));
  for(let j=0;j<2;j++)for(let i=0;i<4;i++)add((i-1.5)*1.62,j?d*.235:-d*.065,0,1.62,j?'T':'I',(j?'Electrical ':'Optics ')+(i+1));
  return bays;
 }
 function model(w=12,d=10,order=ids){
  const shapes=[],bays=positions(w,d);
  let ox=0,oz=0,angle=0,unit=-1,wall='';
  function place(x,z,a=0){ox=x;oz=z;angle=a}
  function shape(type,x,y,z,a,b,c,color,ry=0,rx=0){
   const cs=Math.cos(angle),sn=Math.sin(angle);
   shapes.push([type,ox+x*cs+z*sn,y,oz+z*cs-x*sn,a,b,c,color,angle+ry,rx,unit,wall])
  }
  function box(...args){shape('box',...args)}
  function cyl(x,y,z,r,h,color,tilt=0,spin=0){shape('cyl',x,y,z,r*2,h,r*2,color,spin,tilt)}
  function disk(x,y,z,r,h,color){cyl(x,y,z,r,h,color,pi/2)}
  function screen(x,y,z,size=1){
   box(x,y-.22*size,z,.07,.42*size,.06,dark);
   box(x,y-.41*size,z,.38*size,.035,.22*size,dark);
   box(x,y,z,.62*size,.39*size,.05,black);
   box(x,y,z+.028,.566*size,.337*size,.009,'#154565');
   for(let j=0;j<8;j++)box(x+(.06*j-.21)*size,y+(.04*Math.sin(j*1.3)-.025)*size,z+.035,.043*size,.038*size,.008,lcd);
   box(x,y+.109*size,z+.036,.45*size,.015*size,.008,'#6daee1')
  }
  function chair(x,z){
   for(let j=0;j<5;j++){
    const a=j*2*pi/5;
    box(x+.128*Math.sin(a),.11,z+.128*Math.cos(a),.045,.055,.265,dark,a);
    cyl(x+.25*Math.sin(a),.062,z+.25*Math.cos(a),.044,.1,navy)
   }
   cyl(x,.29,z,.045,.38,steel);cyl(x,.235,z,.15,.03,pale);cyl(x,.51,z,.252,.1,navy);
   box(x,.696,z+.20,.065,.36,.04,dark);
   box(x,.88,z+.195,.43,.24,.065,dark,0,.13)
  }
  function drawers(x,z,l,y=.81){
   box(x,y/2+.05,z,l,y-.07,.75,'#b7ccda');
   for(let n=0;n<3;n++){
    box(x,.22+n*.232,z+.383,l-.04,.21,.028,white);
    box(x,.274+n*.232,z+.407,l*.45,.022,.026,steel)
   }
  }
  function cabinet(x,z){
   box(x,1.06,z,1.1,2.1,.62,steel);
   for(const q of [-1,1]){
    box(x+q*.267,1.08,z+.316,.514,2.02,.04,pale);
    box(x+q*.063,1.03,z+.35,.03,.28,.04,dark);
    for(let k=0;k<3;k++)box(x+q*.265,1.89-k*.06,z+.34,.28,.018,.012,steel);
   }
  }
  function wallRun(len,kind){
   wall=kind;
   box(0,1.39,0,len,.01+2.77,.13,'#dae6f0');
   box(0,2.79,0,len+.02,.095,.16,navy);
   box(0,.1,.083,len,.2,.04,steel);
   box(0,1.14,.083,len,.14,.04,'#b5cbdc');
   for(let n=-4;n<=4;n++){
    let x=n*len/10;
    box(x,1.15,.12,.22,.11,.06,white);
    for(let i of [-1,1])box(x+i*.05,1.15,.155,.035,.044,.015,dark)
   }
   if(kind==='back'){
    for(let j of [-1,1]){
     const x=j*len*.315;
     box(x,2.025,.09,len*.293,1.04,.051,dark);
     box(x,2.03,.13,len*.283,.936,.045,'#80c4df');
     for(let q of [-1,1])box(x+q*len*.047,2.03,.17,.044,.96,.055,pale);
     box(x,1.55,.18,len*.302,.05,.2,white);
     box(x,2.54,.14,len*.3,.06,.1,steel)
    }
    box(0,2.08,.108,len*.27,.865,.065,navy);
    box(0,2.53,.11,len*.27,.036,.07,lcd);
    // Striped wall medallion and circuit traces.
    for(let j=0;j<3;j++)box(-.98,1.99+j*.1,.158,.42,.053,.024,j===2?white:lcd);
    for(let j=0;j<3;j++)box(.305,1.995+j*.104,.158,[1.17,1.67,1.67][j],.036,.022,j===0?lcd:pale);
   }else{
    for(let j of [-1,0,1]){
     const x=j*len*.245;
     box(x,2.18,.25,len*.218,.72,.45,steel);
     for(let k of [-1,1]){
      box(x+k*len*.053,2.18,.485,len*.104,.66,.04,white);
      box(x+k*.075,2.05,.518,.028,.18,.035,steel)
     }
     box(x,1.80,.28,len*.21,.04,.36,'#92e9fb')
    }
   }
   wall=''
  }
  box(0,-.157,0,w+.14,.28,d+.14,navy);
  box(0,-.015,0,w,.06,d,'#d1dee7');
  for(let x=-w/2+1;x<w/2-.01;x++)box(x,.017,0,.009,.003,d,'#b5c5d4');
  for(let z=-d/2+1;z<d/2-.01;z++)box(0,.017,z,w,.003,.009,'#b5c5d4');
  place(0,-d/2);wallRun(w,'back');
  place(-w/2,0,pi/2);wallRun(d,'left');
  place(w/2,0,-pi/2);wallRun(d,'right');
  place(0,0);
  for(let j of [-1,1]){cabinet(j*(w/2-.76),-d/2+.59)}
  // Open front edge for viewing, a proposed threshold, and a storage bench.
  box(-w*.30,.023,d/2-.38,1.56,.01,.72,'#698398');
  for(let i=0;i<7;i++)box(-w*.30,.032,d/2-.68+.085*i,1.45,.008,.018,pale);
  place(w/2-.82,d/2-.84,-pi/2);
  drawers(0,0,1.18);box(0,.89,0,1.3,.09,.88,white);
  for(let k=0;k<3;k++)box(-.36+k*.34,1.02,0,.27,.17,.4,k===1?teal:blue);
  function scope(x,y,z,large=false){
   box(x,y+.037,z,.41,.074,.39,black);
   cyl(x,y+.345,z-.16,.025,.65,steel);
   box(x,y+.50,z,.068,.059,.43,steel);
   cyl(x,y+.47,z+.10,.084,.234,white);
   cyl(x,y+.337,z+.10,.082,.065,black);
   cyl(x,y+.29,z+.10,.106,.034,white);
   for(let q of [-1,1]){
    cyl(x+.056*q,y+.604,z+.155,.046,.19,black,.61);
    cyl(x+.056*q,y+.688,z+.217,.052,.046,dark,.61)
   }
   if(large)box(x,y+.69,z-.14,.108,.11,.122,blue)
  }
  function meter(x,y,z,kind){
   box(x,y+.114,z,.54,.222,.38,pale);
   box(x,y+.115,z+.196,.524,.2,.024,black);
   box(x-.08,y+.115,z+.212,.29,.15,.012,'#125069');
   for(let j=0;j<3;j++)box(x-.09,y+.15-.037*j,z+.223,.21-.032*j,.015,.01,j===2?gold:lcd);
   disk(x+.171,y+.14,z+.23,.043,.052,steel);
   for(let i=0;i<4;i++)disk(x+.11+i*.037,y+.065,z+.218,.013,.025,i%2?'#e64d32':pale);
   if(kind==='T4')for(let i=0;i<4;i++)disk(x-.14+i*.078,y+.042,z+.237,.022,.052,gold);
  }
  bays.forEach((b,i)=>{
   const id=order[i].split('-')[0],accent=colors[id[0]],l=b.l;
   place(b.x,b.z,b.r);
   box(0,.026,.15,l-.02,.014,1.39,'#adbfcc');
   box(0,.035,.865,l-.04,.02,.064,accent);
   for(let a of [-1,1])for(let c of [-1,1])box(a*(l/2-.092),.48,c*.39,.072,.874,.072,dark);
   box(0,.56,-.392,l-.1,.085,.05,steel);
   box(0,.818,0,l-.02,.103,.96,dark);
   box(0,.882,0,l-.015,.064,1.02,white);
   box(0,.92,0,l-.12,.018,.91,'#7299ab');
   box(0,.843,.487,l-.04,.062,.02,accent);
   drawers(l/2-.366,-.015,.47,.77);
   if(i>=10||[2,3,4,5,8,9].includes(i))chair(-.19,1);
   if(i>=10){
    screen(.414,1.32,-.289,.89);
    box(.38,.949,.21,.45,.032,.15,navy);
    for(let j=0;j<3;j++)box(.38,.97,.167+j*.045,.382,.006,.014,steel);
    box(.684,.95,.21,.08,.035,.11,dark);
   }
   unit=i;
   switch(id){
    case 'P2':
     box(0,1.195,0,.66,.53,.62,white);box(0,1.2,.309,.61,.47,.03,dark);
     disk(-.085,1.22,.342,.18,.055,steel);disk(-.085,1.22,.374,.133,.04,black);disk(-.085,1.22,.40,.102,.025,'#4489b4');
     for(let k=0;k<2;k++)disk(.186,1.10+k*.15,.353,.044,.04,k?gold:teal);
     box(.55,1.055,-.03,.31,.249,.4,steel);cyl(.55,1.261,-.03,.09,.172,dark);break;
    case 'P3':
     box(0,1.26,0,.79,.66,.76,white);box(.08,1.265,.394,.55,.54,.05,black);box(.08,1.265,.425,.47,.46,.024,'#304957');
     for(let j=0;j<5;j++)box(.08,1.113+j*.076,.441,.39,.015,.01,steel);
     box(-.288,1.285,.397,.133,.407,.044,dark);disk(-.29,1.4,.425,.047,.035,pale);
     box(-.29,1.236,.426,.10,.056,.02,lcd);box(.30,1.275,.465,.04,.33,.055,steel);break;
    case 'P1':case 'T1':case 'T3':case 'I1': {
     const cover=id==='T3',automatic=id==='I1';
     box(-.11,1.014,0,1.01,.162,.755,cover?white:navy);
     box(-.11,1.118,0,.94,.045,.72,steel);
     cyl(-.11,1.176,.09,.197,.068,dark);
     cyl(-.11,1.217,.09,.15,.018,gold);
     box(-.11,1.232,.09,.14,.018,.14,blue);
     if(automatic||cover){
      for(let s of [-1,1])box(-.11+s*.394,1.443,-.199,.113,.68,.16,cover?blue:pale);
      box(-.11,1.802,-.19,.93,.128,.189,white);box(-.11,1.681,-.005,.21,.191,.47,steel);
      box(-.11,1.512,.113,.184,.33,.177,cover?white:blue);
      cyl(-.11,1.299,.11,.044,.104,black);
      if(cover)box(-.11,1.472,-.32,.93,.71,.119,white);
     }else{
      box(-.11,1.462,-.25,.117,.64,.115,steel);box(-.11,1.71,-.06,.152,.13,.47,white);
      cyl(-.11,1.568,.094,.114,.322,white);cyl(-.11,1.352,.094,.079,.126,black);
      for(let q of [-1,1]){
       cyl(-.11+q*.073,1.795,.162,.057,.235,dark,.55);
       box(-.11+q*.31,1.228,.12,.189,.153,.16,steel);
       box(-.11+q*.2,1.27,.122,.22,.016,.021,black)
      }
     }
     for(let j=0;j<3;j++)disk(-.42+.115*j,1.026,.399,.034,.04,[lcd,white,gold][j]);
     if(id!=='P1')screen(.611,1.49,-.264,.89);
     else meter(.632,.94,0,'P1');
     break;
    }
    case 'I2':
     box(-.15,1.106,0,.39,.352,.48,blue);box(-.15,1.11,.243,.335,.302,.015,pale);
     box(-.15,1.174,.26,.267,.103,.036,'#1469cc');
     for(let j of [-1,1])disk(-.15+j*.092,1.019,.279,.06,.066,dark);
     cyl(.316,.95,.04,.153,.04,dark);cyl(.316,1.23,.04,.021,.55,steel);
     box(.408,1.438,.04,.2,.033,.041,steel);cyl(.498,1.294,.04,.05,.31,white);cyl(.498,1.084,.04,.015,.125,gold);break;
    case 'I3': scope(-.285,.94,0,true);break;
    case 'T2':meter(-.297,.94,-.045,id);box(-.286,.954,.30,.28,.033,.141,teal);break;
    case 'T4':meter(-.218,.94,0,id);box(.357,.968,0,.325,.077,.25,dark);for(let k of [-1,1])box(.354+k*.093,1.05,0,.05,.154,.14,gold);break;
    case 'T5':
     box(0,1.43,0,.849,1,.81,pale);box(0,1.284,.417,.79,.64,.051,steel);
     box(0,1.277,.452,.736,.566,.055,white);box(-.29,1.32,.503,.04,.25,.059,black);
     box(-.245,1.765,.43,.246,.213,.034,navy);box(-.245,1.791,.45,.19,.089,.023,lcd);
     for(let j=0;j<8;j++)box(.14,1.656+.03*j,.422,.416,.009,.036,dark);break;
    default:throw Error('Unknown model '+id)
   }
   unit=-1
  });
  return {shapes,bays,order,w,d}
 }
 root.LabGeometry={model,ids,colors};
})(typeof window==='undefined'?globalThis:window);
