const $=s=>document.querySelector(s),PN={A:'Alta',M:'Media',B:'Baja'},esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const OB=[['rec','Recomendaciones'],['herr','Herramientas necesarias'],['mat','Materiales pendientes'],['pers','Personal requerido'],['seg','Consideraciones de seguridad'],['dif','Dificultades encontradas'],['otros','Comentarios adicionales']];
let F=[],META={};
function toast(t,e){const d=document.createElement('div');d.textContent=t;if(e)d.className='e';$('#toast').append(d);setTimeout(()=>d.remove(),4200)}
function ask(m){return new Promise(r=>{$('#cm').textContent=m;$('#cf').classList.add('on');const f=v=>{$('#cf').classList.remove('on');r(v)};$('#cy').onclick=()=>f(true);$('#cn').onclick=()=>f(false)})}
const DOCX='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
async function init(){ghBind();try{F=await all('fichas');(await all('meta')).forEach(m=>META[m.k]=m.v)}catch(e){toast('No se pudo leer el repositorio: '+e.message,1)}render()}
const sortF=(a,b)=>a.n-b.n;
function match(f,q){q=q.toLowerCase();return !q||[f.n,'ficha '+f.n,f.titulo,f.tipo,f.archivo,PN[f.prio]||'',f.comp,f.id].join(' ').toLowerCase().includes(q)}
function vis(f){const t=$('#flt').value;if(!match(f,$('#q').value))return false;if(t==='all')return true;if(t==='E')return !f.aprobada||!f.prio;if(t==='U')return f.pendAct;return f.prio===t}
function render(){
 F.sort(sortF);const c={A:0,M:0,B:0};F.forEach(f=>f.prio&&c[f.prio]++);const n=F.length;$('#tot').textContent=n;
 ['A','M','B'].forEach(k=>{$('#n'+k).textContent=c[k];$('#p'+k).textContent=(n?(c[k]/n*100).toFixed(1):0)+'% del total'});
 $('#iR').textContent=n;$('#iC').textContent=F.filter(f=>f.aprobada).length;$('#iE').textContent=F.filter(f=>!f.aprobada||!f.prio).length;$('#iL').textContent=F.filter(f=>!f.archivo).length;$('#iU').textContent=F.filter(f=>f.pendAct).length;
 const v=F.filter(vis);$('#cnt').textContent=v.length+' de '+n+' fichas visibles';
 ['A','M','B','N'].forEach(k=>{const l=v.filter(f=>(f.prio||'N')===k);$('#L'+k).innerHTML=l.map(card).join('')||(k==='N'?'':'<p style="color:var(--mu)">Sin fichas en esta vista.</p>')});
 $('#LNsec').style.display=F.some(f=>!f.prio)?'block':'none';
 $('#selU').innerHTML=F.map(f=>`<option value="${esc(f.id)}">Ficha ${String(f.n).padStart(2,'0')} · ${esc(f.titulo)} (${esc(f.archivo)})</option>`).join('');
 $('#og').innerHTML=[['A','Prioridad alta'],['M','Prioridad media'],['B','Prioridad baja']].map(([k,t])=>`<div class="card"><b>${t}</b><textarea rows="4" data-og="${k}" placeholder="Observaciones generales de esta categoría">${esc(META['og'+k]||'')}</textarea></div>`).join('');
}
const cd=f=>`<div class="f ${f.prio||'N'}" data-id="${esc(f.id)}"><div><span class="ch ${f.prio||'N'}">${f.prio?'Prioridad '+PN[f.prio]:'Evaluación manual'}</span><span class="ch p">${f.aprobada?'Aprobada'+(f.aprobadaPor?' · '+esc(f.aprobadaPor):''):'Propuesta'}</span></div>
<h3>Ficha ${String(f.n).padStart(2,'0')} · ${esc(f.titulo)}</h3><small>Tipo: ${esc(f.tipo)} · Complejidad: ${esc(f.comp||'—')}${f.pendAct?' · Pend. actualizar':''}</small>
<div>${esc(f.desc)}</div><div class="ob">${esc(f.motivo||'Sin análisis: requiere evaluación manual.')}</div><small>📄 ${esc(f.archivo)}</small></div>`;
const card=cd;
async function dlBlob(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function modal(id){const f=F.find(x=>x.id===id);if(!f)return;
 $('#mb').innerHTML=`<button class="x" id="mx">✕</button><h2>Ficha ${String(f.n).padStart(2,'0')} · ${esc(f.titulo)} <span class="ch ${f.prio||'N'}">${f.prio?PN[f.prio]:'Evaluación manual'}</span></h2>
<p style="color:var(--mu);margin:0 0 8px">${esc(f.desc)}${f.asig?' · '+esc(f.asig):''}</p>
<div class="gr"><div><label>Título de la actividad</label><input id="eT" value="${esc(f.titulo)}"></div><div><label>Prioridad (propuesta o aprobada)</label><select id="eP"><option value="">Requiere evaluación manual</option>${['A','M','B'].map(k=>`<option value="${k}" ${f.prio===k?'selected':''}>${PN[k]}</option>`).join('')}</select></div>
<div><label>Complejidad</label><select id="eC">${['Alta','Media','Baja'].map(k=>`<option ${f.comp===k?'selected':''}>${k}</option>`).join('')}</select></div><div><label>Nombre del archivo</label><input id="eN" value="${esc(f.archivo)}"></div></div>
<label><input type="checkbox" id="eA" ${f.aprobada?'checked':''} style="width:auto"> Clasificación aprobada por una persona</label>
<div id="nmw" style="display:${f.aprobada?'block':'none'};margin:6px 0;max-width:380px"><label>Nombre de la persona que aprueba o actualiza</label><input id="eNm" value="${esc((f.aprobada&&f.aprobadaPor)||localStorage.who||f.actualizadoPor||'')}" placeholder="Nombre y apellido"></div>
<label><input type="checkbox" id="eU" ${f.pendAct?'checked':''} style="width:auto"> Marcar como pendiente de actualización</label>
<p style="margin:8px 0 4px"><b>Análisis propuesto:</b> ${esc(f.motivo)}</p>
<details open><summary><b>Vista previa del contenido</b></summary><pre>${esc(f.texto)}</pre></details>
<h3 style="margin-bottom:0">Observaciones y comentarios</h3><div class="gr">${OB.map(([k,t])=>`<div><label>${t}</label><textarea rows="2" data-o="${k}">${esc(f.obs[k]||'')}</textarea></div>`).join('')}</div>
<p style="color:var(--mu);font-size:13px">Última actualización: ${f.updated?new Date(f.updated).toLocaleString('es-PE'):'sin cambios registrados'}${f.actualizadoPor?' · por '+esc(f.actualizadoPor):''}${f.aprobadaPor?'<br>Aprobada por <b>'+esc(f.aprobadaPor)+'</b> el '+new Date(f.aprobadaFecha).toLocaleDateString('es-PE'):''}</p>
<details><summary>Historial de cambios (${f.hist.length})</summary>${f.hist.map(h=>`<div style="font-size:13px;color:var(--mu)">${new Date(h.t).toLocaleString('es-PE')} — ${esc(h.a)}${h.p?' · '+esc(h.p):''}</div>`).join('')||'<small>Sin cambios registrados</small>'}</details>
<div class="act"><button id="bS">Guardar cambios</button><button id="bR" class="s">Actualizar (subir nueva versión)</button><button id="bD" class="g">Descargar</button><input type="file" id="bF" accept=".pdf,.docx" hidden></div>`;
 $('#mo').classList.add('on');$('#mx').onclick=()=>$('#mo').classList.remove('on');
 $('#eA').onchange=e=>{$('#nmw').style.display=e.target.checked?'block':'none';if(e.target.checked)$('#eNm').focus()};
 $('#bS').onclick=async()=>{const n=$('#eN').value.trim();if(!n||!/\.(pdf|docx)$/i.test(n))return toast('El nombre debe terminar en .pdf o .docx',1);
  if(F.some(x=>x.id!==f.id&&x.archivo===n))return toast('Ya existe otro archivo con ese nombre',1);
  const who=$('#eNm').value.trim();if($('#eA').checked&&$('#eP').value&&!who){$('#nmw').style.display='block';$('#eNm').focus();return toast('Escribe el nombre de la persona que aprueba la ficha',1)}
  if(n!==f.archivo){const fl=await get('files',f.id);fl.name=n;await put('files',fl);f.hist.push({t:Date.now(),a:'Renombrado '+f.archivo+' → '+n,p:who});f.archivo=n}
  const was=f.aprobada?f.aprobadaPor:null;f.titulo=$('#eT').value.trim()||f.titulo;f.prio=$('#eP').value||null;f.comp=$('#eC').value;f.aprobada=$('#eA').checked&&!!f.prio;f.pendAct=$('#eU').checked;
  if(f.aprobada){if(was!==who){f.hist.push({t:Date.now(),a:'Clasificación aprobada',p:who});f.aprobadaFecha=Date.now()}f.aprobadaPor=who}else{if(was)f.hist.push({t:Date.now(),a:'Aprobación retirada',p:who});f.aprobadaPor=null;f.aprobadaFecha=null}
  if(who)f.actualizadoPor=who;
  document.querySelectorAll('[data-o]').forEach(t=>f.obs[t.dataset.o]=t.value);f.updated=Date.now();await put('fichas',f);render();toast('Cambios guardados');$('#mo').classList.remove('on')};
 $('#bD').onclick=async()=>{const fl=await get('files',f.id);dlBlob(fl.name,fl.blob)};
 $('#bR').onclick=()=>{if(!$('#eNm').value.trim()){$('#nmw').style.display='block';$('#eNm').focus();return toast('Escribe tu nombre para registrar quién actualiza la ficha',1)}$('#bF').click()};
 $('#bF').onchange=async e=>{const file=e.target.files[0];if(!file)return;if(!/\.(pdf|docx)$/i.test(file.name))return toast('Solo PDF o DOCX',1);
  if(!await ask('¿Reemplazar el archivo de la Ficha '+String(f.n).padStart(2,'0')+' por «'+file.name+'»? El identificador se conserva.'))return;
  $('#sp').classList.add('on');const t=await readText(file);$('#sp').classList.remove('on');
  const ext=file.name.split('.').pop(),nm=$('#eN').value.trim()!==f.archivo?$('#eN').value.trim():f.archivo.replace(/\.\w+$/,'')+'_Actualizada.'+ext;
  await put('files',{id:f.id,name:nm,blob:file});const who=$('#eNm').value.trim();f.hist.push({t:Date.now(),a:'Reemplazado '+f.archivo+' por '+file.name,p:who});f.actualizadoPor=who;f.archivo=nm;if(t)f.texto=t;f.updated=Date.now();f.pendAct=false;await put('fichas',f);render();toast('Archivo reemplazado sin duplicar la ficha');modal(f.id)};
}
async function readText(file){try{if(/\.docx$/i.test(file.name)){const z=await JSZip.loadAsync(file),x=await z.file('word/document.xml').async('string');return x.replace(/<\/w:p>/g,'\n').replace(/<w:tab\/>/g,' ').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\n{2,}/g,'\n').trim()}
 pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';const p=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;let o='';for(let i=1;i<=p.numPages;i++){const c=await(await p.getPage(i)).getTextContent();o+=c.items.map(t=>t.str+(t.hasEOL?'\n':' ')).join('')+'\n'}return o.trim()}catch(e){return ''}}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\.(pdf|docx)$/,'').replace(/[^a-z0-9]+/g,' ').trim();
function analyze(t){if(!t||t.length<200)return null;const L=t.split('\n').map(s=>s.trim()).filter(Boolean),title=L[0].split('|')[0].trim();
 const fr=(t.match(/Cada:\s*([^\n|]+)/)||[])[1],vol=+((t.match(/mínimo de voluntarios:\s*(\d+)/i)||[])[1]||0),as=(t.match(/Esta ficha se asignará[^\n]*/)||[])[0],ar=/arnés/i.test((t.match(/Equipo de protección[^\n]*/)||[''])[0]),st=L.filter(l=>l.length>60).length,hl=((t.match(/Herramientas y materiales[^\n]*/)||[''])[0]).length;
 if(!vol||!st)return null;const pt=(as?3:0)+(ar?2:0)+(st>=40?1:0)+(hl>=450?1:0),comp=pt>=4?'Alta':pt>=2?'Media':'Baja';
 return{title,freq:fr&&fr.trim(),vol,asig:as,arnes:ar,st,comp,prio:pt>=4?'A':pt>=2?'M':'B',why:[as||'sin asignación restringida',ar?'EPP con arnés':'sin arnés en EPP',st+' párrafos de procedimiento'].join(' · ')}}
async function handle(files){const R=$('#res');$('#sp').classList.add('on');
 for(const file of files){if(!/\.(pdf|docx)$/i.test(file.name)){toast(file.name+': formato no válido (solo PDF o DOCX)',1);continue}
  const t=await readText(file),a=analyze(t),k=norm(a?a.title:file.name),ex=F.find(f=>norm(f.titulo)===k||norm(f.archivo)===norm(file.name)||norm(f.id)===norm(file.name)),el=document.createElement('div');el.className='card';
  el.innerHTML=`<div style="flex:1 1 300px"><b>${esc(file.name)}</b><br>${a?`Título detectado: ${esc(a.title)} · Frecuencia: ${esc(a.freq||'—')} · Mín. voluntarios: ${a.vol}<br>Propuesta: <span class="ch ${a.prio}">Prioridad ${PN[a.prio]}</span> Complejidad ${a.comp}<br><small>${esc(a.why)}</small>`:'<span class="ch N">DOCUMENTO PENDIENTE DE EVALUACIÓN MANUAL</span>'}${ex?`<br><b style="color:var(--tg)">Duplicado: coincide con la Ficha ${String(ex.n).padStart(2,'0')} (${esc(ex.titulo)})</b>`:''}</div><div class="act" style="margin:0"></div>`;
  const ac=el.querySelector('.act');
  if(ex){const b=document.createElement('button');b.className='o';b.textContent='Actualizar ficha existente';b.onclick=async()=>{const w=$('#ldr').value.trim();if(!w)return toast('Escribe tu nombre arriba para registrar quién actualiza',1);if(!await ask('¿Reemplazar el archivo de la Ficha '+ex.n+' con esta versión?'))return;ex.actualizadoPor=w;const ext=file.name.split('.').pop();await put('files',{id:ex.id,name:file.name,blob:file});ex.hist.push({t:Date.now(),a:'Reemplazado desde carga: '+file.name,p:w});ex.archivo=file.name;if(t)ex.texto=t;ex.updated=Date.now();await put('fichas',ex);render();el.remove();toast('Ficha actualizada sin duplicados')};ac.append(b)}
  else{const b=document.createElement('button');b.textContent='Registrar como nueva ficha';b.onclick=async()=>{const w=$('#ldr').value.trim();if(!w)return toast('Escribe tu nombre arriba para registrar quién carga la ficha',1);const n=Math.max(0,...F.map(f=>f.n))+1,id='NUEVA-'+n+'-'+Date.now();const f={id,n,titulo:a?a.title:file.name.replace(/\.\w+$/,''),tipo:'Cargada manualmente',freq:a&&a.freq,asig:a&&a.asig||'',vol:a?a.vol:0,pasos:a?a.st:0,desc:a?`Cada ${a.freq||'—'} · mín. ${a.vol} voluntarios · ~${a.st} párrafos`:'Contenido no identificado automáticamente',texto:t||'(No se pudo extraer texto del documento)',prio:a?a.prio:null,comp:a?a.comp:'Media',motivo:a?a.why:'Documento pendiente de evaluación manual.',archivo:file.name,aprobada:false,pendAct:false,updated:Date.now(),actualizadoPor:w,hist:[{t:Date.now(),a:'Registrada desde carga',p:w}],obs:{}};await put('fichas',f);await put('files',{id,name:file.name,blob:file});F.push(f);render();el.remove();toast('Documento registrado (propuesta pendiente de revisión)')};ac.append(b)}
  const c=document.createElement('button');c.className='g';c.textContent='Descartar';c.onclick=()=>el.remove();ac.append(c);R.append(el)}
 $('#sp').classList.remove('on')}
async function zip(k){const l=F.filter(f=>k==='all'||f.prio===k);if(!l.length)return toast('No hay fichas en esa selección',1);$('#sp').classList.add('on');const z=new JSZip();for(const f of l){const fl=await get('files',f.id);if(fl)z.file(fl.name,fl.blob)}
 dlBlob('fichas_'+(k==='all'?'todas':'prioridad_'+PN[k].toLowerCase())+'.zip',await z.generateAsync({type:'blob'}));$('#sp').classList.remove('on');toast('ZIP generado con '+l.length+' fichas')}
function report(){try{const{jsPDF}=window.jspdf,d=new jsPDF(),W=210;let y=0;const hd=()=>{d.setFillColor(4,37,85);d.rect(0,0,W,24,'F');d.setTextColor(255);d.setFontSize(15);d.text('GESTIÓN DE FICHAS DE MANTENIMIENTO',12,15);y=34;d.setTextColor(4,37,85)};hd();
 const c={A:0,M:0,B:0};F.forEach(f=>f.prio&&c[f.prio]++);d.setFontSize(10);d.text('Generado: '+new Date().toLocaleString('es-PE')+' · Total de fichas: '+F.length,12,y);y+=6;d.text('Prioridad alta: '+c.A+' · media: '+c.M+' · baja: '+c.B,12,y);y+=8;
 [['A','Alta',[255,88,0]],['M','Media',[2,106,235]],['B','Baja',[233,237,240]]].forEach(([k,t,col])=>{F.filter(f=>f.prio===k).forEach(f=>{if(y>275){d.addPage();hd()}d.setFillColor(...col);d.rect(12,y-3.5,3,5,'F');d.setFont(undefined,'bold');d.text(`${String(f.n).padStart(2,'0')}. ${f.titulo} — ${t} · Complej. ${f.comp} · ${f.aprobada?'Aprobada por '+(f.aprobadaPor||'—'):'Propuesta'}`,18,y);y+=5;d.setFont(undefined,'normal');const o=Object.values(f.obs||{}).filter(Boolean).join(' / ');d.splitTextToSize(f.motivo+(o?' | Obs.: '+o:''),175).slice(0,3).forEach(s=>{d.text(s,18,y);y+=4.2});y+=2})});
 F.filter(f=>!f.prio).forEach(f=>{d.text(`${f.n}. ${f.titulo} — Evaluación manual`,18,y);y+=5});
 y+=4;['A','M','B'].forEach(k=>{if(META['og'+k]){if(y>260){d.addPage();hd()}d.setFont(undefined,'bold');d.text('Observaciones generales — prioridad '+PN[k],12,y);y+=5;d.setFont(undefined,'normal');d.splitTextToSize(META['og'+k],180).forEach(s=>{if(y>285){d.addPage();hd()}d.text(s,12,y);y+=4.2});y+=3}});
 dlBlob('reporte_general_fichas.pdf',d.output('blob'));toast('Reporte generado')}catch(e){toast('No se pudo generar el reporte (librería no disponible)',1)}}
document.addEventListener('click',e=>{const c=e.target.closest('.f');if(c)return modal(c.dataset.id);const k=e.target.closest('.k');if(k){$('#flt').value=k.dataset.f;render();$('#fichas').scrollIntoView()}const z=e.target.closest('[data-z]');if(z)zip(z.dataset.z)});
document.addEventListener('change',async e=>{if(e.target.dataset.og){META['og'+e.target.dataset.og]=e.target.value;await put('meta',{k:'og'+e.target.dataset.og,v:e.target.value});toast('Observaciones guardadas')}});
$('#q').oninput=$('#flt').onchange=render;$('#rep').onclick=report;$('#goU').onclick=()=>modal($('#selU').value);
$('#pick').onclick=()=>$('#fi').click();$('#fi').onchange=e=>{handle([...e.target.files]);e.target.value=''};
const dz=$('#dz');['dragover','dragenter'].forEach(v=>dz.addEventListener(v,e=>{e.preventDefault();dz.classList.add('on')}));['dragleave','drop'].forEach(v=>dz.addEventListener(v,e=>{e.preventDefault();dz.classList.remove('on')}));dz.addEventListener('drop',e=>handle([...e.dataTransfer.files]));
init();
