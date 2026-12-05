'use strict';
/* brani inclusi: melodie di pubblico dominio (arrangiamenti semplificati) ed esercizi originali */
const DUR={w:[48,'whole'],h:[24,'half'],'q.':[18,'quarter'],q:[12,'quarter'],e:[6,'eighth'],s:[3,'16th'],t:[2,'16th']};
function toXml(parts,beats){let list='',body='';parts.forEach(([name,clef,bars],p)=>{const id='P'+(p+1);list+=`<score-part id="${id}"><part-name>${name}</part-name></score-part>`;
 body+=`<part id="${id}">`+bars.map((bar,m)=>{const tk=bar.trim().split(/\s+/);let trip=0;const notes=tk.map((x,i)=>{let[n,d,hand]=x.split(':');const acc=n.startsWith('>');if(acc)n=n.slice(1);const[len,type]=DUR[d];
   const head=n==='r'?'<rest/>':n==='x'?'<unpitched><display-step>C</display-step><display-octave>5</display-octave></unpitched>':`<pitch><step>${n[0]}</step>${n.length>2?`<alter>${(n[1]==='#'?1:-1)*(n.length-2)}</alter>`:''}<octave>${n.at(-1)}</octave></pitch>`;
   let tm='',tu='';if(d==='t'||d==='et'){tm='<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>';const k=trip++%3;if(k===0)tu='<tuplet type="start"/>';if(k===2)tu='<tuplet type="stop"/>'}
   const nt=(acc?'<articulations><accent/></articulations>':'')+tu;return`<note>${head}<duration>${len}</duration><type>${type}</type>${d.endsWith('.')?'<dot/>':''}${tm}${nt?`<notations>${nt}</notations>`:''}${hand?`<lyric><text>${hand}</text></lyric>`:''}</note>`}).join('');
  return`<measure number="${m+1}">${m?'':`<attributes><divisions>12</divisions><time><beats>${beats}</beats><beat-type>4</beat-type></time><clef>${clef==='bass'?'<sign>F</sign><line>4</line>':clef==='perc'?'<sign>percussion</sign>':'<sign>G</sign><line>2</line>'}</clef></attributes>`}${notes}</measure>`}).join('')+'</part>'});
 return`<?xml version="1.0" encoding="UTF-8"?><score-partwise version="3.1"><part-list>${list}</part-list>${body}</score-partwise>`}
/* melodia compatta: "E E F G" = quarti, ottava 4 */
const mel=s=>s.split('|').map(b=>b.trim().split(/\s+/).map(x=>{const[n,d='q']=x.split(':');return(n.length>1||n==='r'?n:n+'4')+':'+d}).join(' '));
function trio(melody,chords){const m=mel(melody);return[['Xilofono','treble',m],['Timpani','bass',chords.split('').map(c=>{const n=c==='G'?'G2':'C3';return`${n}:q r:q ${n}:q r:q`})],['Rullante','perc',m.map((_,i)=>i%4===3?'x:e x:e x:e x:e >x:q r:q':'>x:q x:e x:e x:q x:q')]]}
const solo=bars=>[['Rullante','perc',bars]];
const sticks=(p,acc=4)=>p.split('').map((h,i)=>`${i%acc?'':'>'}x:s:${h}`).join(' ');
const rep=(a,n)=>Array.from({length:n},(_,i)=>a[i%a.length]);
const OSTINATO=['x:e x:t x:t x:t x:e x:t x:t x:t x:e x:e','x:e x:t x:t x:t x:e x:t x:t x:t x:t x:t x:t x:t x:t x:t'];
const BRANI=[
['Inno alla gioia (Beethoven)',100,4,trio('E E F G|G F E D|C C D E|E:q. D:e D:h|E E F G|G F E D|C C D E|D:q. C:e C:h','CGCGCGCC')],
['Fra Martino',100,4,trio('C D E C|C D E C|E F G:h|E F G:h|G:e A:e G:e F:e E C|G:e A:e G:e F:e E C|C G3 C:h|C G3 C:h','CCCCCCCC')],
['Brilla brilla stellina',92,4,trio('C C G G|A A G:h|F F E E|D D C:h|G G F F|E E D:h|G G F F|E E D:h|C C G G|A A G:h|F F E E|D D C:h','CCCGCGCGCCCC')],
['Jingle Bells (ritornello)',110,4,trio('E E E:h|E E E:h|E G C:q. D:e|E:w|F F F:q. F:e|F E E E:e E:e|E D D E|D:h G:h|E E E:h|E E E:h|E G C:q. D:e|E:w|F F F:q. F:e|F E E E:e E:e|G G F D|C:w','CCCCCCGGCCCCCCGC')],
['Al chiaro di luna (Au clair de la lune)',88,4,trio('C C C D|E:h D:h|C E D D|C:w|D D D D|A3:h A3:h|D C B3 A3|G3:w|C C C D|E:h D:h|C E D D|C:w','CGCCGCGGCGCC')],
['Mary aveva un agnellino',96,4,trio('E D C D|E E E:h|D D D:h|E G G:h|E D C D|E E E E|D D E D|C:w','CCGCCCGC')],
['Boléro: ostinato del tamburo (Ravel)',72,3,solo(rep(OSTINATO,8))],
['Marcia per rullante',104,4,solo(rep(['>x:q x:q >x:e x:e x:q','>x:e x:e >x:e x:e >x:q r:q','>x:q x:s x:s x:s x:s >x:q x:e x:e','x:e x:e x:s x:s x:s x:s >x:q r:q'],12))],
['Studio sul paradiddle',70,4,solo(rep([sticks('RLRRLRLLRLRRLRLL'),sticks('RLRLRLRLRRLLRRLL'),sticks('RLRRLRLLRLRRLRLL'),'>x:q:R >x:q:L >x:q:R r:q'],8))],
['Studio: quarti, ottavi e sedicesimi',76,4,solo(['x:q x:q x:q x:q','x:e x:e x:e x:e x:q x:q','x:s x:s x:s x:s x:q x:e x:e x:q','x:e x:s x:s x:e x:s x:s x:q r:q','x:s x:s x:e x:s x:s x:e x:q x:q','x:q. x:e x:q. x:e','x:t x:t x:t x:e x:t x:t x:t x:e x:q r:q','>x:s x:s x:s x:s >x:s x:s x:s x:s >x:e x:e >x:q'])]];
async function seed(force){if(!force&&store.get('seeded',0))return;const have=await db('songs','readonly',o=>o.getAll());
 for(const[name,speed,beats,parts]of BRANI){if(have.some(s=>s.builtin===name))continue;const s=await addXml(name,new Blob([toXml(parts,beats)],{type:'text/xml'}));Object.assign(s,{builtin:name,folder:'Brani inclusi',speed,part:0,only:true,inst:parts.length>1?['mal','timp','sd']:['sd']});await save(s)}
 store.set('seeded',1);await refresh()}
const findBase=$('#bFind').onclick;
$('#bFind').onclick=()=>{findBase();$('#sbody').append(crow(btn('📚 Ripristina i 10 brani inclusi',async()=>{await seed(true);close();folder='Brani inclusi';draw()})))};
