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
// Render an isolated PDF page locally for a review derivative or preview.
async function openLocalPDF(file){
 const lib=await import('../document-reader.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('../document-reader-worker.mjs',import.meta.url).href;
 return lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true,disableAutoFetch:true,disableStream:true}).promise;
}
async function renderPage(pdf,index,max=3200){
 const page=await pdf.getPage(index),v=page.getViewport({scale:1});
 const scale=Math.min(4,max/Math.max(v.width,v.height)),viewport=page.getViewport({scale});
 const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
 const g=canvas.getContext('2d');await page.render({canvasContext:g,viewport,background:'white'}).promise;
 return {canvas,width:v.width,height:v.height};
}
export async function previewPDFPage(file,index=1){
 const pdf=await openLocalPDF(file);
 try{if(index<1||index>pdf.numPages)throw Error('Page unavailable');const {canvas}=await renderPage(pdf,index,2400);try{return {blob:await pngOrJpg(canvas,.9),pages:pdf.numPages}}finally{canvas.width=0;canvas.height=0}}finally{await pdf.destroy()}
}
async function rasteriseReviewPage(file,index,PDF,pdf){
 const {canvas,width,height}=await renderPage(pdf,index,3200);
 try{
  for(const quality of [.94,.88,.82,.76]){
   const blob=await pngOrJpg(canvas,quality);
   const doc=await PDF.PDFDocument.create(),image=await doc.embedJpg(await blob.arrayBuffer()),page=doc.addPage([width,height]);
   page.drawImage(image,{x:0,y:0,width,height});
   const bytes=await doc.save();
   if(bytes.byteLength<=MAX_FILE)return new File([bytes],'review-page-'+index+'.pdf',{type:'application/pdf'});
  }throw Error('This page cannot be fit below 2 MB at a reasonable resolution. Supply a clearer smaller original.');
 }finally{canvas.width=0;canvas.height=0}
}
export async function preparePDFParts(file,PDF,{rasterise=rasteriseReviewPage}={}){
 if(optimisationPlan(file.size,file.type)!=='pdf-parts')return [{file,from:1,to:null,rewritten:false}];
 const bytes=await file.arrayBuffer(),source=await PDF.PDFDocument.load(bytes,{ignoreEncryption:false}),n=source.getPageCount();
 if(n<1||n>80)throw Error('Split this document outside the portal into smaller readable copies.');
 const result=[];
 // Prefer original page content over rasterising. A rewritten PDF may not preserve any digital signatures.
 async function copy(a,b){const out=await PDF.PDFDocument.create();const pages=await out.copyPages(source,Array.from({length:b-a},(_,i)=>a+i));pages.forEach(p=>out.addPage(p));return new Uint8Array(await out.save())}
 let first=0,reader=null;
 try{while(first<n){let last=first+1,best=await copy(first,last);if(best.byteLength>MAX_FILE){
   if(rasterise===rasteriseReviewPage&&!reader)reader=await openLocalPDF(file);
   const derivative=await rasterise(file,first+1,PDF,reader);
   if(!derivative?.size||derivative.size>MAX_FILE)throw Error('Review derivative exceeds the upload limit.');
   result.push({file:derivative,from:first+1,to:first+1,rewritten:true,rasterised:true});first++;continue;
  }
 while(last<n){const candidate=await copy(first,last+1);if(candidate.byteLength>MAX_FILE)break;best=candidate;last++}
 result.push({file:new File([best],'record-pages-'+(first+1)+'-'+last+'.pdf',{type:'application/pdf'}),from:first+1,to:last,rewritten:true});first=last
 }return result;}finally{if(reader)await reader.destroy()}
}
