'use strict';
/* orchestra sinfonica: classici di pubblico dominio arrangiati per archi, legni, ottoni e percussioni (note in suoni reali) */
const SINF='Orchestra sinfonica';
/* strumenti: [riconoscimento, onda, filtro Hz, attacco s, livello] */
const VOCI=[[/^flaut/i,'sine',6000,.05,.9],[/^obo/i,'square',2600,.04,.3],[/^clarin/i,'square',1400,.05,.38],[/^fagott/i,'sawtooth',700,.04,.7],[/^corn/i,'triangle',1600,.08,.9],[/^tromba/i,'sawtooth',2800,.025,.42],[/^trombon/i,'sawtooth',1300,.05,.45],[/^tuba/i,'triangle',500,.06,1],[/^violin/i,'sawtooth',2600,.07,.34],[/^viole/i,'sawtooth',1700,.08,.34],[/^violoncell/i,'sawtooth',1100,.07,.48],[/^contrab/i,'sawtooth',480,.06,.75]];
const voceDi=n=>VOCI.find(v=>v[0].test(n||''));
function suonaVoce(t,f,dur,v,[,type,cut,att,lv]){const o=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain(),d=Math.max(.12,dur);o.type=type;o.frequency.value=f;o.detune.value=Math.random()*8-4;fl.type='lowpass';fl.frequency.value=cut;
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v*lv,t+Math.min(att,d*.4));g.gain.setValueAtTime(v*lv*.85,t+d*.8);g.gain.exponentialRampToValueAtTime(.001,t+d+.08);o.connect(fl).connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.1)}
const playSenzaArchi=play;play=(t,n,dur)=>{const v=voceDi(X.names[n.part]),mine=n.part===X.s.part;if(!v||mine&&X.s.timbre)return playSenzaArchi(t,n,dur);if(!mine&&(X.s.only||X.s.mute&&!X.s.bal))return;
 suonaVoce(t,440*2**((n.h+12-69)/12),dur,X.s.only?.4:X.s.bal?.17:mine?.38:.09,v)};
const ACC3={C:'C E G',G:'G B D',F:'F A C',D:'D F# A',A:'A C# E',E:'E G# B',B:'B D# F#',Bb:'Bb D F',Am:'A C E',Bm:'B D F#',Em:'E G B',Dm:'D F A',Cm:'C Eb G',Ab:'Ab C Eb','F#m':'F# A C#'};
const PC={C:0,'C#':1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
/* nota nel registro che parte dal suono midi indicato */
const nel=(n,lo)=>{const m=lo+((PC[n]-lo%12)+12)%12;return n+(Math.floor(m/12)-1)};
const ott=(bar,k)=>bar.replace(/([A-G](?:#|b)?)(\d)/g,(x,n,o)=>n+(+o+k));
function sinfonia({tema,acc,tre,forma,colpo,ingressi}){const B=tre?36:48,pausa=tre?'r:h.':'r:w',lunga=tre?'h.':'w',N=tema.length,giri=N>=16?2:N>=8?4:6,piano=forma||(giri===2?[2,4]:giri===4?[1,2,3,4]:[1,2,3,4,3,4]),tot=piano.length*N;
 const note=c=>ACC3[c].split(' ');
 /* accompagnamenti: ricevono le note dell'accordo e la durata (intera o mezza battuta) */
 const per=(c,f)=>{const parti=c.split('+');return parti.map(x=>f(note(x),parti.length>1)).join(' ')};
 const basso=lo=>c=>per(c,([r,,q],m)=>tre?`${nel(r,lo)}:h.`:m?`${nel(r,lo)}:h`:`${nel(r,lo)}:h ${nel(q,lo)}:h`);
 const tenuto=(i,lo)=>c=>per(c,(a,m)=>`${nel(a[i],lo)}:${m?'h':lunga}`);
 const battere=(i,lo)=>c=>per(c,(a,m)=>{const x=nel(a[i],lo);return tre?`r:q ${x}:q ${x}:q`:m?`r:e ${x}:e r:e ${x}:e`:`r:e ${x}:e r:e ${x}:e r:e ${x}:e r:e ${x}:e`});
 const squillo=(i,lo)=>c=>per(c,(a,m)=>{const x=nel(a[i],lo);return tre?`${x}:q r:h`:m?`${x}:q r:q`:`${x}:q r:q ${x}:q r:q`});
 const alta=tema.join(' ').match(/\d/g).reduce((s,d,_,a)=>s+ +d/a.length,0)<4.6?1:0;
 const mel=k=>(c,i)=>ott(tema[i],k),perc=p=>(c,i)=>p[i%p.length],q=a=>tre?a[1]:a[0];
 const g=p=>perc(p.map(grid)),ritmi={rull:q([[grid('x...x.x.x...x.x.'),grid('x...x.x.x.x.xxxx')],['x:q x:e x:e x:q','x:e x:e x:q x:q']]),gc:q([[grid('X.......x.......')],['>x:q r:h']]),piatti:q([[grid('X...............'),'r:w'],['>x:q r:h','r:h.']]),tri:q([[grid('....x.......x...')],['r:q x:q x:q']])};
 /* nome, chiave, cosa suona in ogni livello: 1 piano, 2 archi e legni, 3 con ottoni, 4 tutti */
 const org=[['Flauto','treble',{2:mel(alta),4:mel(alta)}],['Oboe','treble',{1:mel(0),3:tenuto(1,64),4:mel(0)}],['Clarinetto','treble',{2:tenuto(1,60),3:mel(0),4:tenuto(2,64)}],['Fagotto','bass',{2:basso(43),3:basso(43),4:basso(43)}],
 ['Corno','treble',{2:tenuto(2,55),3:tenuto(0,55),4:tenuto(2,55)}],['Tromba','treble',{3:mel(0),4:mel(0)}],['Trombone','bass',{3:squillo(1,48),4:squillo(1,48)}],['Tuba','bass',{3:basso(31),4:basso(31)}],
 ['Timpani','bass',{3:squillo(0,40),4:squillo(0,40)}],['Rullante','perc',{3:perc(ritmi.rull),4:perc(ritmi.rull)}],['Grancassa','perc',{4:perc(ritmi.gc)}],['Piatti','perc',{4:perc(ritmi.piatti)}],['Triangolo','perc',{2:perc(ritmi.tri),4:perc(ritmi.tri)}],['Glockenspiel','treble',{4:mel(alta)}],
 ['Violini I','treble',{1:battere(2,64),2:mel(0),3:mel(0),4:mel(0)}],['Violini II','treble',{1:battere(1,60),2:battere(1,60),3:battere(1,60),4:battere(2,64)}],['Viole','treble',{1:battere(0,55),2:battere(2,55),3:battere(2,55),4:battere(0,55)}],['Violoncelli','bass',{1:basso(43),2:basso(43),3:basso(43),4:basso(43)}],['Contrabbassi','bass',{2:basso(31),3:basso(31),4:basso(31)}]];
 const finale=(nome,chiave)=>{const[r,t,qn]=note(acc.at(-1).split('+').at(-1));if(chiave==='perc')return tre?'>x:q r:h':HIT;const lo=chiave==='bass'?(/Contra|Tuba/.test(nome)?31:43):60;const i=/Violini II|Corno|Clarin/.test(nome)?t:/Viole|Trombone|Oboe/.test(nome)?qn:r;return`${nel(i,/Flauto|Glock/.test(nome)?72:lo)}:${lunga}`};
 return org.map(([nome,chiave,chi],p)=>{const bars=Array.from({length:tot},(_,b)=>{const i=b%N,giro=b/N|0,lv=piano[giro];
   if(colpo!==undefined&&b===colpo)return chiave==='perc'?(tre?'>x:q r:h':'r:h >x:q r:q'):chi[4]?chi[4](acc[i],i):chi[3]?chi[3](acc[i],i):pausa;
   if(ingressi){const ordine=ingressi.indexOf(nome);if(b<ordine)return pausa;const f=chi[4]||chi[3];return f(acc[i],i)}
   return chi[lv]?chi[lv](acc[i],i):pausa});
  const somma=x=>x.split(' ').reduce((s,y)=>s+DUR[y.split(':')[1]][0],0);return[nome,chiave,[...bars.map(x=>somma(x)===B?x:pausa),finale(nome,chiave)]]})}
const T=s=>s.split('|').map(b=>b.trim().split(/\s+/).map(x=>{const[n,d='q']=x.split(':');return(n==='r'||/\d$/.test(n)?n:n+'4')+':'+d}).join(' '));
const ACCS=s=>s.split(' ');
const brano=(titolo,speed,testo,accordi,altro={})=>[`Sinfonica: ${titolo}`,speed,sinfonia({tema:T(testo),acc:ACCS(accordi),...altro}),SINF,altro.tre?3:4];
const ODE='E E F G|G F E D|C C D E|E:q. D:e D:h|E E F G|G F E D|C C D E|D:q. C:e C:h',ODEA='C G C G C G C G+C';
const ENTRANO=['Contrabbassi','Violoncelli','Viole','Violini II','Violini I','Fagotto','Clarinetto','Oboe','Flauto','Corno','Tromba','Trombone','Tuba','Timpani','Triangolo','Glockenspiel','Rullante','Grancassa','Piatti'];
const lista10=()=>[
 brano('L’orchestra si presenta (entrano uno alla volta)',96,[ODE,ODE,ODE].join('|'),[ODEA,ODEA,ODEA].join(' '),{ingressi:ENTRANO,forma:[4]}),
 brano('Beethoven – Inno alla gioia',104,ODE,ODEA),
 brano('Beethoven – Quinta sinfonia (inizio)',88,'r:e G:e G:e G:e Eb4:h|r:e F:e F:e F:e D:h|r:e G:e G:e G:e Eb4:e Ab4:e Ab4:e Ab4:e|G:e Eb5:e Eb5:e Eb5:e C5:h','Cm G Cm+Ab Cm',{forma:[4,2,3,4,3,4]}),
 brano('Pachelbel – Canone',64,'F#5:h E5:h|D5:h C#5:h|B4:h A4:h|B4:h C#5:h|D5 F#5 A5 G5|F#5 D5 F#5 E5|D5 B4 D5 A5|G5 B5 A5 G5','D+A Bm+F#m G+D G+A D+A Bm+F#m G+D G+A'),
 brano('Dvořák – Dal nuovo mondo (Largo)',66,'E:q. G:e G:h|E:q. D:e C:h|D:q. E:e G:q. E:e|D:w|E:q. G:e G:h|E:q. D:e C:h|D:q. E:e D:q. C:e|C:w','C C C+G G C C G C'),
 brano('Grieg – Nell’antro del re della montagna',112,'A3:e B3:e C:e D:e E:e C:e E:q|D#4:e B3:e D#4:q D:e A#3:e D:q|A3:e B3:e C:e D:e E:e C:e E:e A:e|G:e E:e C:e E:e G:h','Am B+Bb Am C',{forma:[1,1,2,3,4,4]}),
 brano('Haydn – La sorpresa',84,'C:e C:e E:e E:e G:e G:e E:q|F:e F:e D:e D:e B3:e B3:e G3:q|C:e C:e E:e E:e G:e G:e E:q|C5:e C5:e F#4:e F#4:e G:q r:q','C G C D+G',{forma:[1,1,2,3,2,4],colpo:7}),
 brano('Mozart – Piccola serenata notturna (inizio)',116,'G:q r:e D:e G:q r:e D:e|G:e D:e G:e B:e D5:q r:q|C5:q r:e A:e C5:q r:e A:e|C5:e A:e F#4:e A:e D:q r:q','G G D D',{forma:[2,4,2,3,4,4]}),
 brano('Mozart – Marcia turca (tema)',92,'B:s A:s G#4:s A:s C5:q D5:s C5:s B:s C5:s E5:q|F5:s E5:s D#5:s E5:s B5:s A5:s G#5:s A5:s B5:s A5:s G#5:s A5:s C6:q|A5:e C6:e B5:e A5:e G5:e A5:e B5:e A5:e|G5:e A5:e B5:e A5:e G5:e F#5:e E5:q','Am Am Am+Em Em',{forma:[1,2,4,2,3,4]}),
 brano('Čajkovskij – Il lago dei cigni',76,'F#5:h B:e C#5:e D5:e E5:e|F#5:q. D5:e F#5:q. D5:e|F#5:q. B:e D5:e B:e G:e D5:e|B:w','Bm Bm Bm+G Bm'),
 brano('Strauss – Sul bel Danubio blu (tema)',160,'C E G|G:h G5|G5 r E5|E5 r C|C E G|G:h G5|G5 r F5|F5 r B3|B3 D A|A:h A5|A5 r F5|F5 r B3|B3 D A|A:h A5|A5 r E5|E5 r C','C C C C C C G G G G G G G G C C',{tre:true}),
 brano('Verdi – La donna è mobile (tema)',120,'B B B|D5:e. C5:s A:h|A A A|C5:e. B:s G:h','G D D G',{tre:true})];
