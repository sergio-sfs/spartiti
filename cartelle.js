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
