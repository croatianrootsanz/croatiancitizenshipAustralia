// Browser-only image/PDF reader. It never sends document bytes over the network.
const base=new URL('.',import.meta.url);
import {extractDocument,fold,croatianBirthCells,focusedCellCandidate} from './intelligence.mjs?v=ocr20270102';
import {assessPass,looksCroatian,planFallbacks,selectBestPass,combineReview} from './ocr-adaptive.mjs?v=prelaunch1';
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
export function preprocess(source,{rotation=0,contrast='auto',crop=0,resolution=2600}={}){
 const angle=(Number(rotation)||0)*Math.PI/180,sw=source.width||source.naturalWidth,sh=source.height||source.naturalHeight;
 const pad=Math.min(.2,Math.max(0,Number(crop)||0)),sx=sw*pad,sy=sh*pad,w=sw-2*sx,h=sh-2*sy,scale=Math.min(2,Math.max(1200,Math.min(3200,resolution))/Math.max(w,h));
 const bw=(Math.abs(Math.cos(angle))*w+Math.abs(Math.sin(angle))*h)*scale,bh=(Math.abs(Math.sin(angle))*w+Math.abs(Math.cos(angle))*h)*scale;
 const out=makeCanvas(bw,bh),ctx=out.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,out.width,out.height);ctx.translate(out.width/2,out.height/2);ctx.rotate(angle);ctx.drawImage(source,sx,sy,w,h,-w*scale/2,-h*scale/2,w*scale,h*scale);ctx.setTransform(1,0,0,1,0,0);
 if(contrast!=='original'){let img=ctx.getImageData(0,0,out.width,out.height),v=img.data,hist=new Uint32Array(256);for(let i=0;i<v.length;i+=4){let g=Math.round(.299*v[i]+.587*v[i+1]+.114*v[i+2]);hist[g]++;v[i]=v[i+1]=v[i+2]=g}let n=v.length/4,lo=0,hi=255,sum=0;for(;lo<250;lo++){sum+=hist[lo];if(sum>n*.015)break}sum=0;for(;hi>lo+10;hi--){sum+=hist[hi];if(sum>n*.015)break}let range=Math.max(40,hi-lo);for(let i=0;i<v.length;i+=4){let g=Math.max(0,Math.min(255,(v[i]-lo)*255/range));if(contrast==='strong')g=g>190?255:g<90?0:g;v[i]=v[i+1]=v[i+2]=g}ctx.putImageData(img,0,0)}
 return out
}
export function pdfLines(content,page,viewport){
 let rows=[];
 for(const a of content.items){
  if(!a.str?.trim())continue;const p=viewport.convertToViewportPoint(a.transform[4],a.transform[5]),h=Math.abs(a.height*viewport.scale)||10,w=Math.abs(a.width*viewport.scale)||3;
  let near=rows.find(r=>Math.abs(r.y-p[1])<Math.max(3,h*.45));if(!near){near={y:p[1],bits:[]};rows.push(near)}near.bits.push({x:p[0],text:a.str,h,w})
 }
 const out=[];
 for(const r of rows.sort((a,b)=>a.y-b.y)){
  r.bits.sort((a,b)=>a.x-b.x);let group=null;
  const flush=()=>{if(group?.text.trim())out.push({text:group.text.trim(),page,box:{x:group.x/viewport.width,y:(r.y-group.h)/viewport.height,w:(group.end-group.x)/viewport.width,h:group.h/viewport.height},confidence:null});group=null};
  for(const bit of r.bits){
   if(!group){group={x:bit.x,end:bit.x+bit.w,h:bit.h,text:bit.text};continue}
   const gap=bit.x-group.end,h=Math.max(bit.h,group.h);
   // PDF text may split diacritics or parts of a word into distinct glyph runs.
   // Rejoin touching runs, but preserve distinct coordinate cells for table pairing.
   if(gap>h*.9){flush();group={x:bit.x,end:bit.x+bit.w,h:bit.h,text:bit.text};continue}
   const separator=/\s$/.test(group.text)||/^\s/.test(bit.text)||gap<h*.12?'':' ';
   group.text+=separator+bit.text;group.end=Math.max(group.end,bit.x+bit.w);group.h=h;
  }flush();
 }
 return out;
}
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
export async function scanFile(file,settings={},progress=()=>{}){
 if(!file?.size)throw Error('Select a non-empty PDF or image.');
 if(file.size>20*1024*1024)throw Error('Document exceeds 20 MB; select a smaller scan.');
 let worker=null,pdf=null,bit=null,workerLanguage='',currentPage=1;
 const pages=[],lines=[],pagePasses=[];
 const language=OCR_LANGUAGES.some(([code])=>code===settings.language)?settings.language:DEFAULT_OCR_LANGUAGE;
 const automatic=settings.adaptive!==false, layout=['3','6','11'].includes(String(settings.layout))?String(settings.layout):'6';
 async function readWith(canvas,page,code,psm){
  currentPage=page;
  if(worker&&workerLanguage!==code){await worker.terminate();worker=null;}
  if(!worker){
   progress('Loading local '+(OCR_LANGUAGES.find(([id])=>id===code)?.[1]||code)+' recognition model…');
   worker=await globalThis.Tesseract.createWorker(code,1,{workerPath:new URL('ocr-worker.js',base).href,corePath:new URL('tesseract-core-lstm.js',base).href,langPath:base.href.replace(/\/$/,''),workerBlobURL:false,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')progress('Page '+currentPage+' · OCR '+Math.round(m.progress*100)+'%')}});
   workerLanguage=code;
  }
  await worker.setParameters({tessedit_pageseg_mode:psm});
  const result=await worker.recognize(canvas,{}, {text:true,blocks:true});
  return ocrLines(result,page,canvas.width,canvas.height);
 }
 async function pass(source,page,config){
  const canvas=preprocess(source,config);
  try{
   const ls=await readWith(canvas,page,config.language,config.layout), extraction=extractDocument(ls);
   return {lines:ls,extraction,assessment:assessPass(ls,extraction),settings:config,label:config.language+' · layout '+config.layout};
  }finally{canvas.width=0;canvas.height=0}
 }
 async function recognize(source,page,embedded=null){
  const first={language:chooseOCRLanguage({...settings,language}),layout,contrast:settings.contrast||'auto',rotation:settings.rotation||0,crop:settings.crop||0,resolution:2600};
  const attempts=[];
  if(embedded?.length){
   const extraction=extractDocument(embedded);
   attempts.push({lines:embedded,extraction,assessment:assessPass(embedded,extraction),label:'Embedded PDF text',embedded:true});
  }
  try{attempts.push(await pass(source,page,first));}
  catch(error){
   if(!first.language.includes('mri')&&!attempts.length)throw error;
   if(first.language.includes('mri'))try{progress('Māori model unavailable; trying English locally.');attempts.push(await pass(source,page,{...first,language:'eng'}))}catch{if(!attempts.length)throw error;}
  }
  let best=selectBestPass(attempts);
  // Determine jurisdiction from actual headings as well as the explicitly selected certificate country.
  const probe=best.lines;
  const preferMaori=language==='auto'&&(settings.countryHint==='New Zealand'||(settings.countryHint!=='Croatia'&&looksBilingualNZ(probe)));
  const alternatives=planFallbacks(first,best.assessment,{countryHint:settings.countryHint,language,auto:automatic,nz:looksBilingualNZ(probe),croatian:looksCroatian(probe),rotation:first.rotation,crop:first.crop});
  for(const config of alternatives){
   progress('Page '+page+' · alternative local reading ('+config.language+', layout '+config.layout+')');
   try{attempts.push(await pass(source,page,config));}catch{progress('Alternative reading could not finish; retained original suggestions.');}
   best=selectBestPass(attempts,{preferMaori});
   if(!best.assessment.needsRetry&&attempts.length>=2)break;
  }
  best=selectBestPass(attempts,{preferMaori});
  // Preserve page coordinates from the winning render. Other candidates are explicitly alternatives.
  const selected=attempts.find(p=>p.lines===best.lines)||best;
  let display=selected.embedded?null:preprocess(source,selected.settings);
  const focused=[];
  if(automatic&&display){
   const cells=croatianBirthCells(selected.lines,page);
   for(const cell of cells){
    progress('Page '+page+' · focused '+cell.key+' reading');
    const b=cell.box,sx=Math.round(b.x*display.width),sy=Math.round(b.y*display.height),sw=Math.max(1,Math.round(b.w*display.width)),sh=Math.max(1,Math.round(b.h*display.height));
    const scale=Math.min(4,Math.max(1,1050/sw)),crop=makeCanvas(sw*scale+20,sh*scale+20);
    try{
     const g=crop.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,crop.width,crop.height);g.drawImage(display,sx,sy,sw,sh,10,10,sw*scale,sh*scale);
     // The pale security watermark is not text. Adaptive enhancement keeps dark print.
     const img=g.getImageData(0,0,crop.width,crop.height),pix=img.data;for(let i=0;i<pix.length;i+=4){const gray=.299*pix[i]+.587*pix[i+1]+.114*pix[i+2];const v=Math.max(0,Math.min(255,(gray-35)*255/155));pix[i]=pix[i+1]=pix[i+2]=v;}g.putImageData(img,0,0);
     const ls=await readWith(crop,page,'hrv','7'),raw=ls.map(x=>x.text).join(' '),confidence=ls.length?ls.reduce((n,l)=>n+(l.confidence||0),0)/ls.length:null;
     const candidate=focusedCellCandidate(cell,raw,confidence);if(candidate)focused.push({key:cell.key,candidate});
    }catch{}finally{crop.width=0;crop.height=0}
   }
  }
  pagePasses.push({page,selected,passes:attempts,focused});
  const result={lines:selected.lines,display,mode:selected.embedded?'Embedded PDF text':'Adaptive OCR · '+selected.label,attempts:attempts.length,focusedCells:focused.length,missing:selected.assessment.missing,diagnostics:attempts.map(p=>({label:p.label,fields:p.assessment.usable,score:Math.round(p.assessment.score*10)/10,selected:p===selected}))};
  return result;
 }
 function finish(totalPages){return {pages,lines,totalPages,truncated:totalPages>8,extraction:combineReview(lines,pagePasses)}}
 try{
  if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){
   const lib=await import('./document-reader.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('document-reader-worker.mjs',base).href;
   pdf=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true,disableAutoFetch:true,disableStream:true}).promise;
   for(let i=1;i<=Math.min(8,pdf.numPages);i++){
    progress('Reading page '+i+' of '+Math.min(8,pdf.numPages));const p=await pdf.getPage(i),view=p.getViewport({scale:1.85}),c=makeCanvas(view.width,view.height);
    await p.render({canvasContext:c.getContext('2d'),viewport:view}).promise;
    const content=await p.getTextContent(),ls=pdfLines(content,i,view),extraction=extractDocument(ls),quality=assessPass(ls,extraction),isSupporting=['apostille','translation'].includes(extraction.classification.type)||extraction.pageHints.some(x=>x.kind==='apostille');
    const weak=automatic&&quality.needsRetry&&!isSupporting&&(settings.countryHint==='Croatia'||looksCroatian(ls)||looksBilingualNZ(ls));
    const mandatory=settings.forceOCR||ls.map(l=>l.text).join('').trim().length<35;
    const useOCR=mandatory||weak||settings.countryHint==='New Zealand'&&!isSupporting;
    if(useOCR){
     const out=await recognize(c,i,mandatory?null:ls);lines.push(...out.lines);
     const display=out.display||c;pages.push({data:display.toDataURL('image/jpeg',.88),original:out.display?c.toDataURL('image/jpeg',.85):null,mode:out.mode,attempts:out.attempts,focusedCells:out.focusedCells,diagnostics:out.diagnostics});
     if(display!==c){display.width=0;display.height=0}
    }else{lines.push(...ls);pages.push({data:c.toDataURL('image/jpeg',.88),original:null,mode:'Embedded PDF text',attempts:1});}
    c.width=0;c.height=0;
   }return finish(pdf.numPages);
  }
  if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error('Use a PDF, PNG, JPG or WebP.');
  bit=await createImageBitmap(file);const result=await recognize(bit,1),original=preprocess(bit,{rotation:0,contrast:'original',crop:0}),display=result.display||original;
  lines.push(...result.lines);pages.push({data:display.toDataURL('image/jpeg',.88),original:original.toDataURL('image/jpeg',.85),mode:result.mode,attempts:result.attempts,focusedCells:result.focusedCells,diagnostics:result.diagnostics});
  if(display!==original){display.width=0;display.height=0}original.width=0;original.height=0;return finish(1);
 }finally{if(bit)bit.close();if(pdf)await pdf.destroy();if(worker)await worker.terminate()}
}
