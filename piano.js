'use strict';
/* 50 brani per pianoforte: melodie di pubblico dominio, scale, arpeggi, studi */
INST.push(['pf','Pianoforte','🎼']);DUR['h.']=[36,'half'];
const guessNoPf=guess;guess=n=>/piano/i.test(n)?'pf':guessNoPf(n);
const playNoPf=play;play=(t,n,dur)=>{const mine=n.part===X.s.part;if(guess(X.names[n.part]||'')!=='pf'||(mine&&X.s.timbre))return playNoPf(t,n,dur);if(!mine&&(X.s.only||X.s.mute))return;
 const f=440*2**((n.h+12-69)/12),v=mine?.45:.3,d=Math.max(.5,Math.min(2,dur+.4));tone(t,f,d,v,'triangle');tone(t,f*2.001,d*.5,v*.3);tone(t,f*3.003,d*.25,v*.12)};
const L='CDEFGAB',SEMI=[0,2,4,5,7,9,11],ACC={'-2':'bb','-1':'b',0:'',1:'#',2:'##'};
/* nota al grado k della scala, con la grafia corretta */
function degree(root,steps,k,oct){const li=L.indexOf(root[0]),base=SEMI[li]+(root[1]==='#'?1:root[1]==='b'?-1:0),o=Math.floor(k/7),i=((k%7)+7)%7,l=li+i,natural=SEMI[l%7]+(l>6?12:0);return L[l%7]+ACC[base+steps[i]-natural]+(oct+o+(l>6?1:0))}
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,11],IT={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'},itName=r=>IT[r[0]]+(r[1]==='#'?' diesis':r[1]==='b'?' bemolle':'');
const hands=(r,l)=>[['Piano destra','treble',r],['Piano sinistra','bass',l]];
const notes=(a,d)=>a.map(n=>n+':'+d).join(' ');
function scale(root,steps){const bar=(oct,ks)=>notes(ks.map(k=>degree(root,steps,k,oct)),'e'),up=[0,1,2,3,4,5,6,7],dn=[7,6,5,4,3,2,1,0];return hands([bar(4,up),bar(4,dn),bar(4,up),bar(4,dn)],[bar(2,up),bar(2,dn),bar(2,up),bar(2,dn)])}
function arpeggio(root){const n=(k,o)=>degree(root,MAJ,k,o),r=notes([0,2,4,7,4,2,0].map(k=>n(k,4)),'e')+' r:e',l=n(0,2)+':h '+n(4,2)+':h';return hands([r,r,r,r],[l,l,l,l])}
/* accordi come "C E G": destra arpeggiata, sinistra con la fondamentale */
function progression(list){return hands(list.map(c=>{const[a,b,d]=c.split(' ').map(x=>x.slice(0,-1)),o=c.split(' ').map(x=>+x.at(-1));const x=a+o[0],y=b+o[1],z=d+o[2],top=a+(o[0]+1);return notes([x,y,z,top,z,y,z,y],'e')}),list.map(c=>{const r=c.split(' ')[0];return r.slice(0,-1)+(r.at(-1)-2)+':w'}))}
function hanon(){const n=(k,o)=>degree('C',MAJ,k,o),half=(d,o)=>[0,2,3,4,5,4,3,2].map(k=>n(d+k,o)),make=o=>[...Array.from({length:7},(_,i)=>notes([...half(2*i,o),...half(2*i+1,o)],'s')),n(14,o)+':w'];return hands(make(3),make(2))}
function pianoList(){const out=[];
 BRANI.slice(0,6).forEach(([name,speed,beats,p])=>out.push(['Piano melodie',name,speed,beats,hands(p[0][2],p[1][2].map(b=>b.includes('G2')?'G2:h D3:h':'C3:h G3:h'))]));
 const m=ALTRI[0],s=ALTRI[1],b=MARIMBA[0];
 out.push(['Piano melodie',m[1],96,3,hands(m[4][0][2],['G3','G3','C3','G3','C3','G3','D3','D3'].map(n=>n+':h.'))]);
 out.push(['Piano melodie',s[1],112,4,hands(s[4][0][2],s[4][1][2].map(x=>x.includes('G2')?'G2:h D3:h':'C3:h G3:h'))]);
 out.push(['Piano melodie',b[0],60,4,hands(b[3],['C3','C3','B2','C3','C3','C3','B2','C3'].map(n=>n+':w'))]);
 for(const r of ['C','G','D','A','E','B','F#','F','Bb','Eb','Ab','Db'])out.push(['Piano scale',`Scala di ${itName(r)} maggiore`,80,4,scale(r,MAJ)]);
 for(const r of ['A','E','B','F#','C#','G#','D','G','C','F','Bb','Eb'])out.push(['Piano scale',`Scala di ${itName(r)} minore armonica`,72,4,scale(r,MIN)]);
 for(const r of ['C','G','D','A','E','B','F#','F','Bb','Eb','Ab','Db'])out.push(['Piano arpeggi',`Arpeggio di ${itName(r)} maggiore`,84,4,arpeggio(r)]);
 out.push(['Piano studi','Hanon n. 1 (parte ascendente)',72,4,hanon()]);
 const PROG=[['Giro di Do',['C4 E4 G4','A3 C4 E4','F3 A3 C4','G3 B3 D4']],['Giro armonico del Canone (Pachelbel)',['D4 F#4 A4','A3 C#4 E4','B3 D4 F#4','F#3 A3 C#4','G3 B3 D4','D4 F#4 A4','G3 B3 D4','A3 C#4 E4']],['Studio: blues al piano',['C4 E4 G4','C4 E4 G4','C4 E4 G4','C4 E4 G4','F3 A3 C4','F3 A3 C4','C4 E4 G4','C4 E4 G4','G3 B3 D4','F3 A3 C4','C4 E4 G4','G3 B3 D4']],['Studio: II - V - I in Do',['D4 F4 A4','G3 B3 D4','C4 E4 G4','C4 E4 G4']]];
 for(const[n,c]of PROG)out.push(['Piano studi',n,88,4,progression(c)]);
 return out}
async function seedPiano(force){if(!force&&store.get('seeded5',0))return;const have=new Set((await db('songs','readonly',o=>o.getAll())).map(s=>s.builtin));
 for(const[dir,title,speed,beats,parts]of pianoList()){const name=title+' · piano';if(have.has(name))continue;const s=await addXml(name,new Blob([toXml(parts,beats)],{type:'text/xml'}));Object.assign(s,{builtin:name,folder:dir,speed,part:0,only:false,inst:['pf']});await save(s)}
 store.set('seeded5',1);await refresh()}
addEventListener('DOMContentLoaded',()=>setTimeout(()=>seedAll().then(()=>seedPiano()).catch(console.error),0));
const findPf=$('#bFind').onclick;
$('#bFind').onclick=()=>{findPf();const b=[...$$('#sbody button')].find(x=>x.textContent.startsWith('📚'));b.onclick=async()=>{await seedAll(true);await seedPiano(true);close();folder='Tutti';draw()}};
