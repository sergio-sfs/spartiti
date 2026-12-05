'use strict';
/* spartiti interattivi MusicXML: partitura, scelta strumento, avanzamento e suono */
const isXml=f=>/\.(mxl|musicxml|xml)$/i.test(f.name);
let X=null;
const loadScript=src=>new Promise((ok,ko)=>{if(window.opensheetmusicdisplay)return ok();document.head.append(el('script',{src,onload:ok,onerror:ko}))});
function xmlThumb(){const c=el('canvas',{width:300,height:400}),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,300,400);x.textAlign='center';x.font='110px serif';x.fillText('🎼',150,200);x.fillStyle='#111';x.font='bold 30px sans-serif';x.fillText('Interattivo ▶',150,290);return c.toDataURL('image/jpeg',.8)}
async function addXml(name,blob){const s={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,n:1,thumb:xmlThumb(),xml:true,ann:{},marks:[],bars:{},last:0};await db('files','readwrite',o=>o.put([blob],s.id));await save(s);return s}
async function readXml(blob){const b=new Uint8Array(await blob.arrayBuffer());if(b[0]===80&&b[1]===75){let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return s}
 const enc=b[0]===255||b[0]===254?'utf-16':'utf-8';return new TextDecoder(enc).decode(b)}
let guess=n=>[[/timp|pauk/i,'timp'],[/snare|rullante|caisse|tamburo|trommel/i,'sd'],[/bass ?drum|cassa|gran/i,'bd'],[/cym|piatt|becken/i,'cym'],[/xyl|silo|xilo|marim|vibra|glock/i,'mal'],[/triang/i,'tri'],[/tamb/i,'tamb'],[/wood|block/i,'wood'],[/conga|bongo/i,'conga'],[/tom/i,'tom'],[/drum|batter|percus/i,'sd']].find(([r])=>r.test(n))?.[1]||'tone';
async function openXml(s){stop();const view=$('#xml');view.classList.add('on');$('#xTitle').textContent=s.name;$('#xBox').replaceChildren(el('p',{textContent:'Caricamento…',style:'color:#000;padding:20px'}));keepAwake();const me=X={s,playing:false,timers:[]};
 try{await loadScript('osmd.min.js');const data=await readXml((await db('files','readonly',o=>o.get(s.id)))[0]);if(X!==me)return;$('#xBox').replaceChildren();
  const osmd=new opensheetmusicdisplay.OpenSheetMusicDisplay($('#xBox'),{autoResize:false,backend:'svg',drawTitle:false,drawPartNames:true,followCursor:false,autoBeam:!!(s.builtin&&!s.orig||s.demo)});await osmd.load(data);if(X!==me)return;me.osmd=osmd;osmd.EngravingRules.AlwaysSetPreferredSkyBottomLineBackendAutomatically=false;osmd.EngravingRules.PreferredSkyBottomLineBatchCalculatorBackend=0;
  const ins=osmd.Sheet.Instruments;me.names=ins.map((i,k)=>i.Name?.trim()||'Parte '+(k+1));
  if(s.part===undefined){const k=me.names.findIndex(n=>guess(n)!=='tone');s.part=Math.max(0,k)}
  s.speed??=Math.round(osmd.Sheet.DefaultStartTempoInBpm||100);s.zoom??=.7;s.only??=true;
  $('#xPart').replaceChildren(...me.names.map((n,k)=>el('option',{value:k,textContent:n})));$('#xPart').value=s.part;xDraw()}
 catch(e){console.error(e);$('#xBox').replaceChildren(el('p',{textContent:'Spartito non leggibile. Serve un file MusicXML (.musicxml, .mxl).',style:'color:#000;padding:20px'}))}}
/* modalità leggera: con tanti strumenti si disegna solo la propria parte (si sentono tutti): molta meno memoria */
const leggero=s=>(X?.names?.length||0)>6&&(s.leggero??matchMedia('(pointer:coarse)').matches);
const mostrata=(p,s)=>!(s.only||leggero(s))||p===s.part,grande=s=>s.zoom*(leggero(s)&&!s.only?1.6:1);
function xDraw(){const{osmd,s}=X;xStop();osmd.Sheet.Instruments.forEach((i,k)=>i.Visible=mostrata(k,s));osmd.zoom=grande(s);osmd.render();osmd.cursor.show();X.steps=timeline();osmd.cursor.reset();X.at=0;X.sys=null;$('#xBar').textContent='';lights();
 $('#xOnly').textContent=s.only?'👤 Solo parte':s.bal?'⚖️ Pari':'👥 Risalto';$('#xBpm').textContent=s.speed;$('#xSpeed').value=s.speed;loopBtn();save(s)}
const loopBtn=()=>{const b=$('#xLoop'),s=X.s;b.classList.toggle('pri',!!s.loop);b.textContent=(s.loop&&s.range?'🔂 '+s.range.join('-'):'🔁')+(s.loop&&s.prog?.on?' 📈':'');b.setAttribute('aria-pressed',!!s.loop)};
/* passi da suonare: tutto lo spartito oppure solo le battute scelte */
function span(){const{steps,s}=X,all=[0,steps.length];if(!s.loop||!s.range)return all;const a=steps.findIndex(p=>p.bar>=s.range[0]-1),b=steps.findIndex(p=>p.bar>=s.range[1]);return a<0?all:[a,b<0?steps.length:b]}
function setLoop(on,range){const s=X.s;s.loop=on;s.range=range;loopBtn();save(s);close();if(range){seek(span()[0]);$('#xBar').textContent='batt. '+range[0]}toast(on?range?`Ripeto le battute ${range[0]}-${range[1]}: premi ▶`:'Ripeto tutto lo spartito':'Ripetizione disattivata')}
$('#xLoop').onclick=()=>{if(!X?.steps?.length)return;xStop();const s=X.s,bars=X.steps.at(-1).bar+1,now=(X.steps[X.at]?.bar||0)+1,clamp=v=>Math.max(1,Math.min(bars,Math.round(v)||1));let[a,b]=s.range||[now,Math.min(bars,now+3)],scelto=!!s.range;const max=+$('#xSpeed').max,vel=v=>Math.max(30,Math.min(max,Math.round(v)||s.speed)),p=s.prog??={on:false,a:Math.min(max,s.speed+40),passo:5,ogni:2,conta:true,fine:false};
 const inter=(si,no,k)=>btn(p[k]?si:no,function(){p[k]=!p[k];this.textContent=p[k]?si:no;this.classList.toggle('on',p[k]);if(k==='on'&&p.on)s.loop=true;loopBtn();save(s)},'opt'+(p[k]?' on':''));
 const avvia=()=>{p.on=true;const x=clamp(a),y=clamp(b);setLoop(true,scelto?[Math.min(x,y),Math.max(x,y)]:null);xStart()};
 sheet('🔁 Ripetizione',crow(btn('🔁 Tutto lo spartito',()=>setLoop(true,null),'opt'+(s.loop&&!s.range?' on':'')),btn('✖ Spenta',()=>setLoop(false,null),'opt'+(s.loop?'':' on'))),el('p',{textContent:`Oppure solo alcune battute (1-${bars}):`}),row(field('Dalla battuta',a,v=>{a=v;scelto=true}),field('Alla battuta',b,v=>{b=v;scelto=true})),crow(btn('🔂 Ripeti queste battute',()=>{const x=clamp(a),y=clamp(b);setLoop(true,[Math.min(x,y),Math.max(x,y)])},'pri')),
  el('h3',{textContent:'📈 Velocità che aumenta'}),crow(inter('✅ Attiva','Spenta','on')),
  row(field('Da ♩',s.speed,v=>{s.speed=vel(v);$('#xSpeed').value=s.speed;$('#xBpm').textContent=s.speed;save(s)}),field('Fino a ♩',p.a,v=>{p.a=vel(v);save(s)})),
  row(field('Aumento ♩',p.passo,v=>{p.passo=Math.max(1,Math.min(40,Math.round(v)||5));save(s)}),field('Ogni … giri',p.ogni,v=>{p.ogni=Math.max(1,Math.min(20,Math.round(v)||1));save(s)})),
  crow(inter('⏱ Conteggio tra i giri: sì','⏱ Conteggio tra i giri: no','conta'),inter('🏁 All’obiettivo: fermati','🔁 All’obiettivo: continua','fine')),crow(btn('▶ Avvia',avvia,'pri')))};
function timeline(o=X.osmd){const c=o.cursor,steps=[],ins=o.Sheet.Instruments;
 /* con parti nascoste il cursore deve passare comunque da tutte le note, per suonare tutti */
 if(ins.every(x=>x.Visible!==false))delete c.next;else c.next=function(){this.iterator.moveToNext();this.update()};
 c.reset();let guard=0;
 while(!c.iterator.EndReached&&guard++<20000){const it=c.iterator,notes=[];for(const v of it.CurrentVoiceEntries||[])for(const n of v.Notes){if(n.isRest()||(n.NoteTie&&n.NoteTie.StartNote!==n))continue;const part=ins.indexOf(n.ParentStaffEntry.ParentStaff.ParentInstrument);let len=n.Length.RealValue;if(n.NoteTie)len=n.NoteTie.Notes.reduce((a,x)=>a+x.Length.RealValue,0);notes.push({part,len,h:n.halfTone,acc:(v.Articulations||[]).some(a=>(a.articulationEnum??a)<=1)})}
  steps.push({t:(it.currentEnrolledTimestamp||it.CurrentEnrolledTimestamp||it.currentTimeStamp).RealValue,bar:it.CurrentMeasureIndex,notes,len:Math.max(0,...(it.CurrentVoiceEntries||[]).flatMap(v=>v.Notes.map(n=>n.Length.RealValue)))});c.next()}
 steps.forEach((p,i)=>p.d=i+1<steps.length?Math.max(0,steps[i+1].t-p.t):p.len);return steps}
function playBase(t,n,dur){const mine=n.part===X.s.part,v=X.s.bal?.5:mine?.8:.18;if(!mine&&(X.s.only||X.s.mute&&!X.s.bal))return;const kind=mine&&X.s.timbre?X.s.timbre:guess(X.names[n.part]||''),f=440*2**((n.h+12-69)/12);
 if(kind==='tone'||kind==='organo'){tone(t,f,Math.min(kind==='organo'?6:1.5,dur+.1),v*.6,'triangle')}else if(kind==='timp'){tone(t,f,Math.max(.5,Math.min(1.6,dur)),v);tone(t,f*1.5,.4,v*.25)}else if(kind==='mal'){tone(t,f,.6,v);tone(t,f*4,.1,v*.2)}
 else{const g=SOUNDS[kind];g?g(t,v):hiss(t,'highpass',1500,.12,v)}}
let play=playBase;
function xStop(){if(!X)return;X.playing=false;clearInterval(X.iv);X.timers.forEach(clearTimeout);X.timers=[];if(X.salito){X.salito=false;$('#xBpm').textContent=X.s.speed}$('#xPlay').textContent='▶'}
function seek(i){const c=X.osmd.cursor;c.reset();for(let k=0;k<i;k++)c.next();X.at=i;follow()}
/* colora il rigo degli strumenti: giallo chi suona nella battuta, arancio lo strumento scelto */
function lights(){const{osmd,s,steps}=X,svg=$('#xBox svg');if(!svg||!steps?.length)return;svg.querySelectorAll('.lit').forEach(e=>e.remove());const bar=steps[Math.min(X.at,steps.length-1)].bar,on=new Set(steps.filter(p=>p.bar===bar).flatMap(p=>p.notes.map(n=>n.part)));
 for(const m of osmd.GraphicSheet.MeasureList[bar]||[]){const line=m?.ParentStaffLine;if(!line)continue;const k=osmd.Sheet.Instruments.indexOf(m.ParentStaff.ParentInstrument),mine=k===s.part;if(!mine&&(s.only||s.mute&&!s.bal||!on.has(k)))continue;
  const p=line.PositionAndShape,r=document.createElementNS('http://www.w3.org/2000/svg','rect');for(const[a,v]of Object.entries({class:'lit',x:0,y:(p.AbsolutePosition.y-1.6)*10,width:(p.AbsolutePosition.x+p.Size.width)*10,height:72,rx:8,fill:mine?'#ff9100':'#ffd600','fill-opacity':mine?.42:.34}))r.setAttribute(a,v);svg.prepend(r)}}
/* la pagina scorre solo quando si cambia rigo (sistema), non a ogni nota */
function follow(){lights();const e=X.osmd.cursor.cursorElement,box=$('#xBox');if(!e)return;const r=e.getBoundingClientRect(),b=box.getBoundingClientRect();
 if(r.left<b.left||r.right>b.right-8)box.scrollBy({left:r.left-b.left-b.width*.2,behavior:'smooth'});
 const sys=Math.round(r.top-b.top+box.scrollTop);if(X.sys!=null&&Math.abs(sys-X.sys)<20)return;X.sys=sys;
 let dy=null;if(r.height<b.height-30){if(r.top<b.top+5||r.bottom>b.bottom-15)dy=r.top-b.top-24}
 else{const m=box.querySelector('.lit[fill="#ff9100"]')?.getBoundingClientRect();dy=m&&m.bottom-r.top>b.height-30?m.top-b.top-b.height*.4:r.top-b.top-12}
 if(dy!=null)box.scrollBy({top:dy,behavior:'smooth'})}
/* sec = parte che si sta programmando; nelle partiture divise la successiva (sec.dopo) è preparata in anticipo e attaccata senza pause */
function xStart(){const me=X;if(!me?.steps?.length)return;me.sys=null;audio();let[from,to]=span();/* ripetizione con velocità crescente */
 const pg=!me.prova&&!me.noLoop&&me.s.loop&&me.s.prog?.on?me.s.prog:null;let giro=0,finito=false;if(pg||me.at<from||me.at>=to-1)seek(from);me.playing=true;$('#xPlay').textContent='■';keepAwake();
 let sec={k:me.s.sez||0,v:me.s.speed,steps:me.steps},i=me.at,next=ac.currentTime+.2;me.sec=sec;const whole=()=>240/sec.v;for(let k=0;k<4;k++)click(next+k*whole()/4,k?1:2);next+=whole();
 const tick=()=>{if(!me.prova&&(!me.s.loop||me.noLoop))me.cont?.(sec,i,to);
  while(me.playing&&i<to&&next<ac.currentTime+(sec.fretta?60:.15)){const p=sec.steps[i],idx=i,mia=sec;if(me.prova)me.prova.passo(p,next,p.d*whole());else for(const n of p.notes)play(next,n,n.len*whole());
   if(me.prova?me.prova.click:me.s.click){for(let q=Math.ceil(p.t*4-1e-6);q<(p.t+p.d)*4-1e-6;q++)click(next+(q/4-p.t)*whole(),0)}
   me.timers.push(setTimeout(()=>{if(!me.playing)return;if(mia!==me.sec)me.mostra(mia);if(me.at>idx)seek(idx);while(me.at<idx){me.osmd.cursor.next();me.at++}follow();$('#xBar').textContent='batt. '+(p.bar+1+(me.s.base||0))},Math.max(0,(next-ac.currentTime)*1000)));next+=p.d*whole();i++}
  if(!me.playing||i<to)return;
  if(pg&&!finito){const meta=Math.max(pg.a,me.s.speed);let sale=false;if(++giro>=pg.ogni){if(sec.v<meta){sec.v=Math.min(meta,sec.v+pg.passo);giro=0;sale=true}else if(pg.fine)finito=true}
   if(!finito){const v=sec.v,dopo=t=>Math.max(0,(t-ac.currentTime)*1000),quando=next;me.salito=true;me.timers.push(setTimeout(()=>{$('#xBpm').textContent=v;if(sale)toast(v<meta?'📈 Ora ♩ '+v:'🎯 Obiettivo raggiunto: ♩ '+v)},dopo(quando)));
    if(pg.conta){for(let k=0;k<4;k++){const t=quando+k*whole()/4;click(t,k?1:2);me.timers.push(setTimeout(()=>mostraConto('⏱ '+(k+1)),dopo(t)))}next+=whole();me.timers.push(setTimeout(()=>mostraConto(),dopo(next)))}i=from;return}}
  if(finito){if(ac.currentTime>next){const v=sec.v;xStop();seek(from);toast('🎯 Finito a ♩ '+v)}return}
  if(sec.dopo){sec=sec.dopo;i=0;to=sec.steps.length;next=Math.max(next,ac.currentTime+.1)}
  else if(!sec.preparando&&ac.currentTime>next){xStop();if(me.prova)return;if(me.s.loop&&!me.noLoop){seek(from);xStart()}else me.onEnd?.()}};
 me.iv=setInterval(tick,25);tick()}
const xs=()=>X?.osmd;
$('#xPlay').onclick=()=>xs()&&(X.playing?xStop():xStart());
$('#xBack').onclick=()=>{xStop();X=null;$('#xml').classList.remove('on');$('#xBox').replaceChildren();draw()};
$('#xPart').onchange=e=>{if(!xs())return;X.s.part=+e.target.value;delete X.s.timbre;xDraw()};
$('#xOnly').onclick=()=>{if(!xs())return;const s=X.s;if(s.only){s.only=false;s.bal=true}else if(s.bal)s.bal=false;else s.only=true;xDraw();toast(s.only?'Senti solo la parte scelta':s.bal?'Tutte le parti allo stesso volume':'Tutte le parti, quella scelta più forte')};
$('#xSpeed').oninput=e=>{if(!xs())return;const was=X.playing;xStop();X.s.speed=+e.target.value;$('#xBpm').textContent=X.s.speed;save(X.s);if(was)xStart()};
const zoom=d=>{if(!xs())return;X.s.zoom=Math.max(.4,Math.min(1.8,X.s.zoom+d));xDraw()};$('#xIn').onclick=()=>zoom(.15);$('#xOut').onclick=()=>zoom(-.15);
$('#xOpt').onclick=()=>{if(!xs())return;xStop();const s=X.s,bars=X.steps.at(-1)?.bar+1||1,t=(label,k)=>btn(label,function(){s[k]=!s[k];this.classList.toggle('on',s[k]);save(s)},'opt'+(s[k]?' on':''));
 sheet('⚙️ Opzioni',volRow(),row(pick('Suono della mia parte',[['','Automatico'],['tone','Nota'],...INST.filter(i=>i[0]!=='kit').map(i=>[i[0],instName(i[0])])],s.timbre||'',v=>{s.timbre=v;save(s)})),row(t('⏱ Click','click'),t('🔇 Altri muti (vista Risalto)','mute')),...(X.names.length>6?[row(btn(leggero(s)?'🪶 Leggera: vedi la tua parte, senti tutti':'🎼 Partitura completa (usa più memoria)',()=>{s.leggero=!leggero(s);save(s);close();xDraw()},'opt'+(leggero(s)?' on':'')))]:[]),
 row(field(`Parti dalla battuta (1-${bars})`,(X.steps[X.at]?.bar||0)+1,v=>{const i=X.steps.findIndex(p=>p.bar>=v-1);seek(Math.max(0,i));$('#xBar').textContent='batt. '+v})))};
document.addEventListener('visibilitychange',()=>{if(document.hidden)xStop()});
async function demo(){const note=(step,oct,dur,type,x='')=>`<note>${x||`<pitch><step>${step}</step><octave>${oct}</octave></pitch>`}<duration>${dur}</duration><type>${type}</type></note>`,rest='<note><rest/><duration>2</duration><type>quarter</type></note>';
 const T=()=>note('C',3,2,'quarter')+rest+note('G',2,2,'quarter')+rest,T2=()=>note('C',3,1,'eighth')+note('C',3,1,'eighth')+note('G',2,2,'quarter')+note('C',3,4,'half');
 const U=d=>note(0,0,d,d===1?'eighth':'quarter','<unpitched><display-step>C</display-step><display-octave>5</display-octave></unpitched>'),S=()=>U(2)+U(1)+U(1)+U(2)+U(2),S2=()=>U(1)+U(1)+U(1)+U(1)+U(2)+rest;
 const part=(id,clef,bars)=>`<part id="${id}">${bars.map((b,i)=>`<measure number="${i+1}">${i?'':`<attributes><divisions>2</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef>${clef}</clef></attributes>`}${b}</measure>`).join('')}</part>`;
 const x=`<?xml version="1.0" encoding="UTF-8"?><score-partwise version="3.1"><part-list><score-part id="P1"><part-name>Timpani</part-name></score-part><score-part id="P2"><part-name>Rullante</part-name></score-part></part-list>${part('P1','<sign>F</sign><line>4</line>',[T(),T2(),T(),T2(),T(),T(),T2(),T2()])}${part('P2','<sign>percussion</sign>',[S(),S(),S2(),S(),S(),S2(),S(),S2()])}</score-partwise>`;
 const s=songs.find(q=>q.demo)||await addXml('Esempio: timpani e rullante',new Blob([x],{type:'text/xml'}));s.demo=true;await save(s);close();await refresh();openXml(s)}
const baseFind=findSheets;
$('#bFind').onclick=()=>{baseFind();$('#sbody').append(el('h3',{textContent:'🎼 Spartiti interattivi'}),el('p',{className:'hint',textContent:'Con un file MusicXML (.musicxml o .mxl) scegli lo strumento, vedi l’avanzamento e senti le note. Cercalo su MuseScore o esportalo da un programma di notazione.'}),crow(btn('▶ Prova l’esempio',demo,'pri')))};
