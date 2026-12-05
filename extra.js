'use strict';
/* ---- spartiti gratuiti ---- */
function findSheets(){const q=el('input',{type:'search',placeholder:'Titolo, autore o strumento',style:'flex:1'}),list=el('div',{className:'list'});
 const S=[['IMSLP · classica di pubblico dominio',v=>'https://imslp.org/index.php?title=Special:Search&search='+v,'https://imslp.org/'],
 ['MuseScore · alcuni gratis, altri a pagamento',v=>'https://musescore.com/sheetmusic?text='+v,'https://musescore.com/sheetmusic?instrument=3'],
 ['Cerca PDF gratuiti sul web',v=>'https://www.google.com/search?q='+v+'+percussion+sheet+music+free+pdf','https://www.google.com/search?q=free+snare+drum+sheet+music+pdf'],
 ['Vic Firth · 40 rudimenti',null,'https://ae.vicfirth.com/education/40-essential-rudiments/'],
 ['PAS · rudimenti internazionali',null,'https://pas.org/?p=30908']];
 const paint=()=>{const v=encodeURIComponent(q.value.trim());list.replaceChildren(...S.map(([n,f,home])=>el('a',{className:'btn',href:v&&f?f(v):home,target:'_blank',rel:'noopener',textContent:n+' ↗',style:'display:flex;margin:6px 0;text-decoration:none'})))};
 q.oninput=paint;paint();sheet('🌐 Spartiti gratuiti',row(q),list,el('p',{className:'hint',textContent:'Scarica il PDF sul dispositivo, torna qui e premi «Importa».'}))}
/* ---- trascrizione del ritmo ---- */
function onsets(d,sr,th){const out=[];let env=0,last=-1;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]),t=i/sr;if(v>th&&v>env*2.2&&t-last>.07){last=t;let a=v;for(let k=i;k<Math.min(d.length,i+sr*.02);k++)a=Math.max(a,Math.abs(d[k]));out.push({t,a})}env=env*.995+v*.005}return out}
function quantize(hits,t0,o){const step=60/o.bpm/o.sub,total=o.bars*o.beats*o.sub,g=Array(total).fill(0);for(const h of hits){const k=Math.round((h.t-t0)/step);if(k>=0&&k<total)g[k]=Math.max(g[k],h.a)}
 const a=g.filter(Boolean).sort((x,y)=>x-y),med=a[a.length>>1]||0;return g.map(v=>!v?0:a.length>2&&v>med*1.45?2:1)}
function score(g,o,title){const W=1240,H=1754,per=o.beats*o.sub,rows=7,perPage=rows*2,pages=[];let hand=0;
 for(let p=0;p<Math.ceil(o.bars/perPage);p++){const c=el('canvas',{width:W,height:H}),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle=x.strokeStyle='#000';x.textAlign='center';
  const line=(a,b,c2,d,w=2)=>{x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c2,d);x.stroke()},dot=(a,b,r=4)=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()},txt=(s,a,b,f='bold 24px sans-serif')=>{x.font=f;x.fillText(s,a,b)};
  txt(title,W/2,90,'bold 46px Georgia,serif');txt(`♩ = ${o.bpm}    ${o.beats}/4    trascrizione automatica`,W/2,135,'24px Georgia,serif');
  for(let r=0;r<rows;r++)for(let col=0;col<2;col++){const m=p*perPage+r*2+col;if(m>=o.bars)break;const bw=560,x0=60+col*bw,y=270+r*210;line(x0,y,x0+bw,y);line(x0,y-34,x0,y+34);line(x0+bw,y-34,x0+bw,y+34,m===o.bars-1?8:2);txt(String(m+1),x0+14,y-62,'18px sans-serif');
   const beatW=(bw-30)/o.beats;
   for(let b=0;b<o.beats;b++){const s=g.slice(m*per+b*o.sub,m*per+(b+1)*o.sub),X=k=>x0+30+b*beatW+k*(beatW-12)/o.sub,ev=[];let k=0;
    while(k<o.sub){let n=k+1;while(n<o.sub&&!s[n])n++;ev.push({k,d:n-k,v:s[k]});k=n}
    const flags=d=>o.sub===4?(d===1?2:d<4?1:0):o.sub===2?(d===1?1:0):(d===1?1:0),notes=[];
    for(const e of ev){const px=X(e.k),f=flags(e.d),dotted=o.sub===4&&e.d===3;
     if(e.v){x.beginPath();x.ellipse(px,y,10,7.5,-.35,0,7);x.fill();line(px+9,y-2,px+9,y-58,2.5);notes.push({px:px+9,f});if(e.v===2)txt('>',px,y-78);txt(hand++%2?'L':'R',px,y+52)}
     else if(!f){x.lineWidth=4;x.beginPath();x.moveTo(px-5,y-26);x.lineTo(px+6,y-12);x.lineTo(px-4,y);x.lineTo(px+7,y+13);x.quadraticCurveTo(px-9,y+8,px+1,y+24);x.stroke()}
     else{line(px+8,y-16,px-3,y+22,3);for(let j=0;j<f;j++){dot(px-5+(-j*3),y-12+j*13,4.5);line(px-5-j*3,y-10+j*13,px+8-j*3.5,y-16+j*13,2)}}
     if(dotted)dot(px+19,y-5)}
    for(let lv=1;lv<=2;lv++){const L=notes.filter(n=>n.f>=lv);if(!L.length)continue;const yy=y-58+(lv-1)*12;
     if(lv===1&&L.length>1)line(L[0].px,yy,L.at(-1).px,yy,7);
     else for(let i=0;i<notes.length;i++){const n=notes[i];if(n.f<lv)continue;const nx=notes[i+1],pv=notes[i-1];if(notes.length===1)line(n.px,yy,n.px+13,yy+20,4);else if(nx&&nx.f>=lv)line(n.px,yy,nx.px,yy,7);else if(!(pv&&pv.f>=lv))line(n.px,yy,n.px+(pv?-18:18),yy,7)}}
    if(o.sub===3&&!(ev.length===1))txt('3',X(1),y-72,'italic 20px Georgia,serif')}}
  txt(`pag. ${p+1}`,W/2,H-40,'18px sans-serif');pages.push(c)}
 return pages}
let rec=0;
function transcribe(){stop();const o={bpm:M.bpm,beats:4,sub:4,bars:4,click:true},status=el('p',{className:'hint',textContent:'Funziona con il ritmo di un solo strumento (tamburo, pad, mani). Non ricava melodie né brani completi.'}),out=el('div');
 const done=(g,name)=>{if(!g.some(Boolean)){status.textContent='Nessun colpo rilevato: avvicina il dispositivo o abbassa la Soglia in 🎯 Precisione.';return}const pg=score(g,o,name),title=el('input',{value:name,style:'flex:1'});
  status.textContent=g.filter(Boolean).length+' colpi trascritti. Controlla il risultato: la diteggiatura R/L è solo un suggerimento alternato.';
  const img=pg.map(c=>el('img',{src:c.toDataURL(),style:'width:100%;border-radius:8px;margin:4px 0'}));
  out.replaceChildren(row(title,btn('💾 Salva in libreria',async()=>{const n=title.value.trim()||name,final=score(g,o,n);const s=await addSong(n,await Promise.all(final.map(c=>new Promise(r=>c.toBlob(r,'image/png')))));
   s.rhythm={g,beats:o.beats,sub:o.sub};s.met={bpm:o.bpm,beats:o.beats,acc:Array.from({length:o.beats},(_,k)=>k?1:2),sub:1};s.bpr=2;s.sys={};
   final.forEach((c,p)=>{const rows=[];for(let r=0;r<7;r++){const k=Math.min(2,o.bars-p*14-r*2);if(k>0)rows.push({y:(270+r*210)/1754,h:150/1754,x0:90/1240,x1:(90+k*560)/1240,n:k})}s.sys[p]=rows});await save(s);close();refresh()},'pri')),...img)};
 const listen=async()=>{if(mic.on)return;out.replaceChildren();const id=++rec;try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(id!==rec||!$('#sheet').classList.contains('on'))return s.getTracks().forEach(t=>t.stop());
   mic.on=true;audio();const chunks=[];let first=null;mic.s=s;mic.src=ac.createMediaStreamSource(s);mic.node=ac.createScriptProcessor(2048,1,1);mic.node.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0);first??=ac.currentTime-d.length/ac.sampleRate;chunks.push(new Float32Array(d))};mic.src.connect(mic.node);mic.node.connect(ac.destination);
   const beat=60/o.bpm,begin=ac.currentTime+.4,t0=begin+o.beats*beat,n=o.bars*o.beats;for(let i=0;i<o.beats+n;i++)if(i<o.beats||o.click)click(begin+i*beat,i%o.beats?1:2);
   const iv=setInterval(()=>{if(id!==rec||!mic.on)return clearInterval(iv);const t=ac.currentTime;status.textContent=t<t0?'Conteggio… '+Math.max(1,Math.ceil((t0-t)/beat)):`🔴 Suona! battuta ${Math.min(o.bars,1+Math.floor((t-t0)/beat/o.beats))}/${o.bars}`;
    if(t>t0+n*beat+.4){clearInterval(iv);const all=new Float32Array(chunks.reduce((a,c)=>a+c.length,0));let k=0;for(const c of chunks){all.set(c,k);k+=c.length}micStop();
     const hits=onsets(all,ac.sampleRate,sens).map(h=>({t:h.t+first-lat,a:h.a})).filter(h=>h.t>t0-.12);done(quantize(hits,t0,o),'Il mio ritmo')}},100)}catch{status.textContent='Microfono non disponibile: consenti l’accesso.'}};
 const fromFile=el('input',{type:'file',accept:'audio/*',hidden:true,onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;status.textContent='Analisi in corso…';try{const buf=await audio().decodeAudioData(await f.arrayBuffer()),d=buf.getChannelData(0);let peak=0;for(const v of d)peak=Math.max(peak,Math.abs(v));const hits=onsets(d,buf.sampleRate,peak*.25);
   if(!hits.length)return done([0],'');const t0=hits[0].t,bars=Math.min(64,Math.max(1,Math.ceil((hits.at(-1).t-t0+.05)/(60/o.bpm*o.beats))));o.bars=bars;done(quantize(hits,t0,o),f.name.replace(/\.\w+$/,''))}catch{status.textContent='File audio non leggibile.'}}});
 const num=(label,k,opts)=>pick(label,opts,o[k],v=>o[k]=+v);
 const clk=btn('Click durante la registrazione (cuffie)',function(){o.click=!o.click;this.classList.toggle('on',o.click)},'opt on');
 sheet('🎙 Ascolta e trascrivi',crow(field('♩ bpm',o.bpm,v=>o.bpm=Math.max(30,Math.min(240,v||100))),num('Battiti','beats',[2,3,4].map(n=>[n,n+'/4'])),num('Griglia','sub',[[4,'sedicesimi'],[2,'ottavi'],[3,'terzine']]),num('Battute (microfono)','bars',[2,4,8,16].map(n=>[n,n]))),
 crow(clk),crow(btn('🎤 Registra',listen,'pri'),el('label',{className:'btn'},'📁 Da file audio',fromFile)),status,out)}
$('#bFind').onclick=findSheets;$('#bListen').onclick=transcribe;
