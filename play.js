'use strict';
/* suono: ritmi trascritti e audio abbinato allo spartito */
let noise=null,songStart=0,player=null,playerId=null,recorder=null;
function drum(t,accent){if(!noise){noise=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),og=ac.createGain(),v=accent?1:.55;n.buffer=noise;f.type='highpass';f.frequency.value=1200;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);n.connect(f).connect(g).connect(ac.destination);n.start(t);n.stop(t+.15);
 o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(130,t+.08);og.gain.setValueAtTime(v*.7,t);og.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(og).connect(ac.destination);o.start(t);o.stop(t+.1)}
const hasNotes=()=>cur?.rhythm&&cur.playNotes!==false&&!M.rud;
const barsBefore=p=>{let a=0;for(let i=0;i<p;i++)a+=(cur.sys?.[i]||[]).reduce((x,l)=>x+(l.n||2),0)||14;return a};
function onBeat(t,songBar,b){if(!hasNotes())return;const r=cur.rhythm,m=songStart+songBar,i=(m*r.beats+b)*r.sub;if(b>=r.beats)return;
 if(i>=r.g.length){later(t,()=>stop());return}
 for(let k=0;k<r.sub;k++){const v=r.g[i+k];if(v)drum(t+k*60/M.bpm/r.sub,v===2)}}
const songOffset=first=>{songStart=cur?.rhythm?barsBefore(page)+first:0};
/* audio abbinato */
function dropPlayer(){if(recorder?.state==='recording'){recorder.onstop=()=>recorder.stream.getTracks().forEach(t=>t.stop());recorder.stop()}if(player){player.pause();URL.revokeObjectURL(player.src);player=null;playerId=null}$('#bSnd').style.color=''}
async function loadPlayer(){if(playerId===cur.id)return player;dropPlayer();const id=cur.id,b=await db('files','readonly',o=>o.get('au_'+id));if(!b||cur?.id!==id)return null;
 player=el('audio',{controls:true,src:URL.createObjectURL(b),preload:'metadata',style:'width:100%'});playerId=id;player.preservesPitch=true;player.onplay=()=>$('#bSnd').style.color='var(--ac)';player.onpause=()=>$('#bSnd').style.color='';return player}
async function setAudio(blob){await db('files','readwrite',o=>o.put(blob,'au_'+cur.id));cur.audio=true;await save(cur);dropPlayer();soundSheet()}
async function record(b){if(recorder?.state==='recording')return recorder.stop();try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}),parts=[],song=cur;recorder=new MediaRecorder(s);recorder.ondataavailable=e=>parts.push(e.data);
 recorder.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(cur===song)setAudio(new Blob(parts,{type:recorder.mimeType}))};recorder.start();b.textContent='■ Termina registrazione'}catch{toast('Microfono non disponibile')}}
async function soundSheet(){if(!cur)return;const p=await loadPlayer(),n=[];
 if(cur.rhythm){const t=(label,on,fn)=>btn(label,()=>{fn();save(cur);soundSheet()},'opt'+(on?' on':''));n.push(el('h3',{textContent:'Note dello spartito'}),row(t('🥁 Suona le note',cur.playNotes!==false,()=>cur.playNotes=cur.playNotes===false),t('⏱ Anche il click',!cur.noClick,()=>cur.noClick=!cur.noClick)),crow(playBtn()),row(el('label',{style:'flex:1'},'Velocità',el('input',{type:'range',min:30,max:240,value:M.bpm,oninput:e=>setBpm(+e.target.value)}))))}
 else n.push(el('p',{className:'hint',textContent:'Da PDF e foto l’app non sa leggere le note. Abbina qui il brano (file audio) oppure registra l’esecuzione: potrai riascoltarla leggendo lo spartito.'}));
 n.push(el('h3',{textContent:'Audio del brano'}));
 if(p){const rate=el('span',{textContent:Math.round(p.playbackRate*100)+'%'});n.push(p,row(el('label',{style:'flex:1'},'Rallenta',el('input',{type:'range',min:50,max:120,step:5,value:p.playbackRate*100,oninput:e=>{p.playbackRate=p.defaultPlaybackRate=e.target.value/100;rate.textContent=e.target.value+'%'}})),rate),
  row(btn('🔁 Ripeti',function(){p.loop=!p.loop;this.classList.toggle('on',p.loop)},'opt'+(p.loop?' on':'')),btn('⏪ 5 s',()=>p.currentTime-=5),btn('🗑 Rimuovi audio',async()=>{dropPlayer();await db('files','readwrite',o=>o.delete('au_'+cur.id));cur.audio=false;save(cur);soundSheet()})))}
 const f=el('input',{type:'file',accept:'audio/*',hidden:true,onchange:e=>e.target.files[0]&&setAudio(e.target.files[0])});
 n.push(row(el('label',{className:'btn'},p?'📁 Cambia file':'📁 Abbina file audio',f),btn('🎙 Registra',function(){record(this)})));
 sheet('🔊 Suono',...n)}
$('#bSnd').onclick=soundSheet;$('#back').addEventListener('click',dropPlayer);
