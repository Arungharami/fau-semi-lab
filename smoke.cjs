const fs=require('fs'),vm=require('vm'),src=['data','studio'].map(p=>fs.readFileSync('pcb/'+p+'.js','utf8')).join(';\n')
for(let p of ['','workflow','machines','advanced','introduction','single-sided','double-sided','designer','blueprints',...Array.from({length:40},(_,i)=>'blueprints?id='+i)]){
let els={},ctx={URLSearchParams,structuredClone,localStorage:{},location:new URL('https://example.com/pcb/'+p),document:{querySelector:k=>els[k]??={style:{}},querySelectorAll:()=>[]}}
vm.runInNewContext(src,ctx);if(!els.main.innerHTML)throw Error(p)
}
