"use strict";
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], C=vitrineCampanhas;
const icons={
 lock:'<rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M7.5 10V7a4.5 4.5 0 019 0v3M12 14v3"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18M8 15h2m4 0h2"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m4 18 5-5 3 3 5-6 4 4"/>',
 shirt:'<path d="m8 3-6 3.5 2.6 5.1L7 10.3V21h10V10.3l2.4 1.3L22 6.5 16 3a4 4 0 0 1-8 0Z"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 19h2"/>',
 pc:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-4 0h8"/>',
 upload:'<path d="M12 16V3M7 8l5-5 5 5M4 15v5h16v-5"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
 up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',close:'<path d="m6 6 12 12m0-12L6 18"/>'
};
const ico=k=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`;
all('[data-icon]').forEach(e=>e.innerHTML=ico(e.dataset.icon));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const sheet=$('#sheet'),large=$('#large'),frame=$('#frame'),fields=['title','button','phrase','x','y','full','collection'];
let options;
let cfg, rev=0, edit, offset=0, dirty=false, busy=false, feedbackTimer, latest, device=innerWidth<830?'mobile':'pc';
const now=()=>Date.now()+offset;
const displayDate=t=>new Date(t).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const fieldDate=t=>t?new Date(t-10800000).toISOString().slice(0,16):'';
const toTime=s=>s?Date.parse(s+'-03:00'):null;
const periodText=j=>displayDate(j.from)+' até '+displayDate(j.to);
const makeEdit=banner=>({id:'',timed:false,from:null,to:null,banner:structuredClone(banner)});
const defaultEdit=()=>makeEdit(cfg.base);
const asJob=j=>({...structuredClone(j),timed:true});
const currentEdit=()=>C.selected(cfg,now())?asJob(C.selected(cfg,now())):defaultEdit();
function msg(text,bad=false){
 clearTimeout(feedbackTimer);$('#feedback').hidden=false;$('#feedback').classList.toggle('bad',bad);
 $('#feedback').textContent=text;
 feedbackTimer=setTimeout(()=>$('#feedback').hidden=true,bad?9000:4100);
}
function status(s){$('#status').textContent=s}
function dialog(title,html,wide=false){
 sheet.classList.toggle('wide',wide);
 sheet.innerHTML=`<div class="dialoghead row"><h2 id="dialog-title">${esc(title)}</h2><button data-close class="enlarge" aria-label="Fechar">${ico('close')}</button></div>${html}`;
 if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0;
 sheet.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>sheet.close());
}
function ask(title,body,action,fn){
 dialog(title,`<p>${esc(body)}</p><div class="actions"><button data-close class="soft">Cancelar</button><button id="confirm" class="apply">${esc(action)}</button></div>`);
 $('#confirm').onclick=()=>{sheet.close();fn()};
}
function setBusy(on){
 busy=on;
 for(const selector of ['#workspace','.shortcuts','.savebar'])$(selector).inert=on;
}
async function api(path,opts){
 const r=await fetch(path,{cache:'no-store',...opts});
 const d=await r.json().catch(()=>null);
 if(!r.ok||!d)throw Error(d?.error||'Não foi possível acessar a prévia. Verifique a conexão e tente de novo.');
 if(d.time)offset=d.time-Date.now();
 return d;
}
async function commit(next,after){
 if(busy)return;
 setBusy(true);status('Salvando…');
 try{
  next.jobs=next.jobs.filter(j=>j.to>now()).sort((a,b)=>a.from-b.from);
  const data=await api('/api/admin/destaque',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({rev,config:next})});
  cfg=next;rev=data.rev;dirty=false;after();refresh();
 }catch(e){status('Não foi salvo');msg(e.message,true)}
 finally{setBusy(false)}
}
function size(box){
 const holder=box.parentElement,full=box.id==='bigscreen',width=device==='pc'?1366:390;
 const padding=parseFloat(getComputedStyle(holder).paddingLeft)*2;
 const maxWidth=holder.clientWidth-padding;
 if(maxWidth<1)return;
 const scale=Math.min(1,maxWidth/width,device==='mobile'&&!full?Math.min(650,Math.max(430,innerHeight-335))/844:1);
 const height=full?(holder.clientHeight-padding)/scale:device==='pc'?1050:844;
 box.style.width=(width*scale)+'px';box.style.height=(height*scale)+'px';
 const f=box.querySelector('iframe');if(!f)return;
 f.style.cssText=`width:${width}px;height:${Math.floor(height)}px;transform:scale(${scale})`;
}
function resize(){
 size($('#screen'));
 if(large.open)size($('#bigscreen'));
}
function send(f=frame){
 if(edit&&f?.contentWindow)f.contentWindow.postMessage({type:'ob-capa',banner:edit.banner},location.origin);
}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.data?.type!=='ob-pronta')return;
 for(const f of all('iframe'))if(e.source===f.contentWindow)send(f);
});
frame.onload=()=>send(frame);
function selectDevice(d){
 device=d;
 all('[data-device]').forEach(b=>b.setAttribute('aria-pressed',String(d===b.dataset.device)));resize();
}
all('[data-device]').forEach(el=>el.onclick=()=>selectDevice(el.dataset.device));
all('[data-expand]').forEach(b=>b.onclick=()=>{
 const f=document.createElement('iframe');f.title='Teste de navegação';f.src='/?preview=1&rascunho=1';
 f.onload=()=>send(f);$('#bigscreen').replaceChildren(f);large.showModal();resize();
});
$('[data-close-view]').onclick=()=>large.close();
large.onclose=()=>$('#bigscreen').replaceChildren();
new ResizeObserver(resize).observe($('.stage'));
window.addEventListener('resize',resize);
function tab(id){
 all('[data-tab]').forEach(el=>{const on=el.dataset.tab===id;el.setAttribute('aria-pressed',String(on));$('#'+el.dataset.tab).hidden=!on});
 resize();
}
all('[data-tab]').forEach(el=>el.onclick=()=>tab(el.dataset.tab));
function validation(){
 if(!edit.timed)return '';
 if(!edit.from||!edit.to)return 'Informe o início e o fim da campanha.';
 if(edit.from>=edit.to)return 'O fim precisa ser depois do início.';
 if(edit.to<=now())return 'O período já terminou. Escolha uma data futura para o fim.';
 if(edit.to>4102444800000)return 'Escolha uma data até 2099.';
 const clash=cfg.jobs.find(j=>j.to>now()&&j.id!==edit.id&&edit.from<j.to&&edit.to>j.from);
 if(clash)return 'Já existe uma campanha nesse período. '+C.name(clash.banner.collection)+' de '+periodText(clash)+'. Escolha outro horário.';
 if(!edit.id&&cfg.jobs.filter(j=>j.to>now()).length>=60)return 'Você já tem 60 campanhas. Remova uma da agenda para continuar.';
 return '';
}
function refresh(){
 const current=C.selected(cfg,now()),active=current?.banner||cfg.base;
 $('#active').innerHTML=`<span>Em exibição <strong>${esc(C.name(active.collection))}</strong> ${current?'até '+displayDate(current.to):'· Padrão'}</span>`;
 const upcoming=cfg.jobs.filter(j=>j.to>now());
 $('#upcoming').innerHTML=upcoming.length?upcoming.map(j=>`<div><b>${esc(C.name(j.banner.collection))}</b><p class="hint">${periodText(j)}</p></div>`).join(''):'<p class="hint">Nenhuma campanha agendada.</p>';
 if(!edit)return;
 const issue=validation();
 $('#periodbox').hidden=!edit.timed;
 $('#datehint').classList.toggle('invalid',!!issue);
 const following=cfg.jobs.find(j=>j.id!==edit.id&&j.from===edit.to);
 $('#datehint').textContent=issue||(edit.from<=now()?'Começa assim que você confirmar. ':'')+(following?'Na sequência entra '+C.name(following.banner.collection)+'.':'Depois volta a coleção '+C.name(cfg.base.collection)+'.');
 $('#apply').textContent=edit.timed?(edit.id?'Atualizar agenda':'Agendar'):'Publicar na loja';
 $('#editing').textContent='Editando · '+C.name(edit.banner.collection);
}
function preview(){
 const b=edit.banner;
 $('#full').checked=b.full;
 $('#position').hidden=b.full;$('#phraselabel').hidden=b.full;
 $('#titlelabel').textContent=b.full?'Descrição do banner':'Título';
 $('#buttonlabel').textContent=b.full?'Nome acessível do link':'Texto do botão';
 $('#destination').textContent=(b.full?'O banner':'O botão')+' abre a coleção '+C.name(b.collection)+'.';
 $('#description').textContent=C.name(b.collection)+' · '+(edit.timed?'Com período':'Como padrão');
 const path=C.image(b.image);if($('#thumb').getAttribute('src')!==path)$('#thumb').src=path;
 $('#thumb').style.objectPosition=b.x+'% '+b.y+'%';
 send();refresh();
}
function changed(){
 dirty=true;status('Alterações não salvas');preview();
}
function slots(){
 $('#slots').innerHTML=edit.banner.products.map((id,i)=>{
   const p=C.product(id);
   return `<div class="slot row"><span>${i+1}</span><img src="${C.image(id)}" alt=""><div><b>${esc(p.name)}</b>
   <button data-pick="${i}" class="link" aria-label="Trocar camiseta ${i+1}">Trocar</button></div>
   <div class="moves"><button data-from="${i}" data-to="${i-1}" aria-label="Subir camiseta ${i+1}" ${i===0?'disabled':''}>${ico('up')}</button>
   <button data-from="${i}" data-to="${i+1}" aria-label="Descer camiseta ${i+1}" ${i===edit.banner.products.length-1?'disabled':''}>${ico('down')}</button></div></div>`;
 }).join('');
 $('#suggest').textContent='Usar quatro de '+C.name(edit.banner.collection);
 all('[data-pick]').forEach(el=>el.onclick=()=>pick(+el.dataset.pick));
 all('[data-from]').forEach(el=>el.onclick=()=>{
  const a=+el.dataset.from,b=+el.dataset.to,ids=edit.banner.products;
  [ids[a],ids[b]]=[ids[b],ids[a]];slots();changed();$('[data-pick="'+b+'"]').focus({preventScroll:true});
 });
}
$('#suggest').onclick=()=>{edit.banner.products=C.suggest(edit.banner.collection).products;slots();changed()};
function fill(){
 for(const key of fields)if(key!=='full')$('#'+key).value=edit.banner[key];
 $('#start').value=fieldDate(edit.from);$('#end').value=fieldDate(edit.to);
 $('#period').checked=edit.timed;$('#always').checked=!edit.timed;
 slots();preview();
}
function openEdit(data,message,unsaved=false){
 latest=data===cfg.draft?JSON.stringify(data):null;edit=structuredClone(data);
 edit.banner.products=[...new Set([...edit.banner.products,...C.original().products])].slice(0,4);
 dirty=unsaved;fill();tab('banner');status(message);$('#position').open=false;scrollTo(0,0);
}
function replaceEdit(data,text,unsaved=false){
 const go=()=>openEdit(data,text,unsaved);
 if(dirty)ask('Sair da edição?', 'As alterações que você ainda não salvou serão perdidas.', 'Continuar',go);
 else go();
}
$('#collection').onchange=e=>{
 const b=edit.banner, prev=C.suggest(b.collection),next=C.suggest(e.target.value);
 const keepImage=b.full||typeof b.image==='string'&&b.image!=='sereios';
 if(!keepImage){b.image=next.image;b.x=next.x;b.y=next.y}
 if(prev.title===b.title||!b.title.trim())b.title=next.title;
 b.collection=next.collection;fill();changed();msg('O banner agora abre '+C.name(b.collection)+'. As quatro camisetas continuam iguais.');
};
for(const key of ['title','button','phrase','x','y','full']){
 $('#'+key).oninput=e=>{
  edit.banner[key]=key==='full'?e.target.checked:['x','y'].includes(key)?+e.target.value:e.target.value;changed();
 };
}
for(const input of [$('#period'),$('#always')])input.onchange=()=>{
 edit.timed=$('#period').checked;changed();
};
$('#start').oninput=e=>{edit.from=toTime(e.target.value);changed()};
$('#end').oninput=e=>{edit.to=toTime(e.target.value);changed()};
function pick(slot){
 const img=slot===-1;
 dialog(img?'Escolher cena':'Trocar camiseta '+(slot+1),`<div class="searchtools"><input id="query" type="search" placeholder="Buscar por nome" aria-label="Buscar por nome"><select id="filter" aria-label="Filtrar coleção">${options}</select></div><div class="picker"></div>`,true);
 const filter=$('#filter'),query=$('#query');
 if(img)filter.value=edit.banner.collection;
 function list(){
  const c=filter.value,q=norm(query.value);
  const pool=C.collectionItems(c).filter(p=>(!img||p.look)&&norm(p.name).includes(q));
  if(img&&(!c||c===C.original().collection)&&norm('Banner Sereios').includes(q))pool.unshift({id:'sereios',name:'Banner Sereios'});
  $('.picker').innerHTML=pool.map(p=>{
   const used=!img&&edit.banner.products.includes(p.id);
   const current=img?edit.banner.image===p.id:p.id===edit.banner.products[slot];
   return `<button data-select="${p.id}" aria-pressed="${current}" ${used?'disabled':''}><img loading="lazy" src="${C.image(p.id)}" alt=""><span>${esc(p.name)}${used?' · Na vitrine':''}</span></button>`;
  }).join('')||'<p>Nenhuma opção encontrada. Tente outra coleção ou busca.</p>';
  $('.picker').scrollTop=0;
 }
 query.oninput=list;filter.onchange=list;list();
 $('.picker').onclick=e=>{
  const b=e.target.closest('[data-select]');if(!b||b.disabled)return;
  const id=b.dataset.select==='sereios'?'sereios':Number(b.dataset.select);
  if(img){Object.assign(edit.banner,{image:id,x:50,y:id==='sereios'?0:32,full:false})}
  else edit.banner.products[slot]=id;
  sheet.close();fill();changed();
 };
}
$('#scene').onclick=()=>pick(-1);
$('#send').onclick=()=>$('#upload').click();
$('#upload').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>4194304)return msg('Use uma foto JPG, PNG ou WebP de até 4 MB.',true);
 setBusy(true);
 const old=$('#status').textContent;
 status('Enviando foto…');
 try{
  const url=URL.createObjectURL(file),test=new Image();test.src=url;
  try{await test.decode()}catch{throw Error('Não consegui abrir essa imagem. Escolha outra.')}finally{URL.revokeObjectURL(url)}
  const body=new FormData();
  body.append('file',file);
  const result=await api('/api/homepage/upload',{method:'POST',body});
  Object.assign(edit.banner,{image:result.url,x:50,y:50,full:test.naturalWidth/test.naturalHeight>=2});
  fill();changed();msg('Imagem enviada. Salve ou aplique para guardar a mudança.');
 }catch(err){status(old);msg(err.message,true)}
 finally{setBusy(false)}
};
$('#save').onclick=()=>{
 const save=()=>commit({...cfg,draft:structuredClone(edit)},()=>{latest=JSON.stringify(cfg.draft);status('Rascunho salvo');msg('Rascunho salvo. A vitrine em exibição continua igual.')});
 if(cfg.draft&&latest!==JSON.stringify(cfg.draft)&&JSON.stringify(edit)!==JSON.stringify(cfg.draft))ask('Substituir rascunho?', 'Você já tem um rascunho de '+C.name(cfg.draft.banner.collection)+'. O rascunho atual vai ocupar o lugar dele.','Substituir',save);
 else save();
};
$('#apply').onclick=()=>{
 if(!edit.banner.title.trim()||!edit.banner.button.trim()){
   tab('banner');$('#'+(!edit.banner.title.trim()?'title':'button')).focus();return msg('Preencha o título e o texto do botão ou link.',true);
 }
 const issue=validation();
 if(issue){tab('dates');$('#periodbox').scrollIntoView({block:'center'});return msg(issue,true)}
 const next=structuredClone(cfg), b=structuredClone(edit.banner),live=C.selected(cfg,now());
 if(cfg.draft&&(latest===JSON.stringify(cfg.draft)||JSON.stringify(edit)===JSON.stringify(cfg.draft)))next.draft=null;
 let action,description,result;
 if(edit.timed){
   const item={id:edit.id||crypto.randomUUID(),banner:b,from:edit.from,to:edit.to};
   next.jobs=cfg.jobs.filter(j=>j.id!==item.id).concat(item);
   action=edit.id?'Atualizar agenda':'Agendar';
   const following=next.jobs.find(j=>j.from===item.to);
   description=C.name(b.collection)+' de '+periodText(item)+' (Brasília). '+(item.from<=now()?'Começa agora. ':'')+(following?'Na sequência entra '+C.name(following.banner.collection)+'.':'No fim, a vitrine volta a '+C.name(cfg.base.collection)+'.');
   result=asJob(item);
 }else{
   next.base=b;
   const willRemove=edit.id&&next.jobs.some(j=>j.id===edit.id);
   if(willRemove)next.jobs=next.jobs.filter(j=>j.id!==edit.id);
   action='Publicar na loja';
   description=C.name(b.collection)+' será o destaque padrão.'+(willRemove?' Esta campanha sairá da agenda.':'')+(live&&live.id!==edit.id?' '+C.name(live.banner.collection)+' continua em exibição até '+displayDate(live.to)+'.':'');
   result=makeEdit(b);
 }
 ask(action+'?',description+' A alteração será aplicada na loja pública.',action,()=>{
  if(validation())return msg(validation(),true);
  commit(next,()=>{
    latest=null;openEdit(result,edit.timed?'Agenda salva':'Padrão salvo');
    msg(edit.timed?'Agenda atualizada na loja.':'Destaque padrão atualizado na loja.');
  });
 });
};
function showList(){
 const jobs=cfg.jobs.filter(j=>j.to>now());
 const line=(b,label,detail,key,button='Editar',remove='')=>`<div class="row campaign">
  <img src="${C.image(b.image)}" alt=""><div><b>${esc(label)} · ${esc(C.name(b.collection))}</b>
  <p>${esc(detail)}</p></div><button class="small" data-load="${key}">${button}</button>
  ${remove?`<button class="small danger" data-remove="${key}">${remove}</button>`:''}</div>`;
 dialog('Campanhas',line(cfg.base,'Padrão',cfg.base.title,'base')+
 (cfg.draft?line(cfg.draft.banner,'Rascunho',cfg.draft.banner.title||'Em edição','draft','Continuar','Excluir'):'')+
 jobs.map(j=>line(j.banner,j.from<=now()?'Em exibição':'Agendada',periodText(j),j.id,'Editar',j.from<=now()?'Encerrar':'Cancelar')).join('')+
 `<p class="hint">Horário de Brasília. Ao fim de cada período vale o destaque padrão.</p>
 <div class="actions"><button class="link" data-load="reset">Recuperar o banner original de Sereios</button></div>`);
 all('[data-load]').forEach(el=>el.onclick=()=>{
  const key=el.dataset.load;sheet.close();
  if(key==='reset')return replaceEdit(makeEdit(C.original()),'Original recuperado · salve para aplicar',true);
  if(key==='base')return replaceEdit(defaultEdit(),'Destaque padrão');
  if(key==='draft')return replaceEdit(cfg.draft,'Rascunho salvo');
  replaceEdit(asJob(cfg.jobs.find(j=>j.id===key)),'Campanha agendada');
 });
 all('[data-remove]').forEach(el=>el.onclick=()=>{
  const key=el.dataset.remove,isDraft=key==='draft',job=cfg.jobs.find(j=>j.id===key);
  const detail=isDraft?'O rascunho será excluído. A vitrine em exibição continua igual.':
    'A campanha '+C.name(job.banner.collection)+' sairá da agenda. O padrão é '+C.name(cfg.base.collection)+'.';
  const clearEditor=(!isDraft&&edit.id===key)||(isDraft&&latest===JSON.stringify(cfg.draft));
  ask(el.textContent+(isDraft?' rascunho?':' campanha?'),detail+(dirty&&clearEditor?' As edições em andamento também serão descartadas.':''),el.textContent,()=>{
   const next=structuredClone(cfg);
   if(isDraft)next.draft=null;
   else {
    next.jobs=next.jobs.filter(j=>j.id!==key);
    if(next.draft?.id===key)next.draft.id='';
   }
   const wasDirty=dirty;
   commit(next,()=>{
    if(clearEditor)openEdit(currentEdit(),'Em exibição');
    else{dirty=wasDirty;status(dirty?'Alterações não salvas':'Atualizado')}
    msg(isDraft?'Rascunho excluído.':'Agenda atualizada.');
   });
  });
 });
}
$('#list').onclick=showList;
$('#new').onclick=()=>{
 dialog('Nova campanha',`<label>Coleção<select id="startcollection">${options}</select></label><p class="hint">Comece com uma sugestão de capa e quatro camisetas. Você pode trocar tudo antes de aplicar.</p><div class="actions"><button class="soft" data-close>Cancelar</button><button class="navy" id="create">Criar campanha</button></div>`);
 $('#startcollection').value=edit.banner.collection;
 $('#create').onclick=()=>{
  const c=$('#startcollection').value,b=C.suggest(c);
  sheet.close();replaceEdit(makeEdit(b),'Nova campanha · não salva',true);
 };
};
window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=true}});
async function init(){
 try{
  const result=await api('/api/admin/destaque');
  cfg=C.setup(result);rev=result.rev;
  options=C.choices.map(c=>`<option value="${esc(c.value)}">${esc(c.name)}</option>`).join('');
  $('#collection').innerHTML=options;
  for(const e of all('.shortcuts,#workspace,.savebar'))e.hidden=false;
  openEdit(cfg.draft||currentEdit(),cfg.draft?'Rascunho salvo':C.selected(cfg,now())?'Campanha em exibição':'Destaque em exibição');
  selectDevice(device);setInterval(refresh,15000);
 }catch(e){
  $('#active').textContent='Campanhas indisponíveis';
  $('#problem').hidden=false;$('#problem').innerHTML=esc(e.message)+' <a href="/admin/vitrine/destaque">Tentar novamente</a>';
 }
}
init();
