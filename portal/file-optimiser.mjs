// Local-only derivative creation. Originals are never modified, and digital signatures
// cannot be assumed valid on a rewritten document.
import {MAX_FILE,FILE_TYPES} from './core.mjs';
export const MAX_LOCAL=20_000_000;
export function optimisationPlan(size,type){
 if(!FILE_TYPES.includes(type)||!Number.isSafeInteger(size)||size<1)throw Error('Unsupported or empty document.');
 if(size>MAX_LOCAL)throw Error('Local preparation is limited to 20 MB. Create a smaller readable copy first.');
 return size<=MAX_FILE?'original':type==='application/pdf'?'pdf-parts':'image';
}
const pngOrJpg=(canvas,quality)=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Could not encode image')),'image/jpeg',quality));
export async function optimiseImage(file){
 const bitmap=await createImageBitmap(file);
 try{const c=document.createElement('canvas'),g=c.getContext('2d');
 for(const max of [3200,2700,2400,2000]){const ratio=Math.min(1,max/Math.max(bitmap.width,bitmap.height));c.width=Math.max(1,Math.round(bitmap.width*ratio));c.height=Math.max(1,Math.round(bitmap.height*ratio));g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(bitmap,0,0,c.width,c.height);
 for(const quality of [.94,.88,.82]){const blob=await pngOrJpg(c,quality);if(blob.size<=MAX_FILE)return new File([blob],'optimised-scan.jpg',{type:'image/jpeg'})}
 }throw Error('Could not fit a readable candidate under 2 MB. Create a smaller readable scan.');
 }finally{bitmap.close()}
}
export async function preparePDFParts(file,PDF){
 if(optimisationPlan(file.size,file.type)!=='pdf-parts')return [{file,from:1,to:null,rewritten:false}];
 const bytes=await file.arrayBuffer(),source=await PDF.PDFDocument.load(bytes,{ignoreEncryption:false}),n=source.getPageCount();
 if(n<1||n>80)throw Error('Split this document outside the portal into smaller readable copies.');
 const result=[];
 // Prefer original page content over rasterising. A rewritten PDF may not preserve any digital signatures.
 async function copy(a,b){const out=await PDF.PDFDocument.create();const pages=await out.copyPages(source,Array.from({length:b-a},(_,i)=>a+i));pages.forEach(p=>out.addPage(p));return new Uint8Array(await out.save())}
 let first=0;
 while(first<n){let last=first+1,best=await copy(first,last);if(best.byteLength>MAX_FILE)throw Error('A single page exceeds 2 MB. Use an approved readable scanned derivative or a smaller official copy; the original remains unchanged.');
 while(last<n){const candidate=await copy(first,last+1);if(candidate.byteLength>MAX_FILE)break;best=candidate;last++}
 result.push({file:new File([best],'record-pages-'+(first+1)+'-'+last+'.pdf',{type:'application/pdf'}),from:first+1,to:last,rewritten:true});first=last
 }
 return result;
}
