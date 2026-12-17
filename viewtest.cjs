const fs=require('fs'),vm=require('vm'),src=['data','studio'].map(p=>fs.readFileSync('pcb/'+p+'.js','utf8')).join(';\n')
for(let i=0;i<44;i++)for(let j=0;j<2;j++){
let els={},ctx={URLSearchParams,structuredClone,localStorage:{},location:new URL('https://example.com/pcb/blueprints?id='+i+'&sheet='+j),document:{querySelector:k=>els[k]??={style:{}},querySelectorAll:()=>[]}}
vm.runInNewContext(src,ctx);for(const ext of ['webp','pdf'])if(!els['#printPanel'].innerHTML.includes('/pcb/sheets/'+i+'-'+j+'.'+ext))throw Error(i);vm.runInNewContext('scaleSheet(25);openSheet(-1)',ctx);if(!els['#printPanel'].hidden)throw Error()
}
