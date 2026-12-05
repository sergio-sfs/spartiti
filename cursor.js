'use strict';
/* segnalino di lettura sincronizzato col metronomo */
if(M.cursor===undefined)M.cursor=true;
let barT=null,barDur=0,startBar=0,marking=null,autoSys={};
/* trova le righe musicali cercando le lunghe linee orizzontali */
function detect(c){const W=500,H=Math.round(W*c.height/c.width),t=el('canvas',{width:W,height:H}),x=t.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,W,H);const d=x.getImageData(0,0,W,H).data,rows=[];
 for(let y=0;y<H;y++){let run=0,best=0,end=0,gap=0;for(let k=0;k<W;k++){const p=(y*W+k)*4;if(d[p]+d[p+1]+d[p+2]<630){run+=1+gap;gap=0;if(run>best){best=run;end=k}}else if(run&&gap<2)gap++;else run=gap=0}if(best>W*.45)rows.push({y,a:end-best+1,b:end})}
 const g=[];for(const r of rows){const l=g.at(-1);if(l&&r.y-l.y1<=W*.028){l.y1=r.y;l.a=Math.min(l.a,r.a);l.b=Math.max(l.b,r.b)}else g.push({y0:r.y,y1:r.y,a:r.a,b:r.b})}
 return g.map(s=>({y:(s.y0+s.y1)/2/H,h:Math.max((s.y1-s.y0)*1.9,W*.075)/H,x0:s.a/W,x1:s.b/W}))}
const shownPages=()=>Array.from({length:shown},(_,k)=>page+k).filter(i=>i<doc.n);
function systems(i){const m=cur.sys?.[i];if(m)return m;const box=$(`#pages .pg[data-i="${i}"]`);if(!box)return[];const k=cur.id+':'+i;return(autoSys[k]??=detect(box.querySelector('canvas'))).map(s=>({...s}))}
const lineBars=s=>s.n||cur.bpr||4;
function pageBars(i){const s=M.cursor?systems(i):[];return s.length?s.reduce((a,l)=>a+lineBars(l),0):(cur.bars[i]||16)}
const totalBars=()=>shownPages().reduce((a,i)=>a+pageBars(i),0);
function position(k){for(const i of shownPages()){for(const s of systems(i)){const n=lineBars(s);if(k<n)return{i,s,k,n};k-=n}}return null}
function frame(){requestAnimationFrame(frame);let c=$('#cur');const p=M.cursor&&cur&&running&&!marking?position(bars):null,box=p&&$(`#pages .pg[data-i="${p.i}"]`);if(!box){c?.remove();return}
 if(!c)c=el('div',{id:'cur'},el('i'));if(c.parentNode!==box)box.append(c);
 const f=barT===null?0:Math.min(1,Math.max(0,(ac.currentTime-(ac.outputLatency||0)-barT)/barDur)),{s}=p,w=(s.x1-s.x0)/p.n;
 Object.assign(c.style,{top:(s.y-s.h/2)*100+'%',height:s.h*100+'%',left:(s.x0+p.k*w)*100+'%',width:w*100+'%'});c.firstChild.style.left=f*100+'%';
 if(fit!=='page'){const st=$('#stage'),r=c.firstChild.getBoundingClientRect(),oy=r.bottom>innerHeight-90||r.top<70,ox=r.left<0||r.right>innerWidth-30;if((oy||ox)&&performance.now()-(frame.t||0)>800){frame.t=performance.now();st.scrollBy({top:oy?r.top-innerHeight*.3:0,left:ox?r.left-innerWidth*.15:0,behavior:'smooth'})}}}
requestAnimationFrame(frame);
/* segnatura manuale */
function markBar(){let b=$('#mark');if(!marking){b?.remove();return}if(!b){b=el('div',{id:'mark'});$('#reader').append(b)}const n=marking.list.length;
 b.replaceChildren(el('span',{textContent:`Riga ${n+1}: tocca ${marking.first?'la FINE':'l’INIZIO'}`}),btn('↶',()=>{if(marking.first)marking.first=null;else marking.list.pop();markBar()}),btn('✓ Fine',()=>{const{list}=marking;marking=null;markBar();if(!list.length)return;cur.sys??={};for(const i of shownPages()){const l=list.filter(s=>s.i===i).map(({i,...s})=>s);if(l.length)cur.sys[i]=l}save(cur);toast('Righe salvate')},'pri'))}
$('#stage').addEventListener('pointerup',e=>{if(!marking)return;e.stopImmediatePropagation();down=null;const box=e.target.closest('.pg');if(!box)return;const r=box.getBoundingClientRect(),pt={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,i:+box.dataset.i};
 if(!marking.first)marking.first=pt;else{const a=marking.first;if(pt.i===a.i&&pt.x>a.x+.05)marking.list.push({i:a.i,x0:a.x,x1:pt.x,y:(a.y+pt.y)/2,h:.075});marking.first=null}markBar()},true);
function cursorSheet(){const lines=shownPages().flatMap(i=>systems(i).map((s,k)=>({i,s,k})));let before=0;
 const list=lines.map(({i,s,k},n)=>{const from=before;before+=lineBars(s);return row(el('span',{textContent:`Riga ${n+1}`,style:'width:58px'}),field('battute',lineBars(s),v=>{const a=systems(i);a[k].n=Math.max(1,v||4);(cur.sys??={})[i]=a;save(cur);cursorSheet()}),btn('▶ da qui',()=>{close();startBar=from;start()}))});
 sheet('📍 Segnalino e voltapagina',row(toggle('Segnalino','cursor'),toggle('Voltapagina automatico','auto')),crow(playBtn()),
 row(field('Battute per riga',cur.bpr||4,v=>{cur.bpr=Math.max(1,v||4);for(const i in cur.sys||{})cur.sys[i].forEach(s=>delete s.n);save(cur);cursorSheet()}),btn('✋ Segna righe a mano',()=>{stop();close();marking={list:[],first:null};$('#reader').classList.remove('drawing','clean');markBar()}),
 ...(shownPages().some(i=>cur.sys?.[i])?[btn('↺ Righe automatiche',()=>{shownPages().forEach(i=>delete cur.sys[i]);save(cur);cursorSheet()})]:[])),
 el('p',{className:'hint',textContent:lines.length?`Trovate ${lines.length} righe. Controlla le battute di ognuna.`:'Nessuna riga riconosciuta: usa «Segna righe a mano».'}),...list,
 ...(lines.length?[]:[field(`Battute a pag. ${page+1}`,cur.bars[page]||16,v=>{cur.bars[page]=Math.max(1,v||16);save(cur)})]))}
$('#bAuto').onclick=cursorSheet;$('#back').addEventListener('click',()=>{marking=null;markBar()});
