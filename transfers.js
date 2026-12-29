(()=>{
'use strict';
const operators=['super_admin','regional_hr_head','regional_training_specialist','regional_hr_engineer','hr_training_engineer','regional_hr_first_engineer'];
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const single=r=>/(_head|_director|_chief)$/.test(r)||['master','chief_dispatcher','chief_accountant','regional_chief_engineer','district_chief_engineer'].includes(r);
let dialog,owner;
function close(){dialog?.remove();dialog=null}
document.addEventListener('hetk-auth-cleared',close);
window.HETKTransfers={single,bind(a){
 const allowed=operators.includes(a.role)&&!a.actingForUid;
 if(!allowed||owner!==a.uid)close();
 owner=a.uid;
 let btn=document.getElementById('transferLaunch');
 if(!allowed){btn?.remove();return}
 if(btn)return;
 btn=document.createElement('button');btn.id='transferLaunch';btn.type='button';
 btn.textContent='Boshqa ishga o‘tkazish';btn.onclick=open;
 document.querySelector('.hetk-profile-identity')?.append(btn);
}};
async function api(action,body={}){
 const u=firebase.auth().currentUser;
 if(!u||u.uid!==owner)throw Error('Hisobga qayta kiring.');
 const token=await u.getIdToken();
 const url='https://hetk-kadrlar.husniddin-99-02.workers.dev/api';
 const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action,...body})}).catch(()=>{throw Error('Kadrlar serveriga ulanib bo‘lmadi. Internet va server sozlamalarini tekshiring.')});
 const out=await res.json().catch(()=>({error:'Server javobini tekshiring.'}));
 if(!res.ok||out.error)throw Error(out.error||'So‘rov bajarilmadi.');
 return out;
}
async function fileData(f){
 if(!f)return '';
 if(f.size>4194304)throw Error('PDF hajmi 4 MB dan oshmasin.');
 return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=()=>no(Error('PDF ochilmadi.'));r.readAsDataURL(f)});
}
function open(){
 close();
 const d=dialog=document.createElement('dialog');d.id='hr102';
 d.innerHTML='<header><strong>Boshqa ishga o‘tkazish</strong><button id="exit" aria-label="Yopish">×</button></header><p role="status" id="msg"></p><main></main>';
 document.body.append(d);d.showModal();
 const el=id=>d.querySelector('#'+id),main=d.querySelector('main');
 let busy=false,rows=[],data;
 el('exit').onclick=()=>{if(!busy)close()};
 d.oncancel=e=>{if(busy)e.preventDefault();else close()};
 function say(t){el('msg').textContent=t;d.scrollTop=0}
 async function run(fn){
  if(busy)return;
  busy=main.inert=true;say('Bajarilmoqda…');
  try{say(await fn()||'')}catch(e){say(e.message)}finally{busy=main.inert=false}
 }
 function options(id,obj,label,filter=()=>true,empty='Tanlang'){
  el(id).innerHTML='<option value="">'+empty+'</option>'+Object.keys(obj).filter(k=>filter(obj[k],k)).map(k=>[k,label(obj[k],k)]).sort((a,b)=>a[1].localeCompare(b[1],'uz')).map(([k,t])=>'<option value="'+esc(k)+'">'+esc(t)+'</option>').join('');
 }
 const field=(label,id,type='')=>'<label>'+label+(type?'<input id="'+id+'" type="'+type+'">':'<select id="'+id+'"></select>')+'</label>';
 const val=k=>el(k).value;
 async function load(tab='create'){
  data=await api('list');rows=[];
  const {staff,jobs,places,units,orders,today}=data;
  const free=Object.keys(staff).filter(k=>staff[k].role==='unassigned');
  main.innerHTML='<nav><button data-tab="create">Yangi buyruq</button><button data-tab="free">Lavozimsiz ('+free.length+')</button><button data-tab="archive">Buyruqlar va tarix</button></nav>'+
  '<section id="create"><div class="fields">'+field('Buyruq raqami','number','text')+field('Buyruq sanasi','issued','date')+field('Kuchga kirish sanasi','effective','date')+'<label>Buyruq PDF · ixtiyoriy, 4 MB<input type="file" id="pdf" accept="application/pdf"></label></div><hr><div class="fields">'+field('Xodimni qidirish','search','search')+field('Xodim va avvalgi lavozimi','uid')+field('Yangi lavozim','role')+field('Filial yoki TET / ShET','place')+field('Ustalik joyi','zone')+field('Shtat tanlovi','replace')+'</div><p id="preview"></p><button id="add">+ Buyruqqa qo‘shish</button><div id="cart"></div><button class="primary" id="save">Buyruqni tasdiqlash</button></section>'+
  '<section id="free"></section><section id="archive">'+field('Xodim, buyruq raqami yoki lavozim','find','search')+'<div id="history"></div></section>';
  function show(id){
   for(const b of main.querySelectorAll('[data-tab]')){b.classList.toggle('chosen',id===b.dataset.tab);el(b.dataset.tab).hidden=id!==b.dataset.tab}
   say('');
  }
  for(const b of main.querySelectorAll('[data-tab]'))b.onclick=()=>show(b.dataset.tab);
  show(tab);
  el('issued').max=el('issued').value=el('effective').value=today;
  function people(){
   const term=val('search').toLowerCase();
   options('uid',staff,s=>[s.name,s.title,s.region].join(' · '),(s,k)=>k!==owner&&!s.locked&&[s.name,s.title,s.region].join(' ').toLowerCase().includes(term));
   preview();
  }
  function location(){
   const j=jobs[val('role')];
   options('place',places,p=>p.name,p=>j&&(j.zone===1||p.district===j.district));
   zone();
  }
  function zone(){
   const j=jobs[val('role')];
   el('zone').parentElement.hidden=!j?.zone;
   options('zone',units,u=>u.name,u=>j?.zone&&u.place===val('place'),j?.zone===2?'U/J tanlang':'U/J siz');
   occupants();
  }
  function occupants(){
   const j=jobs[val('role')],target=el('replace');
   options('replace',staff,s=>s.name+' o‘rniga',(s,k)=>s.role===val('role')&&s.place===val('place')&&s.zone===val('zone'),j?.single?'Bo‘sh o‘rin':'Bo‘sh yoki qo‘shimcha shtat');
   target.disabled=!!j?.single;
   if(j?.single&&target.options.length>1)target.selectedIndex=1;
   preview();
  }
  function deadline(){
   if(!val('effective'))return '—';
   const [y,m,n]=val('effective').split('-').map(Number);
   return new Date(Date.UTC(y,m+1,Math.min(n,new Date(Date.UTC(y,m+2,0)).getUTCDate()))).toISOString().slice(0,10);
  }
  function detail(r){
   const s=staff[r.uid],j=jobs[r.role],out=staff[r.replace];
   const lines=[s.name+' · '+s.title+' ('+s.region+') → '+j.label+' · '+places[r.place].name+' '+(units[r.zone]?.name||'')];
   if(out)lines.push(out.name+' → Lavozimsiz');
   lines.push(j.exempt?'Imtihon va guvohnoma talab qilinmaydi.':'Yangi lavozim · XTB I · 1- va 2-imtihon muddati '+deadline());
   for(const x of [s,out].filter(Boolean)){
    if(x.delegated)lines.push(x.name+' · vaqtinchalik vakolatni avval yakunlang.');
    if(x.equipment)lines.push(x.name+' · U/Jda '+x.equipment+' ta himoya vositasi bor.');
    if(x.role==='master'&&x===s)lines.push('Avvalgi U/J ustasiz qoladi.');
   }
   return lines.join('\n');
  }
  function current(){const r=Object.fromEntries(['uid','role','place','zone','replace'].map(k=>[k,val(k)]));r.revision=staff[r.uid]?.revision||'';return r}
  function preview(){
   const r=current();
   el('add').disabled=!r.uid||!r.role||!r.place||(!r.zone&&jobs[r.role].zone===2)||r.uid===r.replace;
   el('preview').textContent=el('add').disabled?'':detail(r);
  }
  function cart(){
   el('cart').innerHTML=rows.map((r,i)=>'<article>'+esc(detail(r))+'<button data-remove="'+i+'">Qatordan olib tashlash</button></article>').join('');
   el('save').disabled=!rows.length;
   for(const b of el('cart').querySelectorAll('button'))b.onclick=()=>{rows.splice(+b.dataset.remove,1);cart()};
  }
  el('add').onclick=()=>{
   const r=current();
   if(rows.some(x=>[x.uid,x.replace].some(k=>k&&(k===r.uid||k===r.replace))))return say('Bu xodim buyruqqa qo‘shilgan.');
   rows.push(r);cart();el('search').value='';people();say('');
  };
  el('save').onclick=()=>run(async()=>{
   if(!val('number').trim()||!val('issued')||!val('effective'))throw Error('Buyruq raqami va ikkala sanani kiriting.');
   if(!confirm(rows.map(detail).join('\n\n')+'\n\nVazifalar, inventar va biriktirilgan transport topshirilishini tekshiring. Buyruqni tasdiqlaysizmi?'))return '';
   const result=await api('save',{rows,number:val('number'),issued:val('issued'),effective:val('effective'),file:await fileData(el('pdf').files[0])});
   window.HETKData?.clear();rows=[];cart();
   await load('archive');return result.scheduled?'Buyruq rejalashtirildi.':'Buyruq bajarildi. Xodimlar ro‘yxatini qayta oching.';
  });
  el('search').oninput=people;el('uid').onchange=el('replace').onchange=preview;
  el('role').onchange=location;el('place').onchange=zone;el('zone').onchange=occupants;el('effective').onchange=()=>{preview();cart()};
  options('role',jobs,j=>j.label);people();location();cart();
  el('free').innerHTML=free.map(k=>'<article>'+esc(staff[k].name+' · '+staff[k].region)+'<button data-user="'+esc(k)+'">Tayinlash</button></article>').join('')||'Lavozimsiz xodim yo‘q.';
  for(const b of el('free').querySelectorAll('button'))b.onclick=()=>{show('create');el('search').value='';people();el('uid').value=b.dataset.user;preview()};
  function history(){
   el('history').innerHTML=orders.map(o=>{
    const text=o.changes.map(c=>c.old.name+' · '+c.old.title+' ('+c.old.region+') → '+c.dest.title+' ('+c.dest.region+')').join('\n');
    if(!(o.number+' '+text).toLowerCase().includes(val('find').toLowerCase()))return '';
    return '<article><b>'+esc(o.number)+' · '+esc(o.issued)+' · '+({scheduled:'Rejalashtirilgan',done:'Bajarilgan',blocked:'Bajarilmadi'})[o.status]+'</b>\n'+esc('Kuchga kirishi '+o.effective+' · '+o.author+'\n'+text+'\n'+(o.error||''))+(o.pdf?'<button data-pdf="'+esc(o.id)+'">PDF yuklash</button>':'<label>PDF biriktirish<input type="file" accept="application/pdf" data-attach="'+esc(o.id)+'"></label>')+'</article>';
   }).join('')||'Buyruq topilmadi.';
   for(const b of el('history').querySelectorAll('button'))b.onclick=()=>run(async()=>{
    const {file}=await api('download',{id:b.dataset.pdf});
    const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(file),c=>c.charCodeAt(0))],{type:'application/pdf'}));link.download='Buyruq-'+b.dataset.pdf+'.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
   });
   for(const f of el('history').querySelectorAll('input'))f.onchange=()=>run(async()=>{
    if(!f.files.length)return;
    await api('attach',{id:f.dataset.attach,file:await fileData(f.files[0])});
    orders.find(o=>o.id===f.dataset.attach).pdf=true;history();return 'PDF biriktirildi.';
   });
  }
  el('find').oninput=history;history();
 }
 run(()=>load());
}
})();
