'use strict';
/* groove originali in stile moderno: x = colpo, X = accento, . = pausa (sedicesimi) */
DUR['e.']=[9,'eighth'];
SOUNDS.hh=(t,v)=>hiss(t,'highpass',7000,.06,v*.8);
const baseGuess=guess;guess=n=>/charl|hi-?hat/i.test(n)?'hh':baseGuess(n);
const LEN={1:'s',2:'e',3:'e.',4:'q'};
const grid=p=>[0,4,8,12].map(b=>{const s=p.slice(b,b+4),out=[];for(let k=0,n;k<4;k=n){n=k+1;while(n<4&&s[n]==='.')n++;out.push((s[k]==='X'?'>x':s[k]==='x'?'x':'r')+':'+LEN[n-k])}return out.join(' ')}).join(' ');
const E='x.x.x.x.x.x.x.x.',S='xxxxxxxxxxxxxxxx',BACK='....X.......X...';
/* nome, bpm, charleston, rullante, cassa (una o due battute) */
const GROOVES=[
['Rock base',90,[E],[BACK],['x.......x.......','x.......x.x.....']],
['Pop moderno',100,[E],[BACK],['x......xx.x.....','x.....x...x.....']],
['Funk in sedicesimi',88,[S],['....X..x.x..X..x'],['x.x.......x..x..']],
['Disco / dance',118,['..X...X...X...X.'],[BACK],['x...x...x...x...']],
['Hip hop',84,[E],['....X.......X..x'],['x......x..x.....','x.x.......xx....']],
['Reggae one drop',76,[E],['........X.......'],['........x.......']],
['Bossa nova',112,[E],['x..x..x...x..x..','x..x..x...x..x..'],['x..xx..xx..xx..x']],
['Rock con fill finale',96,[E,E,E,'x.x.x.x.........'],[BACK,BACK,BACK,'....X...xxxxXXXX'],['x.......x.x.....','x.......x.x.....','x.......x.x.....','x.......x.......']]];
async function seedGroove(force){if(!force&&store.get('seeded2',0))return;const have=await db('songs','readonly',o=>o.getAll());
 for(const[name,speed,...lines]of GROOVES){if(have.some(s=>s.builtin===name))continue;const parts=['Charleston','Rullante','Grancassa'].map((n,k)=>[n,'perc',rep(lines[k].map(grid),8)]),s=await addXml(name,new Blob([toXml(parts,4)],{type:'text/xml'}));Object.assign(s,{builtin:name,folder:'Groove moderni',speed,part:1,only:false,inst:['kit']});await save(s)}
 store.set('seeded2',1);await refresh()}
addEventListener('DOMContentLoaded',()=>setTimeout(()=>seed().then(()=>seedGroove()).catch(console.error),0));
const findPrev=$('#bFind').onclick;
$('#bFind').onclick=()=>{findPrev();const b=[...$$('#sbody button')].find(x=>x.textContent.startsWith('📚'));b.textContent='📚 Ripristina i brani inclusi';b.onclick=async()=>{await seed(true);await seedGroove(true);close();folder='Tutti';draw()}};
