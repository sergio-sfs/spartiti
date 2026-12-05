'use strict';
/* brani per orchestra di percussioni: melodie di pubblico dominio e composizioni originali */
const ORCH='Orchestra di percussioni';
const shift=(bars,k)=>bars.map(b=>b.replace(/([A-G]#?b?)(\d)/g,(m,n,o)=>n+(+o+k)));
const ritmo=(n,...p)=>rep(p.map(grid),n);
/* tiene solo le battute (da 1) negli intervalli indicati, le altre sono pause */
const entra=(bars,...r)=>bars.map((b,i)=>r.some(([a,z])=>i+1>=a&&i+1<=z)?b:'r:w');
const fine=(bars,last)=>[...bars,last];
const HIT='>x:q r:q r:h';
const ARM={C:['C4:e E4:e G4:e E4:e C4:e E4:e G4:e E4:e','E4:h G4:h','C3:q r:q C3:q r:q'],G:['B3:e D4:e G4:e D4:e B3:e D4:e G4:e D4:e','D4:h G4:h','G2:q r:q G2:q r:q'],F:['C4:e F4:e A4:e F4:e C4:e F4:e A4:e F4:e','F4:h A4:h','F2:q r:q F2:q r:q'],a:['A3:e C4:e E4:e C4:e A3:e C4:e E4:e C4:e','C4:h E4:h','A2:q r:q A2:q r:q']};
const arm=(chords,i)=>[...chords].map(c=>ARM[c][i]);
const P=(nome,chiave,bars,last)=>[nome,chiave,fine(bars,last)];
/* arrangiamento di una melodia in quattro sezioni uguali (A) o diverse */
function gala(sez,chords){const n=sez[0].length,mel4=sez.flat(),N=mel4.length,ch=chords.join(''),s=k=>[(k-1)*n+1,k*n];
 return[P('Glockenspiel','treble',entra(shift(mel4,1),s(3),s(4)),'C6:w'),
 P('Xilofono','treble',entra(shift(mel4,1),s(2),s(4)),'C5:w'),
 P('Vibrafono','treble',mel4.map((b,i)=>i<n?b:i<n*3?arm(ch,1)[i]:b),'E4:w'),
 P('Marimba','treble',entra(arm(ch,0),[3,N]),'C4:w'),
 P('Timpani','bass',entra(arm(ch,2),[1,N]),'C3:w'),
 P('Rullante','perc',entra(ritmo(N,'x...x.x.X...x.x.','x...x.x.X.x.xxxx'),s(2),s(4)),HIT),
 P('Grancassa','perc',entra(ritmo(N,'X.......x.......'),[n+1,N]),HIT),
 P('Piatti','perc',entra(ritmo(N,'X...............','................'),s(2),s(4)),HIT),
 P('Triangolo','perc',entra(ritmo(N,'....x.......x...'),s(1),s(3),s(4)),HIT),
 P('Tamburello','perc',entra(ritmo(N,'..x...x...x...x.'),s(3),s(4)),HIT),
 P('Woodblock','perc',entra(ritmo(N,'x...x...x...x...'),s(2),s(3)),HIT),
 P('Tom','perc',entra(ritmo(N,'................','................','................','........x.x.XXXX'),[1,N]),HIT)]}
function inno(){const A=BRANI[0][3][0][2],B=mel('D D E C|D E:e F:e E C|D E:e F:e E D|C D G3:h|E E F G|G F E D|C C D E|D:q. C:e C:h');
 return gala([A,A,B,A],['CGCGCGCC','CGCGCGCC','GCGGCGCC','CGCGCGCC'])}
function jingle(){const J=BRANI[3][3][0][2];return gala([J.slice(0,4),J.slice(4,8),J.slice(8,12),J.slice(12,16)],['CCCC','CCGG','CCCC','FCGC'])}
function carnevale(){const ch='aFCGaFCGaFCGaFCGaFCGaFCG',N=24,
 riff=rep(['A4:e C5:e E5:e r:e E5:e D5:e C5:q','A4:e C5:e F5:e r:e F5:e E5:e C5:q','G4:e C5:e E5:e r:e G5:e E5:e C5:q','G4:e B4:e D5:e r:e D5:e C5:e B4:q'],N),
 risp=rep(['r:h E5:e E5:e A5:q','r:h F5:e F5:e A5:q','r:h G5:e E5:e C5:q','D5:s E5:s F5:s G5:s A5:s B5:s C6:s D6:s D6:q r:q'],N);
 return[P('Glockenspiel','treble',entra(shift(risp,0),[13,16],[21,24]),'A5:w'),
 P('Xilofono','treble',entra(risp,[9,16],[21,24]),'A5:w'),
 P('Vibrafono','treble',entra(arm(ch,1),[5,12],[17,24]),'C4:w'),
 P('Marimba','treble',entra(riff,[1,16],[19,24]),'A4:w'),
 P('Timpani','bass',entra(arm(ch,2),[9,24]),'A2:w'),
 P('Rullante','perc',entra(ritmo(N,'....X..x.x..X...','....X..x.x..X.xx'),[9,16],[19,24]),HIT),
 P('Grancassa','perc',entra(ritmo(N,'X..x....X..x....'),[5,24]),HIT),
 P('Charleston','perc',entra(ritmo(N,'x.x.x.x.x.x.x.x.'),[5,16],[19,24]),HIT),
 P('Congas','perc',entra(ritmo(N,'x.x.x.XXx.x.x.XX','..x...XX..x...XX'),[3,24]),HIT),
 P('Woodblock','perc',entra(ritmo(N,'x..x..x...x.x...'),[1,24]),HIT),
 P('Tamburello','perc',entra(ritmo(N,'X.xxX.xxX.xxX.xx'),[13,16],[19,24]),HIT),
 P('Tom','perc',entra(ritmo(N,'................','................','................','x.xxx.x.XxxxXXXX'),[1,16],[17,24]),HIT),
 P('Triangolo','perc',entra(ritmo(N,'x.xxx.xxx.xxx.xx'),[13,24]),HIT),
 P('Piatti','perc',entra(ritmo(N,'X...............','................','................','................'),[9,24]),HIT)]}
/* ogni due battute entra uno strumento nuovo */
function crescendo(){const N=28,ch='CCaaFFGGCCaaFFGGCCaaFFGGCCGG',tema=rep(['E5:q G5:q C6:h','D6:e C6:e B5:e G5:e C6:h','E5:q A5:q C6:h','B5:e C6:e B5:e A5:e E5:h','F5:q A5:q C6:h','D6:e C6:e A5:e F5:e A5:h','G5:q B5:q D6:h','F6:e E6:e D6:e B5:e G5:h'],N),da=(k,bars)=>entra(bars,[k*2+1,N]);
 const list=[['Rullante','perc',da(0,ritmo(N,'x...x.x.x...x.x.','x...x.x.xxxxx.x.')),HIT],['Grancassa','perc',da(1,ritmo(N,'X.......X.......')),HIT],['Woodblock','perc',da(2,ritmo(N,'..x...x...x...x.')),HIT],['Marimba','treble',da(3,shift(arm(ch,0),0)),'C4:w'],['Timpani','bass',da(4,arm(ch,2)),'C3:w'],['Triangolo','perc',da(5,ritmo(N,'....x.......x...')),HIT],['Vibrafono','treble',da(6,arm(ch,1)),'E4:w'],['Congas','perc',da(7,ritmo(N,'x.x.x.XXx.x.x.XX')),HIT],['Xilofono','treble',da(8,tema),'C6:w'],['Tamburello','perc',da(9,ritmo(N,'X.xxX.xxX.xxX.xx')),HIT],['Tom','perc',da(10,ritmo(N,'............x.x.','........XXXXXXXX')),HIT],['Glockenspiel','treble',da(11,tema),'C6:w'],['Piatti','perc',da(12,ritmo(N,'X...............','................')),HIT]];
 return list.map(([n,c,b,l])=>P(n,c,b,l))}
const lista7=()=>[['Orchestra: Crescendo (gli strumenti entrano uno alla volta)',96,crescendo()],['Orchestra: Carnevale delle percussioni',104,carnevale()],['Orchestra: Inno alla gioia (Beethoven)',104,inno()],['Orchestra: Jingle Bells',112,jingle()]];
function santi(){const S=mel('r C E F|G:w|r C E F|G:w|r C E F|G:h E:h|C:h E:h|D:w|r E E D|C:h. C:q|E:h G G|F:w|r:h E F|G:h E:h|C:h D:h|C:w'),h=['CCCC','CCCG','CCCF','CCGC'];
 return gala([0,4,8,12].map(a=>S.slice(a,a+4)),h)}
/* canone: la stessa melodia, ogni voce entra due battute dopo */
function canone(){const M=BRANI[1][3][0][2],N=24,voce=(k,o=0)=>Array.from({length:N},(_,i)=>i<k*2?'r:w':shift([M[(i-k*2)%M.length]],o)[0]);
 return[P('Xilofono','treble',voce(0),'C4:w'),P('Marimba','treble',voce(1),'C4:w'),P('Vibrafono','treble',voce(2),'E4:w'),P('Glockenspiel','treble',voce(3,1),'C5:w'),
 P('Timpani','bass',Array(N).fill('C3:q r:q G2:q r:q'),'C3:w'),P('Rullante','perc',entra(ritmo(N,'x...x.x.x...x.x.'),[9,N]),HIT),P('Grancassa','perc',entra(ritmo(N,'X.......x.......'),[5,N]),HIT),
 P('Triangolo','perc',entra(ritmo(N,'....x.......x...'),[1,N]),HIT),P('Woodblock','perc',entra(ritmo(N,'x...x...x...x...'),[3,N]),HIT),P('Tamburello','perc',entra(ritmo(N,'..x...x...x...x.'),[13,N]),HIT),P('Piatti','perc',entra(ritmo(N,'X...............','................'),[17,N]),HIT)]}
/* composizioni originali per sole percussioni (più timpani) */
function banco(N,righe){return righe.map(([nome,da,...p])=>P(nome,'perc',entra(ritmo(N,...p),...da),HIT))}
function marcia(){const N=24;return[P('Timpani','bass',entra(rep(['C3:q r:q G2:q r:q','C3:q r:q G2:q r:q','C3:q r:q C3:q r:q','G2:e G2:e G2:q C3:q r:q'],N),[5,N]),'C3:w'),
 ...banco(N,[['Rullante',[[1,N]],'X.xxx.x.X.xxx.x.','X.xxx.x.X.x.XXXX','X..xx.x.X..xxxx.','XxxxXxxxX.X.X...'],['Grancassa',[[3,N]],'X.......X.......','X.......X...x...'],['Piatti',[[9,16],[21,N]],'X.......X.......'],['Tom',[[13,N]],'................','................','................','x.x.x.x.xxxxXXXX'],['Triangolo',[[9,N]],'..x...x...x...x.'],['Woodblock',[[17,20]],'x..x..x...x.x...'],['Tamburello',[[17,N]],'x.x.X.x.x.x.X.x.']])]}
function samba(){const N=24;return[P('Timpani','bass',entra(rep(['C3:q r:q G2:e G2:e r:q','C3:q r:q G2:q r:q'],N),[9,N]),'C3:w'),
 ...banco(N,[['Grancassa',[[1,N]],'x..xX..xx..xX..x'],['Rullante',[[7,18],[21,N]],'x.xX.xx.X.x.xX.x','xXx.xXx.xx.Xx.Xx'],['Charleston',[[5,N]],'XxxXXxxXXxxXXxxX'],['Tamburello',[[3,N]],'X.xxX.xxX.xxX.xx'],['Congas',[[9,N]],'..x...XX..x...XX','..x..xXX.x..x.XX'],['Woodblock',[[11,18],[21,N]],'x.x..x.x..x.x.x.'],['Triangolo',[[13,N]],'x.xxx.xxx.xxx.xx'],['Tom',[[15,N]],'....x.......X.X.','................','....x.......X.X.','x.xxx.x.XxxxXXXX'],['Piatti',[[17,N]],'X...............','................','................','................']])]}
const lista8=()=>[['Orchestra: Fra Martino a canone',100,canone()],['Orchestra: Quando i santi',116,santi()],['Orchestra: Marcia delle bacchette',108,marcia()],['Orchestra: Samba delle percussioni',96,samba()]];
/* altri dieci brani: stesse melodie popolari con ritmi diversi e studi originali */
const quattro=b=>[0,4,8,12].map(a=>b.slice(a%b.length,a%b.length+4));
function stile(parts,s){return parts.map(([n,c,bars])=>s[n]?[n,c,bars.map((b,i)=>b==='r:w'||i===bars.length-1?b:ritmo(bars.length,...s[n])[i])]:[n,c,bars])}
const SWING={Rullante:['....X.......X.x.','....X.......X.xx'],Grancassa:['X.......X.x.....']},MARCIA={Rullante:['X.xxX.x.X.xxXxxx','X.x.X.x.X.xxXXXX'],Grancassa:['X...x...X...x...']},FESTA={Rullante:['..x...x...x...x.'],Tamburello:['X.xxX.xxX.xxX.xx'],Woodblock:['x..x..x...x.x...']},DOLCE={Rullante:['....x.......x...'],Grancassa:['x...............'],Triangolo:['x...x...x...x...']};
const popolare=(testo,accordi,s)=>stile(gala(quattro(mel(testo)),accordi),s);
const luna=()=>{const M=BRANI[4][3][0][2],A=M.slice(0,4),B=M.slice(4,8);return stile(gala([A,A,B,A],['CGCC','CGCC','GCGG','CGCC']),DOLCE)};
const stellina=()=>{const M=BRANI[2][3][0][2],A=M.slice(0,4),B=M.slice(4,8);return stile(gala([A,B,B,A],['CFFG','CGCG','CGCG','CFFC']),SWING)};
const susanna=()=>popolare('E G G:q. A:e|G E C:q. D:e|E E D C|D:h. C:e D:e|E G G:q. A:e|G E C:q. D:e|E E D D|C:w|F:h F:h|A A:h A|G G E C|D:h. C:e D:e|E G G:q. A:e|G E C:q. D:e|E E D D|C:w',['CCCG','CCGC','FFCG','CCGC'],FESTA);
const hans=()=>popolare('G E E:h|F D D:h|C D E F|G G G:h|G E E:h|F D D:h|C E G G|C:w|D D D D|D E F:h|E E E E|E F G:h|G E E:h|F D D:h|C E G G|C:w',['CGCC','CGCC','GGCC','CGCC'],MARCIA);
const ponte=()=>popolare('G:q. A:e G F|E F G:h|D E F:h|E F G:h|G:q. A:e G F|E F G:h|D:h G:h|E C:h.',['CCGC','CCGC','CCGC','CCGC'],SWING);
const fattoria=()=>popolare('C C C G3|A3 A3 G3:h|E E D D|C:h. G3|C C C G3|A3 A3 G3:h|E E D D|C:w',['CFGC','CFGC','CFGC','CFGC'],FESTA);
/* studi originali per sole percussioni: [nome,[intervalli],schemi...] */
const tutti=N=>[[1,N]];
function rock(){const N=24;return banco(N,[['Charleston',tutti(N),'x.x.x.x.x.x.x.x.'],['Grancassa',[[3,N]],'X.......X.x.....','X.x.....X.......'],['Rullante',[[5,N]],'....X.......X...','....X.......X..x'],['Tom',[[7,8],[15,16],[21,N]],'................','x.x.x.x.XxxxXXXX'],['Piatti',[[9,N]],'X...............','................','................','................'],['Tamburello',[[11,N]],'..x...x...x...x.'],['Woodblock',[[13,20]],'x...x...x...x...'],['Congas',[[17,N]],'..x..xXX..x..xXX'],['Triangolo',[[19,N]],'....x.......x...']])}
function foresta(){const N=24;return banco(N,[['Tom',tutti(N),'X.xxx.xxX.xxx.x.','X..x..X.x..x..x.'],['Grancassa',[[3,N]],'X.....x.X.......'],['Congas',[[5,N]],'x.x.x.XXx.x.x.XX','..x...XX..x...XX'],['Woodblock',[[7,N]],'x..x..x...x.x...'],['Tamburello',[[9,18],[21,N]],'X.xxX.xxX.xxX.xx'],['Rullante',[[11,N]],'x.xx..X.xx.x..X.'],['Triangolo',[[13,N]],'x.xxx.xxx.xxx.xx'],['Piatti',[[17,N]],'X...............','................']])}
function bossa(){const N=24;return[P('Marimba','treble',entra(rep(arm('CCaaFFGG',0),N),[5,N]),'C4:w'),P('Vibrafono','treble',entra(rep(arm('CCaaFFGG',1),N),[9,N]),'E4:w'),P('Timpani','bass',entra(rep(arm('CCaaFFGG',2),N),[13,N]),'C3:w'),
 ...banco(N,[['Woodblock',tutti(N),'x..x..x...x..x..'],['Grancassa',[[3,N]],'x..xx..xx..xx..x'],['Charleston',[[7,N]],'xxxxxxxxxxxxxxxx'],['Rullante',[[11,N]],'x..x..x...x..x..','..x..x..x...x..x'],['Triangolo',[[15,N]],'..x...x...x...x.']])]}
function tarantella(){const N=24;return[P('Xilofono','treble',entra(rep(['A4:e E4:e A4:e C5:e B4:e G4:e E4:q','A4:e E4:e A4:e C5:e B4:e C5:e A4:q','C5:e G4:e C5:e E5:e D5:e B4:e G4:q','C5:e B4:e A4:e G4:e A4:q E4:q'],N),[5,N]),'A4:w'),P('Marimba','treble',entra(rep(arm('aaCa',0),N),[9,N]),'A4:w'),P('Timpani','bass',entra(rep(arm('aaCa',2),N),[13,N]),'A2:w'),
 ...banco(N,[['Tamburello',tutti(N),'X.xxX.xxX.xxX.xx'],['Grancassa',[[5,N]],'X.......X.......'],['Woodblock',[[9,N]],'x...x...x...x...'],['Rullante',[[13,N]],'..x...x...x...xx'],['Triangolo',[[17,N]],'x.x.x.x.x.x.x.x.'],['Piatti',[[21,N]],'X.......X.......']])]}
const lista9=()=>[['Orchestra: Al chiaro di luna',88,luna()],['Orchestra: Brilla brilla stellina',100,stellina()],['Orchestra: Oh Susanna',112,susanna()],['Orchestra: Hänschen klein (canzone popolare tedesca)',108,hans()],['Orchestra: Il ponte di Londra',104,ponte()],['Orchestra: Nella vecchia fattoria',112,fattoria()],['Orchestra: Rock delle percussioni',100,rock()],['Orchestra: Tamburi della foresta',92,foresta()],['Orchestra: Bossa dei legni',96,bossa()],['Orchestra: Tarantella dei tamburelli',112,tarantella()]];
async function seedOrch(force){const gruppi=[['seeded7',lista7],['seeded8',lista8],['seeded9',lista9],['seeded10',lista10]].filter(([f])=>force||!store.get(f,0));if(!gruppi.length)return;const have=new Set((await db('songs','readonly',o=>o.getAll())).map(s=>s.builtin));
 for(const[name,speed,parts,folder=ORCH,beats=4]of gruppi.flatMap(([,l])=>l())){if(have.has(name))continue;const s=await addXml(name,new Blob([toXml(parts,beats)],{type:'text/xml'}));Object.assign(s,{builtin:name,folder,speed,part:0,only:false,bal:true,zoom:folder===ORCH?.55:.48,inst:[...new Set(parts.map(p=>({hh:'kit',mar:'mal',vib:'mal',glk:'mal'})[guess(p[0])]||guess(p[0])))].filter(i=>INST.some(x=>x[0]===i))});await save(s)}
 for(const[f]of gruppi)store.set(f,1);await refresh()}
