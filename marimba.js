'use strict';
/* brani per marimba: Bach (pubblico dominio) e studi originali */
const prevGuess=guess;guess=n=>/marimba/i.test(n)?'mar':prevGuess(n);
const prevPlay=play;play=(t,n,dur)=>{const mine=n.part===X.s.part,kind=mine&&X.s.timbre?X.s.timbre:guess(X.names[n.part]||'');if(kind!=='mar')return prevPlay(t,n,dur);if(!mine&&(X.s.only||X.s.mute))return;
 const f=440*2**((n.h+12-69)/12),v=mine?.8:.2;tone(t,f,Math.max(.5,Math.min(1.1,dur+.3)),v);tone(t,f*3.93,.09,v*.18);hiss(t,'bandpass',900,.025,v*.25)};
const run=(s,d)=>s.split('|').map(b=>b.trim().split(/\s+/).map(n=>(n==='r'?'r':n)+':'+d).join(' '));
const twice=b=>b+' '+b;
const MARIMBA=[
['Bach: Preludio in Do (inizio)',60,4,run(['C4 E4 G4 C5 E5 G4 C5 E5','C4 D4 A4 D5 F5 A4 D5 F5','B3 D4 G4 D5 F5 G4 D5 F5','C4 E4 G4 C5 E5 G4 C5 E5','C4 E4 A4 E5 A5 A4 E5 A5','C4 D4 F#4 A4 D5 F#4 A4 D5','B3 D4 G4 D5 G5 G4 D5 G5','B3 C4 E4 G4 C5 E4 G4 C5'].map(twice).join('|'),'s')],
['Marimba: scala di Do',72,4,run('C4 D4 E4 F4 G4 A4 B4 C5|D5 C5 B4 A4 G4 F4 E4 D4|C4 E4 D4 F4 E4 G4 F4 A4|G4 B4 A4 C5 B4 D5 C5 C5','e')],
['Marimba: arpeggi pop',96,4,run('C4 E4 G4 C5 G4 E4 G4 E4|B3 D4 G4 B4 G4 D4 G4 D4|A3 C4 E4 A4 E4 C4 E4 C4|A3 C4 F4 A4 F4 C4 F4 C4|C4 E4 G4 C5 G4 E4 G4 E4|B3 D4 G4 B4 G4 D4 G4 D4|A3 C4 F4 A4 G4 B4 D5 B4|C5 G4 E4 G4 C4 r C5 r','e')],
['Marimba: ritmo latino',104,4,run('C4 r E4 G4 r C5 r G4|F4 r A4 C5 r F5 r C5|G4 r B4 D5 r G5 r D5|C5 r G4 E4 r C4 r r|A3 r C4 E4 r A4 r E4|D4 r F4 A4 r D5 r A4|G4 r B4 D5 r F5 r D5|C5 r E5 C5 r C4 r r','e')],
['Marimba: blues in Do',88,4,(()=>{const C='C4 E4 G4 A4 A#4 A4 G4 E4',F='F4 A4 C5 D5 D#5 D5 C5 A4',G='G4 B4 D5 E5 F5 E5 D5 B4';return run([C,C,C,C,F,F,C,C,G,F,C,G].join('|'),'e')})()]];
async function seedMarimba(force){if(!force&&store.get('seeded3',0))return;const have=await db('songs','readonly',o=>o.getAll());
 for(const[name,speed,beats,bars]of MARIMBA){if(have.some(s=>s.builtin===name))continue;const s=await addXml(name,new Blob([toXml([['Marimba','treble',bars]],beats)],{type:'text/xml'}));Object.assign(s,{builtin:name,folder:'Marimba',speed,part:0,only:true,inst:['mal']});await save(s)}
 store.set('seeded3',1);await refresh()}
addEventListener('DOMContentLoaded',()=>setTimeout(()=>seed().then(()=>seedGroove()).then(()=>seedMarimba()).catch(console.error),0));
const findOld=$('#bFind').onclick;
$('#bFind').onclick=()=>{findOld();const b=[...$$('#sbody button')].find(x=>x.textContent.startsWith('📚'));b.onclick=async()=>{await seed(true);await seedGroove(true);await seedMarimba(true);close();folder='Tutti';draw()}};
