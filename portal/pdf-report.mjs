// Small local PDF renderer. Embeds OFL Liberation Sans TrueType fonts and a Unicode
// character map so Māori and Croatian text remains selectable. No document bytes are uploaded.
const encoder=new TextEncoder(), enc=s=>encoder.encode(s);
const concat=items=>{const n=items.reduce((a,b)=>a+b.length,0),v=new Uint8Array(n);let p=0;for(const item of items){v.set(item,p);p+=item.length}return v};
const hex=(x,n=4)=>x.toString(16).toUpperCase().padStart(n,'0');
const uhex=s=>[...Array.from(s).join('')].map(ch=>{const p=ch.codePointAt(0);return p<=65535?hex(p):hex(0xd800+((p-65536)>>10))+hex(0xdc00+((p-65536)&1023))}).join('');
const num=n=>Number(n.toFixed(3));
const color=h=>[1,3,5].map(i=>num(parseInt(h.slice(i,i+2),16)/255)).join(' ');
class PDF {
 constructor(){this.objects=[null]}
 reserve(){this.objects.push(null);return this.objects.length-1}
 set(id,s){this.objects[id]=typeof s==='string'?enc(s):s}
 obj(s){const i=this.reserve();this.set(i,s);return i}
 stream(data,dict=''){const b=typeof data==='string'?enc(data):data;return this.obj(concat([enc('<< /Length '+b.length+' '+dict+' >>\nstream\n'),b,enc('\nendstream')]))}
 build(root,info){const header=enc('%PDF-1.7\n%âãÏÓ\n'),chunks=[header],offsets=[0];let pos=header.length;for(let i=1;i<this.objects.length;i++){if(!this.objects[i])throw Error('Incomplete PDF object');const b=concat([enc(i+' 0 obj\n'),this.objects[i],enc('\nendobj\n')]);offsets.push(pos);pos+=b.length;chunks.push(b)}chunks.push(enc('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root '+root+' 0 R /Info '+info+' 0 R >>\nstartxref\n'+pos+'\n%%EOF\n'));return concat(chunks)}
}
class TTFont{
 constructor(bytes,name){
  this.bytes=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);this.name=name;this.d=new DataView(this.bytes.buffer,this.bytes.byteOffset,this.bytes.byteLength);
  const d=this.d,u=(o)=>d.getUint16(o),long=o=>d.getUint32(o);this.tables={};for(let i=0;i<u(4);i++){const p=12+i*16,tag=String.fromCharCode(...this.bytes.slice(p,p+4));this.tables[tag]=long(p+8)}
  const head=this.tables.head,hhea=this.tables.hhea,cmap=this.tables.cmap;this.units=u(head+18);this.metrics=u(hhea+34);this.ascent=d.getInt16(hhea+4);this.descent=d.getInt16(hhea+6);this.bbox=[36,38,40,42].map(i=>d.getInt16(head+i));
  const subs=[];for(let i=0;i<u(cmap+2);i++){const p=cmap+4+i*8,off=cmap+long(p+4),f=u(off);if([4,12].includes(f))subs.push({off,f,platform:u(p),encoding:u(p+2)})}this.cmap=subs.filter(x=>x.platform===0||x.platform===3).sort((a,b)=>b.f-a.f)[0];if(!this.cmap)throw Error('Unsupported report font encoding');this.chars=new Map();this.missing=new Set();
 }
 glyph(cp){let {off,f}=this.cmap,d=this.d,u=o=>d.getUint16(o),l=o=>d.getUint32(o);if(f===12){let lo=0,hi=l(off+12)-1;while(lo<=hi){let m=(lo+hi)>>1,p=off+16+m*12,a=l(p),b=l(p+4);if(cp<a)hi=m-1;else if(cp>b)lo=m+1;else return l(p+8)+cp-a}return 0}if(cp>65535)return 0;const count=u(off+6)/2,ends=off+14,starts=ends+count*2+2,deltas=starts+count*2,ranges=deltas+count*2;for(let i=0;i<count;i++){if(cp>u(ends+i*2))continue;if(cp<u(starts+i*2))return 0;let delta=d.getInt16(deltas+i*2),r=u(ranges+i*2);if(!r)return(cp+delta)&65535;let p=ranges+i*2+r+(cp-u(starts+i*2))*2;if(p+2>d.byteLength)return 0;let g=u(p);return g?(g+delta)&65535:0}return 0}
 entry(ch){if(this.chars.has(ch))return this.chars.get(ch);let g=this.glyph(ch.codePointAt(0));if(!g){this.missing.add(ch);g=this.glyph(0x25a1)||this.glyph(63)}const w=Math.round(this.d.getUint16(this.tables.hmtx+4*Math.min(g,this.metrics-1))*1000/this.units),item={cid:this.chars.size+1,g,w,ch};if(item.cid>65535)throw Error('Too many report characters');this.chars.set(ch,item);return item}
 width(s,size){return [...s].reduce((v,ch)=>v+this.entry(ch).w*size/1000,0)}
 code(s){return [...s].map(ch=>hex(this.entry(ch).cid)).join('')}
 install(pdf,bold){const id=pdf.stream(this.bytes,'/Length1 '+this.bytes.length),scale=v=>Math.round(v*1000/this.units),bbox=this.bbox.map(scale).join(' ');const desc=pdf.obj('<< /Type /FontDescriptor /FontName /'+this.name+' /Flags 32 /FontBBox ['+bbox+'] /ItalicAngle 0 /Ascent '+scale(this.ascent)+' /Descent '+scale(this.descent)+' /CapHeight '+scale(this.ascent*.8)+' /StemV '+(bold?110:80)+' /FontFile2 '+id+' 0 R >>');const map=new Uint8Array((this.chars.size+1)*2),rows=[...this.chars.values()].sort((a,b)=>a.cid-b.cid);for(const r of rows){map[r.cid*2]=r.g>>8;map[r.cid*2+1]=r.g&255}const mapId=pdf.stream(map);let cmap='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /ReportUnicode def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';for(let i=0;i<rows.length;i+=100){const a=rows.slice(i,i+100);cmap+=a.length+' beginbfchar\n'+a.map(r=>'<'+hex(r.cid)+'> <'+uhex(r.ch)+'>').join('\n')+'\nendbfchar\n'}cmap+='endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n';const to=pdf.stream(cmap);const cid=pdf.obj('<< /Type /Font /Subtype /CIDFontType2 /BaseFont /'+this.name+' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor '+desc+' 0 R /CIDToGIDMap '+mapId+' 0 R /DW 1000 /W [1 ['+rows.map(r=>r.w).join(' ')+']] >>');return pdf.obj('<< /Type /Font /Subtype /Type0 /BaseFont /'+this.name+' /Encoding /Identity-H /DescendantFonts ['+cid+' 0 R] /ToUnicode '+to+' 0 R >>')}
}
const P={navy:'#132E3B',ink:'#203B44',teal:'#427776',muted:'#567078',red:'#A83F43',light:'#EFF5F3',cream:'#F7F4EC',white:'#FFFFFF',gold:'#DCCDA7',line:'#D8E3DF'};
const width=595.28,height=841.89,M=46,CONTENT=width-2*M;
const clean=s=>String(s??'').normalize('NFC').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,' ').replace(/\r/g,'');
function wrap(s,font,size,max){const out=[];for(const para of clean(s).split('\n')){let line='';for(let word of para.split(/\s+/).filter(Boolean)){if(font.width(word,size)>max){if(line){out.push(line);line=''}let fragment='';for(const ch of word){if(fragment&&font.width(fragment+ch,size)>max){out.push(fragment);fragment=''}fragment+=ch}line=fragment;continue}if(line&&font.width(line+' '+word,size)>max){out.push(line);line=word}else line+=(line?' ':'')+word}out.push(line)}return out}
function jpegSize(b){if(!b||b[0]!==255||b[1]!==216)return null;let i=2;while(i<b.length-10){if(b[i++]!==255)return null;while(b[i]===255)i++;const m=b[i++];if(m===0xda||m===0xd9)break;const len=(b[i]<<8)|b[i+1];if([0xc0,0xc1,0xc2].includes(m))return {height:(b[i+3]<<8)|b[i+4],width:(b[i+5]<<8)|b[i+6],components:b[i+7]};if(len<2)return null;i+=len}return null}
export function renderReport(model,assets){
 const pdf=new PDF(),regular=new TTFont(assets.regular,'LiberationSans'),bold=new TTFont(assets.bold,'LiberationSans-Bold'),pages=[],starts=[];
 let pic=null,photo=assets.cover&&new Uint8Array(assets.cover),dims=jpegSize(photo);if(dims&&dims.components===3)pic=pdf.stream(photo,'/Type /XObject /Subtype /Image /Width '+dims.width+' /Height '+dims.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode');
 const newPage=()=>{const p=[];pages.push(p);return p};
 const rect=(p,x,y,w,h,fill)=>p.push(color(fill)+' rg '+[x,height-y-h,w,h].map(num).join(' ')+' re f');
 const line=(p,x,y,x2,y2,c=P.line)=>p.push(color(c)+' RG 0.65 w '+[x,height-y].map(num).join(' ')+' m '+[x2,height-y2].map(num).join(' ')+' l S');
 const txt=(p,s,x,y,size=11,c=P.ink,strong=false)=>{const font=strong?bold:regular;p.push('BT /'+(strong?'FB':'FR')+' '+size+' Tf '+color(c)+' rg 1 0 0 1 '+num(x)+' '+num(height-y)+' Tm <'+font.code(clean(s)) +'> Tj ET')};
 const texts=(p,lines,x,y,size=11,lead=15,c=P.ink,strong=false)=>{for(const s of lines){txt(p,s,x,y,size,c,strong);y+=lead}return y};
 const pageHead=(p,title,sub,cont=false)=>{rect(p,0,0,width,12,P.teal);txt(p,'CROATIAN CITIZENSHIP ANZ',M,38,10,P.teal,true);txt(p,cont?'CONTINUED':'PREPARATION DOSSIER',width-M-111,38,8,P.muted);let y=texts(p,wrap(title,bold,23,CONTENT),M,74,23,27,P.navy,true);if(sub)y=texts(p,wrap(sub,regular,10.5,CONTENT),M,y+5,10.5,14,P.muted);line(p,M,y+6,width-M,y+6);return y+24};
 const cover=newPage();rect(cover,0,0,width,height,P.navy);rect(cover,M,50,29,5,P.red);txt(cover,'CROATIAN CITIZENSHIP ANZ',M,82,14,P.gold,true);txt(cover,'AUSTRALIA & NEW ZEALAND',M,105,10,P.white);
 if(pic){const ph=CONTENT*dims.height/dims.width;cover.push('q '+[CONTENT,0,0,ph,M,height-132-ph].map(num).join(' ')+' cm /Hero Do Q');txt(cover,'Dubrovnik · kallerna / Wikimedia Commons · CC BY-SA 4.0 · resized',M,132+ph+12,8,P.gold)}else{rect(cover,M,132,CONTENT,218,P.teal);txt(cover,'YOUR FAMILY. YOUR HERITAGE.',M+24,246,19,P.white,true)}
 let y=texts(cover,wrap(model.title,bold,31,CONTENT),M,490,31,36,P.white,true);y=texts(cover,wrap('Prepared for: '+model.applicant,regular,15,CONTENT).slice(0,3),M,y+11,15,19,P.gold);txt(cover,model.country+'  ·  '+model.reference,M,Math.max(y+4,642),11,P.white);txt(cover,'Generated '+model.today,M,Math.max(y+24,662),10,P.gold);rect(cover,M,714,CONTENT,60,'#294854');texts(cover,wrap('CONFIDENTIAL · PREPARATION DRAFT. Not an official application or a decision on citizenship. No original certificates are included.',regular,10.5,CONTENT-24),M+12,733,10.5,14,P.white);
 const toc=newPage();
 for(const sec of model.sections){starts.push({title:sec.title,page:pages.length+1});let page=newPage(),y=pageHead(page,sec.title,sec.subtitle),previousFamily=false;
  const renew=()=>{page=newPage();y=pageHead(page,sec.title,'',true);previousFamily=false};
  for(const [idx,item] of sec.items.entries()){
   const isFamily=Number.isInteger(item.generation),label=wrap(item.label,bold,11.5,CONTENT-24),value=wrap(item.value,regular,10.8,CONTENT-24).filter(Boolean),detail=wrap(item.detail||'',regular,10,CONTENT-24).filter(Boolean),status=item.status?wrap(item.status,bold,9.6,CONTENT-24):[];
   const lines=[...label.map(s=>[s,11.5,P.navy,true]),...value.map(s=>[s,10.8,P.ink,false]),...status.map(s=>[s,9.6,/review|missing|outstanding|confirm|correction|not listed|check timing/i.test(s)?P.red:P.teal,true]),...detail.map(s=>[s,10,P.muted,false])];
   let cursor=0;
   while(cursor<lines.length){const room=Math.floor((height-74-y-19)/14);if(room<2||(lines.length-cursor<=12&&room<lines.length-cursor)){renew();continue}const part=lines.slice(cursor,cursor+room),h=part.length*14+13;rect(page,M,y,CONTENT,h,isFamily?P.cream:idx%2===0?P.light:'#FFFFFF');if(isFamily){rect(page,M,y,4,h,P.teal);if(previousFamily)line(page,M+2,y-5,M+2,y,P.teal);previousFamily=true;}else previousFamily=false;let yy=y+14;for(const [v,size,c,strong] of part){txt(page,v,M+12,yy,size,c,strong);yy+=14}y+=h+5;cursor+=part.length;if(cursor<lines.length)renew()}
  }
 }
 let ty=pageHead(toc,'Contents','Your preparation dossier is organised into focused sections.');
 for(const entry of starts){line(toc,M,ty+13,width-M,ty+13);txt(toc,entry.title,M,ty,12,P.navy,true);const n=String(entry.page);txt(toc,n,width-M-bold.width(n,12),ty,12,P.teal,true);ty+=35}
 if(model.kind==='full'){rect(toc,M,ty+12,CONTENT,68,P.light);txt(toc,'PREPARATION PROGRESS',M+16,ty+33,9,P.teal,true);txt(toc,model.progress+'%',M+16,ty+59,20,P.navy,true);txt(toc,model.documents+' documents listed  ·  '+model.issues+' timing / evidence flags',M+105,ty+57,11,P.ink)}
 for(let i=0;i<pages.length;i++){let p=pages[i];if(i===0)continue;line(p,M,height-49,width-M,height-49);txt(p,'CONFIDENTIAL · '+model.reference,M,height-33,8,P.muted);let n=(i+1)+' / '+pages.length;txt(p,n,width-M-regular.width(n,8),height-33,8,P.muted)}
 const root=pdf.reserve(),tree=pdf.reserve(),fr=regular.install(pdf,false),fb=bold.install(pdf,true),kids=[];
 for(const p of pages){const content=pdf.stream(p.join('\n'));kids.push(pdf.obj('<< /Type /Page /Parent '+tree+' 0 R /MediaBox [0 0 '+width+' '+height+'] /Resources << /Font << /FR '+fr+' 0 R /FB '+fb+' 0 R >> '+(pic?'/XObject << /Hero '+pic+' 0 R >>':'')+' >> /Contents '+content+' 0 R >>'))}
 pdf.set(tree,'<< /Type /Pages /Kids ['+kids.map(i=>i+' 0 R').join(' ')+'] /Count '+kids.length+' >>');pdf.set(root,'<< /Type /Catalog /Pages '+tree+' 0 R >>');
 const info=pdf.obj('<< /Title (Croatian Citizenship ANZ - Preparation dossier) /Author (Croatian Citizenship ANZ) /Creator (Local report generator) >>');
 const unsupported=[...new Set([...regular.missing,...bold.missing])];return {bytes:pdf.build(root,info),pages:pages.length,unsupported};
}
export async function loadReportAssets(){const base=new URL('.',import.meta.url),fetchBytes=async path=>{const r=await fetch(new URL(path,base));if(!r.ok)throw Error('Report asset unavailable: '+path);return new Uint8Array(await r.arrayBuffer())};const [regular,bold,cover]=await Promise.all([fetchBytes('fonts/LiberationSans-Regular.ttf'),fetchBytes('fonts/LiberationSans-Bold.ttf'),fetchBytes('report-cover.jpg').catch(()=>null)]);return {regular,bold,cover}}
