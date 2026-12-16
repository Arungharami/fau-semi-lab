import {readFile, writeFile, mkdir, cp} from 'node:fs/promises';
import sharp from 'sharp';
import {PDFDocument, StandardFonts, rgb} from 'pdf-lib';

const sources = JSON.parse(await readFile('sources.json','utf8'));
await mkdir('dist/photos',{recursive:true});
await cp('catalogs','dist/catalogs',{recursive:true});
const manifest={};
const assets={};
const limit=14*1024*1024;
async function get(url){
  if(!url.startsWith('https://')) throw Error('Only HTTPS sources');
  const res=await fetch(url,{signal:AbortSignal.timeout(11000)});
  if(!res.ok) throw Error('HTTP '+res.status);
  const bytes=[];
  let size=0;
  for await(const part of res.body){
    if((size+=part.byteLength)>limit) throw Error('Oversize response');
    bytes.push(part);
  }
  return Buffer.concat(bytes);
}
async function capture([id,choices]){
  for(const choice of choices){
    try{
      let url=choice.url;
      if(choice.shopify){
        const product=JSON.parse(await get(url));
        if(!product.variants.some(v=>v.sku==='SM-3T-144-5M3-B'))throw Error('Model mismatch');
        url=new URL(product.featured_image,choice.page).href;
        if(!['amscope.com','cdn.shopify.com'].includes(new URL(url).hostname))throw Error('Unexpected image host');
      }
      const raw=await get(url);
      const img=sharp(raw,{limitInputPixels:36e6});
      const meta=await img.metadata();
      if(!['png','jpeg','webp','avif','heif'].includes(meta.format)||Math.min(meta.width,meta.height)<128)throw Error('Invalid photo format or dimensions');
      const jpg=await img.rotate().flatten({background:'#fff'}).resize(950,740,{fit:'inside',withoutEnlargement:true}).jpeg({quality:86,mozjpeg:true}).toBuffer();
      const small=await sharp(jpg).resize(310,184,{fit:'inside',withoutEnlargement:true}).jpeg({quality:83}).toBuffer();
      await writeFile('dist/photos/'+id+'.jpg',jpg);
      assets[id]=small;
      manifest[id]={...choice,url,local:'photos/'+id+'.jpg'};
      console.log('PHOTO',id,choice.author,meta.width,meta.height,jpg.length,choice.scope||'');
      return;
    }catch(err){console.warn('PHOTO retry',id,choice.author,err.message)}
  }
  throw Error('No photo available for '+id);
}
const jobs=await Promise.allSettled(Object.entries(sources).map(capture));
const failures=jobs.filter(r=>r.status==='rejected');
if(failures.length)throw Error(failures.map(r=>r.reason.message).join(', '));
const html=await readFile('index.html','utf8');
await writeFile('dist/index.html',html.replace(/const photographs=.+?;\n/,()=> 'const photographs='+JSON.stringify(manifest)+';\n'));
await writeFile('dist/photos/credits.json',JSON.stringify(manifest,null,2));
const combined=await PDFDocument.load(await readFile('catalogs/FAU-Machine-Catalog.pdf'));
const ids=Object.keys(sources);
if(ids.length+1!==combined.getPageCount())throw Error('Catalog length changed');
async function illustrate(doc,idx,id){
 const page=doc.getPage(idx),font=await doc.embedFont(StandardFonts.Helvetica);
 const image=await doc.embedJpg(assets[id]);
 const {width,height}=image.scaleToFit(130,57);
 const label=manifest[id].scope||'Product photo';
 page.drawImage(image,{x:511-width/2,y:695+(57-height)/2,width,height});
 page.drawText(label,{x:511-font.widthOfTextAtSize(label,7.5)/2,y:686,size:7.5,color:rgb(.19,.32,.43),font});
 page.drawText('Photo: '+manifest[id].author,{x:36,y:327,size:8,color:rgb(.21,.32,.43),font});
}
for(const [index,id] of ids.entries()){
 const path='catalogs/'+id+'.pdf';
 const doc=await PDFDocument.load(await readFile(path));
 await illustrate(doc,0,id);
 await illustrate(combined,index+1,id);
 await writeFile('dist/'+path,await doc.save());
}
await writeFile('dist/catalogs/FAU-Machine-Catalog.pdf',await combined.save());
console.log('Verified',ids.length,'equipment images and created',ids.length+1,'photo PDFs');

// Export preview images for visual QA and preservation in the static release.
if(process.env.VERCEL_ENV==='preview'){
 for (const [id,asset] of Object.entries(manifest)){
   const file=await readFile('dist/'+asset.local);
   await writeFile('dist/photos/'+id+'.json',JSON.stringify({asset,src:'data:image/jpeg;base64,'+file.toString('base64')}));
 }
}
