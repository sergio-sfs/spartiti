'use strict';
const APP_V='1.42';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const btn=(t,f,c='')=>el('button',{textContent:t,className:c,onclick:f,type:'button'});
pdfjsLib.GlobalWorkerOptions.workerSrc='pdf.worker.min.js';
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('bk_'+k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem('bk_'+k,JSON.stringify(v))}catch{}}};
/* database */
const dbp=new Promise((ok,ko)=>{const r=indexedDB.open('bacchette',1);r.onupgradeneeded=()=>{r.result.createObjectStore('songs',{keyPath:'id'});r.result.createObjectStore('files')};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
async function db(s,m,f){const d=await dbp;return new Promise((ok,ko)=>{const t=d.transaction(s,m),r=f(t.objectStore(s));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>ko(t.error)})}
const save=s=>db('songs','readwrite',o=>o.put(s));
/* sheet */
function sheet(title,...nodes){const b=$('#sbody');b.replaceChildren(el('div',{className:'sh'},el('h2',{textContent:title}),btn('✕',close)),...nodes);$('#sheet').classList.add('on')}
function close(){if(typeof rec!=='undefined')rec++;$('#sheet').classList.remove('on');if(mic.on)micStop();trUI=null}
$('#sheet').onclick=e=>{if(e.target.id==='sheet')close()};
const row=(...k)=>el('div',{className:'row'},...k),crow=(...k)=>el('div',{className:'row c'},...k);
const field=(label,value,fn,type='number')=>el('label',{},label,el('input',{type,value,onchange:e=>fn(type==='number'?+e.target.value:e.target.value)}));
function ask(title,value,fn){const i=el('input',{value,style:'flex:1'});sheet(title,row(i,btn('OK',()=>{close();fn(i.value.trim())},'pri')));i.focus()}
/* library */
let songs=[],folder='Tutti',instFilter='';
async function refresh(){songs=(await db('songs','readonly',o=>o.getAll())).sort((a,b)=>a.name.localeCompare(b.name,'it'));draw()}
function draw(){const fs=['Tutti','★',...new Set([...store.get('folders',[]),...songs.map(s=>s.folder)].filter(Boolean))];
 const ids=INST.map(i=>i[0]).filter(id=>songs.some(s=>s.inst?.includes(id)));if(!ids.includes(instFilter))instFilter='';
 $('#instF').replaceChildren(el('option',{value:'',textContent:'🥁 Tutti gli strumenti'}),...ids.map(id=>el('option',{value:id,textContent:INST.find(i=>i[0]===id)[2]+' '+instName(id)})));$('#instF').value=instFilter;if(!fs.includes(folder))folder='Tutti';
 $('#chips').replaceChildren(...fs.map(f=>btn(f,()=>{folder=f;draw()},f===folder?'opt on':'')));
 const q=$('#q').value.toLowerCase(),l=songs.filter(s=>(folder==='Tutti'||(folder==='★'?s.fav:s.folder===folder))&&(!instFilter||s.inst?.includes(instFilter))&&(s.name+' '+(s.folder||'')).toLowerCase().includes(q));
 $('#grid').replaceChildren(...l.map(s=>{const th=el('div',{className:'th',onclick:()=>openSong(s)});if(s.thumb)th.style.backgroundImage=`url(${s.thumb})`;
  return el('div',{className:'card'},th,el('div',{className:'nm'},(s.fav?'★ ':'')+s.name,el('small',{textContent:[instIcons(s),s.folder||'—',s.xml?'interattivo':s.n+' pag.'].filter(Boolean).join(' · ')})),btn('⋯',()=>songMenu(s),'more'))}));
 if(!l.length)$('#grid').append(el('div',{className:'empty',textContent:songs.length?'Nessun brano trovato.':'Libreria vuota. Premi «Importa» e scegli PDF o foto degli spartiti.'}))}
function songMenu(s){const up=async()=>{await save(s);draw()};
 sheet(s.name,el('div',{className:'list'},btn(s.fav?'☆ Togli dai preferiti':'★ Preferito',async()=>{s.fav=!s.fav;await up();close()}),
 btn('✏️ Rinomina',()=>ask('Nome',s.name,v=>{if(v){s.name=v;up()}})),btn('📁 Cartella / concerto',()=>ask('Cartella (es. Banda, Saggio)',s.folder||'',v=>{s.folder=v;up()})),
 btn('🥁 Strumenti',()=>instSheet(s)),
 btn('🗑 Elimina',()=>sheet('Eliminare «'+s.name+'»?',row(btn('Sì, elimina',async()=>{await db('songs','readwrite',o=>o.delete(s.id));await db('files','readwrite',o=>o.delete(s.id));await db('files','readwrite',o=>o.delete('au_'+s.id));close();refresh()},'pri'),btn('Annulla',close))))))}
const loadImg=b=>new Promise((ok,ko)=>{const i=new Image,u=URL.createObjectURL(b);i.onload=()=>ok(i);i.onerror=ko;i.src=u});
async function openDoc(blobs){if(blobs[0].type==='application/pdf'){const d=await pdfjsLib.getDocument({data:await blobs[0].arrayBuffer()}).promise;
  return{n:d.numPages,async text(i){return(await(await d.getPage(i+1)).getTextContent()).items.map(t=>t.str).join(' ')},async size(i){const v=(await d.getPage(i+1)).getViewport({scale:1});return[v.width,v.height]},async paint(i,c,w){const p=await d.getPage(i+1),v=p.getViewport({scale:w/p.getViewport({scale:1}).width});c.width=v.width;c.height=v.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await p.render({canvasContext:x,viewport:v}).promise},end:()=>d.destroy()}}
 const im=await Promise.all(blobs.map(loadImg));return{n:im.length,async size(i){return[im[i].naturalWidth,im[i].naturalHeight]},async paint(i,c,w){c.width=w;c.height=w*im[i].naturalHeight/im[i].naturalWidth;c.getContext('2d').drawImage(im[i],0,0,c.width,c.height)},end:()=>im.forEach(i=>URL.revokeObjectURL(i.src))}}
async function addSong(name,blobs){const d=await openDoc(blobs),c=el('canvas');await d.paint(0,c,300);const s={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,n:d.n,thumb:c.toDataURL('image/jpeg',.7),ann:{},marks:[],bars:{},met:null,last:0};d.end();await db('files','readwrite',o=>o.put(blobs,s.id));await save(s);return s}
$('#file').onchange=async e=>{const f=[...e.target.files];e.target.value='';if(!f.length)return;const imgs=f.filter(x=>x.type.startsWith('image/')),pdfs=f.filter(x=>x.type==='application/pdf'||/\.pdf$/i.test(x.name)),xmls=f.filter(isXml);
 if(!imgs.length&&!pdfs.length&&!xmls.length)return sheet('Formato non supportato',el('p',{textContent:'Scegli PDF, foto o file MusicXML (.musicxml, .mxl).'}));
 try{navigator.storage?.persist?.();for(const x of xmls)await addXml(x.name.replace(/\.\w+$/,''),x);for(const p of pdfs)await addSong(p.name.replace(/\.pdf$/i,''),[p.type?p:new Blob([p],{type:'application/pdf'})]);if(imgs.length)await addSong(imgs[0].name.replace(/\.\w+$/,''),imgs.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true})))}catch(err){sheet('Importazione non riuscita',el('p',{textContent:err.message||String(err)}))}refresh()};
$('#q').oninput=draw;$('#instF').onchange=e=>{instFilter=e.target.value;draw()};
/* reader */
let cur=null,doc=null,page=0,fit=store.get('fit','page'),token=0,shown=1,wake=null;
async function openSong(s){if(s.xml)return openXml(s);try{const b=await db('files','readonly',o=>o.get(s.id));doc=await openDoc(b)}catch(e){return sheet('Impossibile aprire',el('p',{textContent:e.message}))}
 cur=s;page=Math.min(s.last||0,doc.n-1);if(s.met)Object.assign(M,s.met);M.rud=null;$('#title').textContent=s.name;$('#reader').classList.add('on');$('#reader').classList.remove('clean','drawing');syncBpm();keepAwake();render()}
async function render(){if(!cur)return;const t=++token,two=innerWidth>innerHeight&&innerWidth>700&&doc.n>1&&fit==='page';shown=two?2:1;const list=[page];if(two&&page+1<doc.n)list.push(page+1);
 const nodes=[];for(const i of list){const[w,h]=await doc.size(i);const k=fit!=='page'?innerWidth/w*(ZOOM[fit]||1):Math.min((innerWidth-(list.length-1)*4)/list.length/w,innerHeight/h);const kz=k*(cur.pz||1);
  const box=el('div',{className:'pg'});box.dataset.i=i;box.style.width=w*kz+'px';box.style.height=h*kz+'px';const c=el('canvas'),a=el('canvas');const px=Math.min(w*kz*(devicePixelRatio||1),2800);await doc.paint(i,c,px);if(t!==token)return;a.width=c.width;a.height=c.height;box.append(c,a);paintAnn(a,i);bindDraw(a,i);nodes.push(box)}
 $('#pages').replaceChildren(...nodes);$('#stage').scrollTo(0,0);$('#pn').textContent=list.map(i=>i+1).join('-')+'/'+doc.n;cur.last=page;save(cur)}
const ZOOM={width:1,z150:1.5,z220:2.2},FITNAME={page:'Pagina intera',width:'Tutta larghezza',z150:'Ingrandito 150%',z220:'Ingrandito 220%'};
function turn(d){if(!cur)return;const s=$('#stage');if(fit!=='page'||cur.pz>1){const max=s.scrollHeight-s.clientHeight,mx=s.scrollWidth-s.clientWidth;
 if(d>0&&s.scrollLeft<mx-5)return s.scrollBy({left:s.clientWidth*.75,behavior:'smooth'});if(d<0&&s.scrollLeft>5)return s.scrollBy({left:-s.clientWidth*.75,behavior:'smooth'});
 if(d>0&&s.scrollTop<max-5)return s.scrollTo({left:0,top:s.scrollTop+s.clientHeight*.55,behavior:'smooth'});if(d>0&&s.scrollTop<max-5)return s.scrollBy({top:s.clientHeight*.55,behavior:'smooth'});if(d<0&&s.scrollTop>5)return s.scrollBy({top:-s.clientHeight*.55,behavior:'smooth'})}
 const n=page+d*shown;if(n<0||n>=doc.n)return;page=n;bars=0;render()}
let down=null;$('#stage').addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
$('#stage').addEventListener('pointerup',e=>{if(!down||$('#reader').classList.contains('drawing'))return;const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))return turn(dx<0?1:-1);if(Math.hypot(dx,dy)>10)return;const x=e.clientX/innerWidth;if(x<.3)turn(-1);else if(x>.7)turn(1);else $('#reader').classList.toggle('clean')});
addEventListener('keydown',e=>{if(!cur||e.target.tagName==='INPUT')return;if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();turn(1)}else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();turn(-1)}});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(render,200)});
$('#back').onclick=()=>{stop();token++;doc?.end();cur=null;doc=null;$('#reader').classList.remove('on','drawing');$('#pages').replaceChildren();draw()};
const night=v=>{document.body.classList.toggle('night',v);store.set('night',v)};night(store.get('night',false));$('#bNight').onclick=()=>night(!document.body.classList.contains('night'));
$('#bFit').onclick=()=>{const l=innerWidth>innerHeight?['page','width','z150','z220']:['page','z150','z220'];fit=l[(l.indexOf(fit)+1)%l.length];store.set('fit',fit);toast('⤢ '+FITNAME[fit]);render()};
let screenOn=store.get('screenOn',true);
function scrIcons(){$$('.scr').forEach(b=>{b.textContent=screenOn?'☀️':'💤';b.title=screenOn?'Schermo sempre acceso':'Spegnimento automatico consentito'})}
function setScreen(v){screenOn=v;store.set('screenOn',v);scrIcons();if(v)keepAwake();else{wake?.release().catch(()=>{});wake=null}}
function toast(t){const d=el('div',{className:'toast',textContent:t});document.body.append(d);setTimeout(()=>d.remove(),2500)}
$$('.scr').forEach(b=>b.onclick=()=>{setScreen(!screenOn);toast(!('wakeLock'in navigator)?'⚠️ Browser non compatibile: regola il blocco automatico del dispositivo':screenOn?'☀️ Schermo sempre acceso':'💤 Lo schermo può spegnersi')});scrIcons();
async function keepAwake(){if(!screenOn||document.hidden||(wake&&!wake.released))return;try{wake=await navigator.wakeLock?.request('screen')}catch{}}
addEventListener('pointerup',e=>{if(!e.target.closest?.('.scr'))keepAwake()},true);keepAwake();
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else keepAwake()});
/* annotations */
const TOOLS=[['⚫','pen','#111'],['🔴','pen','#e5232b'],['🔵','pen','#1565ff'],['🖍','hl','#ffe600'],['R','st','#e5232b'],['L','st','#1565ff'],['>','st','#111'],['f','st','#111'],['p','st','#111'],['Aa','txt','#e5232b'],['👓','st'],['⚠️','st'],['SD','st','#7b2cbf'],['BD','st','#7b2cbf'],['TOM','st','#7b2cbf'],['TIMP','st','#7b2cbf'],['PTT','st','#7b2cbf'],['XIL','st','#7b2cbf'],['TRG','st','#7b2cbf'],['TAMB','st','#7b2cbf'],['🧽','er'],['↶','undo'],['✓','end']];
let tool=TOOLS[1];
function drawTools(){$('#tools').replaceChildren(...TOOLS.map(t=>btn(t[0],()=>{if(t[1]==='end')return $('#reader').classList.remove('drawing');if(t[1]==='undo'){for(let i=page+shown-1;i>=page;i--)if(cur.ann[i]?.length){cur.ann[i].pop();break}save(cur);return render()}tool=t;drawTools()},t===tool?'on':'')))}
$('#bPen').onclick=()=>{$('#reader').classList.toggle('drawing');$('#reader').classList.remove('clean');drawTools()};
function paintOne(x,a,W,H){x.save();if(a.t==='st'){x.fillStyle=a.c||'#000';x.font=`bold ${W*.038}px Georgia,serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(a.s,a.p[0][0]*W,a.p[0][1]*H)}else{x.strokeStyle=a.c;x.lineCap=x.lineJoin='round';x.lineWidth=W*(a.t==='hl'?.025:.0035);if(a.t==='hl')x.globalAlpha=.38;x.beginPath();a.p.forEach((p,i)=>i?x.lineTo(p[0]*W,p[1]*H):x.moveTo(p[0]*W,p[1]*H));if(a.p.length===1)x.lineTo(a.p[0][0]*W+.1,a.p[0][1]*H);x.stroke()}x.restore()}
function paintAnn(c,i){const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);(cur.ann[i]||[]).forEach(a=>paintOne(x,a,c.width,c.height))}
function bindDraw(c,i){let a=null;const pt=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
 const erase=p=>{const l=cur.ann[i]||[],k=l.filter(o=>!o.p.some(q=>Math.hypot(q[0]-p[0],(q[1]-p[1])*c.height/c.width)<.025));if(k.length!==l.length){cur.ann[i]=k;paintAnn(c,i)}};
 c.onpointerdown=e=>{if(!$('#reader').classList.contains('drawing'))return;c.setPointerCapture(e.pointerId);const p=pt(e),[s,t,col]=tool;if(t==='er'){a='er';return erase(p)}if(t==='txt'){const song=cur;return ask('Nota di testo','',v=>{if(!v)return;(song.ann[i]??=[]).push({t:'st',txt:true,c:col,s:v,p:[p]});save(song);paintAnn(c,i)})}a={t,c:col,s,p:[p]};if(t==='st'){(cur.ann[i]??=[]).push(a);a=null;paintAnn(c,i);save(cur)}};
 c.onpointermove=e=>{if(!a)return;if(a==='er')return erase(pt(e));a.p.push(pt(e));paintAnn(c,i);paintOne(c.getContext('2d'),a,c.width,c.height)};
 c.onpointerup=c.onpointercancel=()=>{if(!a)return;if(a!=='er')(cur.ann[i]??=[]).push(a);a=null;paintAnn(c,i);save(cur)}}
/* jumps */
$('#bJump').onclick=function jumps(){const add=n=>{cur.marks.push({n,p:page});save(cur);$('#bJump').onclick()};
 sheet('Salti',el('p',{className:'hint',textContent:'Salva la pagina corrente, poi ci torni con un tocco (D.S., Coda, ritornelli).'}),crow(...['𝄋 Segno','𝄌 Coda','𝄆 Ritornello'].map(n=>btn('＋ '+n,()=>add(n))),btn('＋ Altro',()=>ask('Nome del salto','Solo',v=>v&&add(v)))),
 el('div',{className:'list'},...cur.marks.map((m,k)=>row(btn(m.n+' → pag. '+(m.p+1),()=>{page=m.p;bars=0;close();render()},'pri'),btn('🗑',()=>{cur.marks.splice(k,1);save(cur);jumps()})))))};
/* metronome */
const M=Object.assign({bpm:100,beats:4,sub:1,acc:[2,1,1,1],count:true,flash:true,ramp:false,step:4,every:4,max:140,gap:false,play:3,mute:1,auto:false,sound:'wood'},store.get('met',{}));M.rud=null;
let ac,timer,running=false,next=0,tick=0,bar=0,bars=0,clicks=[],gen=0;
/* volume generale con amplificazione e limitatore contro le distorsioni */
let outGain;
function makeOut(){const real=ac.destination,c=ac.createDynamicsCompressor();outGain=ac.createGain();outGain.gain.value=store.get('vol',100)/100;c.threshold.value=-6;c.knee.value=6;c.ratio.value=14;c.attack.value=.002;c.release.value=.15;outGain.connect(c);c.connect(real);Object.defineProperty(ac,'destination',{value:outGain,configurable:true})}
function volRow(){const v=store.get('vol',100),num=el('b',{textContent:v+'%'});return el('div',{className:'row volrow'},el('span',{textContent:'🔊'}),el('input',{type:'range',min:50,max:400,step:10,value:v,ariaLabel:'Volume',style:'flex:1;min-width:0',oninput:e=>{const x=+e.target.value;store.set('vol',x);num.textContent=x+'%';if(outGain)outGain.gain.value=x/100}}),num)}
function volSheet(){sheet('🔊 Volume',el('p',{className:'hint',textContent:'Oltre 100% i suoni dell’app vengono amplificati. Regola anche i tasti volume del dispositivo.'}),volRow(),crow(btn('▶ Prova',()=>{audio();const t=ac.currentTime+.05;for(let k=0;k<4;k++)click(t+k*.4,k?1:2)},'pri')))}
function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();makeOut()}try{if(navigator.audioSession)navigator.audioSession.type=mic.on?'play-and-record':'playback'}catch{}ac.resume();return ac}
function click(t,level,hand){const o=ac.createOscillator(),g=ac.createGain(),f=level===2?1900:level===1?1300:850;o.type=M.sound==='beep'?'sine':'triangle';o.frequency.setValueAtTime(hand==='L'?f*.7:f,t);if(M.sound==='wood')o.frequency.exponentialRampToValueAtTime(f*.45,t+.04);g.gain.setValueAtTime(level===2?.9:level===1?.6:.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.06)}
const later=(t,f)=>{const g=gen;setTimeout(()=>g===gen&&running&&f(),Math.max(0,(t-ac.currentTime)*1000))};
function schedule(){while(next<ac.currentTime+.12){const r=M.rud,sub=r?r.sub:M.sub,beats=r?r.beats:M.beats,per=beats*sub,i=tick%per,b=Math.floor(i/sub),main=i%sub===0,t=next;
  if(i===0&&tick){bar++;if(M.ramp&&bar>(M.count?1:0)&&(bar-(M.count?1:0))%Math.max(1,M.every)===0&&M.bpm<M.max){M.bpm=Math.min(M.max,M.bpm+M.step);later(t,syncBpm)}}
  if(i===0&&cur&&bar>=(M.count?1:0)){const done=bar>(M.count?1:0),dur=per/sub*60/M.bpm;later(t,()=>{barT=t;barDur=dur;if(done){bars++;if(M.auto&&bars>=totalBars()&&page+shown<doc.n){bars=0;turn(1)}status()}})}
  const counting=M.count&&bar===0,muted=!counting&&M.gap&&(bar-(M.count?1:0))%(M.play+M.mute)>=M.play;
  let level=main?(M.acc[b]??1):0,play=main?level>0:true,hand=null;
  if(r&&!counting){const n=r.notes[Math.floor(tick%(per*r.bars))%r.notes.length];play=n!=='-';hand=play?n.replace(/[^RL]/g,'').slice(-1):null;level=n.includes('>')?2:1;if(play&&n.length>1&&/^[rl]/.test(n))for(let k=n.match(/^[rl]+/)[0].length;k>0;k--)click(t-k*.03,0)}
  if(counting&&!main)play=false;
  if(main&&!counting&&cur)onBeat(t,bar-(M.count?1:0),b);
  if(play&&!muted&&(counting||!(cur?.noClick&&hasNotes())))click(t,counting?(i===0?2:1):main||r?level:0,hand);
  if(!counting&&(r?play:true))clicks.push(t);
  if(main)later(t,()=>flash(b,beats,counting,muted));
  next+=60/M.bpm/sub;tick++}
 if(clicks.length>200)clicks.splice(0,100)}
function flash(b,beats,counting,muted){const d=$('#dots');if(d.children.length!==beats+1)d.replaceChildren(...Array.from({length:beats},()=>el('i')),el('span'));[...d.querySelectorAll('i')].forEach((x,k)=>x.className=k===b?'c':'');status(counting?'Conteggio':muted?'🤫 Tieni il tempo':'');
 if(M.flash){const f=$('#beat');f.className=b===0?'f a':'f';setTimeout(()=>f.className='',90)}}
function status(t){const s=$('#dots span');if(s)s.textContent=[M.bpm+' bpm',t,(M.auto||M.cursor)&&cur?`batt. ${Math.min(bars+1,totalBars())}/${totalBars()}`:''].filter(Boolean).join(' · ')}
function start(){audio();stop();if(cur)songOffset(startBar);running=true;tick=bar=0;bars=startBar;startBar=0;barT=null;clicks=[];next=ac.currentTime+.15;timer=setInterval(schedule,25);schedule();$('#dots').classList.add('on');icons();keepAwake();lastT=Date.now()}
function stop(){if(running)logTime();running=false;gen++;clearInterval(timer);$('#dots').classList.remove('on');$('#beat').className='';icons()}
function icons(){$('#bPlay').textContent=running?'■':'▶';$$('.mplay').forEach(b=>b.textContent=running?'■ Stop':'▶ Avvia')}
function persist(){const{rud,...c}=M;store.set('met',c);if(cur){cur.met=c;save(cur)}}
function syncBpm(){$('#bpmS').textContent=M.bpm;const a=$('#bpmBig');if(a){a.textContent=M.bpm;$('#bpmR').value=M.bpm}$('#bAuto').style.color=M.auto?'var(--ac)':''}
function setBpm(v){M.bpm=Math.max(30,Math.min(280,Math.round(v)||100));syncBpm();persist()}
const playBtn=()=>btn(running?'■ Stop':'▶ Avvia',()=>running?stop():start(),'pri mplay');
const toggle=(label,key,after)=>btn(label,function(){M[key]=!M[key];this.classList.toggle('on',M[key]);persist();syncBpm();after?.()},'opt'+(M[key]?' on':''));
let taps=[];function tap(){const n=performance.now();if(n-taps.at(-1)>2000)taps=[];taps.push(n);taps=taps.slice(-5);if(taps.length>1)setBpm(60000*(taps.length-1)/(n-taps[0]))}
const pick=(label,opts,val,fn)=>{const s=el('select',{onchange:e=>fn(e.target.value)},...opts.map(([v,t])=>el('option',{value:v,textContent:t})));s.value=val;return el('label',{},label,s)};
function metro(){const restart=()=>{persist();if(running)start()};
 sheet(M.rud?M.rud.name:'Metronomo',el('div',{className:'bpm',id:'bpmBig',textContent:M.bpm}),el('input',{id:'bpmR',type:'range',min:30,max:280,value:M.bpm,oninput:e=>setBpm(+e.target.value)}),
 crow(...[-5,-1].map(d=>btn(String(d),()=>setBpm(M.bpm+d))),btn('TAP',tap),...[1,5].map(d=>btn('+'+d,()=>setBpm(M.bpm+d)))),crow(playBtn()),
 ...(M.rud?[]:[crow(pick('Tempo',[2,3,4,5,6,7,9,12].map(n=>[n,n+' battiti']),M.beats,v=>{M.beats=+v;M.acc=Array.from({length:+v},(_,k)=>k?1:2);restart();metro()}),pick('Suddivisione',[[1,'♩ quarti'],[2,'♫ ottavi'],[3,'terzine'],[4,'sedicesimi'],[6,'sestine']],M.sub,v=>{M.sub=+v;restart()})),
 crow(...M.acc.map((v,k)=>{const b=btn(String(k+1),()=>{M.acc[k]=(M.acc[k]+2)%3;b.dataset.v=M.acc[k];persist()},'acc');b.dataset.v=v;return b}))]),
 crow(toggle('Conteggio','count'),toggle('Lampeggio','flash'),pick('Suono',[['wood','Legnetto'],['beep','Beep']],M.sound,v=>{M.sound=v;persist()})),
 el('h3',{textContent:'Scalata di velocità'}),row(toggle('Attiva','ramp'),field('+bpm',M.step,v=>{M.step=v;persist()}),field('ogni batt.',M.every,v=>{M.every=v;persist()}),field('fino a',M.max,v=>{M.max=v;persist()})),
 el('h3',{textContent:'Battute fantasma (allena il tempo interno)'}),row(toggle('Attiva','gap'),field('suona',M.play,v=>{M.play=Math.max(1,v);persist()}),field('muto',M.mute,v=>{M.mute=Math.max(1,v);persist()})))}
$('#bPlay').onclick=()=>running?stop():start();$('#bMet').onclick=metro;$('#navM').onclick=()=>{M.rud=null;metro()};
$('#bAuto').onclick=()=>sheet('Voltapagina automatico',el('p',{className:'hint',textContent:'Con il metronomo attivo la pagina gira da sola dopo il numero di battute indicato. Funziona anche con pedali Bluetooth.'}),row(toggle('Automatico','auto'),field(`Battute a pag. ${page+1}`,cur.bars[page]||16,v=>{cur.bars[page]=Math.max(1,v);bars=0;save(cur)})),crow(playBtn()));
/* precision trainer */
const mic={on:false};let trUI=null,hits=[],sens=store.get('sens',.12),lat=store.get('lat',.08);
async function micStart(){const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});mic.on=true;audio();mic.s=s;mic.src=ac.createMediaStreamSource(s);mic.node=ac.createScriptProcessor(1024,1,1);let env=0,last=0;
 mic.node.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0),sr=ac.sampleRate,base=ac.currentTime-d.length/sr;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]),t=base+i/sr;if(v>sens&&v>env*2.2&&t-last>.07){last=t;onHit(t)}env=env*.995+v*.005}};
 mic.src.connect(mic.node);mic.node.connect(ac.destination);if(!running)start()}
function micStop(){mic.on=false;mic.node?.disconnect();mic.src?.disconnect();mic.s?.getTracks().forEach(t=>t.stop());stop();try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}}
function onHit(t){if(!running||!clicks.length)return;const x=t-lat;let best=clicks[0];for(const c of clicks)if(Math.abs(c-x)<Math.abs(best-x))best=c;const d=x-best;if(Math.abs(d)>.25)return;hits.push(d*1000);trUI?.()}
function stats(){const n=hits.length,avg=hits.reduce((a,b)=>a+b,0)/n,dev=Math.sqrt(hits.reduce((a,b)=>a+(b-avg)**2,0)/n),score=Math.round(100*hits.reduce((a,b)=>a+Math.max(0,1-Math.max(0,Math.abs(b)-12)/88),0)/n);return{n,avg,dev,score}}
function trainer(){hits=[];const ms=el('div',{id:'ms',textContent:'—'}),info=el('div',{className:'hint',style:'text-align:center',textContent:'Metti le cuffie, premi Avvia e suona sul click.'}),c=el('canvas',{id:'meter',width:600,height:110});
 const paint=()=>{const x=c.getContext('2d');x.clearRect(0,0,600,110);x.fillStyle='#3ddc8433';x.fillRect(0,40,600,30);x.fillStyle='#3ddc84';x.fillRect(0,54,600,2);hits.slice(-48).forEach((h,k)=>{x.fillStyle=Math.abs(h)<20?'#3ddc84':Math.abs(h)<45?'#ffb020':'#ff5a5f';x.beginPath();x.arc(10+k*12.3,Math.max(5,Math.min(105,55+h*.6)),5,0,7);x.fill()})};
 trUI=()=>{const h=hits.at(-1),s=stats();ms.textContent=(h>0?'+':'')+Math.round(h)+' ms';ms.style.color=Math.abs(h)<20?'var(--ok)':Math.abs(h)<45?'var(--ac)':'var(--bad)';info.textContent=`Voto ${s.score}/100 · ${s.n} colpi · media ${Math.round(s.avg)} ms (${s.avg>8?'in ritardo':s.avg<-8?'in anticipo':'centrato'}) · regolarità ±${Math.round(s.dev)} ms`;paint()};
 const go=btn('🎤 Avvia',async()=>{if(mic.on){micStop();go.textContent='🎤 Avvia';return}try{hits=[];await micStart();go.textContent='■ Stop'}catch(e){info.textContent='Microfono non disponibile: consenti l’accesso e usa l’app dal link https.'}},'pri');
 sheet('🎯 Allenatore di precisione',ms,c,el('div',{className:'hint',textContent:'Sopra = anticipo · sotto = ritardo'}),info,crow(go,btn('−',()=>setBpm(M.bpm-5)),btn('♩ bpm',metro),btn('+',()=>setBpm(M.bpm+5))),
 row(el('label',{style:'flex:1'},'Soglia',el('input',{type:'range',min:.02,max:.6,step:.01,value:sens,oninput:e=>{sens=+e.target.value;store.set('sens',sens)}}))),
 crow(btn('Calibra ritardo',()=>{if(hits.length<8){info.textContent='Suona almeno 8 colpi il più possibile a tempo, poi premi Calibra.';return}const m=[...hits].sort((a,b)=>a-b)[hits.length>>1];lat+=m/1000;store.set('lat',lat);hits=[];info.textContent='Calibrato. Ora misura davvero!';paint()})));paint()}
$('#bTr').onclick=$('#navP').onclick=trainer;
/* rudiments */
const R=(name,sub,beats,s)=>({name,sub,beats,notes:s.split(' '),bars:1});
const RUDS=[R('Colpi singoli',4,2,'>R L R L >R L R L'),R('Colpi doppi',4,2,'>R R L L >R R L L'),R('Paradiddle singolo',4,2,'>R L R R >L R L L'),R('Paradiddle doppio',6,2,'>R L R L R R >L R L R L L'),R('Paradiddle-diddle',6,2,'>R L R R L L >R L R R L L'),R('Rullo a 5 (in doppi)',4,2,'R R L L >R - - -'),R('Colpi singoli in terzine',3,2,'>R L R >L R L'),R('Sei colpi',6,2,'>R L L R R >L >R L L R R >L'),R('Flam',2,2,'>lR >rL >lR >rL'),R('Flam tap',4,2,'>lR R >rL L >lR R >rL L'),R('Flam accent',3,2,'>lR L R >rL R L'),R('Drag',2,2,'llR rrL llR rrL')];
function notation(r){const W=520,n=r.notes.length,dx=(W-30)/n;let s='';r.notes.forEach((v,i)=>{const x=22+i*dx;if(v==='-'){s+=`<text x="${x}" y="46" font-size="18">𝄾</text>`;return}const g=v.match(/^>?([rl]*)/)[1].length;for(let k=0;k<g;k++)s+=`<ellipse cx="${x-9-k*7}" cy="45" rx="3" ry="2.4"/><path d="M${x-6.4-k*7} 45V32" stroke="currentColor"/>`;
  s+=`<ellipse cx="${x}" cy="45" rx="5.5" ry="4" transform="rotate(-20 ${x} 45)"/><path d="M${x+5} 44V20" stroke="currentColor" stroke-width="1.9"/><text x="${x}" y="68" text-anchor="middle" font-weight="bold">${v.slice(-1)}</text>`;if(v.includes('>'))s+=`<text x="${x}" y="13" text-anchor="middle" font-weight="bold">&gt;</text>`});
 for(let i=0;i<n;i+=r.sub){const e=Math.min(i+r.sub,n)-1;let last=e;while(r.notes[last]==='-')last--;if(last>i)for(let k=0;k<(r.sub>=4?2:1);k++)s+=`<rect x="${27+i*dx}" y="${20+k*6}" width="${(last-i)*dx}" height="3.5"/>`;if(r.sub===3||r.sub===6)s+=`<text x="${27+(i+e)/2*dx}" y="12" font-size="11" font-style="italic">${r.sub}</text>`}
 return`<svg viewBox="0 0 ${W} 74" fill="currentColor">${s}</svg>`}
$('#ruds').append(...RUDS.map(r=>{const d=el('div',{className:'rud',onclick:()=>{stop();M.rud=r;$$('.rud').forEach(x=>x.classList.toggle('sel',x===d));metro()}},el('b',{textContent:r.name}));d.insertAdjacentHTML('beforeend',notation(r));return d}));
/* practice log */
let lastT=0;const day=(o=0)=>{const d=new Date();d.setDate(d.getDate()-o);return d.toLocaleDateString('sv')};
function logTime(){const l=store.get('log',{});l[day()]=(l[day()]||0)+(Date.now()-lastT)/60000;store.set('log',l);drawLog()}
function drawLog(){const l=store.get('log',{}),g=store.get('goal',20),m=o=>Math.round(l[day(o)]||0);$('#sToday').textContent=m(0);$('#sWeek').textContent=[0,1,2,3,4,5,6].reduce((a,o)=>a+m(o),0);let k=0,o=m(0)?0:1;while(m(o+k))k++;$('#sStreak').textContent=k;$('#goal').value=g;
 const v=Array.from({length:14},(_,i)=>13-i),max=Math.max(g,...v.map(m));$('#bars').replaceChildren(...v.map(o=>{const d=el('div',{className:m(o)>=g?'g':'',title:m(o)+' min'},el('span',{textContent:+day(o).slice(8)}));d.style.height=m(o)/max*100+'%';return d}))}
$('#goal').onchange=e=>{store.set('goal',+e.target.value||20);drawLog()};
/* backup */
const toURL=b=>new Promise(ok=>{const r=new FileReader;r.onload=()=>ok(r.result);r.readAsDataURL(b)});
$('#exp').onclick=async()=>{const out=[];for(const s of songs){const f=await db('files','readonly',o=>o.get(s.id));const au=await db('files','readonly',o=>o.get('au_'+s.id));out.push({s,f:await Promise.all(f.map(toURL)),au:au&&await toURL(au)})}const file=new File([JSON.stringify({songs:out,log:store.get('log',{}),settings:backupSettings()})],'bacchette-backup-'+day()+'.json',{type:'application/json'});
 const u=URL.createObjectURL(file);sheet('Backup pronto',crow(el('a',{className:'btn pri',href:u,download:file.name,textContent:'⬇ Scarica'}),...(navigator.canShare?.({files:[file]})?[btn('Condividi',()=>navigator.share({files:[file]}).catch(()=>{}))]:[])))};
$('#imp').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());for(const{s,f,au}of j.songs){if(au){const b=await(await fetch(au)).blob();await db('files','readwrite',o=>o.put(b,'au_'+s.id))}await db('files','readwrite',await Promise.all(f.map(async u=>(await fetch(u)).blob())).then(b=>o=>o.put(b,s.id)));await save(s)}store.set('log',{...j.log,...store.get('log',{})});drawLog();await refresh();sheet('Ripristino completato')}catch{sheet('File di backup non valido')}e.target.value=''};
$$('nav button[data-t]').forEach(b=>b.onclick=()=>{$$('nav button').forEach(x=>x.classList.toggle('on',x===b));$$('.tab').forEach(t=>t.classList.toggle('on',t.id===b.dataset.t));if(running&&M.rud)stop();drawLog()});
syncBpm();drawLog();addEventListener('DOMContentLoaded',refresh);
$$('.ver').forEach(e=>e.textContent='v'+APP_V);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
/* colori */
const BASE={bg:'#0e0f13',tx:'#f3f1ea',ac:'#ffb020',paper:'#ffffff'};
const TEMI=[['Scuro',BASE],['Nero',{bg:'#000000',tx:'#ffffff',ac:'#ffd400',paper:'#ffffff'}],['Chiaro',{bg:'#f6f5f1',tx:'#17181c',ac:'#b45309',paper:'#ffffff'}],['Blu',{bg:'#0b1b33',tx:'#eaf2ff',ac:'#4cc9f0',paper:'#ffffff'}],['Verde',{bg:'#0d2018',tx:'#e9f7ee',ac:'#3ddc84',paper:'#ffffff'}],['Seppia',{bg:'#2a2118',tx:'#f4e7d0',ac:'#e9a23b',paper:'#f6ead2'}]];
const sysLight=matchMedia('(prefers-color-scheme: light)');
let custom=store.get('colors',null),colors;
function paintTheme(){colors={...(custom||(sysLight.matches?TEMI[2][1]:BASE))};const s=document.documentElement.style,mix=p=>`color-mix(in srgb,${colors.tx} ${p}%,${colors.bg})`;for(const k in BASE)s.setProperty('--'+k,colors[k]);
 s.setProperty('--card',mix(7));s.setProperty('--line',mix(18));s.setProperty('--mu',mix(65));
 const n=parseInt(colors.ac.slice(1),16),lum=.299*(n>>16)+.587*(n>>8&255)+.114*(n&255);s.setProperty('--on',lum>140?'#111111':'#ffffff');
 s.colorScheme='normal';$('meta[name=theme-color]').content=colors.bg}
function setColors(c){custom=c&&{...colors,...c};store.set('colors',custom);paintTheme()}
sysLight.addEventListener('change',paintTheme);
function themes(){const col=(label,k)=>row(el('label',{className:'row between',style:'flex:1'},label,el('input',{type:'color',value:colors[k],oninput:e=>setColors({[k]:e.target.value})})));
 const auto=btn('📱 Automatico (di sistema)',()=>{setColors(null);themes()},'opt'+(custom?'':' on'));
 sheet('🎨 Colori',crow(auto),crow(...TEMI.map(([n,c])=>{const b=btn(n,()=>{setColors(c);themes()});b.style.cssText=`background:${c.bg};color:${c.tx};border:2px solid ${c.ac}`;return b})),
 col('Sfondo','bg'),col('Testo','tx'),col('Pulsanti ed evidenze','ac'),col('Carta dello spartito','paper'),
 el('p',{className:'hint',textContent:'Automatico segue il tema chiaro o scuro del dispositivo.'}))}
paintTheme();$('#theme').onclick=themes;
/* guida */
const GUIDA=[
['🚀 Primi passi',['Trovi 131 brani già inclusi: filtra per strumento col menu e per cartella scorrendo di lato le etichette.','Premi «＋ Importa» per aggiungere PDF, foto, MusicXML o file ricevuti da Bacchette.','Più foto scelte insieme diventano un unico brano, in ordine di nome.','Tocca la copertina per aprirlo. Con ⋯ rinomini, metti in una cartella, segni come preferito o elimini.','Per installarla: iPhone/iPad Safari → Condividi → «Aggiungi alla schermata Home»; Android Chrome → ⋮ → «Installa app».']],
['📖 Lettura',['Tocca a destra o scorri verso sinistra: pagina avanti. Tocca a sinistra: indietro.','Tocca al centro per nascondere o mostrare i comandi.','🌙 modalità notte. ⤢ passa da pagina intera a ingrandito 150% e 220% (in orizzontale anche tutta larghezza).','Da ingrandito trascina col dito; toccando a destra avanzi lungo la riga, poi in basso, poi di pagina.','In orizzontale su tablet, con pagina intera, vedi due pagine.','Pedali Bluetooth che inviano frecce o Pagina su/giù: voltano pagina.']],
['✏️ Note e 🔖 Salti',['✏️ Note: penna, evidenziatore, timbri R, L, accento, f, p, occhiali, attenzione, «Aa» per il testo e timbri viola per i cambi di strumento.','🧽 cancella, ↶ annulla l’ultima nota, ✓ chiude.','🔖 Salti: salva la pagina come Segno, Coda o Ritornello e ci torni con un tocco.']],
['🔍 Cerca e annotazioni',['PDF e foto: in ✏️ Note «Aa» scrive un testo dove tocchi.','🔍 nel lettore: vai a una pagina o cerca nelle tue note, nei salti e nel testo del PDF (le scansioni non ne hanno).','Interattivi: tocca una battuta per evidenziarla, scrivere una nota o partire da lì. 🔍 va a una battuta e cerca le note.']],
['🎓 Scuola di musica',['Lezioni su figure, pause, combinazioni ritmiche, tempi, chiavi, diteggiatura, segni e tecnica degli strumenti.','Nelle lezioni tocca «Ascolta»: la nota che suona è evidenziata. Il cursore ♩ cambia la velocità, anche durante l’ascolto; «Ferma» interrompe.','Il quiz allena a riconoscere le note in chiave di violino e di basso.','«Pentagramma vuoto» crea fogli A4 da condividere, scaricare o stampare.']],
['🎼 Spartiti interattivi',['Sono i brani con cursore e suono: quelli inclusi e i file MusicXML (.musicxml, .mxl) che importi.','Scegli lo strumento o la mano in alto; il pulsante accanto cambia ascolto: 👤 solo quella parte, ⚖️ Pari tutte allo stesso volume, 👥 Risalto tutte con la tua più forte.','Durante l’ascolto il rigo è colorato: giallo per gli strumenti che suonano nella battuta, arancio per lo strumento scelto.','Tocca il titolo in alto per i dettagli: nome completo, parti, battute, velocità e durata.','🔁 accanto a ▶ imposta la ripetizione: tutto lo spartito oppure solo le battute scelte (es. 3-6). Ogni giro ricomincia con il conteggio; «Spenta» la disattiva.','▶ fa un conteggio, poi il cursore avanza e senti le note. Regola la velocità per studiare piano; A− e A+ cambiano la grandezza.','⚙️: timbro, click, ripetizione, battuta di partenza, PDF e condivisione.','Tocca una battuta per annotarla o partire da lì.','PDF e foto restano immagini: l’app non ne ricava le note. I suoni sono sintetici.']],
['🔊 Volume',['Il pulsante 🔊 in alto (anche in ⚙️ degli spartiti e nelle lezioni) amplifica i suoni dell’app fino al 400%.','Un limitatore riduce le distorsioni; ai valori alti il suono può risultare compresso.','Non agisce sui file audio abbinati agli spartiti.']],
['🎤 Suona e confronta',['Apri uno spartito interattivo, scegli lo strumento in alto, poi ⚙️ → «Suona e confronta».','Dopo il conteggio l’app tace e segue il cursore: il microfono confronta i tuoi attacchi con le note. Non valuta l’altezza delle note.','Alla fine: voto, note prese, anticipo o ritardo, battute da ripassare colorate sullo spartito e riascolto.','Se il voto è falsato usa «Calibra ritardo» (dopo aver suonato bene a tempo) e regola la soglia. Il click va ascoltato in cuffia.']],
['🎭 Scaletta concerto',['«📁 Cartelle» → scegli la cartella → «Scaletta concerto»: riordina i brani con ▲▼ e premi «Inizia».','Gli spartiti interattivi suonano uno dopo l’altro, con 4 secondi di pausa e il conteggio; con PDF e foto vai avanti con ⏭. ✖ chiude il concerto.']],
['🎧 Suoni veri',['Libreria → «Suoni veri»: scarica tutto o un gruppo (meglio in Wi-Fi). Circa 56 MB in totale; poi funzionano senza internet.','Registrazioni reali: pianoforte a coda e organo a canne (gruppo «Tastiere»), percussioni a note, timpani, pelli, piatti, accessori. Archi e fiati restano sintetici. Per l’organo: scegli ⚙️ → «Suono della mia parte» → Organo (utile anche su uno spartito per piano).','«Prova gli strumenti»: tocca note e colpi diversi di ogni strumento.','Puoi tornare ai suoni sintetici o eliminare i gruppi per liberare spazio. I campioni non sono nel backup: si riscaricano.','Fonte: VCSL di Versilian Studios, licenza CC0.']],
['👆 Gesti e aiuto',['In ogni pannello e schermata il pulsante ❓ spiega cosa puoi fare; nelle sezioni principali è in basso a destra (quello in alto apre la guida completa).','Prima dell’ascolto compare il conteggio 1-4. Se lo strumento scelto ha delle pause, l’app ti avvisa.','Zoom con due dita: lo spartito interattivo si reimpagina.','Swipe laterale: cambia sezione nella libreria, pagina nel lettore, parte o brano nello spartito interattivo.','Brani lunghi: «⬇ Tutto» carica in memoria il brano intero (consigliato per ascoltare o eseguire). Su dispositivi poco potenti può richiedere tempo. La scelta resta salvata.']],
['＋ Importare',['«＋ Importa» → «Da file» (PDF, MusicXML, backup), «Foto o immagini», «Cartella intera» oppure «Qualsiasi file».','La cartella importata diventa una cartella dell’app; le foto nella stessa cartella formano un unico spartito.']],
['🎻 Suoni degli altri strumenti (in programma)',['Oggi i suoni veri coprono percussioni, pianoforte e organo; archi, fiati, ottoni e arpa sono sintetici.','Possibile aggiunta con la libreria libera VSCO 2 CE (licenza CC0): stima 50-100 MB in più, totale circa 110-160 MB, scaricabili per famiglia.','Da valutare la memoria del telefono con l’orchestra completa. Il coro e alcuni strumenti rari resterebbero sintetici.','Ordine proposto: prima archi, poi legni, ottoni e arpa. Non ancora attiva.']],
['📁 Cartelle',['«📁 Cartelle» crea cartelle (es. Saggio, Banda), aggiunge o toglie brani, le rinomina o le elimina. Eliminando una cartella i brani restano.','Ogni brano sta in una sola cartella. Da ⋯ → «Sposta in cartella» sposti il singolo brano.','Se importi un file mentre è aperta una tua cartella, il brano finisce lì. Le cartelle sono incluse nel backup.']],
['🖨 PDF e stampa',['Da ⋯ oppure ⚙️ nello spartito: tutti gli strumenti o solo il tuo.','Nelle «Originali» puoi stampare la parte aperta o il movimento completo; per un solo strumento il PDF è molto più leggero.','Da «📁 Cartelle» crei un unico PDF di tutta la cartella (per le «Originali» solo la parte aperta di ciascuna).','Con PDF e foto il documento include le tue annotazioni.']],
['🏛 Originali',['10 movimenti completi di Beethoven, Brahms, Haydn e Bach dal progetto OpenScore Orchestra (licenza CC0), trascritti da edizioni di pubblico dominio.','Sono divisi in parti: scegli la parte in alto o usa ⏮ ⏭. Durante l’ascolto si passa alla parte successiva di seguito, senza conteggio; sullo schermo può esserci un breve scatto mentre viene impaginata. 🔁 ripete la parte aperta o alcune sue battute.','Gli strumenti traspositori sono scritti come in partitura e suonano in altezza reale. Ritornelli e cambi graduali di tempo possono non essere riprodotti fedelmente.','Sono grandi partiture: meglio su tablet; con 👤 Solo parte leggi un solo strumento. PDF e condivisione riguardano la parte aperta.']],
['📚 Brani inclusi (161)',['Orchestra di percussioni: 18 brani, alcuni con 14 strumenti; con ⚖️ Pari li senti tutti, con 👤 una parte sola.','Brani inclusi, Timpani, Marimba, Groove moderni: melodie, studi e ritmi per batteria.','Orchestra sinfonica (12): classici con 19 strumenti tra legni, ottoni, archi e percussioni, scritti in suoni reali. Inizia da «L’orchestra si presenta».','Pianoforte (50): melodie, scale, arpeggi e studi, a due mani.','Altre percussioni (50): vibrafono, glockenspiel, congas, grancassa, tom, piatti, triangolo, tamburello, woodblock.','Sono versioni semplificate o studi scritti per l’app.','Se li elimini, li recuperi da «Spartiti gratis» → «Ripristina i brani inclusi».','Per altri brani cerca file MusicXML su MuseScore (alcuni richiedono account o abbonamento). Su PC, Audiveris converte un PDF in MusicXML, con errori da correggere.']],
['🥁 Strumenti',['Con ⋯ → Strumenti assegni gli strumenti a ogni parte e filtri la libreria dal menu strumenti.','Lo spartito non cambia: importa la parte di ogni strumento. Per i cambi nella stessa parte usa i timbri viola in ✏️ Note.','In 🔊 Suono scegli il timbro con cui sentire i ritmi trascritti (suoni sintetici).','🎹 Note di riferimento, in Rudimenti o in Suono, aiuta con timpani e tastiere.']],
['⏱ Metronomo',['▶ avvia e ferma. Il pulsante con i bpm apre le impostazioni.','TAP: batti più volte per impostare la velocità.','Tocca i numeri dei battiti per scegliere: accento, normale, muto.','Scalata di velocità: aumenta i bpm ogni tot battute fino al massimo.','Battute fantasma: il click tace per alcune battute e devi tenere il tempo.','Ogni brano ricorda il suo metronomo.']],
['📍 Segnalino e voltapagina',['Con il metronomo avviato la linea rossa segue il punto di lettura; la battuta in corso è evidenziata.','Premi 📍 Segno: indica le battute per riga e correggi le righe diverse. «▶ da qui» riparte da una riga.','Se le righe non sono riconosciute bene, usa «Segna righe a mano»: tocca inizio e fine di ogni riga, in ordine.','Attiva «Voltapagina automatico» per girare pagina alla fine dell’ultima riga.','Le battute di una riga sono considerate di uguale larghezza. Ritornelli e salti vanno gestiti con 🔖 o «▶ da qui».']],
['🔊 Suono',['Ritmi trascritti: «Suona le note» riproduce il tamburo insieme al segnalino, alla velocità che vuoi.','Con PDF e foto abbina un file audio o registra l’esecuzione: puoi rallentare e ripetere.','L’audio abbinato non è sincronizzato col segnalino.','I ritmi trascritti prima della v1.8 vanno trascritti di nuovo per suonare le note.']],
['🎯 Precisione',['Usa le cuffie, meglio con filo, così il microfono non sente il click.','Premi «Avvia», consenti il microfono e suona un colpo per ogni click.','La prima volta suona almeno 8 colpi a tempo e premi «Calibra ritardo».','Se non rileva i colpi abbassa la Soglia; se rileva rumori alzala.','Verde: ottimo (meno di 20 ms). Giallo: discreto. Rosso: da migliorare.']],
['🎙 Ascolta e trascrivi',['Imposta bpm, tempo, griglia e numero di battute, premi «Registra» e suona dopo il conteggio. Meglio con le cuffie.','Da file audio: indica i bpm esatti; la prima battuta parte dal primo colpo.','Trascrive il ritmo di un solo strumento. Non ricava melodie, accordi o le singole parti di una canzone.','Controlla il risultato e salvalo in libreria. R/L è un suggerimento alternato.']],
['✋ Rudimenti e 📈 Diario',['Tocca un rudimento e premi «Avvia»: R = destra, L = sinistra, > = accento.','Il Diario conta il tempo con il metronomo acceso (non l’ascolto degli interattivi): oggi, ultimi 7 giorni, giorni di fila.','Imposta l’obiettivo giornaliero: la barra diventa verde quando lo raggiungi.']],
['🌐 Spartiti gratis',['Scrivi titolo, autore o strumento e scegli il sito.','Scarica il PDF, torna nell’app e premi «Importa». Serve internet.']],
['🎨 Colori e schermo',['Il pulsante 🎨 cambia sfondo, testo, evidenze e colore della carta, anche con temi pronti. «Automatico», predefinito, segue il sistema.','☀️ tiene lo schermo acceso mentre l’app è in primo piano; 💤 consente lo spegnimento. Se con ☀️ si spegne, aggiorna il dispositivo o imposta il blocco automatico su «Mai».','Il risparmio energetico può impedire di tenerlo acceso.']],
['🖨 PDF, stampa e condivisione',['Con ⋯ sul brano (o ⚙️ negli interattivi): «PDF e stampa» crea un PDF con le tue annotazioni, da condividere, scaricare o stampare.','«Condividi brano» crea un file con spartito, annotazioni e audio: chi lo riceve lo carica con «Importa».','Negli interattivi il PDF segue la vista scelta: solo la tua parte o tutte.','Per tutta la libreria: Diario → «Esporta tutto». Il backup include anche colori e impostazioni (non la calibrazione del microfono): dopo il ripristino tocca «Applica ora».']],
['💾 Backup e aggiornamenti',['Spartiti e note restano solo sul dispositivo. In Diario usa «Esporta tutto» per salvarli.','«Ripristina» ricarica un backup, anche su un altro dispositivo.','L’app si aggiorna da sola quando c’è internet; la versione è in alto.']],
['🛠 Problemi',['Nessun suono: alza il volume e controlla il silenzioso.','Microfono assente: consentilo nelle impostazioni del browser o del dispositivo.','Versione vecchia: chiudi del tutto l’app e riaprila con internet attivo.']]];
$('#help').onclick=()=>sheet('❓ Guida · v'+APP_V,...GUIDA.map(([t,l],i)=>el('details',{open:i===0},el('summary',{textContent:t}),el('ul',{},...l.map(x=>el('li',{textContent:x}))))));
/* aggiornamento automatico: mai mentre si legge, si suona o c'è una finestra aperta */
let newV=null;
const idle=()=>!cur&&!X&&!running&&!mic.on&&!$('#sheet').classList.contains('on');
async function applyUpdate(){if(!newV||!idle())return;try{if(sessionStorage.getItem('bk_up')===newV)return;
 await Promise.all(['./','index.html','app.css','app.js','extra.js','cursor.js','play.js','inst.js','xml.js','brani.js','note.js','groove.js','marimba.js','altri.js','piano.js','altri50.js','orchestra.js','sinfonica.js','hq.js','orig.js','export.js','scuola.js','cartelle.js','prova.js','ui.js','sw.js'].map(f=>fetch(f,{cache:'reload'}).then(r=>{if(!r.ok)throw 0})));sessionStorage.setItem('bk_up',newV);location.reload()}catch{}}
async function checkUpdate(){try{const{v}=await(await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json();if(v!==APP_V){newV=v;applyUpdate()}}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});setInterval(()=>{checkUpdate();applyUpdate()},60000);checkUpdate();
