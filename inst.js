'use strict';
/* strumenti a percussione */
const INST=[['sd','Rullante','🥁'],['bd','Grancassa','🛢'],['tom','Tom','🪘'],['timp','Timpani','🫕'],['cym','Piatti','📀'],['kit','Batteria','🎛'],['mal','Tastiere (xilofono, marimba, vibrafono)','🎹'],['conga','Congas e bongo','🤲'],['tri','Triangolo','🔺'],['wood','Woodblock','🪵'],['tamb','Tamburello','⭕']];
INST.push(['organo','Organo','⛪']);
addEventListener('DOMContentLoaded',()=>SOUNDS.organo=SOUNDS.organo||(t=>tone(t,440,.5,.4,'triangle')));
const instName=id=>INST.find(i=>i[0]===id)?.[1].split(' (')[0];
const instIcons=s=>(s.inst||[]).map(id=>INST.find(i=>i[0]===id)?.[2]).join('');
function instSheet(s){sheet('Strumenti · '+s.name,el('p',{className:'hint',textContent:'Scegli uno o più strumenti per questa parte. Potrai filtrare la libreria.'}),el('div',{className:'list'},...INST.map(([id,n,i])=>btn(i+' '+n,async function(){s.inst??=[];s.inst=s.inst.includes(id)?s.inst.filter(x=>x!==id):[...s.inst,id];this.classList.toggle('on');await save(s);draw()},'opt'+(s.inst?.includes(id)?' on':'')))))}
/* suoni sintetizzati */
function tone(t,f,dur,v,type='sine',to){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.02)}
function hiss(t,type,f,dur,v){const n=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();if(!hiss.b){hiss.b=ac.createBuffer(1,ac.sampleRate*1.5,ac.sampleRate);const d=hiss.b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}n.buffer=hiss.b;fl.type=type;fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(fl).connect(g).connect(ac.destination);n.start(t);n.stop(t+dur+.02)}
const snare=drum,SOUNDS={bd:(t,v)=>tone(t,130,.28,v,'sine',45),tom:(t,v)=>tone(t,190,.3,v,'sine',100),timp:(t,v)=>{tone(t,110,.9,v*.8);tone(t,165,.6,v*.3)},cym:(t,v)=>hiss(t,'highpass',5000,1.1,v*.6),conga:(t,v)=>tone(t,330,.16,v,'sine',240),tri:(t,v)=>{tone(t,4200,.8,v*.25);tone(t,6300,.6,v*.15)},wood:(t,v)=>tone(t,900,.07,v,'triangle',600),tamb:(t,v)=>hiss(t,'bandpass',8000,.18,v*1.5),mal:(t,v)=>{tone(t,523.25,.5,v*.7);tone(t,2093,.12,v*.2)}};
drum=(t,accent)=>{const f=SOUNDS[cur?.sound];f?f(t,accent?.9:.5):snare(t,accent)};
const baseSound=soundSheet;
soundSheet=async()=>{await baseSound();if(!cur)return;const b=$('#sbody');if(cur.rhythm)b.children[1].before(row(pick('Suono dello strumento',INST.filter(i=>i[0]!=='kit').map(i=>[i[0],i[2]+' '+instName(i[0])]),cur.sound||'sd',v=>{cur.sound=v;save(cur);audio();drum(ac.currentTime+.05,true)})));b.append(crow(btn('🎹 Note di riferimento',()=>keys())))};
$('#bSnd').onclick=soundSheet;
/* tastiera: intonazione di timpani e tastiere */
let octave=4;
function keys(){const N=['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'];
 sheet('🎹 Note di riferimento',crow(pick('Ottava',[2,3,4,5,6].map(n=>[n,n]),octave,v=>octave=+v)),el('div',{className:'keys'},...N.map((n,k)=>btn(n,()=>{audio();const f=440*2**((k-9)/12+octave-4),t=ac.currentTime+.02;tone(t,f,2,.6);tone(t,f*2,.8,.15)}))),el('p',{className:'hint',textContent:'La ottava 4 = 440 Hz. Per i timpani usa le ottave 2 e 3, meglio con cuffie o casse.'}))}
$('#ruds').before(row(btn('🎹 Note di riferimento',keys)));
draw();
