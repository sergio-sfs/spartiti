'use strict';
/* 50 brani per altri strumenti a percussione */
const guessOld=guess;guess=n=>/vibraf/i.test(n)?'vib':/glocken/i.test(n)?'glk':guessOld(n);
const playOld=play;play=(t,n,dur)=>{const mine=n.part===X.s.part,k=guess(X.names[n.part]||'');if(!['vib','glk'].includes(k)||(mine&&X.s.timbre))return playOld(t,n,dur);if(!mine&&(X.s.only||X.s.mute&&!X.s.bal))return;
 const f=440*2**((n.h+12-69)/12),v=X.s.bal?.4:mine?.6:.2;if(k==='vib'){tone(t,f,Math.max(1.2,dur+.8),v);tone(t,f*4,.3,v*.12)}else{tone(t,f*2,1,v*.7);tone(t,f*5.4,.25,v*.15)}};
/* ritmi: x colpo, X accento, . pausa, a sedicesimi */
const RITMI={
Congas:['conga',96,[['Marcha di base','x.x.x.Xxx.x.x.XX'],['Tumbao semplificato','..x...XX..x...XX','..x..xXX.x..x.XX'],['Cha cha','x.x.x.x.x.x.x.XX'],['Bolero latino','x..xx.x.x..xX.x.'],['Calypso','x..X..x.x..X..x.'],['Funk alle congas','x.xx..X.xx.x..X.'],['Studio di accenti','XxxxxxXxxxXxxxxx','xxXxxxxxXxxxXxXx'],['Bongo: studio','X.xxx.x.X.xxx.xx']]],
Grancassa:['bd',92,[['Pulsazione e marcia','X...x...X...x...','X...x...X...x.x.'],['Controtempi','..X...x...X...x.'],['Sincopi','X..x..X...x..x..','..x..X..x...X...'],['Banda: passo di sfilata','X.......x.......','X.......x...x...'],['Studio di dinamica','X.x.x.x.X.x.x.x.','x.x.X.x.x.x.X.X.']]],
Tom:['tom',90,[['Tribale','X.xxx.xxX.xxx.x.'],['Colpi singoli','xxxxxxxxX...X...','XxxxXxxxX.X.X...'],['Terzine di ottavi puntati','X..x..x.X..x..x.'],['Fill progressivo','X...X...x.x.x.x.','x.x.x.x.xxxxXXXX'],['Marcia sui tom','X.xxx.x.X.xxXxX.']]],
Piatti:['cym',84,[['Colpi sul primo tempo','X...............','X.......x.......'],['Controtempo','....X.......X...'],['Marcia','X...x...X...x...'],['Finale','x.......x.......','x...x...X.X.X...']]],
Triangolo:['tri',96,[['Ottavi','x.x.x.x.x.x.x.x.'],['Baião','x.xxx.xxx.xxx.xx','X.x.X.x.X.x.X.x.'],['Valzer in quattro','X...x.x.X...x.x.'],['Leggerezza','..x...x...x...xx','..x...x...x.x.x.']]],
Tamburello:['tamb',100,[['Tarantella semplificata','X.xxX.xxX.xxX.xx'],['Pop','x.x.X.x.x.x.X.x.'],['Sedicesimi accentati','XxxxXxxxXxxxXxxx','xxXxxxXxxxXxxxXx'],['Festa','X..xx.x.X..xx.x.','X.x.x.xxX...X...']]],
Woodblock:['wood',100,[['Clave son 3-2','x..x..x...x.x...'],['Clave son 2-3','..x.x...x..x..x.'],['Clave rumba 3-2','x..x...x..x.x...'],['Clave bossa','x..x..x...x..x..']]]};
function lista50(){const out=[],ch=p=>p[1][2].map(b=>b.includes('G2')?'G3:h D4:h':'C4:h E4:h'),up=(bars,k)=>bars.map(b=>b.replace(/([A-G]#?)(\d)/g,(m,n,o)=>n+(+o+k)));
 for(const[ins,key]of[['Vibrafono','vib'],['Glockenspiel','glk']]){BRANI.slice(0,6).forEach(([name,speed,beats,p])=>out.push([ins,`${ins}: ${name}`,speed,beats,[[ins,'treble',up(p[0][2],key==='glk'?1:0)]]]));
  const extra=key==='vib'?[['accordi del giro di Do',progression(['C4 E4 G4','A3 C4 E4','F3 A3 C4','G3 B3 D4'])[0][2]],['blues',MARIMBA[4][3]]]:[['scala di Do',up(scale('C',MAJ)[0][2],1)],['scala di Sol',up(scale('G',MAJ)[0][2],1)]];
  for(const[n,bars]of extra)out.push([ins,`${ins}: ${n}`,84,4,[[ins,'treble',bars]]])}
 for(const[ins,[,speed,l]]of Object.entries(RITMI))for(const[n,...p]of l)out.push([ins,`${ins}: ${n}`,speed,4,[[ins,'perc',rep(p.map(grid),8)]]]);
 return out}
const ICONE={Vibrafono:'mal',Glockenspiel:'mal'};
async function seed50(force){if(!force&&store.get('seeded6',0))return;const have=new Set((await db('songs','readonly',o=>o.getAll())).map(s=>s.builtin));
 for(const[dir,name,speed,beats,parts]of lista50()){if(have.has(name))continue;const s=await addXml(name,new Blob([toXml(parts,beats)],{type:'text/xml'}));Object.assign(s,{builtin:name,folder:dir,speed,part:0,only:true,inst:[ICONE[dir]||RITMI[dir][0]]});await save(s)}
 store.set('seeded6',1);await refresh()}
addEventListener('DOMContentLoaded',()=>setTimeout(()=>seedAll().then(()=>seedPiano()).then(()=>seed50()).then(()=>seedOrch()).then(()=>seedOrig()).catch(console.error),0));
const find50=$('#bFind').onclick;
$('#bFind').onclick=()=>{find50();const b=[...$$('#sbody button')].find(x=>x.textContent.startsWith('📚'));b.onclick=async()=>{await seedAll(true);await seedPiano(true);await seed50(true);await seedOrch(true);await seedOrig(true);close();folder='Tutti';draw()}};
