'use strict';
/* cartelle personali e stampa PDF di parti, movimenti e cartelle intere */
const mieCartelle=()=>store.get('folders',[]);
const tutteCartelle=()=>[...new Set([...mieCartelle(),...songs.map(s=>s.folder)].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'it'));
function creaCartella(poi){ask('Nome della nuova cartella','',v=>{if(!v)return;if(['Tutti','★'].includes(v))return toast('Nome non disponibile');store.set('folders',[...new Set([...mieCartelle(),v])]);poi(v)})}
async function sposta(s,f){s.folder=f;await save(s)}
function cartelle(){sheet('📁 Cartelle',crow(btn('➕ Nuova cartella',()=>creaCartella(f=>{folder=f;draw();scegliBrani(f)}),'pri')),el('div',{className:'list'},...tutteCartelle().map(f=>btn(`📁 ${f} (${songs.filter(s=>s.folder===f).length})`,()=>cartella(f)))))}
function cartella(f){const dentro=songs.filter(s=>s.folder===f);sheet('📁 '+f,el('p',{className:'hint',textContent:dentro.length+' brani'}),el('div',{className:'list'},
 btn('👀 Apri',()=>{folder=f;instFilter='';$('#q').value='';close();draw()}),btn('➕ Aggiungi o togli brani',()=>scegliBrani(f)),btn('🖨 PDF di tutta la cartella',()=>pdfCartella(f)),
 btn('✏️ Rinomina',()=>ask('Nome cartella',f,async v=>{if(!v||v===f||['Tutti','★'].includes(v))return;for(const s of dentro)await sposta(s,v);store.set('folders',[...new Set([...mieCartelle().filter(x=>x!==f),v])]);if(folder===f)folder=v;draw();cartella(v)})),
 btn('🗑 Elimina cartella',()=>sheet(`Eliminare la cartella «${f}»?`,el('p',{textContent:'I brani non vengono cancellati: restano in «Tutti».'}),crow(btn('Sì, elimina',async()=>{for(const s of dentro)await sposta(s,'');store.set('folders',mieCartelle().filter(x=>x!==f));draw();cartelle()},'pri'),btn('Annulla',()=>cartella(f)))))))}
function scegliBrani(f){const lista=el('div',{className:'list'}),cerca=el('input',{type:'search',placeholder:'Cerca brano',oninput:()=>riempi()});
 const riempi=()=>{const q=cerca.value.toLowerCase(),l=songs.filter(s=>(s.name+' '+(s.folder||'')).toLowerCase().includes(q)).sort((a,b)=>(b.folder===f)-(a.folder===f));
  lista.replaceChildren(...l.slice(0,60).map(s=>{const testo=()=>(s.folder===f?'✅ ':'⬜ ')+s.name+(s.folder&&s.folder!==f?` (in ${s.folder})`:'');const b=btn(testo(),async()=>{if(s.folder===f){await sposta(s,s.prima||'');delete s.prima;await save(s)}else{s.prima=s.folder||'';await sposta(s,f)}b.textContent=testo();draw()});return b}),...(l.length>60?[el('p',{className:'hint',textContent:'Usa la ricerca per vedere gli altri brani.'})]:[]))};
 riempi();sheet('📁 '+f+': scegli i brani',el('p',{className:'hint',textContent:'Tocca per aggiungere o togliere. Ogni brano sta in una sola cartella.'}),cerca,lista,crow(btn('Fatto',()=>{folder=f;close();draw()},'pri')))}
function cartellaDi(s){const metti=async f=>{await sposta(s,f);close();draw()};sheet('📁 Sposta «'+s.name+'»',crow(btn('➕ Nuova cartella',()=>creaCartella(metti),'pri')),el('div',{className:'list'},btn('Nessuna cartella',()=>metti(''),s.folder?'':'on'),...tutteCartelle().map(f=>btn('📁 '+f,()=>metti(f),s.folder===f?'on':''))))}
const menuPrimaDiCartelle=songMenu;songMenu=s=>{menuPrimaDiCartelle(s);const b=[...$$('#sbody .list button')].find(x=>x.textContent.startsWith('📁'));if(b){b.textContent='📁 Sposta in cartella';b.onclick=()=>cartellaDi(s)}};
/* i brani importati finiscono nella cartella personale aperta */
const importaPrima=$('#file').onchange;$('#file').onchange=async e=>{const f=mieCartelle().includes(folder)?folder:'',prima=new Set(songs.map(s=>s.id));await importaPrima(e);if(!f)return;for(const s of await db('songs','readonly',o=>o.getAll()))if(!prima.has(s.id)&&!s.folder&&!s.builtin)await sposta(s,f);await refresh()};
$('#bDir').onclick=cartelle;SETTINGS.push('folders');
/* PDF */
async function offriPdf(titolo,crea){const msg=el('p',{textContent:'Preparo il PDF…'});sheet('🖨 PDF e stampa',msg);try{const pages=await crea(t=>{if(!msg.isConnected)throw Error('annullato');msg.textContent=t}),file=new File([makePdf(pages)],safeName(titolo)+'.pdf',{type:'application/pdf'});if(!msg.isConnected)return;
 msg.textContent=`PDF pronto: ${pages.length} pag.`;$('#sbody').append(crow(...shareBtn(file),download(file),btn('🖨 Stampa',()=>printPages(pages))),el('p',{className:'hint',textContent:'Su iPhone/iPad usa «Condividi» → «Stampa» se il pulsante Stampa non risponde.'}))}catch(e){if(!msg.isConnected)return;console.error(e);msg.textContent='Non riesco a creare il PDF. Con partiture molto grandi prova «solo il mio strumento».'}}
async function pagineOriginale(s,solo,progress){const o=origDi(s),out=[];for(let k=0;k<o.sez.length;k++){const[a,b]=o.sez[k],note=k===(s.sez||0)?s.barNotes:s.noteSez?.[k];
 out.push(...await pagesOfXml({...s,only:solo,barNotes:note||{},name:`${s.name} · battute ${a}-${b}`},t=>progress(`Parte ${k+1} di ${o.sez.length}: ${t}`),await origBlob(o.id,k)))}return out}
pdfSheet=s=>{if(!s.xml)return offriPdf(s.name,p=>pagesOfImage(s,p));
 const parte=(solo)=>offriPdf(s.name,p=>pagesOfXml({...s,only:solo},p)),voce=(t,f)=>btn(t,f);
 sheet('🖨 Cosa stampo?',el('p',{className:'hint',textContent:'«Il mio strumento» è quello scelto nel menu in alto dello spartito.'}),el('div',{className:'list'},
  voce(s.orig?'🎼 Parte aperta: tutti gli strumenti':'🎼 Tutti gli strumenti',()=>parte(false)),voce(s.orig?'👤 Parte aperta: il mio strumento':'👤 Solo il mio strumento',()=>parte(true)),
  ...(s.orig?[voce('👤 Movimento completo: il mio strumento',()=>offriPdf(s.name,p=>pagineOriginale(s,true,p))),voce('🎼 Movimento completo: tutti (molte pagine, meglio da PC o tablet)',()=>offriPdf(s.name,p=>pagineOriginale(s,false,p)))]:[])))};
function pdfCartella(f){const l=songs.filter(s=>s.folder===f);if(!l.length)return toast('La cartella è vuota');
 const vai=()=>offriPdf(f,async p=>{const out=[];for(const[i,s]of l.entries())out.push(...await(s.xml?pagesOfXml:pagesOfImage)(s,t=>p(`Brano ${i+1} di ${l.length}: ${t}`)));return out});
 if(l.length<=10)return vai();sheet('🖨 '+f,el('p',{textContent:`Sono ${l.length} brani: il PDF sarà grande e richiede tempo.`}),crow(btn('Crea comunque',vai,'pri'),btn('Annulla',()=>cartella(f))))}
/* scaletta da concerto: i brani di una cartella uno dopo l'altro */
let C=null;SETTINGS.push('ordini');
const inOrdine=f=>{const o=(store.get('ordini',{})[f])||[],p=s=>{const i=o.indexOf(s.id);return i<0?1e6:i};return songs.filter(s=>s.folder===f).sort((a,b)=>p(a)-p(b)||a.name.localeCompare(b.name,'it'))};
function scaletta(f){const l=inOrdine(f);if(!l.length)return toast('La cartella è vuota');const muovi=(i,d)=>{const ids=l.map(s=>s.id),[x]=ids.splice(i,1);ids.splice(i+d,0,x);store.set('ordini',{...store.get('ordini',{}),[f]:ids});scaletta(f)};
 sheet('🎭 Scaletta: '+f,el('p',{className:'hint',textContent:'Riordina con le frecce. Gli spartiti interattivi suonano uno dopo l’altro; con PDF e foto vai avanti con ⏭.'}),el('div',{className:'list'},...l.map((s,i)=>el('div',{className:'ord'},el('span',{textContent:`${i+1}. ${s.name}`}),btn('▲',()=>i&&muovi(i,-1)),btn('▼',()=>i<l.length-1&&muovi(i,1))))),crow(btn('▶ Inizia il concerto',()=>{close();C={lista:l.map(s=>s.id),k:0};suonaBrano(0)},'pri')))}
const inConcerto=s=>C&&C.lista[C.k]===s.id;
function barraConcerto(){$('#conc')?.remove();if(!C)return;document.body.append(el('div',{id:'conc'},el('span',{textContent:`🎭 ${C.k+1}/${C.lista.length}`}),btn('⏮',()=>suonaBrano(C.k-1)),btn('⏭',()=>suonaBrano(C.k+1)),btn('✖',fineConcerto)))}
function fineConcerto(){clearTimeout(C?.timer);C=null;barraConcerto()}
async function suonaBrano(k){if(!C||k<0)return;clearTimeout(C.timer);if(k>=C.lista.length){fineConcerto();return toast('👏 Concerto terminato!')}C.k=k;const s=songs.find(x=>x.id===C.lista[k]);if(!s)return suonaBrano(k+1);
 if(X)xStop();if($('#reader').classList.contains('on'))$('#back').onclick();if($('#xml').classList.contains('on')){X=null;$('#xml').classList.remove('on');$('#xBox').replaceChildren()}barraConcerto();
 if(!s.xml)return openSong(s);if(s.orig&&s.sez)await loadSection(s,0);await openXml(s);if(inConcerto(s)&&X?.s===s&&X.steps){seek(0);xStart()}}
const apriSenzaConcerto=openXml;openXml=async s=>{await apriSenzaConcerto(s);const me=X;if(me?.s!==s||!inConcerto(s))return;me.noLoop=true;const fine=me.onEnd;me.onEnd=()=>{if(s.orig&&(s.sez||0)+1<origDi(s).sez.length)return fine();if(!inConcerto(s))return;const p=songs.find(x=>x.id===C.lista[C.k+1]);toast(p?'Tra poco: '+p.name:'👏 Concerto terminato!');C.timer=setTimeout(()=>suonaBrano(C.k+1),4000)}};
for(const id of['#back','#xBack'])$(id).addEventListener('click',fineConcerto);
const cartellaSenzaScaletta=cartella;cartella=f=>{cartellaSenzaScaletta(f);$('#sbody .list').prepend(btn('🎭 Scaletta concerto',()=>scaletta(f),'pri'))};
/* importazione: da file, foto o cartella intera (utile soprattutto su Android) */
const PDF_O_FOTO=x=>x.type.startsWith('image/')||/\.(pdf|jpe?g|png|webp|heic|gif|bmp)$/i.test(x.name);
function scelta(testo,attr,poi,cls='opt'){const i=el('input',{type:'file',hidden:true,multiple:true});for(const[k,v]of Object.entries(attr))i.setAttribute(k,v);i.onchange=()=>{if(!i.files.length)return;const f=[...i.files];close();poi(f)};return el('label',{className:'btn '+cls},testo,i)}
const importa=f=>$('#file').onchange({target:{files:f,value:''}});
async function importaCartella(files){const gruppi={};for(const x of files){const p=(x.webkitRelativePath||x.name).split('/');if(p.some(n=>n.startsWith('.'))||!(PDF_O_FOTO(x)||isXml(x)))continue;(gruppi[p.slice(0,-1).join(' - ')||'Importati']??=[]).push(x)}
 const l=Object.entries(gruppi);if(!l.length)return toast('Nella cartella non ci sono PDF, foto o MusicXML');const prima=folder;
 for(const[nome,g]of l){toast('Importo: '+nome);store.set('folders',[...new Set([...mieCartelle(),nome])]);folder=nome;await importa(g)}folder=l.length===1?l[0][0]:prima;draw();toast(`✅ ${l.length===1?'Cartella importata':l.length+' cartelle importate'}`)}
function importaSheet(){sheet('＋ Importa',el('div',{className:'list'},
 scelta('📄 Da file (PDF, MusicXML, backup)',{accept:'application/*,text/*,.pdf,.xml,.musicxml,.mxl,.json'},importa,'pri'),
 scelta('🖼 Foto o immagini',{accept:'image/*'},importa),
 scelta('📁 Cartella intera',{webkitdirectory:''},importaCartella),
 scelta('🗂 Qualsiasi file',{},importa)),
 el('p',{className:'hint',textContent:'Cartella: crea in app una cartella con lo stesso nome (una per ogni sottocartella). Le foto della stessa cartella diventano un unico spartito a più pagine. Se il telefono non permette di scegliere cartelle, usa «Da file» e seleziona più file.'}))}
{const vecchio=$('#file').parentElement,input=$('#file'),b=btn('＋ Importa',importaSheet,'pri');b.id='bImp';input.hidden=true;vecchio.replaceWith(b,input)}
