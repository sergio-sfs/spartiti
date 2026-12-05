'use strict';
/* seconda raccolta */
const one=(n,clef,bars)=>[[n,clef,bars]];
const timp=s=>s.split('|');
const acc=p=>p.split('').map(c=>(c==='X'?'>x':'x')+':s').join(' ');
const kit=lines=>['Charleston','Rullante','Grancassa'].map((n,k)=>[n,'perc',rep(lines[k].map(grid),8)]);
const ALTRI=[
['Marimba','Petzold: Minuetto in Sol (inizio)',100,3,one('Marimba','treble',mel('D5 G4:e A4:e B4:e C5:e|D5 G4 G4|E5 C5:e D5:e E5:e F#5:e|G5 G4 G4|C5 D5:e C5:e B4:e A4:e|B4 C5:e B4:e A4:e G4:e|F#4 G4:e A4:e B4:e G4:e|A4:h r')),['mal'],0],
['Brani inclusi','When the Saints (inizio)',112,4,trio('r C E F|G:w|r C E F|G:w|r C E F|G:h E:h|C:h E:h|D:w','CCCCCCCG'),['mal','timp','sd'],0],
['Timpani','Timpani: due note',80,4,one('Timpani','bass',timp('C3:q r:q G2:q r:q|C3:q C3:q G2:q r:q|C3:e C3:e G2:q C3:e C3:e G2:q|C3:h G2:h|G2:q G2:e G2:e C3:q r:q|C3:q G2:q C3:q G2:q|C3:e C3:e C3:e C3:e G2:e G2:e G2:q|C3:w')),['timp'],0],
['Timpani','Timpani: suddivisioni in crescita',72,4,one('Timpani','bass',timp('C3:h C3:h|C3:q C3:q C3:q C3:q|C3:e C3:e C3:e C3:e C3:e C3:e C3:e C3:e|C3:t C3:t C3:t C3:t C3:t C3:t C3:t C3:t C3:t C3:t C3:t C3:t C3:h|G2:s G2:s G2:s G2:s G2:q G2:s G2:s G2:s G2:s G2:q|C3:s C3:s C3:s C3:s G2:s G2:s G2:s G2:s C3:s C3:s C3:s C3:s G2:q|C3:e G2:e C3:e G2:e C3:q r:q|>C3:w')),['timp'],0],
['Brani inclusi','Rullante: accenti che si spostano',80,4,solo(rep(['XxxxXxxxXxxxXxxx','xXxxxXxxxXxxxXxx','xxXxxxXxxxXxxxXx','xxxXxxxXxxxXxxxX'].map(acc),8)),['sd'],0],
['Groove moderni','Samba per batteria',100,4,kit([['x.xxx.xxx.xxx.xx'],['x..x..x...x..x..'],['x..xx..xx..xx..x']]),['kit'],1],
['Groove moderni','Cha cha cha',116,4,kit([['x...x...x...x...'],['....X.......x.x.'],['x.....x.x.....x.']]),['kit'],1],
['Groove moderni','Breakbeat',94,4,kit([['x.x.x.x.x.x.x.x.'],['....X..x.x..X..x','....X..x.x....X.'],['x.x.......xx....','x.x.......x.....']]),['kit'],1]];
async function seedAltri(force){if(!force&&store.get('seeded4',0))return;const have=await db('songs','readonly',o=>o.getAll());
 for(const[dir,name,speed,beats,parts,inst,part]of ALTRI){if(have.some(s=>s.builtin===name))continue;const s=await addXml(name,new Blob([toXml(parts,beats)],{type:'text/xml'}));Object.assign(s,{builtin:name,folder:dir,speed,part,only:parts[0][0]!=='Charleston',inst});await save(s)}
 store.set('seeded4',1);await refresh()}
const seedAll=async f=>{await seed(f);await seedGroove(f);await seedMarimba(f);await seedAltri(f)};
addEventListener('DOMContentLoaded',()=>setTimeout(()=>seedAll().catch(console.error),0));
const findLast=$('#bFind').onclick;
$('#bFind').onclick=()=>{findLast();const b=[...$$('#sbody button')].find(x=>x.textContent.startsWith('📚'));b.onclick=async()=>{await seedAll(true);close();folder='Tutti';draw()}};
