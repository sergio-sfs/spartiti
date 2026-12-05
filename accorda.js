'use strict';
/* accordatore per timpani: ogni colpo viene registrato dal microfono e analizzato (nota principale) */
const TIMPANI={32:[38,45,41],29:[41,48,45],26:[46,53,48],23:[50,57,52],20:[53,60,55]};
const NOTE_IT=['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'],SIGLE=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const nomeNota=m=>`${NOTE_IT[m%12]} (${SIGLE[m%12]}${Math.floor(m/12)-1})`;
const frDi=(m,la)=>la*2**((m-69)/12);
/* frequenza del colpo: picco più forte dello spettro tra lo e hi Hz (l’intervallo del timpano scelto) */
function altezza(x,sr,lo,hi){const k=Math.max(1,Math.floor(sr/4400)),n=Math.floor(x.length/k),d=new Float32Array(n),r=sr/k;
 for(let i=0;i<n;i++){let a=0;for(let j=0;j<k;j++)a+=x[i*k+j];d[i]=a/k*(.5-.5*Math.cos(2*Math.PI*i/(n-1)))}
 const amp=f=>{const c=2*Math.cos(2*Math.PI*f/r);let a=0,b=0;for(let i=0;i<n;i++){const s=d[i]+c*a-b;b=a;a=s}return Math.sqrt(Math.max(0,a*a+b*b-c*a*b))/n};
 const passo=2**(8/1200),F=[],A=[];for(let f=lo/passo;f<=hi*passo;f*=passo){F.push(f);A.push(amp(f))}
 let best=0;for(let i=1;i<A.length-1;i++)if(A[i]>=A[i-1]&&A[i]>A[i+1]&&(!best||A[i]>A[best]))best=i;if(!best)return null;
 const[a,b,c]=[A[best-1],A[best],A[best+1]],o=.5*(a-c)/(a-2*b+c||1);return F[best]*passo**o}
async function accordaSheet(){if(typeof xStop==='function'&&window.X)xStop();
 let la=store.get('la4',440),cassa=store.get('cassa',26),scelte=store.get('timpani',{}),auto,ultima=null,zitto=0;
 const meta=()=>scelte[cassa]||TIMPANI[cassa][2];
 const grande=el('div',{className:'bpm',textContent:'—'}),info=el('p',{className:'hint',textContent:'Dai un colpo al timpano…'}),ago=el('i'),barra=el('div',{className:'accbar'},el('s'),ago),cosa=el('div',{className:'acccosa',textContent:' '}),liv=el('meter',{min:0,max:.2,value:0,style:'width:100%'});
 const casse=el('div',{className:'acc'}),sel=el('select',{ariaLabel:'Nota da raggiungere'});
 const scelta=()=>{casse.replaceChildren(...Object.keys(TIMPANI).reverse().map(c=>btn(c+'″',()=>{cassa=+c;store.set('cassa',cassa);ultima=null;scelta()},+c===cassa?'pri':'')));auto=scelte[cassa]===0;
  const[a,b]=TIMPANI[cassa];sel.replaceChildren(el('option',{value:0,textContent:'Auto: riconosci la nota'}));for(let m=a;m<=b;m++)sel.append(el('option',{value:m,textContent:`${nomeNota(m)} · ${frDi(m,la).toFixed(1)} Hz`}));sel.value=auto?0:meta();rif.hidden=auto;mostra()};
 sel.onchange=()=>{scelte[cassa]=+sel.value;store.set('timpani',scelte);ultima=null;scelta()};
 const mostra=()=>{if(!ultima){grande.textContent=auto?'—':NOTE_IT[meta()%12];info.textContent='Dai un colpo al timpano…';cosa.textContent=' ';ago.style.left='50%';barra.className='accbar';return}
  const m=auto?Math.round(69+12*Math.log2(ultima/la)):meta(),c=Math.round(1200*Math.log2(ultima/frDi(m,la))),ok=Math.abs(c)<=6;
  grande.textContent=NOTE_IT[(auto?m:Math.round(69+12*Math.log2(ultima/la)))%12];
  info.textContent=`${ultima.toFixed(1)} Hz · obiettivo ${nomeNota(m)} · ${c>0?'+':''}${c} cent`;
  cosa.textContent=ok?'✅ Intonato':c<0?'⬆ Cala: tendi la pelle':'⬇ Cresce: allenta la pelle';ago.style.left=50+Math.max(-50,Math.min(50,c/2))+'%';barra.className='accbar '+(ok?'ok':'no')};
 const rif=btn('🔊 Senti la nota',()=>{audio();const m=meta();zitto=ac.currentTime+2.6;if(!(window.suona&&HQ.buf.has('timp')&&suona('timp',ac.currentTime+.05,.8,{midi:m,dur:1.6}))){const f=frDi(m,la);tone(ac.currentTime+.05,f,1.8,.5,'triangle');tone(ac.currentTime+.05,f*2,1.8,.2)}});
 const diapason=btn('La = '+la+' Hz',()=>{la=la===440?442:la===442?443:440;store.set('la4',la);diapason.textContent='La = '+la+' Hz';scelta()});
 sheet('🎯 Accorda timpani',casse,row(sel),grande,barra,cosa,info,liv,crow(rif,diapason));scelta();if(window.hqCarica)hqCarica('timp');
 let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch{info.textContent='Microfono non disponibile: consenti l’accesso al microfono.';return}
 const fine=()=>stream.getTracks().forEach(t=>t.stop());if(!grande.isConnected||!$('#sheet').classList.contains('on'))return fine();
 audio();try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch{}
 const src=ac.createMediaStreamSource(stream),nodo=ac.createScriptProcessor(2048,1,1);let fondo=.003,pezzi=null,presi=0,salta=0;
 nodo.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0),sr=ac.sampleRate;let q=0;for(const v of d)q+=v*v;q=Math.sqrt(q/d.length);liv.value=q;if(ac.currentTime<zitto){pezzi=null;return}
  if(!pezzi){if(q>Math.max(.012,fondo*3)){pezzi=[];presi=0;salta=Math.round(sr*.18);info.textContent='Ascolto…'}fondo=fondo*.9+q*.1;return}
  fondo=q;if(salta>0){salta-=d.length;return}pezzi.push(d.slice());presi+=d.length;if(presi<sr*.9&&(q>.004||presi<sr*.35))return;
  const x=new Float32Array(presi);let o=0;for(const p of pezzi){x.set(p,o);o+=p.length}pezzi=null;const m=meta();
  const[a,b]=TIMPANI[cassa],f=auto?altezza(x,sr,frDi(a-1,la),frDi(b+1,la)):altezza(x,sr,frDi(m-4.5,la),frDi(m+4.5,la));if(f){ultima=f;mostra()}else info.textContent='Non ho riconosciuto la nota: riprova.'};
 src.connect(nodo);nodo.connect(ac.destination);
 const via=setInterval(()=>{if(grande.isConnected&&$('#sheet').classList.contains('on'))return;clearInterval(via);nodo.disconnect();src.disconnect();fine();try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}},300)}
addEventListener('DOMContentLoaded',()=>{const b=btn('🎯 Accorda timpani',accordaSheet);b.id='bAcc';$('#bHq').after(b)});
