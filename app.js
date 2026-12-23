'use strict';
const STORAGE_KEY = 'mi-lasana-v1';
const CURRENT_YEAR = String(new Date().getFullYear());
const GROUPS = {salsa:'Salsa boloñesa',bechamel:'Salsa bechamel',montaje:'Pasta y quesos',hierbas:'Hierbas opcionales'};
// Prices belong only to the first explicitly dated list, not the later undated blocks.
const RECIPE = [
 ['cebolla','Cebolla morada','4 piezas','salsa','🧅',20],
 ['jitomate','Jitomate','5 piezas','salsa','🍅',15],
 ['pimiento','Pimiento morrón','5 piezas','salsa','🫑',null],
 ['ajo','Ajo','1 cabeza','salsa','🧄',20],
 ['perejil','Perejil','Al gusto','salsa','🌿',null],
 ['res','Carne molida de res','500 g','salsa','🥩',70],
 ['cerdo','Carne molida de cerdo','500 g','salsa','🥩',75],
 ['tocino','Tocino','125 g','salsa','🥓',30],
 ['champinones','Champiñones','1 lata','salsa','🍄',12],
 ['aceite','Aceite','Para la salsa y la bechamel','salsa','🫒',45],
 ['sal','Sal','Al gusto · para ambas salsas','salsa','🧂',null],
 ['pimienta','Pimienta molida','Al gusto · para ambas salsas','salsa','⚫',30],
 ['hierbas','Hierbas italianas','Al gusto','salsa','🌿',null],
 ['salsa','Salsa de tomate para pasta','2 frascos','salsa','🥫',50],
 ['mantequilla','Mantequilla','Para la bechamel · cantidad a tu gusto','bechamel','🧈',null],
 ['harina','Harina','1 cucharada','bechamel','🌾',null],
 ['leche','Leche','½ taza para la salsa + para la bechamel','bechamel','🥛',13],
 ['ajo-polvo','Ajo en polvo','Al gusto','bechamel','🧄',null,true],
 ['pasta','Láminas de pasta para lasaña','9 láminas','montaje','🍝',45],
 ['mozzarella','Queso mozzarella','900 g','montaje','🧀',100],
 ['parmesano','Queso parmesano y romano','1 frasco · en polvo','montaje','🧀',80],
 ['laurel','Laurel','Al gusto','hierbas','🍃',null,true],
 ['oregano','Orégano','Al gusto','hierbas','🌱',null,true],
 ['albahaca','Albahaca','Al gusto','hierbas','🌿',null,true],
 ['tomillo','Tomillo','Al gusto','hierbas','🌱',null,true],
 ['romero','Romero','Al gusto','hierbas','🌿',null,true]
];
function initialItems(historical=false){return RECIPE.map(([id,name,quantity,category,emoji,price,optional])=>({id,name,quantity:historical?({cebolla:'Cantidad por confirmar',jitomate:'Cantidad por confirmar',pimiento:'Cantidad por confirmar',champinones:'Cantidad por confirmar',salsa:'1 frasco',leche:'½ taza'}[id]??quantity):quantity,category,emoji,optional:!!optional,price:historical?price:null,status:'missing'}));}
function freshState(){return {version:1,selectedYear:CURRENT_YEAR,years:{'2020':{items:initialItems(true),note:'Referencia inicial de las notas del 22 de diciembre de 2020. Las cantidades se consolidaron con las notas posteriores; revisa el precio total antes de usarlo como estimación.',reference:true},[CURRENT_YEAR]:{items:initialItems(),note:'',reference:false}}};}
const $=s=>document.querySelector(s);
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=value=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(value);
const normalized=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let state,storageWarning=false,filter='all',editingId=null,toastTimer;
function validateBackup(value){
 if(!value||value.version!==1||!value.years||typeof value.years!=='object'||Array.isArray(value.years))throw Error('Formato de respaldo no compatible.');
 const entries=Object.entries(value.years);if(!entries.length||entries.length>301)throw Error('El respaldo no contiene años válidos.');
 const years={};
 for(const [year,data] of entries){
  if(!/^\d{4}$/.test(year)||Number(year)<1900||Number(year)>2200||!data||!Array.isArray(data.items)||data.items.length>500||typeof data.note!=='string'||data.note.length>10000)throw Error('Hay un año o una lista inválida.');
  const seen=new Set();
  const items=data.items.map(i=>{
   if(!i||typeof i.id!=='string'||i.id.length>100||seen.has(i.id)||typeof i.name!=='string'||!i.name.trim()||i.name.length>80||typeof i.quantity!=='string'||i.quantity.length>80||!Object.hasOwn(GROUPS,i.category)||!['missing','have','bought'].includes(i.status)||(i.price!==null&&(typeof i.price!=='number'||!Number.isFinite(i.price)||i.price<0||i.price>999999)))throw Error('Hay un ingrediente con datos inválidos.');
   seen.add(i.id);return {id:i.id,name:i.name,quantity:i.quantity,category:i.category,emoji:typeof i.emoji==='string'&&i.emoji.length<=12?i.emoji:'🥘',optional:!!i.optional,status:i.status,price:i.price};
  });years[year]={items,note:data.note,reference:!!data.reference};
 }
 return {version:1,selectedYear:Object.hasOwn(years,value.selectedYear)?value.selectedYear:Object.keys(years).sort().at(-1),years};
}
try{const raw=localStorage.getItem(STORAGE_KEY);state=raw?validateBackup(JSON.parse(raw)):freshState();}catch{state=freshState();storageWarning=true;}
const current=()=>state.years[state.selectedYear];
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));$('#save-status').textContent='✓ Guardado en este navegador';return true;}catch{$('#save-status').textContent='⚠ No se pudo guardar. Descarga un respaldo en Mis datos.';return false;}}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3200);}
function summary(items){return items.reduce((a,i)=>{a.total++;if(i.status!=='missing')a.ready++;if(i.status==='have')a.have++;if(i.status==='bought')a.bought++;if(i.status==='bought'){a.spent+=i.price??0;if(i.price===null)a.boughtUnpriced++;}if(i.status==='missing'){a.missing++;a.remaining+=i.price??0;if(i.price===null)a.unpriced++;}return a;},{total:0,ready:0,have:0,bought:0,missing:0,spent:0,remaining:0,unpriced:0,boughtUnpriced:0});}
function renderSummary(){const s=summary(current().items);$('#spent').textContent=money(s.spent);$('#remaining').textContent=money(s.remaining);$('#spent-note').textContent=s.boughtUnpriced?`${s.boughtUnpriced} compra(s) sin precio · total parcial`:'MXN · solo lo que compraste';$('#unpriced').textContent=s.unpriced?`${s.unpriced} sin precio · estimación parcial`:'MXN · con los precios registrados';$('#progress-title').textContent=s.ready===s.total&&s.total?'¡Todo listo para el horno!':s.ready?'Tu lasaña va tomando forma':'Empecemos por la despensa';$('#progress-count').textContent=`${s.ready} de ${s.total}`;$('#progress-fill').style.width=`${s.total?s.ready/s.total*100:0}%`;$('#progress-note').textContent=s.missing?`Te falta${s.missing===1?'':'n'} ${s.missing} ingrediente${s.missing===1?'':'s'} (incluye opcionales).`:'Todos los ingredientes están en casa.';$('#all-count').textContent=s.total;$('#missing-count').textContent=s.missing;$('#have-count').textContent=s.have;$('#bought-count').textContent=s.bought;}
function itemHTML(i){const ready=i.status!=='missing',pantry=i.status==='have',bought=i.status==='bought',id=escapeHTML(i.id);return `<article class="ingredient ${ready?'ready':''} ${pantry?'in-pantry':''} ${bought?'is-bought':''}" data-id="${id}"><label class="check-label" title="Ya tengo en mi alacena"><input type="checkbox" data-action="check" ${pantry?'checked':''} aria-label="Ya tengo ${escapeHTML(i.name)} en mi alacena"></label><div class="food-art" role="img" aria-label="${escapeHTML(i.name)}">${escapeHTML(i.emoji)}</div><div><button class="edit-item" data-action="edit" aria-label="Editar ${escapeHTML(i.name)}"><div class="item-name">${escapeHTML(i.name)} ${i.optional?'<span class="optional-tag">opcional</span>':''}</div><div class="item-description">${escapeHTML(i.quantity)}</div></button><div class="item-actions">${pantry?'<span class="pantry-label">✓ En mi alacena · no se compra</span>':`<button class="purchase-button ${bought?'bought':''}" data-action="purchase" aria-pressed="${bought}" aria-label="${bought?'Quitar de compras':'Registrar compra de'} ${escapeHTML(i.name)}">${bought?'✓ Comprado · deshacer':'+ Lo compré'}</button>`}<span class="status-word">${i.status==='missing'?'Me falta':''}</span></div></div><div><label class="price-wrap"><span aria-hidden="true">$</span><input type="number" min="0" max="999999" step="0.01" inputmode="decimal" value="${i.price??''}" placeholder="—" data-action="price" ${pantry?'disabled':''} aria-label="Precio total de ${escapeHTML(i.name)} en pesos"></label><div class="price-caption">${pantry?'No suma al gasto':i.price===null?'Por registrar':'Total de esta cantidad'}</div></div></article>`;}
function renderItems(){const query=normalized($('#search').value.trim());const category=$('#category').value;const visible=current().items.filter(i=>(filter==='all'||i.status===filter)&&(category==='all'||i.category===category)&&(!query||normalized(i.name+' '+i.quantity).includes(query)));$('#ingredients').innerHTML=Object.entries(GROUPS).map(([key,name])=>{const group=visible.filter(i=>i.category===key);return group.length?`<section aria-label="${name}"><h3 class="group-heading">${name} <span>${group.length} ingrediente${group.length===1?'':'s'}</span></h3>${group.map(itemHTML).join('')}</section>`:'';}).join('');$('#empty').hidden=visible.length>0;$('#add-item-bottom').hidden=visible.length===0;}
function render(){const years=Object.keys(state.years).sort((a,b)=>b-a);$('#year').innerHTML=years.map(y=>`<option value="${y}">${y}</option>`).join('');$('#year').value=state.selectedYear;$('#reference-note').hidden=!current().reference;$('#year-note').value=current().note;renderSummary();renderItems();}
function update(changedId){save();renderSummary();renderItems();if(changedId){const row=Array.from(document.querySelectorAll('.ingredient')).find(el=>el.dataset.id===changedId);row?.classList.add('just-changed');setTimeout(()=>row?.classList.remove('just-changed'),650);}}
$('#ingredients').addEventListener('change',e=>{const article=e.target.closest('[data-id]');if(!article)return;const item=current().items.find(i=>i.id===article.dataset.id);if(e.target.dataset.action==='check'){item.status=e.target.checked?'have':'missing';update(item.id);toast(item.status==='have'?'En tu alacena: no se compra ni suma al gasto':'Ingrediente pendiente de comprar');}else if(e.target.dataset.action==='price'){const raw=e.target.value;const price=raw===''?null:Number(raw);if(!e.target.validity.valid||price!==null&&(!Number.isFinite(price)||price<0||price>999999)){toast('Escribe un precio entre $0 y $999,999.');e.target.value=item.price??'';return;}item.price=price===null?null:Math.round(price*100)/100;save();renderSummary();article.querySelector('.price-caption').textContent=price===null?'Por registrar':'Total de esta cantidad';}});
$('#ingredients').addEventListener('click',e=>{const button=e.target.closest('button[data-action]');if(!button)return;const item=current().items.find(i=>i.id===button.closest('[data-id]').dataset.id);if(button.dataset.action==='purchase'){item.status=item.status==='bought'?'missing':'bought';update(item.id);toast(item.status==='bought'?'Compra agregada al gasto del año':'Compra deshecha: vuelve a pendientes');}else openEditor(item);});
$('.status-filters').addEventListener('click',e=>{const button=e.target.closest('[data-filter]');if(!button)return;filter=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});renderItems();});
$('#search').addEventListener('input',renderItems);$('#category').addEventListener('change',renderItems);
$('#clear-filters').addEventListener('click',()=>{$('#search').value='';$('#category').value='all';$('[data-filter="all"]').click();});
$('#year').addEventListener('change',e=>{state.selectedYear=e.target.value;save();render();toast(`Lista de ${state.selectedYear}`);});
$('#year-note').maxLength=10000;$('#year-note').addEventListener('input',e=>{current().note=e.target.value;save();});
function openEditor(item=null){editingId=item?.id??null;$('#editor-title').textContent=item?'Editar ingrediente':'Agregar ingrediente';$('#editor-form').reset();$('#item-name').value=item?.name??'';$('#item-quantity').value=item?.quantity??'';$('#item-category').value=item?.category??'salsa';$('#item-price').value=item?.price??'';$('#item-optional').checked=item?.optional??false;$('#editor').showModal();}
$('#add-item').addEventListener('click',()=>openEditor());$('#add-item-bottom').addEventListener('click',()=>openEditor());
$('#editor-form').addEventListener('submit',e=>{e.preventDefault();const name=$('#item-name').value.trim(),quantity=$('#item-quantity').value.trim();if(!name||!quantity){toast('Escribe el nombre y la cantidad.');return;}const price=$('#item-price').value===''?null:Math.round(Number($('#item-price').value)*100)/100;const values={name,quantity,category:$('#item-category').value,price,optional:$('#item-optional').checked};if(editingId){Object.assign(current().items.find(i=>i.id===editingId),values);}else{if(current().items.length>=500){toast('Tu lista llegó al límite de 500 ingredientes.');return;}current().items.push({id:crypto.randomUUID(),emoji:'🥘',status:'missing',...values});}update();$('#editor').close();toast('Ingrediente guardado');});
$('#add-year').addEventListener('click',()=>{$('#year-form').reset();$('#new-year').value=Math.min(2200,Math.max(Number(CURRENT_YEAR),Number(state.selectedYear)+1));$('#year-error').textContent='';$('#year-dialog').showModal();});
$('#year-form').addEventListener('submit',e=>{e.preventDefault();const year=String(Number($('#new-year').value));if(Object.hasOwn(state.years,year)){$('#year-error').textContent='Ese año ya tiene una lista. Puedes abrirla desde el selector.';return;}state.years[year]={items:current().items.map(i=>({...i,status:'missing',price:$('#copy-prices').checked?i.price:null})),note:'',reference:false};state.selectedYear=year;save();render();$('#year-dialog').close();toast(`Tu lista de ${year} está lista`);});
function openHistory(){$('#history-list').innerHTML=Object.entries(state.years).sort(([a],[b])=>b-a).map(([year,data])=>{const s=summary(data.items);return `<button class="history-entry" data-year="${year}"><strong>${year}${data.reference?' · Referencia':''}</strong><span>${money(s.spent)}</span><small>${s.have} en alacena · ${s.bought} comprado(s) · Por comprar: ${money(s.remaining)}${s.unpriced?' (parcial)':''}${s.boughtUnpriced?` · ${s.boughtUnpriced} compra(s) sin precio`:''}</small></button>`;}).join('');$('#history-dialog').showModal();}
$('#open-history').addEventListener('click',openHistory);$('#history-footer').addEventListener('click',openHistory);$('#history-list').addEventListener('click',e=>{const button=e.target.closest('[data-year]');if(!button)return;state.selectedYear=button.dataset.year;save();render();$('#history-dialog').close();$('#lista').scrollIntoView();});
$('#backup').addEventListener('click',()=>{$('#import-status').textContent='';$('#data-dialog').showModal();});
$('#export').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`mi-lasana-respaldo-${new Date().toISOString().slice(0,10)}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Respaldo preparado para descargar');});
$('#import').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>3*1024*1024)throw Error('El archivo es demasiado grande (máximo 3 MB).');const imported=validateBackup(JSON.parse(await file.text()));const overlap=Object.keys(imported.years).filter(y=>Object.hasOwn(state.years,y));if(overlap.length&&!confirm(`El respaldo reemplazará tus listas de ${overlap.join(', ')} en este navegador. Descarga antes un respaldo si quieres conservarlas. ¿Continuar?`)){toast('Importación cancelada');return;}Object.assign(state.years,imported.years);state.selectedYear=imported.selectedYear;save();render();$('#import-status').textContent='Respaldo importado. Tus listas ya están disponibles.';toast('Respaldo importado');}catch(error){$('#import-status').textContent=`No se importó el archivo. ${error instanceof SyntaxError?'Elige un respaldo JSON de Mi lasaña.':error.message}`;}finally{e.target.value='';}});
document.querySelectorAll('.close-dialog').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}));
render();if(storageWarning){$('#save-status').textContent='⚠ No se pudieron leer los datos previos. Usa Mis datos para importar tu respaldo.';}else save();
