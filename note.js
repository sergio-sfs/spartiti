'use strict';
/* ricerca nello spartito e annotazioni sugli interattivi */
const has=(t,q)=>t.toLowerCase().includes(q.toLowerCase());
const hit=(label,fn)=>btn(label,()=>{close();fn()});
function searchPdf(){if(!cur)return;const song=cur,d=doc,go=p=>{page=Math.max(0,Math.min(d.n-1,p));bars=0;render()};
 const q=el('input',{type:'search',placeholder:'Testo da cercare',style:'flex:1'}),list=el('div',{className:'list'});let id=0;
 const mine=v=>[...Object.entries(song.ann).flatMap(([p,l])=>l.filter(a=>a.txt&&has(a.s,v)).map(a=>[+p,'📝 '+a.s])),...song.marks.filter(m=>has(m.n,v)).map(m=>[m.p,'🔖 '+m.n])];
 const run=async()=>{const me=++id,v=q.value.trim(),add=([p,t])=>list.append(hit(`pag. ${p+1} · ${t}`,()=>go(p)));list.replaceChildren();mine(v).forEach(add);if(!v)return;
  let text=false;if(d.text){const wait=el('p',{className:'hint',textContent:'Cerco nel PDF…'});list.append(wait);for(let i=0;i<d.n&&me===id&&cur===song;i++){const t=await d.text(i);if(me!==id)return;if(t.trim())text=true;const k=t.toLowerCase().indexOf(v.toLowerCase());if(k>=0)add([i,'…'+t.slice(Math.max(0,k-15),k+30)+'…'])}wait.remove()}
  if(me===id&&!list.children.length)list.append(el('p',{className:'hint',textContent:text?'Nessun risultato.':'Nessun risultato. Scansioni e foto non contengono testo: si cercano solo le tue note e i salti.'}))};
 q.onchange=run;sheet('🔍 Cerca nello spartito',row(field(`Vai a pagina (1-${d.n})`,page+1,v=>{close();go((v||1)-1)})),row(q,btn('Cerca',run,'pri')),list);run()}
$('#bFind2').onclick=searchPdf;
/* interattivi: evidenziazioni e note legate alla battuta, restano anche cambiando zoom o strumento */
const COLORS={Giallo:'#ffe600',Rosso:'#ff5a5f',Verde:'#3ddc84',Blu:'#4cc9f0'};
function barBoxes(){const o=X?.osmd,svg=$('#xBox svg');if(!o||!svg)return[];const u=10*o.zoom,b=$('#xBox'),br=b.getBoundingClientRect(),sr=svg.getBoundingClientRect(),dx=sr.left-br.left+b.scrollLeft,dy=sr.top-br.top+b.scrollTop;
 return o.GraphicSheet.MeasureList.map((staves,i)=>{const r=staves.filter(m=>m&&m.ParentStaff?.ParentInstrument?.Visible!==false).map(m=>{const p=m.PositionAndShape;return[p.AbsolutePosition.x,p.AbsolutePosition.y,p.Size.width]});if(!r.length)return null;const y=Math.min(...r.map(a=>a[1])),y2=Math.max(...r.map(a=>a[1]))+4;return{i,x:dx+r[0][0]*u,y:dy+(y-1)*u,w:r[0][2]*u,h:(y2-y+2)*u}}).filter(Boolean)}
function paintBars(){$$('#xBox .bn').forEach(e=>e.remove());if(!X?.s.barNotes)return;for(const r of barBoxes()){const n=X.s.barNotes[r.i];if(!n)continue;const d=el('div',{className:'bn'},el('span',{textContent:n.txt||''}));Object.assign(d.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px',background:n.c?n.c+'55':'transparent'});$('#xBox').append(d)}}
function barSheet(i){xStop();const s=X.s;s.barNotes??={};const set=v=>{const n={...s.barNotes[i],...v};if(n.c||n.txt)s.barNotes[i]=n;else delete s.barNotes[i];save(s);paintBars()};
 const t=el('input',{value:s.barNotes[i]?.txt||'',placeholder:'Nota (es. piano, cambio bacchette)',style:'flex:1'});
 sheet('Battuta '+(i+1),el('p',{className:'hint',textContent:'Evidenzia'}),crow(...Object.entries(COLORS).map(([n,c])=>{const b=btn(n,()=>{set({c,txt:t.value.trim()});close()});b.style.cssText=`background:${c};color:#111`;return b})),
 row(t,btn('Salva nota',()=>{set({txt:t.value.trim()});close()},'pri')),crow(btn('▶ Parti da qui',()=>{close();seek(Math.max(0,X.steps.findIndex(p=>p.bar>=i)));xStart()}),btn('🧽 Cancella',()=>{set({c:null,txt:''});close()})))}
let xDown=null;$('#xBox').addEventListener('pointerdown',e=>xDown=[e.clientX,e.clientY]);
$('#xBox').addEventListener('pointerup',e=>{if(!xDown||!X?.osmd||Math.hypot(e.clientX-xDown[0],e.clientY-xDown[1])>8)return;const b=$('#xBox'),r=b.getBoundingClientRect(),x=e.clientX-r.left+b.scrollLeft,y=e.clientY-r.top+b.scrollTop;const m=barBoxes().find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y-8&&y<=q.y+q.h+8);if(m)setTimeout(()=>barSheet(m.i),50)});
const baseDraw=xDraw;xDraw=()=>{baseDraw();paintBars()};
function searchXml(){if(!X?.steps)return;xStop();const s=X.s,n=X.steps.at(-1).bar+1,list=el('div',{className:'list'}),go=i=>{seek(Math.max(0,X.steps.findIndex(p=>p.bar>=i)));$('#xBar').textContent='batt. '+(i+1)};
 const q=el('input',{type:'search',placeholder:'Cerca nelle tue note',style:'width:100%'});const run=()=>{const l=Object.entries(s.barNotes||{}).filter(([,v])=>has(v.txt||'',q.value.trim()));list.replaceChildren(...l.map(([i,v])=>hit(`batt. ${+i+1} · ${v.txt||'evidenziata'}`,()=>go(+i))));if(!l.length)list.append(el('p',{className:'hint',textContent:'Nessuna nota. Tocca una battuta per aggiungerne una.'}))};q.oninput=run;
 sheet('🔍 Cerca',row(field(`Vai alla battuta (1-${n})`,1,v=>{close();go(Math.max(1,Math.min(n,v||1))-1)})),q,list);run()}
$('#xFind').onclick=searchXml;
