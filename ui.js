'use strict';
/* aiuto in ogni pannello, swipe laterale, zoom con due dita, brano intero in memoria */
const AIUTI=[
[/Accorda/,['Scegli misura e nota, poi dai un colpo al timpano e attendi un secondo.','La barra al centro e verde = intonato; segui «tendi» o «allenta».','«Auto» (nel menu delle note) riconosce la nota del timpano scelto.']],
[/Opzioni/,['Volume: oltre 100% amplifica.','Suono della mia parte: «Automatico» usa lo strumento scelto in alto, oppure scegli un altro timbro.','Click: metronomo durante l’ascolto.','Altri muti: senti solo la tua parte; vale nella vista «Risalto».','Parti dalla battuta: punto di inizio.','PDF e stampa, Condividi, Suona e confronta (ti ascolta col microfono).']],
[/Ripetizione/,['Ripeti tutto lo spartito o solo un gruppo di battute, per studiare un passaggio.','«Spenta» torna all’ascolto normale.','«Velocità che aumenta»: parti lento e sali a ogni gruppo di giri fino all’obiettivo.']],
[/Volume/,['Regola il volume dell’app (oltre 100% amplifica) e premi «Prova».','Usa anche i tasti volume del dispositivo.']],
[/Suono e confronta|Suona e confronta/,['Scegli prima in alto il tuo strumento.','Dopo 4 colpi di conteggio suoni seguendo il cursore. Con il click usa le cuffie.','Viene valutato il momento degli attacchi, non l’altezza delle note.']],
[/Risultato/,['Voto e note prese a tempo; la media dice se anticipi o ritardi.','Battute verdi bene, arancio da migliorare, rosse da ripassare.','Se il voto non ti convince regola la soglia o premi «Calibra ritardo».']],
[/Suoni veri/,['Scarica tutto o un gruppo, meglio in Wi-Fi: poi funziona senza internet.','Puoi tornare ai suoni sintetici o eliminare i gruppi.']],
[/Prova gli strumenti/,['Scegli uno strumento e tocca note o colpi.']],
[/Importa/,['Da file: PDF, MusicXML o backup. Foto: più immagini diventano un solo spartito.','Cartella intera: diventa una cartella dell’app.','Solo i MusicXML (.musicxml, .mxl) si possono ascoltare.']],
[/PDF|stamp/i,['Scegli cosa stampare, poi condividi, salva o stampa il PDF.']],
[/Condividi/,['Invia il brano ad altri o salvalo sul dispositivo.']],
[/Scaletta/,['Riordina con ▲▼ e premi «Inizia il concerto».','Gli spartiti interattivi suonano di seguito; con PDF e foto avanzi con ⏭.']],
[/📁/,['Crea cartelle, aggiungi o togli brani, stampali, rinomina.','Eliminando una cartella i brani non vengono cancellati.']],
[/Metronomo|R =|colp/i,['Imposta la velocità con il cursore, i pulsanti o «TAP».','Scegli battiti e suddivisione, poi avvia.']],
[/Allenatore/,['Suona insieme al click: il microfono misura quanto sei preciso.','Calibra il ritardo e regola la sensibilità se serve.']],
[/Colori/,['Scegli sfondo e colore dei testi, o torna a quelli automatici.']],
[/Cerca nello|^🔍|Battuta /,['Cerca battute e annotazioni, o scrivi note ed evidenzia la battuta.']],
[/Salti|Segnalino|Voltapagina/,['Imposta segnalibri, segnalino di lettura e voltapagina automatico.']],
[/Spartiti gratuiti/,['Cerca sui siti proposti, scarica il file e torna qui per importarlo. Serve internet.']],
[/Ascolta e trascrivi/,['Registra una melodia semplice, una nota alla volta: l’app propone lo spartito. Il risultato va controllato.']],
[/Suono$|Note di riferimento/,['Ascolta la registrazione o le note per intonare lo strumento.']],
[/Pentagramma/,['Crea un foglio pentagrammato da stampare o salvare in PDF.']],
[/Dettagli/,['Informazioni sul brano aperto.']],
[/Che nota/,['Guarda la nota e tocca il nome giusto.']],
[/Strumenti ·/,['Scegli gli strumenti del brano per poter filtrare la libreria.']]];
function aiutoDi(t){return AIUTI.find(a=>a[0].test(t))?.[1]||['Tocca una voce per usarla; ✕ chiude il pannello.','La guida completa è nel pulsante ❓ della libreria.']}
const foglio=sheet;sheet=(title,...nodes)=>{foglio(title,...nodes);if(/Guida/.test(title))return;const h=$('#sbody .sh'),q=btn('❓',()=>{const v=$('#sbody .aiuto');if(v)return v.remove();h.after(el('div',{className:'aiuto'},...aiutoDi(title).map(x=>el('p',{textContent:'• '+x}))))});q.setAttribute('aria-label','Aiuto');q.className='qh';h.lastElementChild.before(q)};
/* aiuto sulle schermate */
const SCHERMI={'t-lib':['Tocca un brano per aprirlo; ⋯ apre il suo menu.','Scorri di lato per cambiare sezione.','«Importa», «Cartelle», «Suoni veri» per aggiungere e organizzare.','Il pulsante accanto al filtro strumenti cambia vista: Piccole, Elenco, Grandi.'],'t-sch':['Scegli una lezione, guarda l’esempio e ascoltalo.','Scorri di lato per cambiare sezione.'],'t-rud':['Tocca un rudimento per suonarlo col metronomo. R = destra, L = sinistra.'],'t-log':['Qui vedi il tempo di studio e fai backup o ripristino.'],
 xml:['▶ ascolta, 🔁 ripete, il cursore cambia la velocità, ⚙️ altre opzioni.','In alto scegli lo strumento e la vista: Solo parte, Pari, Risalto.','Zoom: allarga o stringi con due dita (o A− A+): lo spartito si reimpagina.','Swipe laterale: parte o brano precedente e successivo.','Brani lunghi: «⬇ Tutto» carica in memoria il brano intero, per eseguirlo senza attese. «⏮ ⏭» e il menu servono per provare a pezzi.','Tocca una battuta per annotarla.'],
 reader:['Tocca a destra o sinistra, oppure scorri di lato, per voltare pagina.','Zoom con due dita; ⤢ torna agli adattamenti.','Tocca al centro per nascondere o mostrare i comandi.','✏️ note, 🔖 salti, 📍 segnalino, ⏱ metronomo.']};
const aiutoSchermo=(titolo,k)=>{foglio('❓ '+titolo,...SCHERMI[k].map(x=>el('p',{textContent:'• '+x})),crow(btn('📖 Guida completa',()=>$('#help').click())))};
for(const[k,n]of[['t-lib','Spartiti'],['t-sch','Scuola'],['t-rud','Rudimenti'],['t-log','Diario']]){const b=btn('❓',()=>aiutoSchermo(n,k));b.className='qt';b.setAttribute('aria-label','Aiuto su questa schermata');$('#'+k).append(b)}
{const b=btn('❓',()=>aiutoSchermo('Spartito interattivo','xml'));b.setAttribute('aria-label','Aiuto');$('#xPart').parentElement.append(b);const r=btn('❓',()=>aiutoSchermo('Lettore','reader'));r.setAttribute('aria-label','Aiuto');$('#bNight').before(r)}
/* gesti: due dita = zoom, un dito di lato = avanti o indietro */
function gesti(zona,contenuto,{zoom,scorri}){let p=null,s=null;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY),annulla=()=>{down=null;xDown=null};
 zona.addEventListener('touchstart',e=>{if(e.touches.length===2){p={d:dist(e.touches),k:1};s=null;annulla()}else if(!p){const t=e.touches[0];s={x:t.clientX,y:t.clientY,t:Date.now()}}},{passive:true});
 zona.addEventListener('touchmove',e=>{if(!p||e.touches.length<2||!zoom)return;e.preventDefault();p.k=Math.max(.4,Math.min(3,dist(e.touches)/p.d));const c=contenuto();c.style.transformOrigin='50% '+(zona.scrollTop+zona.clientHeight/2)+'px';c.style.transform=`scale(${p.k})`;annulla()},{passive:false});
 const fine=e=>{if(p){annulla();if(e.touches.length)return;const k=p.k;p=null;contenuto().style.transform='';if(zoom&&Math.abs(k-1)>.06)zoom(k);return}if(!s||e.type==='touchcancel')return;const t=e.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y,dt=Date.now()-s.t;s=null;if(scorri&&dt<700&&Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy))scorri(dx<0?1:-1)};
 zona.addEventListener('touchend',fine);zona.addEventListener('touchcancel',fine)}
/* spartito interattivo */
function zoomSpartito(z){if(!X?.osmd)return;const me=X,suonava=me.playing,at=me.at;xStop();me.s.zoom=Math.round(Math.max(.25,Math.min(1.8,z))*100)/100;xDraw();seek(Math.min(at,X.steps.length-1));if(suonava)xStart()}
$('#xIn').onclick=()=>X?.osmd&&zoomSpartito(X.s.zoom+.12);$('#xOut').onclick=()=>X?.osmd&&zoomSpartito(X.s.zoom-.12);
function vicino(d){if(!X?.s)return;const s=X.s;if(typeof C!=='undefined'&&C)return suonaBrano(C.k+d);if(s.orig){const k=(s.sez||0)+d;if(k>=0&&k<origDi(s).sez.length)return vaiParte(k,X.playing);return toast(d>0?'Ultima parte':'Prima parte')}
 const l=songs.filter(x=>(x.folder||'')===(s.folder||'')).sort((a,b)=>a.name.localeCompare(b.name,'it')),n=l[l.findIndex(x=>x.id===s.id)+d];if(!n)return toast(d>0?'Ultimo brano':'Primo brano');$('#xBack').click();openSong(n)}
gesti($('#xBox'),()=>$('#xBox').querySelector('div')||$('#xBox').firstElementChild,{zoom:k=>zoomSpartito(X.s.zoom*k),scorri:d=>{const b=$('#xBox');if(b.scrollWidth<=b.clientWidth+8)vicino(d)}});
/* lettore PDF e foto: lo swipe volta già pagina */
gesti($('#stage'),()=>$('#pages'),{zoom:k=>{if(!cur||$('#reader').classList.contains('drawing'))return;cur.pz=Math.max(1,Math.min(4,(cur.pz||1)*k));render()}});
$('#bFit').addEventListener('click',()=>{if(cur?.pz>1){cur.pz=1;render()}});
/* sezioni della libreria */
{let s=null;const m=$('#t-lib').parentElement;m.addEventListener('touchstart',e=>{s=e.touches.length===1&&!e.target.closest('#chips,input,select,#bars,svg,canvas,nav,header')?[e.touches[0].clientX,e.touches[0].clientY,Date.now()]:null},{passive:true});
 m.addEventListener('touchend',e=>{if(!s)return;const t=e.changedTouches[0],dx=t.clientX-s[0],dy=t.clientY-s[1];if(Date.now()-s[2]<700&&Math.abs(dx)>80&&Math.abs(dx)>2*Math.abs(dy)){const l=$$('nav button[data-t]'),i=[...l].findIndex(b=>b.classList.contains('on'));[...l][i+(dx<0?1:-1)]?.click()}s=null})}
/* brano intero in memoria */
const quante=()=>origDi(X.s).sez.length,pronto=()=>X?.cache&&X.cache.size===quante();
const velocita=(k)=>{const o=origDi(X.s);return Math.round(X.s.speed/o.sez[X.s.sez||0][2]*o.sez[k][2])};
const bAll=btn('⬇ Tutto',async()=>{if(!X?.s.orig)return;if(X.cache){X.cache=null;store.set('intero',false);etichettaTutto();return toast('Torno a caricare una parte alla volta')}store.set('intero',true);await caricaIntero()});bAll.id='xAll';$('#xSecRow').append(bAll);
function etichettaTutto(t){bAll.textContent=t||(pronto()?'✅ Intero':'⬇ Tutto');bAll.classList.toggle('pri',!!pronto())}
async function caricaIntero(){const me=X;if(!me?.s.orig||me.caricando)return;
 if(me.names.length>6&&!leggero(me.s)&&matchMedia('(pointer:coarse)').matches)return toast('Troppa memoria per la partitura completa: attiva ⚙️ → Leggera, poi «⬇ Tutto»');xStop();me.caricando=true;me.cache=new Map();const o=origDi(me.s),n=o.sez.length;
 try{for(let k=0;k<n;k++){etichettaTutto(`⏳ ${k+1}/${n}`);await new Promise(r=>setTimeout(r,40));if(X!==me)return;me.cache.set(k,await impagina(me,o,k))}if(X===me){etichettaTutto();toast('✅ Brano intero in memoria')}}
 catch(e){console.error(e);if(X===me){me.cache=null;etichettaTutto();toast('Non riesco a caricarlo tutto: continuo una parte alla volta')}}finally{me.caricando=false}}
const apriParti=openXml;openXml=async s=>{await apriParti(s);if(X?.s!==s)return;etichettaTutto();if(s.orig&&X.steps&&store.get('intero',false))await caricaIntero()};
const parteSingola=vaiParte;vaiParte=async(k,suona)=>{if(!pronto()||k<0||k>=quante())return parteSingola(k,suona);xStop();const c=X.cache.get(k);X.mostra({...c,v:velocita(k)});if(suona)xStart();else follow()};
const avvio=xStart;xStart=()=>{if(X?.caricando)return toast('Un attimo: sto caricando il brano');avvio()};
const ridisegna=xDraw;xDraw=()=>{const prima=X.cache;ridisegna();if(prima&&!X.caricando){X.cache=null;etichettaTutto();if(store.get('intero',false))toast('Vista cambiata: tocca «⬇ Tutto» due volte per ricaricare')}};
SETTINGS.push('intero');
/* avvio affidabile: stop davvero silenzioso, conteggio visibile, audio ripristinato se il sistema lo ha sospeso */
let bus=null;
const mostraConto=t=>{$('#conto')?.remove();if(t)$('#xml').append(el('div',{id:'conto',textContent:t}))};
const fermaTutto=xStop;xStop=()=>{fermaTutto();mostraConto();if(!bus)return;const b=bus;bus=null;Object.defineProperty(ac,'destination',{value:outGain,configurable:true});b.gain.setTargetAtTime(0,ac.currentTime,.07);setTimeout(()=>b.disconnect(),700)};
const avviaBase=xStart;xStart=()=>{const me=X;if(!me?.steps?.length||me.caricando)return avviaBase();if(bus)xStop();audio();bus=ac.createGain();bus.connect(outGain);Object.defineProperty(ac,'destination',{value:bus,configurable:true});avviaBase();if(!me.playing)return;
 const s=me.s,quarto=60/s.speed*1000;for(let k=0;k<4;k++)me.timers.push(setTimeout(()=>mostraConto('⏱ '+(k+1)),200+k*quarto));me.timers.push(setTimeout(()=>mostraConto(),200+4*quarto));
 if(!me.prova&&(s.only||s.mute&&!s.bal)){const i=me.steps.findIndex((p,j)=>j>=me.at&&p.notes.some(n=>n.part===s.part));if(i<0)toast('Qui lo strumento scelto non suona: cambia vista in «Pari» per sentire gli altri');else if(me.steps[i].bar-me.steps[me.at].bar>1)toast('Pausa: lo strumento scelto entra alla battuta '+(me.steps[i].bar+1+(s.base||0)))}
 const t0=ac.currentTime,c=ac;setTimeout(()=>{if(X!==me||!me.playing||me.prova||ac!==c||c.currentTime-t0>.1||document.hidden)return;const at=me.at;xStop();try{c.close()}catch{}ac=null;audio();seek(at);xStart()},900)};
/* velocità: si riparte quando si lascia il cursore */
{const v=$('#xSpeed');let riprendi=false;v.oninput=()=>{if(!X?.osmd)return;if(X.playing){riprendi=true;xStop()}X.s.speed=+v.value;$('#xBpm').textContent=v.value};v.onchange=()=>{if(!X?.osmd)return;save(X.s);if(riprendi){riprendi=false;xStart()}}}
/* se l'app si è chiusa da sola durante un'esecuzione, alla riapertura si alleggerisce */
const fermaSegno=xStop;xStop=()=>{fermaSegno();store.set('inEsec',0)};
const avvioSegno=xStart;xStart=()=>{avvioSegno();if(X?.playing&&X.s.orig)store.set('inEsec',X.s.id)};
addEventListener('pagehide',()=>store.set('inEsec',0));
{const id=store.get('inEsec',0);if(id){store.set('inEsec',0);store.set('intero',false);db('songs','readonly',o=>o.getAll()).then(async()=>{for(let i=0;i<50&&!songs.length;i++)await new Promise(r=>setTimeout(r,200));const s=songs.find(x=>x.id===id);if(s){s.leggero=true;await save(s)}toast('L’app si era chiusa durante l’esecuzione: ho attivato la modalità leggera')})}}
/* dimensione delle schede in libreria */
const VISTE=[['vc','▦ Piccole'],['vl','☰ Elenco'],['vg','◻ Grandi']];
{const bv=btn('',()=>{const i=VISTE.findIndex(v=>v[0]===store.get('vista','vc'));store.set('vista',VISTE[(i+1)%VISTE.length][0]);vista()});bv.id='bVista';bv.setAttribute('aria-label','Cambia dimensione dei brani');$('#instF').after(bv);
 var vista=()=>{const v=VISTE.find(v=>v[0]===store.get('vista','vc'))||VISTE[0];$('#grid').classList.remove('vc','vl','vg');$('#grid').classList.add(v[0]);bv.textContent=v[1]};vista()}
SETTINGS.push('vista');
