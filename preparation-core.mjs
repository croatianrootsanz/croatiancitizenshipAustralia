// Exact matching is documentary comparison, never a finding of citizenship or identity.
export const fields=['Name','Birth date','Birth place'];
export const norm=s=>String(s||'').trim().toLocaleLowerCase('en').replace(/\s+/g,' ');
export const folded=s=>norm(s).normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d').replace(/[’'.,-]/g,' ').replace(/\s+/g,' ').trim();
export function compare(a,b,field){
 if(!norm(a)||!norm(b))return {state:'missing',message:'One or both entries not recorded'};
 if(norm(a)===norm(b))return {state:'match',message:'Exact text match'};
 if(field==='Birth date'){const x=parseDate(a),y=parseDate(b);if(x&&y&&x===y)return {state:'match',message:'Same calendar date (different format)'};return {state:'review',message:'Date differs or could not be interpreted; check the original'};}
 if(folded(a)===folded(b))return {state:'review',message:'Possible accent, punctuation or spelling variation; confirm evidence'};
 if(field==='Name')return {state:'review',message:'Names differ; check anglicisation, marriage, maiden surname or formal name change'};
 return {state:'review',message:'Places differ; check locality, historical spelling or country designation'};
}
export function parseDate(s){let v=String(s||'').trim(),m=v.match(/^(\d{4})-(\d{2})-(\d{2})$/),p;if(m)p=[+m[1],+m[2],+m[3]];else{m=v.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/);if(m)p=[+m[3],+m[2],+m[1]];}if(!p)return null;let d=new Date(Date.UTC(p[0],p[1]-1,p[2]));if(d.getUTCFullYear()!==p[0]||d.getUTCMonth()+1!==p[1]||d.getUTCDate()!==p[2])return null;return p.map((x,i)=>String(x).padStart(i===0?4:2,'0')).join('-')}
export function ageThreshold(s){let v=parseDate(s);if(!v)return null;let [y,m,d]=v.split('-').map(Number),t=new Date(Date.UTC(y,m-1+6,1));t.setUTCDate(Math.min(d,new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate()));return t.toISOString().slice(0,10)}
export function buildAudit(records){
 const births=records.filter(r=>r.type==='birth').sort((a,b)=>a.generation-b.generation),rows=[];
 const comparePair=(a,b,keysA,keysB,title)=>fields.forEach((field,i)=>{const left=a[keysA[i]]||'',right=b[keysB[i]]||'';rows.push({title,field,left,right,...compare(left,right,field)})});
 for(let i=0;i<births.length-1;i++){let a=births[i],b=births[i+1];if(b.generation!==a.generation+1){rows.push({title:'Generation gap',field:'Family link',left:'Generation '+a.generation,right:'Generation '+b.generation,state:'missing',message:'Add the missing intervening generation'});continue;}comparePair(a,b,['parentName','parentDate','parentPlace'],['name','date','place'],a.label+' → '+b.label)}
 for(const r of records.filter(r=>r.type!=='birth')){let b=births.find(x=>x.generation===r.generation);if(b)comparePair(b,r,['name','date','place'],['name','date','place'],b.label+' ↔ '+r.label);else rows.push({title:r.label,field:'Family link',left:'',right:'',state:'missing',message:'Add the corresponding birth record'})}
 return rows
}
const aliases={australia:'Australia',australian:'Australia','new zealand':'New Zealand','new zealander':'New Zealand',nz:'New Zealand','united kingdom':'United Kingdom',uk:'United Kingdom',british:'United Kingdom','great britain':'United Kingdom',england:'United Kingdom',usa:'United States',us:'United States','united states':'United States',american:'United States',croatia:'Croatia',croatian:'Croatia'};
export function policeCountries(citizen,birth,residence){let list=new Map();function add(v,reason){for(let s of String(v||'').split(/[,;\n]/)){s=s.trim();if(!s)continue;let name=aliases[norm(s)]||s,key=norm(name);let item=list.get(key)||{name,reasons:[]};if(!item.reasons.includes(reason))item.reasons.push(reason);list.set(key,item)}}add(citizen,'citizenship');add(birth,'country of birth');add(residence,'permanent residence');return [...list.values()]}
export function detectLabels(text){
 const lines=String(text).split(/\r?\n/);function value(pattern){for(let l of lines){const m=l.match(pattern);if(m&&m[1]&&m[1].trim())return m[1].trim().slice(0,150)}return ''}
 return {name:value(/^\s*(?:full name|name of child|child(?:'s)? full name|name of person|name)\s*[:=]\s*(.+)$/i),date:value(/^\s*(?:date of birth|birth date|dob)\s*[:=]\s*(.+)$/i),place:value(/^\s*(?:place of birth|birth place)\s*[:=]\s*(.+)$/i),parentName:value(/^\s*(?:parent(?:'s)? full name|parent(?:'s)? name)\s*[:=]\s*(.+)$/i),parentDate:value(/^\s*parent(?:'s)? (?:date of birth|birth date)\s*[:=]\s*(.+)$/i),parentPlace:value(/^\s*parent(?:'s)? (?:place of birth|birth place)\s*[:=]\s*(.+)$/i)}
}
// Coordinates for the exact six-page MUP 2022 Obrazac 1 version only. [page, x, y, width, height], bottom left points.
export const pdfMap={
 office:[0,70,637,238,22], first:[0,287,331,240,24],last:[0,287,306,240,24],birthSurname:[0,287,280,240,24],sex:[0,287,254,240,24],dob:[0,287,228,240,24],birthPlace:[0,287,202,240,24],citizenships:[0,287,176,240,24],previousCitizenship:[0,287,150,240,24],nationality:[0,287,98,240,24],address:[0,287,73,240,24],
 temporaryAddress:[1,287,747,240,24],beforeCroatia:[1,287,721,240,24],lastCroatia:[1,287,695,240,24],permanentAbroad:[1,287,669,240,24],education:[1,287,630,240,36],employer:[1,287,539,240,36],pastJobs:[1,287,489,240,48],business:[1,287,450,240,36],phones:[1,287,158,240,36],marital:[1,287,120,240,36],marriageDatePlace:[1,287,94,240,24],partnerDatePlace:[2,287,747,240,24],
 spouseName:[2,94,632,103,47],spouseBirth:[2,203,632,100,47],spouseCitizenship:[2,309,632,92,47],spouseWork:[2,408,632,117,47],
 motherName:[2,94,112,81,58],motherBirth:[2,181,112,81,58],motherCitizenship:[2,269,112,54,58],motherNationality:[2,329,112,50,58],motherAddress:[2,386,112,58,58],motherWork:[2,450,112,77,58],
 fatherName:[2,94,73,81,34],fatherBirth:[2,181,73,81,34],fatherCitizenship:[2,269,73,54,34],fatherNationality:[2,329,73,50,34],fatherAddress:[2,386,73,58,34],fatherWork:[2,450,73,77,34]
};
export const TEMPLATE_HASH='e17590520be32f755d1b6a7a4e7ef48eccbcacc29ace9b18b11bd45fea7247bf';
export function layoutText(value,width,height,measure){const text=String(value||'').trim();if(!text)return null;for(let size=10;size>=7;size--){let max=Math.floor((height-4)/(size*1.2)),lines=[];for(let para of text.split(/\n/)){let line='';for(let word of para.split(/\s+/)){if(measure(word,size)>width-6){line=null;break}let next=line?line+' '+word:word;if(measure(next,size)>width-6){lines.push(line);line=word}else line=next}if(line===null){lines=null;break}if(line)lines.push(line)}if(lines&&lines.length<=max)return {size,lines};}return null}
export async function makeFilledPDF(bytes,data,PDF,canvasFactory){
 const document=await PDF.PDFDocument.load(bytes),pages=document.getPages();if(pages.length!==6||Math.abs(pages[0].getWidth()-595.32)>.1)throw Error('Unexpected official form layout');
 let filled=[],omitted=[];for(let [key,[p,x,y,w,h]] of Object.entries(pdfMap)){let value=String(data[key]||'').trim();if(!value)continue;const canvas=canvasFactory(Math.ceil(w*3),Math.ceil(h*3)),ctx=canvas.getContext('2d');ctx.scale(3,3);ctx.textBaseline='top';const layout=layoutText(value,w,h,(v,size)=>{ctx.font=size+'px Arial, sans-serif';return ctx.measureText(v).width});if(!layout){omitted.push(key);continue}ctx.font=layout.size+'px Arial, sans-serif';ctx.fillStyle='#101820';layout.lines.forEach((line,i)=>ctx.fillText(line,3,2+i*layout.size*1.2));const img=await document.embedPng(canvas.toDataURL('image/png'));pages[p].drawImage(img,{x,y,width:w,height:h});filled.push(key)}
 return {bytes:await document.save(),filled,omitted}
}
