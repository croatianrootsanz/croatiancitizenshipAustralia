// Browser-only image/PDF reader. It never sends document bytes over the network.
const base=new URL('.',import.meta.url);
import {extractDocument,fold} from './intelligence.mjs?v=20270101-report7';
export const DEFAULT_OCR_LANGUAGE='auto';
export const OCR_LANGUAGES=[
 [DEFAULT_OCR_LANGUAGE,'Automatic · English, Māori and Croatian'],
 ['eng+mri+hrv','English + Māori + Croatian'],
 ['eng+mri','New Zealand · English + Māori'],
 ['mri+eng','New Zealand · Māori-first + English'],
 ['eng+hrv','English + Croatian'],
 ['eng','English'],
 ['mri','Te reo Māori'],
 ['hrv','Croatian']
];
const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
export function preprocess(source,{rotation=0,contrast='auto',crop=0}={}){
 const angle=(Number(rotation)||0)*Math.PI/180,sw=source.width||source.naturalWidth,sh=source.height||source.naturalHeight;
 const pad=Math.min(.2,Math.max(0,Number(crop)||0)),sx=sw*pad,sy=sh*pad,w=sw-2*sx,h=sh-2*sy,scale=Math.min(2,2600/Math.max(w,h));
 const bw=(Math.abs(Math.cos(angle))*w+Math.abs(Math.sin(angle))*h)*scale,bh=(Math.abs(Math.sin(angle))*w+Math.abs(Math.cos(angle))*h)*scale;
 const out=makeCanvas(bw,bh),ctx=out.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,out.width,out.height);ctx.translate(out.width/2,out.height/2);ctx.rotate(angle);ctx.drawImage(source,sx,sy,w,h,-w*scale/2,-h*scale/2,w*scale,h*scale);ctx.setTransform(1,0,0,1,0,0);
 if(contrast!=='original'){let img=ctx.getImageData(0,0,out.width,out.height),v=img.data,hist=new Uint32Array(256);for(let i=0;i<v.length;i+=4){let g=Math.round(.299*v[i]+.587*v[i+1]+.114*v[i+2]);hist[g]++;v[i]=v[i+1]=v[i+2]=g}let n=v.length/4,lo=0,hi=255,sum=0;for(;lo<250;lo++){sum+=hist[lo];if(sum>n*.015)break}sum=0;for(;hi>lo+10;hi--){sum+=hist[hi];if(sum>n*.015)break}let range=Math.max(40,hi-lo);for(let i=0;i<v.length;i+=4){let g=Math.max(0,Math.min(255,(v[i]-lo)*255/range));if(contrast==='strong')g=g>190?255:g<90?0:g;v[i]=v[i+1]=v[i+2]=g}ctx.putImageData(img,0,0)}
 return out
}
function pdfLines(content,page,viewport){let rows=[];for(let a of content.items){if(!a.str?.trim())continue;let p=viewport.convertToViewportPoint(a.transform[4],a.transform[5]),h=Math.abs(a.height*viewport.scale)||10,w=Math.abs(a.width*viewport.scale)||3;let near=rows.find(r=>Math.abs(r.y-p[1])<Math.max(3,h*.45));if(!near){near={y:p[1],bits:[]};rows.push(near)}near.bits.push({x:p[0],text:a.str,h,w})}return rows.sort((a,b)=>a.y-b.y).map(r=>{r.bits.sort((a,b)=>a.x-b.x);let x=r.bits[0].x,end=Math.max(...r.bits.map(k=>k.x+k.w)),height=Math.max(...r.bits.map(k=>k.h));return {text:r.bits.map(k=>k.text).join(' '),page,box:{x:x/viewport.width,y:(r.y-height)/viewport.height,w:(end-x)/viewport.width,h:height/viewport.height},confidence:null}})}
function ocrLines(result,page,w,h){let out=[];for(let block of result.data.blocks||[])for(let para of block.paragraphs||[])for(let l of para.lines||[]){if(!l.text?.trim())continue;let b=l.bbox;out.push({text:l.text.trim(),page,confidence:l.confidence,box:b?{x:b.x0/w,y:b.y0/h,w:(b.x1-b.x0)/w,h:(b.y1-b.y0)/h}:null})}return out.length?out:result.data.text.split(/\r?\n/).filter(Boolean).map(text=>({text,page,confidence:result.data.confidence,box:null}))}
export function looksBilingualNZ(lines){
 const text=fold(lines.map(x=>x.text).join(' '));
 const nz=/\b(?:aotearoa|new[ -]?zealand|department of internal affairs)\b/.test(text);
 const labels=(text.match(/\b(?:ingoa|whanau|whanautanga|whaea|matua|tamaiti|tiwhikete|pakeke|kirirarau)\b/g)||[]).length;
 return labels>=3||(nz&&(labels>=1||/birth certificate|certificate of birth|death certificate|marriage certificate|birth registration|surname or family name/.test(text)));

}
export function chooseOCRLanguage(settings={}){
 if(OCR_LANGUAGES.some(([code])=>code===settings.language)&&settings.language!=='auto')return settings.language;
 return settings.countryHint==='New Zealand'?'mri+eng':settings.countryHint==='Croatia'?'eng+hrv':settings.countryHint==='Australia'?'eng':'eng+hrv';
}
function suggestionScore(lines){
 const fields=extractDocument(lines).fields;
 return Object.entries(fields).reduce((sum,[k,v])=>sum+(v.length===1?(/(?:Given|Surname|Name)$|^(?:given|surname|name)$/.test(k)?3:1):0),0);
}
export function preferMaoriPass(first,second){
 if(!second.length)return false;
 // A candidate count is not accuracy. Prefer the localized reading only when it
 // provides at least as much unambiguous labelled evidence, without merging passes.
 return suggestionScore(second)>=suggestionScore(first);
}
export async function scanFile(file,settings={},progress=()=>{}){if(file.size>20*1024*1024)throw Error('Document exceeds 20 MB; select a smaller scan.');let worker=null,pdf=null,bit=null;const pages=[],lines=[];let language=OCR_LANGUAGES.some(([code])=>code===settings.language)?settings.language:DEFAULT_OCR_LANGUAGE,currentPage=1,workerLanguage='',readLanguage='';
 async function readWith(canvas,page,code){
  currentPage=page;if(worker&&workerLanguage!==code){await worker.terminate();worker=null;}
  if(!worker){progress('Loading local '+(OCR_LANGUAGES.find(([id])=>id===code)?.[1]||code)+' recognition model…');worker=await globalThis.Tesseract.createWorker(code,1,{workerPath:new URL('ocr-worker.js',base).href,corePath:new URL('tesseract-core-lstm.js',base).href,langPath:base.href.replace(/\/$/,''),workerBlobURL:false,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')progress('Page '+currentPage+' · OCR '+Math.round(m.progress*100)+'%')}});workerLanguage=code;}
  const layout=['3','6','11'].includes(String(settings.layout))?String(settings.layout):'6';
  await worker.setParameters({tessedit_pageseg_mode:layout});
  let result=await worker.recognize(canvas,{}, {text:true,blocks:true});return ocrLines(result,page,canvas.width,canvas.height);
 }
 async function recognize(canvas,page){
  const first=chooseOCRLanguage({...settings,language});
  let lines;
  try{lines=await readWith(canvas,page,first);readLanguage=first;}
  catch(e){if(!first.includes('mri'))throw e;progress('Māori model unavailable; attempting English. Check every field and retry the bilingual scan.');lines=await readWith(canvas,page,'eng');readLanguage='eng (Māori model unavailable)';}

  if(language==='auto'&&first!=='mri+eng'&&looksBilingualNZ(lines)){
   progress('New Zealand bilingual headings detected · reading again with Māori-first + English…');
   try{const second=await readWith(canvas,page,'mri+eng');if(preferMaoriPass(lines,second)){lines=second;readLanguage='mri+eng';}}
   catch{progress('Māori model could not load; retaining the first reading. Select English + Māori to retry.');}
  }
  return lines;
 }
 try{if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){let lib=await import('./document-reader.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('document-reader-worker.mjs',base).href;pdf=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true,disableAutoFetch:true,disableStream:true}).promise;for(let i=1;i<=Math.min(8,pdf.numPages);i++){progress('Reading page '+i+' of '+Math.min(8,pdf.numPages));let p=await pdf.getPage(i),view=p.getViewport({scale:1.65}),c=makeCanvas(view.width,view.height);await p.render({canvasContext:c.getContext('2d'),viewport:view}).promise;let content=await p.getTextContent(),ls=pdfLines(content,i,view),useOCR=settings.forceOCR||settings.countryHint==='New Zealand'||(language==='auto'&&looksBilingualNZ(ls)&&suggestionScore(ls)<8)||ls.map(l=>l.text).join('').trim().length<35;let display=useOCR?preprocess(c,settings):c;if(useOCR)ls=await recognize(display,i);lines.push(...ls);pages.push({data:display.toDataURL('image/jpeg',.88),original:useOCR?c.toDataURL('image/jpeg',.85):null,mode:useOCR?'OCR / enhanced scan · '+readLanguage:'Embedded PDF text'});if(display!==c){display.width=0;display.height=0}c.width=0;c.height=0}return {pages,lines,totalPages:pdf.numPages,truncated:pdf.numPages>8}}
 if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error('Use a PDF, PNG, JPG or WebP.');bit=await createImageBitmap(file);let c=preprocess(bit,settings);let original=preprocess(bit,{rotation:0,contrast:'original',crop:0});lines.push(...await recognize(c,1));pages.push({data:c.toDataURL('image/jpeg',.88),original:original.toDataURL('image/jpeg',.85),mode:'OCR / enhanced scan · '+readLanguage});original.width=0;original.height=0;c.width=0;c.height=0;return {pages,lines,totalPages:1,truncated:false}
 }finally{if(bit)bit.close();if(pdf)await pdf.destroy();if(worker)await worker.terminate()}}
