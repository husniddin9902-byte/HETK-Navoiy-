/* HETK Navoiy v89 — Bosh admin TP/KTP/GKTP ommaviy importi.
   Mavjud TPs/TPsBy... indekslari HETKData.saveTP orqali yangilanadi.
   Faqat mavjud PS/fiderlarga biriktiradi; noto'g'ri moslikda import qilmaydi. */
(function(){
'use strict';
const MAX_ROWS=15000, CHUNK_SIZE=50;
const CHIEF_ROLES=new Set(['district_chief_engineer','chief_engineer','regional_chief_engineer']);
let folders={}, zones={}, users={}, existingTPs={}, preview=[], columns=[], imported=false;
let currentState='idle';
const qs=id=>document.getElementById(id);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function currentUser(){return window.HETKAuth&&window.HETKAuth.currentUser;}
function isAdmin(){const u=currentUser();return !!(u&&u.role==='super_admin'&&u.active!==false);}
const cyrMap=Object.assign({},...Object.entries({
 а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'ts',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'i',ь:'',э:'e',ю:'yu',я:'ya',қ:'q',ғ:'g',ҳ:'h',ў:'o',і:'i',ї:'yi',є:'ye'
}).map(([k,v])=>({[k]:v})));
function base(s){return String(s??'').normalize('NFKC').toLocaleLowerCase('uz').replace(/[а-яёқғҳўієї]/g,x=>cyrMap[x]??x).replace(/['’‘ʻʼ`´]/g,'').replace(/[№]/g,' ').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');}
function norm(s){return base(s).replace(/\b(ps|ns|podstansiya|nimstansiya|fider|fedir|linya|liniya|linia|tetk|tet|shet)\b/g,' ').replace(/\s+/g,' ').trim();}
function isPS(f){const s=String((f&&f.name)||'');return !!(f&&(f.psFolder===true||/^(?:\s*[\W_]*)(?:ps|пс)(?:\b|[.\s\-–\/])/i.test(s)||/\b(?:35|110|220|500)\s*\/\s*(?:6|10|35|110)\b/.test(s)));}
function ancestors(id){const list=[],seen=new Set();let at=id;while(at&&at!=='root'&&folders[at]&&!seen.has(at)&&list.length<120){list.push(at);seen.add(at);at=folders[at].parentId;}return list;}
function inside(id,parent){return id===parent||ancestors(id).includes(parent);}
function path(id){return ancestors(id).reverse().map(k=>(folders[k]||{}).name).join(' / ');}
function depth(id){return ancestors(id).length;}
function rootIds(){
 const roots=Object.keys(folders).filter(id=>folders[id]&&(!folders[id].parentId||folders[id].parentId==='root'));
 const results=[];
 for(const root of roots){const title=base(folders[root].name);
  if(/(?:ozbekiston|uzbekiston|respublika|republic)/.test(title)){
   Object.keys(folders).filter(id=>folders[id]&&folders[id].parentId===root).forEach(id=>results.push(id));
  }else results.push(root);
 }return results;
}
function isDistrict(f){return !!f&&!isPS(f)&&/(?:tetk|tet|shet|tuman|shahar|res|рэс|тэт|шэт)/i.test(base(f.name).replace(/ /g,''));}
function typeAndNumber(v,header){const s=base(v), h=base(header);let type=/\b(gktp|g\s*ktp)\b/.test(s)?'GKTP':/\bktp\b/.test(s)?'KTP':/\btp\b/.test(s)?'TP':/gktp/.test(h)?'GKTP':/ktp/.test(h)?'KTP':'KTP';
 const num=(s.match(/(?:^|\s)(\d+[a-z]?)(?:\s|$)/)||[])[1]||'';
 return {type,num:num.replace(/^0+(?=\d)/,''),name:num?`${type}-${num.replace(/^0+(?=\d)/,'')}`:'',key:num?`${type}-${num.replace(/^0+(?=\d)/,'')}`:''};}
function validLatitude(v){const x=toNumber(v);return Number.isFinite(x)&&x>=-90&&x<=90?x:null;}
function validLongitude(v){const x=toNumber(v);return Number.isFinite(x)&&x>=-180&&x<=180?x:null;}
function toNumber(v){if(typeof v==='number')return v;const s=String(v??'').trim().replace(/\s/g,'').replace(',','.');if(!s)return NaN;return Number(s);}
function parseGPS(row,fields){let lat=validLatitude(row[fields.lat]),lng=validLongitude(row[fields.lng]);
 if((lat===null||lng===null)&&fields.coords){const raw=String(row[fields.coords]||'').trim();
   let pair=raw.split(/[;\n|]/).map(x=>x.trim()).filter(Boolean);
   if(pair.length!==2){pair=raw.match(/[-+]?\d{1,3}[.,]\d+|[-+]?\d{1,3}/g)||[];}
   if(pair.length===2){lat=validLatitude(pair[0]);lng=validLongitude(pair[1]);}
 }
 if(lat===null||lng===null)return null;
 // O‘zbekiston doirasidagi koordinata: kenglik/uzunlik almashtirib yuborilmasin.
 if(!Number.isFinite(lat)||!Number.isFinite(lng)||lat<36.5||lat>46||lng<55||lng>75)return null;
 return {lat,lng};}
function findHeader(cols){const keys={
 district:['tetk','tuman','shahar','res','rayon','hudud','tuman shahar','tet','shet','tuman nomi','res nomi'],
 ps:['ns','ps','podstansiya','nimstansiya','podstansiya nomi','ns nomi','ps nomi'],
 feeder:['fider','fedir','linya','liniya','feeder','fider nomi','fider liniya'],
 tp:['tp','ktp','gktp','tp raqami','ktp raqami','tp ktp','transformator punkti','tp nomi','tp ktp raqami'],
 lat:['lat','latitude','kenglik','shimoliy kenglik','gps kenglik'],
 lng:['lng','lon','long','longitude','uzunlik','sharqiy uzunlik','gps uzunlik'],
 coords:['gps','koordinata','koordinatalar','geolokatsiya','location','geografik koordinata'],
 zone:['uj','u j','ustalik joyi','ustalik','uj raqami','uj nomi','master'],
 region:['viloyat','oblast','filial','region']
 };let match={},score=0;cols.forEach((h,i)=>{const n=base(h);Object.entries(keys).forEach(([key,aliases])=>{if(match[key]===undefined&&(aliases.some(a=>n===a||(a.length<5?n.split(' ').includes(a):n.includes(a))))){match[key]=i;score++;}});});
 return {fields:match,score:score+(match.ps!==undefined?2:0)+(match.feeder!==undefined?2:0)+(match.tp!==undefined?2:0)};}
async function loadRows(file){const buf=await file.arrayBuffer();if(buf.byteLength>24*1024*1024)throw Error('Fayl 24 MB dan katta. Uni qismlarga ajrating.');
 if(/\.csv$/i.test(file.name)){const text=new TextDecoder('utf-8').decode(buf);let lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim());
  const sep=(lines[0].match(/;/g)||[]).length>(lines[0].match(/,/g)||[]).length?';':',';
  const parse=line=>{let cells=[],cur='',quote=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(quote&&line[i+1]==='"'){cur+='"';i++;}else quote=!quote;}else if(c===sep&&!quote){cells.push(cur);cur='';}else cur+=c;}cells.push(cur);return cells;};
  return lines.map(parse);
 }
 if(!window.JSZip)throw Error('XLSX faylini o‘qish kutubxonasi yuklanmagan (JSZip).');
 const zip=await JSZip.loadAsync(buf);const xml=async p=>{const item=zip.file(p);if(!item)throw Error('Excel ichida '+p+' topilmadi.');return new DOMParser().parseFromString(await item.async('string'),'application/xml');};
 const local=(node,name)=>Array.from(node.getElementsByTagName('*')).filter(el=>el.localName===name);
 const shared=[];
 if(zip.file('xl/sharedStrings.xml')){const doc=await xml('xl/sharedStrings.xml');local(doc,'si').forEach(si=>shared.push(local(si,'t').map(e=>e.textContent||'').join('')));}
 let sheet='xl/worksheets/sheet1.xml';
 if(!zip.file(sheet)){const available=Object.keys(zip.files).filter(x=>/^xl\/worksheets\/sheet\d+\.xml$/i.test(x)).sort();sheet=available[0];}
 if(!sheet)throw Error('Excel ichida varaq topilmadi.');
 const doc=await xml(sheet),rows=[];
 local(doc,'row').forEach(row=>{const output=[];local(row,'c').forEach(c=>{const col=(c.getAttribute('r')||'A1').match(/^[A-Z]+/i);if(!col)return;let index=0;for(const letter of col[0].toUpperCase())index=index*26+(letter.charCodeAt(0)-64);index--;
   const v=local(c,'v')[0],t=c.getAttribute('t');let value=v?v.textContent:'';
   if(t==='s')value=shared[Number(value)]||'';
   else if(t==='inlineStr')value=local(c,'t').map(x=>x.textContent||'').join('');
   output[index]=String(value??'');
 });rows.push(output);});return rows;}
function matchesName(a,b){const x=norm(a),y=norm(b);return !!x&&!!y&&(x===y||x.replace(/\s/g,'')===y.replace(/\s/g,''));}
function onlyCandidatesWithin(ids,scope){return ids.filter(id=>inside(id,scope));}
function findDistrictFromName(raw,scope){const wanted=norm(raw);if(!wanted)return [];
 return Object.keys(folders).filter(id=>inside(id,scope)&&isDistrict(folders[id])&&matchesName(folders[id].name,raw))
  .filter(id=>!ancestors(id).slice(1).some(parent=>inside(parent,scope)&&isDistrict(folders[parent])&&matchesName(folders[parent].name,raw)));}
function explicitPsCandidates(psRaw,within){const k=norm(psRaw);if(!k)return [];
 const possible=Object.keys(folders).filter(id=>isPS(folders[id])&&inside(id,within));
 let matches=possible.filter(id=>matchesName(folders[id].name,psRaw));
 if(matches.length)return matches;
 // Excelda 35/10 bo'lmasligi mumkin; qisqa nom to'liq PS ichida noyob bo'lsagina qabul qilinadi.
 matches=possible.filter(id=>{let a=norm(folders[id].name).replace(/(?:^|\s)\d{2,3}\s+\d{1,3}(?:\s|$)/g,' ').trim();return a&&a===k;});
 return matches;
}
function feederKey(s){return norm(s).replace(/^(?:l|f)\s+/g,'').replace(/\b(?:6|10)\s*kv\b/g,'').replace(/\b(?:6|10)\b$/g,'').replace(/\s+/g,' ').trim();}
function findFeeder(psId,raw){const wanted=feederKey(raw);if(!wanted)return [];
 const possible=Object.keys(folders).filter(id=>id!==psId&&inside(id,psId)&&!isPS(folders[id])&&
  !ancestors(id).slice(1).some(parent=>parent!==psId&&inside(parent,psId)&&isPS(folders[parent])));
 let hits=possible.filter(id=>feederKey(folders[id].name)===wanted);
 if(hits.length)return hits;
 // Fider nomida 6/10 kV bo'lishi yoki bo'lmasligi mumkin.
 const cut=feederKey;
 hits=possible.filter(id=>cut(folders[id].name)===cut(raw)&&cut(raw));return hits;
}
function zoneCandidates(folderId){return Object.keys(zones).filter(id=>Object.keys((zones[id]&&zones[id].folders)||{}).some(root=>(zones[id].folders[root]===true||zones[id].folders[root]===1)&&inside(folderId,root)));}
function pickZones(feederId,row,fieldZone){const candidates=zoneCandidates(feederId);let selection=[];
 if(fieldZone!==undefined&&String(row[fieldZone]||'').trim()){
  const names=String(row[fieldZone]).split(/[;,|]/).map(x=>x.trim()).filter(Boolean);
  for(const name of names){const hits=candidates.filter(id=>matchesName((zones[id]||{}).name,name));if(hits.length!==1)return {ids:[],reason:'Excel U/J mos kelmadi: '+name};selection.push(hits[0]);}
  return {ids:[...new Set(selection)],reason:''};
 }
 // Faqat fiderning O'ZIGA aynan bitta U/J biriktirilgan bo'lsa aniq deb hisoblaymiz.
 const exact=candidates.filter(id=>!!zones[id].folders&&(zones[id].folders[feederId]===true||zones[id].folders[feederId]===1));
 if(exact.length===1&&candidates.length===1)return {ids:exact,reason:''};
 return {ids:[],reason:'Ustalik joyi kiritilmagan'};
}
function existingKey(tp){const num=typeAndNumber(tp.name||tp.number||'');const folderId=tp.primaryFolderId||tp.folderId;
 return {folderId,number:num.num,type:num.type,raw:base(tp.name||tp.number||'')};}
function matchExisting(feederId,typed){const hits=Object.entries(existingTPs).filter(([,tp])=>{const k=existingKey(tp),f=tp.folders||{};return (k.folderId===feederId||f[feederId]===true||f[feederId]===1)&&k.number&&k.number===typed.num;});
 if(!hits.length)return [];
 // Eski baza faqat '5' saqlagan bo'lishi mumkin; tur noma'lum bo'lsa alohida tekshiruv.
 return hits.filter(([,tp])=>{const raw=base(tp.name||'');return !/\b(?:ktp|gktp|tp)\b/.test(raw)||typeAndNumber(tp.name).type===typed.type;});}
function findDistrictAncestor(folderId,scope){return ancestors(folderId).find(id=>isDistrict(folders[id])&&inside(id,scope))||scope;}
function districtChiefs(districtId){const matched=[];Object.entries(users).forEach(([uid,u])=>{
 if(!u||u.active===false||!CHIEF_ROLES.has(u.role))return;
 const roots=Object.keys(u.folders||{}).filter(id=>u.folders[id]===true||u.folders[id]===1);
 const isDistrictRole=u.role==='district_chief_engineer'||u.role==='chief_engineer';
 if(isDistrictRole&&roots.some(r=>r===districtId||inside(r,districtId))){matched.push({uid,rank:0});return;}
 if(isDistrictRole&&roots.some(r=>inside(districtId,r))){matched.push({uid,rank:1});return;}
 if(u.role==='regional_chief_engineer'&&roots.some(r=>inside(districtId,r))){matched.push({uid,rank:2});}
 });if(!matched.length)return [];
 const best=Math.min(...matched.map(x=>x.rank));return matched.filter(x=>x.rank===best).map(x=>x.uid);
}
function ensureProfileTab(){const nav=document.querySelector('.hetk-profile-tabs'),main=qs('profile-content');if(!nav||!main)return;
 let btn=nav.querySelector('[data-profile-tab="tp-import"]');if(!isAdmin()){if(btn)btn.hidden=true;return;}
 if(!btn){btn=document.createElement('button');btn.type='button';btn.className='hetk-profile-tab';btn.dataset.profileTab='tp-import';btn.setAttribute('role','tab');btn.setAttribute('aria-selected','false');btn.innerHTML='<i class="fas fa-file-excel"></i><span>TP Excel import</span>';nav.appendChild(btn);
  const section=document.createElement('section');section.className='hetk-profile-pane';section.dataset.profilePane='tp-import';section.hidden=true;section.innerHTML=`
   <div class="tpbi-wrap"><header><h2>TP / KTP / GKTP — Excel import</h2><p>Hududni tanlang, faylni tekshiring, keyin tasdiqlab saqlang.</p></header>
   <div class="tpbi-controls"><label>Import qamrovi<select id="tpbi-mode"><option value="province">Butun viloyat</option><option value="district">Bitta tuman/shahar</option></select></label>
   <label>Viloyat<select id="tpbi-region"></select></label><label id="tpbi-district-box" hidden>Tuman/shahar<select id="tpbi-district"></select></label>
   <label>Excel (.xlsx / .csv)<input type="file" id="tpbi-file" accept=".xlsx,.csv"></label></div>
   <div class="tpbi-actions"><button type="button" id="tpbi-preview" class="tpbi-main">Tekshirish</button><button type="button" id="tpbi-save" disabled>Importni tasdiqlash</button><button type="button" id="tpbi-export">Natijani CSV olish</button></div>
   <p id="tpbi-status" aria-live="polite"></p><div id="tpbi-summary" class="tpbi-summary"></div>
   <div class="tpbi-table-scroll"><table><thead><tr><th>Qator</th><th>TP / KTP / GKTP</th><th>Topilgan yo‘l</th><th>U/J</th><th>Natija</th></tr></thead><tbody id="tpbi-rows"></tbody></table></div>
   <p class="tpbi-note">U/J aniqlanmasa obyekt fiderda saqlanadi va «Ustalik joyi kiritilmagan» belgilanadi. Tegishli bosh muhandisga bildirishnoma yuboriladi. Mos kelmagan PS/fiderlar bazaga yozilmaydi.</p></div>`;
  main.appendChild(section);
  qs('tpbi-mode').addEventListener('change',()=>{qs('tpbi-district-box').hidden=qs('tpbi-mode').value!=='district';preview=[];render();});
  qs('tpbi-region').addEventListener('change',()=>{fillDistricts();preview=[];render();});
  qs('tpbi-district').addEventListener('change',()=>{preview=[];render();});
  qs('tpbi-file').addEventListener('change',()=>{preview=[];render();});
  qs('tpbi-preview').addEventListener('click',makePreview);
  qs('tpbi-save').addEventListener('click',saveAll);
  qs('tpbi-export').addEventListener('click',downloadReport);
 }
 btn.hidden=false;
}
async function loadLookup(){const db=firebase.database();const snaps=await Promise.all(['Folders','WorkZones','users','TPs'].map(p=>db.ref(p).once('value')));
 [folders,zones,users,existingTPs]=snaps.map(s=>s.val()||{});
 const reg=qs('tpbi-region');if(!reg)return;
 const was=reg.value;reg.replaceChildren();
 rootIds().forEach(id=>{const op=document.createElement('option');op.value=id;op.textContent=folders[id].name||id;reg.append(op);});
 if([...reg.options].some(o=>o.value===was))reg.value=was;
 fillDistricts();}
function fillDistricts(){const reg=qs('tpbi-region'),sel=qs('tpbi-district');if(!reg||!sel)return;
 const chosen=sel.value;sel.replaceChildren();
 Object.keys(folders).filter(id=>id!==reg.value&&inside(id,reg.value)&&isDistrict(folders[id])&&!ancestors(id).slice(1).some(a=>a!==reg.value&&inside(a,reg.value)&&isDistrict(folders[a]))).sort((a,b)=>path(a).localeCompare(path(b))).forEach(id=>{const op=document.createElement('option');op.value=id;op.textContent=path(id);sel.append(op);});
 if([...sel.options].some(o=>o.value===chosen))sel.value=chosen;}
function render(){const tbody=qs('tpbi-rows'),stats=qs('tpbi-summary'),save=qs('tpbi-save');if(!tbody)return;
 const counts={ready:0,unassigned:0,duplicate:0,error:0,done:0};preview.forEach(r=>counts[r.status]=(counts[r.status]||0)+1);
 stats.textContent=`Jami: ${preview.length} · Yangi: ${counts.ready+counts.unassigned} · U/J kiritilmagan: ${counts.unassigned} · Mavjud: ${counts.duplicate} · Tekshiriladigan: ${counts.error} · Saqlandi: ${counts.done}`;
 const view=preview.slice(0,300);
 tbody.innerHTML=view.map(r=>`<tr><td>${r.line}</td><td>${escape(r.name||'—')}</td><td>${escape(r.path||'—')}</td><td>${escape(r.workZoneLabel||'—')}</td><td class="tpbi-${escape(r.status)}">${escape(r.message)}</td></tr>`).join('');
 if(preview.length>300)tbody.insertAdjacentHTML('beforeend',`<tr><td colspan="5">Yana ${preview.length-300} ta qator (CSV hisobotda barchasi mavjud).</td></tr>`);
 save.disabled=!preview.some(r=>['ready','unassigned'].includes(r.status))||currentState==='saving'||!isAdmin();}
async function makePreview(){if(!isAdmin())return;const file=qs('tpbi-file').files[0];if(!file){qs('tpbi-status').textContent='Excel faylni tanlang.';return;}
 currentState='loading';qs('tpbi-status').textContent='Papka va fayl tekshirilmoqda…';qs('tpbi-preview').disabled=true;
 try{await loadLookup();const raw=await loadRows(file);if(!raw.length)throw Error('Jadval bo‘sh.');
 let best={score:-1,index:0,fields:{}};raw.slice(0,20).forEach((row,i)=>{const matched=findHeader(row);if(matched.score>best.score)best={...matched,index:i};});
 if(best.fields.ps===undefined||best.fields.feeder===undefined||best.fields.tp===undefined||((best.fields.lat===undefined||best.fields.lng===undefined)&&best.fields.coords===undefined))throw Error('NS/PS, Fider, TP raqami va GPS ustunlari aniqlanmadi. Ustun nomlarini tekshiring.');
 const scope=qs('tpbi-mode').value==='district'?qs('tpbi-district').value:qs('tpbi-region').value;
 if(!scope||!folders[scope])throw Error('Import hududi tanlanmagan.');
 if(qs('tpbi-mode').value==='province'&&best.fields.district===undefined)throw Error('Viloyat bo‘yicha yuklashda TETK/tuman ustuni kerak; hudud aniqlanmaydi.');
 preview=[];const seen=new Set();const list=raw.slice(best.index+1).filter(row=>row.some(c=>String(c||'').trim()));if(list.length>MAX_ROWS)throw Error(`Eng ko‘pi ${MAX_ROWS} ta qator. Faylni qismlarga bo‘ling.`);
 list.forEach((row,idx)=>{
  const line=best.index+idx+2,psRaw=row[best.fields.ps],feederRaw=row[best.fields.feeder],tpRaw=row[best.fields.tp];
  const typed=typeAndNumber(tpRaw,raw[best.index][best.fields.tp]),gps=parseGPS(row,best.fields);
  const result={line,name:typed.name,path:'',status:'error',message:'',workZoneLabel:'—',folderId:'',districtId:'',zoneIds:[],gps,typed};
  if(!typed.num){result.message='TP raqami aniqlanmadi';preview.push(result);return;}
  if(!gps){result.message='GPS koordinatasi noto‘g‘ri';preview.push(result);return;}
  let area=scope;
  if(best.fields.district!==undefined&&String(row[best.fields.district]||'').trim()){
   const matching=findDistrictFromName(row[best.fields.district],scope);
   if(matching.length!==1){result.message=matching.length?'TET/ShET nomi takrorlangan':'TET/ShET topilmadi';preview.push(result);return;}
   area=matching[0];
  }
  if(qs('tpbi-mode').value==='district'&&area!==scope){result.message='Boshqa tuman/shahar qatori';preview.push(result);return;}
  const pss=explicitPsCandidates(psRaw,area);
  if(pss.length!==1){result.message=pss.length?'Bir nechta PS mos keldi':'PS topilmadi';preview.push(result);return;}
  const feeders=findFeeder(pss[0],feederRaw);
  if(feeders.length!==1){result.message=feeders.length?'Bir nechta fider mos keldi':'Fider topilmadi';preview.push(result);return;}
  const feeder=feeders[0];result.folderId=feeder;result.districtId=findDistrictAncestor(feeder,scope);result.path=path(feeder);
  const duplicate=matchExisting(feeder,typed);
  if(duplicate.length){result.status='duplicate';result.message=`Mavjud TP — takror kiritilmaydi (${duplicate.length})`;preview.push(result);return;}
  const key=feeder+'|'+typed.num+'|'+typed.type;
  if(seen.has(key)){result.message='Excel ichida takroriy TP';preview.push(result);return;}
  seen.add(key);
  const zone=pickZones(feeder,row,best.fields.zone);result.zoneIds=zone.ids;
  if(zone.ids.length){result.status='ready';result.message='Importga tayyor';result.workZoneLabel=zone.ids.map(z=>zones[z].name||z).join(', ');}
  else{result.status='unassigned';result.message='Ustalik joyi kiritilmagan';result.workZoneLabel='Ustalik joyi kiritilmagan';}
  preview.push(result);
 });
 imported=false;currentState='ready';qs('tpbi-status').textContent='Tekshiruv yakunlandi. Faqat mos papka topilgan va bazada mavjud bo‘lmagan obyektlar saqlanadi.';render();
 }catch(e){currentState='error';qs('tpbi-status').textContent='Xato: '+(e.message||e);preview=[];render();}finally{qs('tpbi-preview').disabled=false;}}
async function writeChiefNotices(group,actor,importId){const db=firebase.database();const stats={sent:0,unrouted:[]};
 for(const [districtId,rows] of group){const chiefs=districtChiefs(districtId);
  if(!chiefs.length){stats.unrouted.push(path(districtId));continue;}
  const id=db.ref('UserNotifications').push().key,now=Date.now();
  const payload={id,kind:'activity',action:'tp_workzone_assignment_needed',read:false,
   title:`${rows.length} ta TP/KTP uchun U/J biriktirish kerak`,
   commentText:`Excel importidan: ${rows.slice(0,8).map(x=>x.name).join(', ')}${rows.length>8?' va boshqalar':''}. Boshqaruv panelidan U/J ni biriktiring.`,
   actorUid:actor.uid,actorName:actor.fullName||'Bosh admin',actorRole:'Bosh administrator',
   folderPath:path(districtId),workZoneName:'Ustalik joyi kiritilmagan',
   importId,createdAt:now,expiresAt:now+180*86400000};
  const updates={};chiefs.forEach(uid=>{updates[`UserNotifications/${uid}/${id}`]=payload;});
  await db.ref().update(updates);stats.sent+=chiefs.length;
  if(window.HETKPush&&typeof window.HETKPush.safeSendToUsers==='function'){
   try{await window.HETKPush.safeSendToUsers(chiefs,'notifications',payload.title,payload.commentText,{action:payload.action});}catch(e){console.warn('Push yuborilmadi',e);}
  }
 }return stats;}
async function saveAll(){
 if(!isAdmin()||currentState==='saving'||!preview.some(r=>r.status==='ready'||r.status==='unassigned'))return;
 if(!window.confirm('Tekshirilgan yangi TP/KTP/GKTP larni Firebase bazasiga qo‘shishni tasdiqlaysizmi? Mavjud obyektlar o‘zgarmaydi.'))return;
 const actor=currentUser(),db=firebase.database(),importId=db.ref('TPs').push().key;
 currentState='saving';qs('tpbi-save').disabled=true;qs('tpbi-preview').disabled=true;
 const missing=new Map();let done=0,failed=0;
 // Previewdan keyin yangi TP paydo bo'lgan bo'lsa takror yaratmaymiz.
 try{existingTPs=(await db.ref('TPs').once('value')).val()||existingTPs;}catch(e){currentState='ready';qs('tpbi-preview').disabled=false;qs('tpbi-status').textContent='Joriy bazani qayta tekshirib bo‘lmadi. Saqlash bekor qilindi: '+(e.message||e);render();return;}
 const queue=preview.filter(r=>r.status==='ready'||r.status==='unassigned');
 const unique=[];for(const r of queue){if(matchExisting(r.folderId,r.typed).length){r.status='duplicate';r.message='Saqlashdan avval bazada mavjudligi aniqlanib, o‘tkazib yuborildi';}else unique.push(r);}
 for(let offset=0;offset<unique.length;offset+=CHUNK_SIZE){
  const pack=unique.slice(offset,offset+CHUNK_SIZE);
  const entries=pack.map(r=>{
    const id=db.ref('TPs').push().key,now=Date.now();
    const zonesMap=Object.fromEntries(r.zoneIds.map(x=>[x,true]));
    const value={name:r.name,lat:String(r.gps.lat),lng:String(r.gps.lng),
     folders:{[r.folderId]:true},primaryFolderId:r.folderId,folderId:r.folderId,
     workZones:zonesMap,primaryWorkZoneId:r.zoneIds[0]||'',workZoneId:r.zoneIds[0]||'',
     workZoneName:r.zoneIds[0]?(zones[r.zoneIds[0]]||{}).name||'':'',
     workZoneNames:Object.fromEntries(r.zoneIds.map(x=>[x,(zones[x]||{}).name||''])),
     workZoneAssignmentStatus:r.zoneIds.length?'assigned':'unassigned',
     importSource:'excel',importBatchId:importId,importedAt:now,
     power:null,status:'',images:[],note:'',
     createdAt:now,createdBy:actor.fullName||'Bosh admin',createdByUid:actor.uid,
     createdByRole:'Bosh administrator',updatedAt:now,updatedBy:actor.fullName||'Bosh admin'};
    return {id,value,before:null,row:r};
  });
  let batchSucceeded=false;
  if(window.HETKData&&typeof window.HETKData.saveTPsBatch==='function'){
   try{await window.HETKData.saveTPsBatch(entries);batchSucceeded=true;}
   catch(e){console.warn('TP import paketi qayta alohida sinab ko‘riladi:',e);}
  }
  for(const item of entries){const r=item.row;
   try{
    if(!batchSucceeded)await window.HETKData.saveTP(item.id,item.value,null);
    r.status='done';r.message=r.zoneIds.length?'Saqlandi':'Saqlandi — U/J kiritilmagan';r.savedId=item.id;
    if(!r.zoneIds.length){if(!missing.has(r.districtId))missing.set(r.districtId,[]);missing.get(r.districtId).push(r);}
    existingTPs[item.id]=item.value;done++;
   }catch(e){failed++;r.status='error';r.message='Saqlash xatosi: '+(e.message||e);}
  }
  qs('tpbi-status').textContent=`Saqlanmoqda: ${done} ta tayyor, ${failed} ta xato`;render();
  await new Promise(resolve=>setTimeout(resolve,25));
 }
 let noticeInfo={sent:0,unrouted:[]},noticeError='';
 try{noticeInfo=await writeChiefNotices(missing,actor,importId);}catch(e){noticeError=String(e.message||e);}
 currentState='complete';imported=true;render();qs('tpbi-preview').disabled=false;
 qs('tpbi-status').textContent=`Import natijasi: ${done} ta saqlandi, ${failed} ta xato. Bosh muhandislarga ${noticeInfo.sent} ta xabarnoma yozildi.${noticeInfo.unrouted.length?' Bosh muhandis topilmagan hududlar: '+noticeInfo.unrouted.join('; ')+'.':''}${noticeError?' Bildirishnoma xatosi: '+noticeError:''}`;
}
function downloadReport(){if(!preview.length)return;const lines=[['Qator','TP nomi','Papka','U/J','Holat','Natija'],...preview.map(r=>[r.line,r.name,r.path,r.workZoneLabel,r.status,r.message])];
 const csv='\uFEFF'+lines.map(row=>row.map(value=>'"'+String(value??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.href=url;a.download='HETK-TP-import-natija.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
async function refresh(){if(!isAdmin())return;ensureProfileTab();try{await loadLookup();}catch(e){qs('tpbi-status').textContent='Papka yuklanmadi: '+(e.message||e);}}
document.addEventListener('hetk-profile-opened',()=>{ensureProfileTab();if(isAdmin())refresh();});
document.addEventListener('hetk-auth-user-updated',ensureProfileTab);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensureProfileTab);else ensureProfileTab();
window.HETKTPBulkImport={base,norm,typeAndNumber,findHeader,parseGPS,loadRows,findFeeder,findDistrictFromName,pickZones,districtChiefs,debugSetData:(f,z,u,tp)=>{folders=f;zones=z;users=u;existingTPs=tp;}};
})();
