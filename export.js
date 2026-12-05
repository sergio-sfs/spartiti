'use strict';
/* PDF con annotazioni, stampa e condivisione del singolo brano */
function makePdf(jpgs){const enc=new TextEncoder(),parts=[],offs=[];let len=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length},obj=(n,...c)=>{offs[n]=len;put(n+' 0 obj\n');c.forEach(put);put('\nendobj\n')};
 put('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${jpgs.length}/Kids[${jpgs.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
 jpgs.forEach((j,i)=>{const n=3+i*3,land=j.w>j.h,W=land?842:595,H=land?595:842,k=Math.min(W/j.w,H/j.h),w=j.w*k,h=j.h*k,c=`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((W-w)/2).toFixed(2)} ${((H-h)/2).toFixed(2)} cm /I Do Q`;
  obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I ${n+2} 0 R>>>>/Contents ${n+1} 0 R>>`);obj(n+1,`<</Length ${c.length}>>stream\n${c}\nendstream`);obj(n+2,`<</Type/XObject/Subtype/Image/Width ${j.w}/Height ${j.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.data.length}>>stream\n`,j.data,'\nendstream')});
 const x=len,size=3+jpgs.length*3;put(`xref\n0 ${size}\n0000000000 65535 f \n`+offs.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${size}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
const jpg=async c=>({w:c.width,h:c.height,data:new Uint8Array(await(await new Promise(r=>c.toBlob(r,'image/jpeg',.85))).arrayBuffer())});
async function pagesOfImage(s,progress){const d=await openDoc(await db('files','readonly',o=>o.get(s.id))),out=[];
 for(let i=0;i<d.n;i++){progress(`Pagina ${i+1} di ${d.n}…`);const[w,h]=await d.size(i),c=el('canvas');await d.paint(i,c,Math.round(w>h?1750:1240));const x=c.getContext('2d');(s.ann?.[i]||[]).forEach(a=>paintOne(x,a,c.width,c.height));out.push(await jpg(c))}d.end();return out}
async function pagesOfXml(s,progress){progress('Impagino lo spartito…');await loadScript('osmd.min.js');const data=await readXml((await db('files','readonly',o=>o.get(s.id)))[0]),host=el('div',{style:'position:fixed;left:-9999px;top:0;width:800px;background:#fff'});document.body.append(host);
 try{const o=new opensheetmusicdisplay.OpenSheetMusicDisplay(host,{autoResize:false,backend:'svg',drawPartNames:true,pageFormat:'A4_P',drawTitle:false,autoBeam:!!(s.builtin&&!s.orig||s.demo)});o.EngravingRules.AlwaysSetPreferredSkyBottomLineBackendAutomatically=false;o.EngravingRules.PreferredSkyBottomLineBatchCalculatorBackend=0;await o.load(data);o.Sheet.Instruments.forEach((i,k)=>i.Visible=!s.only||k===(s.part||0));o.zoom=1;o.render();
  const svgs=[...host.querySelectorAll('svg')],out=[];
  for(let p=0;p<svgs.length;p++){progress(`Pagina ${p+1} di ${svgs.length}…`);const svg=svgs[p],r=svg.getBoundingClientRect(),copy=svg.cloneNode(true);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');const W=1240,k=W/r.width,H=Math.round(r.height*k);copy.setAttribute('width',W);copy.setAttribute('height',H);if(!copy.getAttribute('viewBox'))copy.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);
   const img=await loadImg(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'})).catch(async()=>{throw Error('Impaginazione non riuscita')}),c=el('canvas',{width:W,height:H}),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H);URL.revokeObjectURL(img.src);
   o.GraphicSheet.MeasureList.forEach((st,i)=>{const n=s.barNotes?.[i],ms=st.filter(m=>m&&m.ParentStaff?.ParentInstrument?.Visible!==false);if(!n||!ms.length||(ms[0].ParentMusicSystem?.Parent?.PageNumber||1)!==p+1)return;const u=10*k,q=ms.map(m=>m.PositionAndShape),X0=q[0].AbsolutePosition.x*u,y=(Math.min(...q.map(a=>a.AbsolutePosition.y))-1)*u,y2=(Math.max(...q.map(a=>a.AbsolutePosition.y))+5)*u,w=q[0].Size.width*u;
    if(n.c){x.globalAlpha=.35;x.fillStyle=n.c;x.fillRect(X0,y,w,y2-y);x.globalAlpha=1}if(n.txt){x.fillStyle='#c1121f';x.font='bold 22px sans-serif';x.fillText(n.txt,X0,y-6)}});
   x.fillStyle='#000';x.font='bold 22px Georgia,serif';x.fillText(s.name,40,30);out.push(await jpg(c))}return out}finally{host.remove()}}
function download(file){const a=el('a',{className:'btn pri',href:URL.createObjectURL(file),download:file.name,textContent:'⬇ Scarica'});return a}
const shareBtn=file=>navigator.canShare?.({files:[file]})?[btn('📤 Condividi',()=>navigator.share({files:[file]}).catch(()=>{}))]:[];
const safeName=n=>n.replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'spartito';
function printPages(jpgs){$('#print')?.remove();const box=el('div',{id:'print'},...jpgs.map(j=>el('img',{src:URL.createObjectURL(new Blob([j.data],{type:'image/jpeg'}))})));document.body.append(box);Promise.all([...box.children].map(i=>i.decode())).then(()=>window.print())}
async function pdfSheet(s){const msg=el('p',{textContent:'Preparo il PDF…'});sheet('🖨 PDF e stampa',msg);try{const pages=await(s.xml?pagesOfXml:pagesOfImage)(s,t=>msg.textContent=t),file=new File([makePdf(pages)],safeName(s.name)+'.pdf',{type:'application/pdf'});if(!msg.isConnected)return;
  msg.textContent=`PDF pronto: ${pages.length} pag., con le tue annotazioni.`;$('#sbody').append(crow(...shareBtn(file),download(file),btn('🖨 Stampa',()=>printPages(pages))),el('p',{className:'hint',textContent:'Su iPhone/iPad usa «Condividi» → «Stampa» se il pulsante Stampa non risponde.'}))}catch(e){console.error(e);msg.textContent='Non riesco a creare il PDF di questo spartito.'}}
async function packSong(s){const f=await db('files','readonly',o=>o.get(s.id)),au=await db('files','readonly',o=>o.get('au_'+s.id));return{s,f:await Promise.all(f.map(toURL)),au:au&&await toURL(au)}}
async function shareSheet(s){const file=new File([JSON.stringify({songs:[await packSong(s)],log:{}})],safeName(s.name)+'.bacchette.json',{type:'application/json'});
 sheet('📤 Condividi «'+s.name+'»',el('p',{className:'hint',textContent:'Il file contiene spartito, annotazioni, salti, impostazioni e audio abbinato. Chi lo riceve usa «Importa» in Bacchette.'}),crow(...shareBtn(file),download(file)),crow(btn('🖨 Invece: PDF e stampa',()=>pdfSheet(s))))}
const menuOld=songMenu;songMenu=s=>{menuOld(s);const l=$('#sbody .list');l.lastChild.before(btn('🖨 PDF e stampa',()=>pdfSheet(s)),btn('📤 Condividi brano',()=>shareSheet(s)))};
$('#xOpt').addEventListener('click',()=>{if(X?.osmd){const s=X.s;$('#sbody').append(crow(btn('🖨 PDF e stampa',()=>pdfSheet(s)),btn('📤 Condividi',()=>shareSheet(s))))}});
/* impostazioni generali; il ritardo del microfono (lat) resta proprio di ogni dispositivo */
const SETTINGS=['colors','met','night','fit','screenOn','sens','goal','vol'];
function backupSettings(){return Object.fromEntries(SETTINGS.filter(k=>localStorage.getItem('bk_'+k)!==null).map(k=>[k,store.get(k,null)]))}
/* ripristino: accetta anche da «Importa» e non duplica i brani inclusi */
async function restore(file){const j=JSON.parse(await file.text());if(!Array.isArray(j.songs))throw Error();for(const{s,f,au}of j.songs){const blob=async u=>(await fetch(u)).blob(),blobs=await Promise.all(f.map(blob)),audioBlob=au&&await blob(au);
  if(s.builtin)for(const o of await db('songs','readonly',x=>x.getAll()))if(o.builtin===s.builtin&&o.id!==s.id){await db('songs','readwrite',x=>x.delete(o.id));await db('files','readwrite',x=>x.delete(o.id))}
  await db('files','readwrite',x=>x.put(blobs,s.id));if(audioBlob)await db('files','readwrite',x=>x.put(audioBlob,'au_'+s.id));await save(s)}
 store.set('log',{...j.log,...store.get('log',{})});drawLog();await refresh();
 if(!j.settings)return false;for(const k of SETTINGS)if(k in j.settings)store.set(k,j.settings[k]);return true}
const tryRestore=async f=>{try{const reload=await restore(f);sheet('Importazione completata',...(reload?[el('p',{textContent:'Colori e impostazioni ripristinati.'}),crow(btn('Applica ora',()=>location.reload(),'pri'))]:[]))}catch{sheet('File non valido')}};
$('#imp').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)tryRestore(f)};
const importOld=$('#file').onchange;$('#file').onchange=async e=>{const f=[...e.target.files],j=f.filter(x=>/\.json$/i.test(x.name));if(!j.length)return importOld(e);e.target.value='';for(const x of j)await tryRestore(x)};
