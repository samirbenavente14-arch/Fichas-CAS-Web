/* Capa de almacenamiento en GitHub: lee y escribe data/ y fichas/ del repositorio mediante la API de contenidos. */
const CFG=Object.assign({owner:location.hostname.split('.')[0],repo:location.pathname.split('/')[1]||'',branch:'main'},Object.fromEntries(Object.entries(window.CFG||{}).filter(([,v])=>v)));
const API='https://api.github.com/repos/'+CFG.owner+'/'+CFG.repo+'/contents/',FP='data/fichas.json',MP='data/meta.json';
const tok=()=>localStorage.getItem('gh_token')||'',enc=p=>p.split('/').map(encodeURIComponent).join('/');
const who=()=>((document.querySelector('#eNm')||{}).value||(document.querySelector('#ldr')||{}).value||localStorage.who||'').trim()||'sin nombre';
const GH=(raw)=>{const h={Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json'};if(tok())h.Authorization='Bearer '+tok();return h};
async function ghGet(p,raw){const r=await fetch(API+enc(p)+'?ref='+CFG.branch+'&t='+Date.now(),{headers:GH(raw),cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw new Error('GitHub '+r.status+(r.status===403?' (límite de consultas o sin permiso)':''));return r}
async function ghJson(p){const r=await ghGet(p);if(!r)return null;const j=await r.json();const t=j.content?decodeURIComponent(escape(atob(j.content.replace(/\n/g,'')))):await(await ghGet(p,1)).text();return{sha:j.sha,data:JSON.parse(t)}}
async function ghPut(p,content,message,sha){const r=await fetch(API+enc(p),{method:'PUT',headers:{...GH(),'Content-Type':'application/json'},body:JSON.stringify({message,content,branch:CFG.branch,sha})});if(r.status===409||r.status===422)throw Object.assign(new Error('conflicto'),{conflict:true});if(!r.ok)throw new Error('GitHub '+r.status+(r.status===401||r.status===403?': revisa tu token y que tengas permiso de escritura':''));return r.json()}
const needTok=()=>{if(!tok())throw new Error('Para guardar cambios conecta tu token en la sección «Conexión con GitHub».')};
async function mutate(p,fn,msg,empty){needTok();for(let i=0;i<4;i++){const c=await ghJson(p),nd=fn(c?c.data:empty);try{await ghPut(p,btoa(unescape(encodeURIComponent(JSON.stringify(nd)))),msg,c&&c.sha);return nd}catch(e){if(!e.conflict||i===3)throw e}}}
const b2s=b=>new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result.split(',')[1]);fr.readAsDataURL(b)});
async function putFile(o){needTok();const old=(F.find(x=>x.id===o.id)||{}).archivo,b=await b2s(o.blob),p='fichas/'+o.name;
 for(let i=0;i<3;i++){const c=await ghGet(p),sha=c?(await c.json()).sha:undefined;try{await ghPut(p,b,'Archivo '+o.name+': subido por '+who(),sha);break}catch(e){if(!e.conflict||i===2)throw e}}
 if(old&&old!==o.name){const c=await ghGet('fichas/'+old);if(c){const sha=(await c.json()).sha;await fetch(API+enc('fichas/'+old),{method:'DELETE',headers:{...GH(),'Content-Type':'application/json'},body:JSON.stringify({message:'Archivo '+old+': renombrado a '+o.name+' por '+who(),sha,branch:CFG.branch})})}}}
async function all(s){if(s==='fichas'){const j=await ghJson(FP);return j?j.data:[]}const j=await ghJson(MP);return Object.entries(j?j.data:{}).map(([k,v])=>({k,v}))}
async function get(s,id){const f=F.find(x=>x.id===id);if(!f)return;const r=await ghGet('fichas/'+f.archivo,1);if(!r)throw new Error('No se encontró el archivo en el repositorio');return{id,name:f.archivo,blob:await r.blob()}}
async function put(s,o){if(s==='fichas')await mutate(FP,a=>{const i=a.findIndex(x=>x.id===o.id);i<0?a.push(o):a[i]=o;return a},'Ficha '+String(o.n).padStart(2,'0')+' · '+o.titulo+': cambios de '+who(),[]);
 else if(s==='meta')await mutate(MP,m=>({...m,[o.k]:o.v}),'Observaciones generales editadas por '+who(),{});else await putFile(o)}
async function sync(){F=await all('fichas');(await all('meta')).forEach(m=>META[m.k]=m.v);render()}
function ghUI(){$('#ghS').textContent=tok()?'✔ Conectado: los cambios se guardan en '+CFG.owner+'/'+CFG.repo+' (cada uno queda como commit).':'Modo solo lectura: agrega tu token para guardar cambios.';$('#ghW').value=localStorage.who||'';$('#ldr').value=localStorage.who||''}
function ghBind(){ghUI();$('#ghSave').onclick=()=>{const t=$('#ghT').value.trim();if(t)localStorage.setItem('gh_token',t);localStorage.who=$('#ghW').value.trim();$('#ghT').value='';ghUI();toast('Conexión guardada en este navegador')};
 $('#ghOut').onclick=()=>{localStorage.removeItem('gh_token');ghUI();toast('Token eliminado de este navegador')};
 $('#ghSync').onclick=async()=>{try{await sync();toast('Datos sincronizados')}catch(e){toast(e.message,1)}};
 setInterval(()=>{if(!document.hidden&&!$('#mo').classList.contains('on')&&!$('#cf').classList.contains('on'))sync().catch(()=>{})},120000)}
window.addEventListener('unhandledrejection',e=>toast(e.reason&&e.reason.message||'Error',1));
