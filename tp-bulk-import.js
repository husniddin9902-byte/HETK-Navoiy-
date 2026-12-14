/* HETK Navoiy v95 — Bosh admin TP/KTP/GKTP ommaviy importi.
   Mavjud TPs/TPsBy... indekslari HETKData.saveTP orqali yangilanadi.
   Faqat mavjud PS/fiderlarga biriktiradi; noto'g'ri moslikda import qilmaydi. */
(function(){
'use strict';
const MAX_ROWS=15000, CHUNK_SIZE=50;
const CHIEF_ROLES=new Set(['district_chief_engineer','chief_engineer','regional_chief_engineer']);
let folders={}, zones={}, users={}, existingTPs={}, preview=[], repairPreview=[], columns=[], imported=false;
let reportHeaders=[];
let currentState='idle';
let startedAt=0,lastActivityAt=0,progressTimer=null,progressLabel='',progressCurrent=0,progressTotal=0;
const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
function startProgress(stage,total=0){
 startedAt=lastActivityAt=Date.now();progressLabel=stage;progressCurrent=0;progressTotal=total;
 if(progressTimer)clearInterval(progressTimer);
 progressTimer=setInterval(showProgress,1000);showProgress();
}
function updateProgress(stage,current,total){
 progressLabel=stage;progressCurrent=current;progressTotal=total||0;lastActivityAt=Date.now();showProgress();
}
function finishProgress(){if(progressTimer){clearInterval(progressTimer);progressTimer=null;}showProgress();}
function showProgress(){
 const el=qs('tpbi-progress'),status=qs('tpbi-status');if(!el||!status)return;
 const running=currentState==='loading'||currentState==='saving';
 el.hidden=!running;const elapsed=startedAt?Math.floor((Date.now()-startedAt)/1000):0;
 const percent=progressTotal?Math.min(100,Math.floor(progressCurrent/progressTotal*100)):null;
 const bar=qs('tpbi-progress-bar'),text=qs('tpbi-progress-text');
 if(bar){bar.style.width=(percent===null?100:percent)+'%';bar.classList.toggle('tpbi-indeterminate',percent===null);}
 if(text)text.textContent=progressLabel+(percent===null?'':` — ${progressCurrent}/${progressTotal} (${percent}%)`)+` · ${elapsed} soniya`;
 if(running&&Date.now()-lastActivityAt>20000){status.textContent='Jarayon kutilganidan uzoq davom etmoqda. Internet/Firebase aloqasini tekshiring. Saqlash davom etayotgan bo‘lsa, sahifani qayta yuklamang.';}
}

const qs=id=>document.getElementById(id);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function currentUser(){return window.HETKAuth&&window.HETKAuth.currentUser;}
function isAdmin(){const u=currentUser();return !!(u&&u.role==='super_admin'&&u.active!==false);}
const cyrMap=Object.assign({},...Object.entries({
 а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'ts',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'i',ь:'',э:'e',ю:'yu',я:'ya',қ:'q',ғ:'g',ҳ:'h',ў:'o',і:'i',ї:'yi',є:'ye'
}).map(([k,v])=>({[k]:v})));
function base(s){return String(s??'').normalize('NFKC').toLocaleLowerCase('uz').replace(/[а-яёқғҳўієї]/g,x=>cyrMap[x]??x).replace(/['’‘ʻʼ`´]/g,'').replace(/[№]/g,' ').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');}
function norm(s){return base(s).replace(/\b(ps|ns|podstansiya|nimstansiya|fider|fedir|linya|liniya|linia|tetk|tet|shet)\b/g,' ').replace(/\s+/g,' ').trim();}
function regionKey(s){return norm(s).replace(/\b(hf|hfk|viloyat|viloyati|vil|filial|oblast|obl)\b/g,' ').replace(/q/g,'k').replace(/\s+/g,' ').trim();}
async function readWithTimeout(promise,label,ms=60000){
 let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label+' 60 soniyada javob bermadi. Internet/Firebase aloqasini tekshiring.')),ms);})]);}
 finally{if(timer)clearTimeout(timer);}
}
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
 if((lat===null||lng===null)&&fields.coords!==undefined){const raw=String(row[fields.coords]||'').trim();
   let pair=raw.split(/[;\n|]/).map(x=>x.trim()).filter(Boolean);
   if(pair.length!==2){pair=raw.match(/[-+]?\d{1,3}[.,]\d+|[-+]?\d{1,3}/g)||[];}
   if(pair.length===2){lat=validLatitude(pair[0]);lng=validLongitude(pair[1]);}
 }
 if(lat===null||lng===null)return null;
 // O‘zbekiston doirasidagi koordinata: kenglik/uzunlik almashtirib yuborilmasin.
 if(!Number.isFinite(lat)||!Number.isFinite(lng)||lat<36.5||lat>46||lng<55||lng>75)return null;
 return {lat,lng};}
function findHeader(cols){const keys={
 district:['tetk','tuman','shahar','res','rayon','hudud','tuman shahar','tet','shet','tuman nomi','res nomi','esp','elektr taminoti korxonasi'],
 ps:['ns','ps','podstansiya','podstantsiya','nimstansiya','podstansiya nomi','podstantsiya nomi','ns nomi','ps nomi'],
 feeder:['fider','fedir','linya','liniya','feeder','fider nomi','fider liniya'],
 tp:['tp','ktp','gktp','tp raqami','ktp raqami','tp ktp','transformator punkti','tp nomi','tp ktp raqami'],
 lat:['lat','latitude','kenglik','shimoliy kenglik','gps kenglik','shirota'],
 lng:['lng','lon','long','longitude','uzunlik','sharqiy uzunlik','gps uzunlik','dolgota'],
 coords:['gps','koordinata','koordinatalar','kordinata','kordinatalar','geolokatsiya','location','geografik koordinata'],
 zone:['uj','u j','ustalik joyi','ustalik','uj raqami','uj nomi','master'],
 region:['viloyat','oblast','filial','region']
 };let match={},score=0;cols.forEach((h,i)=>{const n=base(h);Object.entries(keys).forEach(([key,aliases])=>{if(match[key]===undefined&&(aliases.some(a=>n===a||(a.length<5?n.split(' ').includes(a):n.includes(a))))){match[key]=i;score++;}});});
 return {fields:match,score:score+(match.ps!==undefined?2:0)+(match.feeder!==undefined?2:0)+(match.tp!==undefined?2:0)};}
async function loadRows(file){const buf=await file.arrayBuffer();if(buf.byteLength>24*1024*1024)throw Error('Fayl 24 MB dan katta. Uni qismlarga ajrating.');
 if(/\.csv$/i.test(file.name)){const text=new TextDecoder('utf-8').decode(buf);let lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim());
  const sep=(lines[0].match(/;/g)||[]).length>(lines[0].match(/,/g)||[]).length?';':',';
  const parse=line=>{let cells=[],cur='',quote=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(quote&&line[i+1]==='"'){cur+='"';i++;}else quote=!quote;}else if(c===sep&&!quote){cells.push(cur);cur='';}else cur+=c;}cells.push(cur);return cells;};
  const out=[];
  for(let i=0;i<lines.length;i++){out.push(parse(lines[i]));if(i&&i%300===0){updateProgress('CSV qatorlari o‘qilmoqda',i,lines.length);await tick();}}
  return out;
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
 const sheetRows=Array.from(doc.getElementsByTagNameNS('*','row'));
 for(let ri=0;ri<sheetRows.length;ri++){
  const row=sheetRows[ri];const output=[];local(row,'c').forEach(c=>{const col=(c.getAttribute('r')||'A1').match(/^[A-Z]+/i);if(!col)return;let index=0;for(const letter of col[0].toUpperCase())index=index*26+(letter.charCodeAt(0)-64);index--;
   const v=local(c,'v')[0],t=c.getAttribute('t');let value=v?v.textContent:'';
   if(t==='s')value=shared[Number(value)]||'';
   else if(t==='inlineStr')value=local(c,'t').map(x=>x.textContent||'').join('');
   output[index]=String(value??'');
 });rows.push(output);
  if(ri&&ri%250===0){updateProgress('Excel qatorlari o‘qilmoqda',ri,sheetRows.length);await tick();}
 }
 return rows;}
function matchesName(a,b){const x=norm(a),y=norm(b);return !!x&&!!y&&(x===y||x.replace(/\s/g,'')===y.replace(/\s/g,''));}
function onlyCandidatesWithin(ids,scope){return ids.filter(id=>inside(id,scope));}
function findDistrictFromName(raw,scope){const wanted=norm(raw);if(!wanted)return [];
 return Object.keys(folders).filter(id=>inside(id,scope)&&isDistrict(folders[id])&&matchesName(folders[id].name,raw))
  .filter(id=>!ancestors(id).slice(1).some(parent=>inside(parent,scope)&&isDistrict(folders[parent])&&matchesName(folders[parent].name,raw)));}
// Bu ikki transliteratsiya amaliy Excel namunasida ayni PS nomining variantlari.
// Umumiy u/o almashtirish QILINMAYDI: begona PSlarga noto'g'ri biriktirib qo'ymaslik kerak.
function psMatchKey(value){return norm(value).replace(/\bxujaqul\b/g,'xojaqul');}
function psVoltage(value){const m=String(value||'').match(/(\d{1,3})\s*\/\s*(\d{1,3})/);return m?Number(m[1])+'/'+Number(m[2]):'';}
function psCore(value){return psMatchKey(value).replace(/(?:^|\s)\d{2,3}\s+\d{1,3}(?=\s|$)/g,' ').replace(/\s+/g,' ').trim();}
function explicitPsCandidates(psRaw,within){const k=psMatchKey(psRaw);if(!k)return [];
 const possible=Object.keys(folders).filter(id=>isPS(folders[id])&&inside(id,within));
 // Avval aniq nomni qidiramiz. Excelda Xujaqul, papkada Xo‘jaqul
 // bo'lsa faqat shu ma'lum variantni va kuchlanishni moslaymiz.
 let matches=possible.filter(id=>matchesName(folders[id].name,psRaw));
 if(matches.length)return matches;
 matches=possible.filter(id=>psMatchKey(folders[id].name)===k);
 if(matches.length)return matches;
 // Kuchlanish bir tomonda yozilmagan bo'lsa, PS nomining asosi bilan
 // solishtiramiz; ikkala tomonda kuchlanish bo'lsa, aynan mos kelishi shart.
 const rawV=psVoltage(psRaw),core=psCore(psRaw);
 return possible.filter(id=>{
  const name=folders[id].name||'',candidateV=psVoltage(name);
  return !!core&&psCore(name)===core&&(!rawV||!candidateV||rawV===candidateV);
 });
}
// Ayrim hududiy Excel jadvallarida NS/PS ustuni faqat kuchlanishni (35/10) bildiradi.
// Kuchlanish PS identifikatori emas; bunday qator faqat PS papkasi oldindan tanlanganda qabul qilinadi.
function voltageOnly(raw){
 const s=String(raw??'').trim();
 const m=s.match(/^(?:(?:ps|ns|пс|нс)\s*[-:]?\s*)?(\d{1,3})\s*\/\s*(\d{1,3})\s*(?:k[vв]|кв)?$/i);
 return m?Number(m[1])+'/'+Number(m[2]):'';
}
function selectedPSVoltageMatches(psId,raw){
 const vol=voltageOnly(raw),f=folders[psId];if(!vol||!f)return false;
 const named=String(f.name||'').match(/(\d{1,3})\s*\/\s*(\d{1,3})/);
 // Nomda kuchlanish yozilmagan bo'lsa Excelning birgina kuchlanishi PSni rad etishga asos bo'lmaydi.
 return !named||Number(named[1])+'/'+Number(named[2])===vol;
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
// v94: U/J to'g'ridan-to'g'ri fiderga yoki uning ota papkasiga biriktirilgan bo'lishi mumkin.
// Eng yaqin biriktirish ustuvor. Masalan, fiderning o'zida 1 ta U/J bo'lsa, PSga
// yoki TETga biriktirilgan boshqa U/J borligi uni bekor qilmaydi.
// Eng yaqin darajada 2+ U/J bo'lsa, bitta TPni ulardan biriga TAXMINAN bermaymiz.
function inheritedZones(feederId){
 const lineage=ancestors(feederId),matches=[];
 for(const [id,zone] of Object.entries(zones)){
  const roots=zone&&zone.folders||{};let distance=Infinity;
  for(const root of Object.keys(roots)){
   if(roots[root]===true||roots[root]===1){const index=lineage.indexOf(root);if(index>=0&&index<distance)distance=index;}
  }
  if(Number.isFinite(distance))matches.push({id,distance});
 }
 if(!matches.length)return {ids:[],reason:'Ustalik joyi kiritilmagan'};
 const minimum=Math.min(...matches.map(item=>item.distance));
 const best=matches.filter(item=>item.distance===minimum).map(item=>item.id);
 if(best.length!==1)return {ids:[],reason:`Fiderga ${best.length} ta U/J mos keldi — bosh muhandis biriktirsin`};
 return {ids:best,reason:''};
}
function pickZones(feederId,row,fieldZone){const candidates=zoneCandidates(feederId);let selection=[];
 if(fieldZone!==undefined&&String(row[fieldZone]||'').trim()){
  const names=String(row[fieldZone]).split(/[;,|]/).map(x=>x.trim()).filter(Boolean);
  for(const name of names){const hits=candidates.filter(id=>matchesName((zones[id]||{}).name,name));if(hits.length!==1)return {ids:[],reason:'Excel U/J mos kelmadi: '+name};selection.push(hits[0]);}
  return {ids:[...new Set(selection)],reason:''};
 }
 return inheritedZones(feederId);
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
   <div class="tpbi-controls">
    <label>1. Viloyat / HF<select id="tpbi-region"></select></label>
    <label>2. TET / ShET<select id="tpbi-district"><option value="">Barcha tuman/shaharlar</option></select></label>
    <label>3. PS<select id="tpbi-ps"><option value="">Barcha PSlar</option></select></label>
    <label>4. Fider<select id="tpbi-feeder"><option value="">Barcha fiderlar</option></select></label>
    <label>5. Excel (.xlsx / .csv)<input type="file" id="tpbi-file" accept=".xlsx,.csv"></label>
   </div>
   <p class="tpbi-note">Excel namunasi majburiy emas. ЭСП / TETK — tuman/shahar, HF — viloyat. «Подстанция», «Широта», «Долгота» taniladi. Ustunlarni tekshiring: TETKni «Viloyat/HF»ga emas, «TET/ShET»ga moslang. Aniq PS/fider tanlansa, TP raqami va GPS yetadi.</p>
   <details id="tpbi-column-box" class="tpbi-column-box" hidden open><summary>Excel ustunlarini moslashtirish</summary><div id="tpbi-column-mapping" class="tpbi-mapping"></div></details>
   <div class="tpbi-actions"><button type="button" id="tpbi-preview" class="tpbi-main">Tekshirish</button><button type="button" id="tpbi-save" disabled>Importni tasdiqlash</button><button type="button" id="tpbi-export" disabled>Saqlanmagan va takrorlarni Excelga olish</button></div>
   <p id="tpbi-status" role="status" aria-live="polite"></p>
   <div id="tpbi-progress" class="tpbi-progress" hidden role="status" aria-live="polite"><div id="tpbi-progress-text"></div><div class="tpbi-progress-track"><div id="tpbi-progress-bar"></div></div></div>
   <div id="tpbi-summary" class="tpbi-summary"></div>
   <div class="tpbi-table-scroll"><table><thead><tr><th>Qator</th><th>TP / KTP / GKTP</th><th>Topilgan yo‘l</th><th>U/J</th><th>Natija</th></tr></thead><tbody id="tpbi-rows"></tbody></table></div>
   <p class="tpbi-note">Fiderga aniq bir U/J biriktirilgan bo‘lsa, Excelda U/J ustunisiz ham avtomatik olinadi. Bir xil darajada bir nechta U/J bo‘lsa, bosh muhandis aniqlashtiradi. Mos kelmagan PS/fiderlar bazaga yozilmaydi.</p>
   <details id="tpbi-repair-box" class="tpbi-column-box"><summary>Oldin import qilingan, U/Jsi bo‘sh TP lar</summary>
   <p class="tpbi-note">Faqat Excel orqali avval kiritilgan va hozircha U/J belgilanmagan TP lar tekshiriladi. Mavjud boshqa maydonlar o‘zgartirilmaydi.</p>
   <div class="tpbi-actions"><button type="button" id="tpbi-repair-preview">U/Jni qayta tekshirish</button><button type="button" id="tpbi-repair-apply" disabled>Aniq topilgan U/Jlarni biriktirish</button></div>
   <p id="tpbi-repair-status" role="status" aria-live="polite"></p>
   <div class="tpbi-table-scroll"><table><thead><tr><th>TP / KTP / GKTP</th><th>Fider</th><th>U/J natijasi</th></tr></thead><tbody id="tpbi-repair-rows"></tbody></table></div>
   </details>
   <section id="tpbi-final" class="tpbi-final" hidden aria-live="polite" aria-label="Importning yakuniy statistikasi"></section></div>`;
  main.appendChild(section);
  qs('tpbi-region').addEventListener('change',()=>{fillDistricts();resetPreview();});
  qs('tpbi-district').addEventListener('change',()=>{fillPSs();resetPreview();});
  qs('tpbi-ps').addEventListener('change',()=>{fillFeeders();resetPreview();});
  qs('tpbi-feeder').addEventListener('change',resetPreview);
  qs('tpbi-file').addEventListener('change',()=>{resetPreview();if(qs('tpbi-column-box'))qs('tpbi-column-box').hidden=true;});
  qs('tpbi-preview').addEventListener('click',makePreview);
  qs('tpbi-save').addEventListener('click',saveAll);
  qs('tpbi-export').addEventListener('click',downloadReport);
  qs('tpbi-repair-preview').addEventListener('click',previewExistingUnassigned);
  qs('tpbi-repair-apply').addEventListener('click',applyExistingUnassigned);
 }
 btn.hidden=false;
}
async function loadLookup(){
 const db=firebase.database();
 const paths=['Folders','WorkZones','users','TPs'];
 const snaps=[];
 for(let i=0;i<paths.length;i++){
  updateProgress('Firebase: '+paths[i]+' ma’lumotlarini o‘qish',i,paths.length);
  snaps.push(await readWithTimeout(db.ref(paths[i]).once('value'),paths[i]));
 }
 [folders,zones,users,existingTPs]=snaps.map(s=>s.val()||{});
 updateProgress('Papka ro‘yxati tayyor',paths.length,paths.length);
 const reg=qs('tpbi-region');if(!reg)return;
 const was=reg.value;reg.replaceChildren();
 rootIds().sort((a,b)=>String(folders[a].name).localeCompare(String(folders[b].name),'uz')).forEach(id=>{
  const op=document.createElement('option');op.value=id;op.textContent=folders[id].name||id;reg.append(op);
 });
 if([...reg.options].some(o=>o.value===was))reg.value=was;
 fillDistricts();
}
function putOption(select,id,label){const op=document.createElement('option');op.value=id;op.textContent=label;select.append(op);}
function restore(select,wanted){if([...select.options].some(o=>o.value===wanted))select.value=wanted;}
function setSelectionDisabled(flag){
 ['tpbi-region','tpbi-district','tpbi-ps','tpbi-feeder','tpbi-file'].forEach(id=>{const el=qs(id);if(el)el.disabled=flag;});
 if(!flag){const feeder=qs('tpbi-feeder');if(feeder)feeder.disabled=!qs('tpbi-ps').value;}
}
function resetPreview(){if(currentState==='saving'||currentState==='loading')return;preview=[];reportHeaders=[];resetRepair();currentState='idle';const status=qs('tpbi-status');if(status)status.textContent='Hudud yoki fayl o‘zgardi. Yangi tekshiruvni boshlang.';render();}
function fillDistricts(){
 const reg=qs('tpbi-region'),sel=qs('tpbi-district');if(!reg||!sel)return;
 const chosen=sel.value;sel.replaceChildren();putOption(sel,'','Barcha tuman/shaharlar');
 if(reg.value&&folders[reg.value])Object.keys(folders).filter(id=>id!==reg.value&&inside(id,reg.value)&&isDistrict(folders[id])&&
   !ancestors(id).slice(1).some(a=>a!==reg.value&&inside(a,reg.value)&&isDistrict(folders[a])))
  .sort((a,b)=>path(a).localeCompare(path(b),'uz')).forEach(id=>putOption(sel,id,folders[id].name||id));
 restore(sel,chosen);fillPSs();
}
// PS ro'yxatida allaqachon tanlangan HF/TET yo'lini takrorlamaymiz.
// Ichma-ich PSlar ota-PSdan keyin "↳" bilan ko'rsatiladi.
// Option.value esa doim haqiqiy folder ID: import va Firebase yo'llari o'zgarmaydi.
function fillPSs(){
 const sel=qs('tpbi-ps'),district=qs('tpbi-district'),reg=qs('tpbi-region');if(!sel||!reg)return;
 const chosen=sel.value;sel.replaceChildren();putOption(sel,'','Barcha PSlar');
 const scope=(district&&district.value)||reg.value;
 if(scope&&folders[scope]){
  const ids=Object.keys(folders).filter(id=>id!==scope&&inside(id,scope)&&isPS(folders[id]))
   .sort((a,b)=>path(a).localeCompare(path(b),'uz'));
  const counts=new Map();
  ids.forEach(id=>{const key=norm(folders[id].name);counts.set(key,(counts.get(key)||0)+1);});
  ids.forEach(id=>{
   const parentPs=ancestors(id).slice(1).filter(a=>a!==scope&&inside(a,scope)&&isPS(folders[a]));
   const name=String(folders[id].name||id).trim();
   let label='↳ '.repeat(Math.min(parentPs.length,4))+name;
   // Bir xil nomdagi PSlar bo'lsa, faqat o'shanda ota papkani ko'rsatamiz.
   if((counts.get(norm(name))||0)>1){
    const parentId=parentPs[0]||ancestors(id).slice(1).find(a=>a!==scope&&inside(a,scope)&&isDistrict(folders[a]));
    if(parentId)label+=' ('+folders[parentId].name+' ichida)';
   }
   putOption(sel,id,label);
   // To'liq yo'lni faqat sichqoncha bilan ustiga borganda tekshirish uchun qoldiramiz.
   sel.lastElementChild.title=path(id);
  });
 }
 restore(sel,chosen);fillFeeders();
}
function feederFolderIds(psId){return Object.keys(folders).filter(id=>id!==psId&&inside(id,psId)&&!isPS(folders[id])&&
 !ancestors(id).slice(1).some(a=>a!==psId&&inside(a,psId)&&isPS(folders[a])));}
function fillFeeders(){
 const sel=qs('tpbi-feeder'),ps=qs('tpbi-ps');if(!sel||!ps)return;
 const chosen=sel.value;sel.replaceChildren();putOption(sel,'','Barcha fiderlar');
 sel.disabled=!ps.value;
 if(ps.value&&folders[ps.value])feederFolderIds(ps.value).sort((a,b)=>path(a).localeCompare(path(b),'uz'))
  .forEach(id=>putOption(sel,id,folders[id].name||id));
 restore(sel,chosen);
}
function selectedScope(){const region=qs('tpbi-region').value,district=qs('tpbi-district').value,ps=qs('tpbi-ps').value,feeder=qs('tpbi-feeder').value;
 if(!region||!folders[region])throw Error('Viloyat/HF tanlanmagan.');
 if(district&&!inside(district,region))throw Error('Tuman viloyatga mos emas.');
 if(ps&&!inside(ps,district||region))throw Error('PS tanlangan hududga mos emas.');
 if(feeder&&(!ps||!inside(feeder,ps)||!feederFolderIds(ps).includes(feeder)))throw Error('Fider tanlangan PSga mos emas.');
 return {region,district,ps,feeder};
}
function importCounts(){
 const c={done:0,error:0,duplicate:0,ready:0,unassigned:0};
 for(const r of preview)if(Object.prototype.hasOwnProperty.call(c,r.status))c[r.status]++;
 return {...c,pending:c.ready+c.unassigned,total:preview.length};
}
// Tasdiqlashdan oldin faqat xato/takrorlar. Saqlashdan keyin ishlanmay qolgan
// tayyor qatorlar ham saqlanmagan hisobotiga kiradi. Saqlanganlar HECH QACHON kirmaydi.
function reportableRows(){return preview.filter(r=>r.status==='error'||r.status==='duplicate'||
 (currentState==='complete'&&(r.status==='ready'||r.status==='unassigned')));}
function reportStatus(r){if(r.status==='duplicate')return 'Mavjud — takror saqlanmadi';
 if(r.status==='error')return 'Saqlanmadi — xato';return 'Saqlanmadi — ishlanmagan';}
function render(){const tbody=qs('tpbi-rows'),stats=qs('tpbi-summary'),save=qs('tpbi-save'),foot=qs('tpbi-final'),exportBtn=qs('tpbi-export');if(!tbody)return;
 const c=importCounts();
 if(stats)stats.textContent=`Jami: ${c.total} · Saqlandi: ${c.done} · Topilmadi / xato: ${c.error} · Mavjud (takror saqlanmadi): ${c.duplicate} · Hali saqlanmagan: ${c.pending}`;
 const view=preview.slice(0,300);
 tbody.innerHTML=view.map(r=>`<tr><td>${r.line}</td><td>${escape(r.name||'—')}</td><td>${escape(r.path||'—')}</td><td>${escape(r.workZoneLabel||'—')}</td><td class="tpbi-${escape(r.status)}">${escape(r.message)}</td></tr>`).join('');
 if(preview.length>300)tbody.insertAdjacentHTML('beforeend',`<tr><td colspan="5">Yana ${preview.length-300} ta qator (quyidagi Excel hisobotda faqat saqlanmagan va takrorlar bo‘ladi).</td></tr>`);
 save.disabled=!c.pending||currentState==='saving'||currentState==='loading'||!isAdmin();
 if(exportBtn){exportBtn.disabled=!reportableRows().length||currentState==='saving'||currentState==='loading';
   exportBtn.title=reportableRows().length?'Muvaffaqiyatli saqlangan TP lar bu faylga kirmaydi':'Saqlanmagan yoki takroriy qator yo‘q';}
 if(foot){foot.hidden=!c.total;foot.innerHTML=c.total?`<h3>${currentState==='complete'?'Import yakuniy natijasi':'Excel tekshiruv natijasi'}</h3>
  <div class="tpbi-final-grid">
   <div class="tpbi-final-item tpbi-final-saved"><strong>${c.done}</strong><span>Saqlandi</span></div>
   <div class="tpbi-final-item tpbi-final-errors"><strong>${c.error}</strong><span>Topilmadi / xato</span></div>
   <div class="tpbi-final-item tpbi-final-duplicates"><strong>${c.duplicate}</strong><span>Mavjud, qayta saqlanmadi</span></div>
   <div class="tpbi-final-item tpbi-final-pending"><strong>${c.pending}</strong><span>Hali saqlanmagan</span></div>
  </div><p class="tpbi-final-note">Jami ${c.total} qator. Excel hisobotiga faqat xato va takrorlar${currentState==='complete'?', shuningdek ishlanmay qolgan qatorlar':''} kiritiladi. Saqlangan ${c.done} ta TP hisobotda bo‘lmaydi.</p>`:'';}
}
const COLUMN_LABELS={region:'Viloyat/HF (bo‘lsa)',district:'TET/ShET / TETK',ps:'NS/PS',feeder:'Fider',tp:'TP raqami',lat:'Kenglik (lat)',lng:'Uzunlik (lng)',coords:'Umumiy GPS',zone:'U/J'};
let mappingHeaders=[],mappingDefaults={},mappingFileName='';
function columnMappings(headers,defaults){
 const details=qs('tpbi-column-box'),root=qs('tpbi-column-mapping');if(!details||!root)return;
 const same=mappingFileName===(qs('tpbi-file').files[0]||{}).name&&mappingHeaders.join('\u0000')===headers.join('\u0000');
 if(same)return;
 mappingHeaders=headers.map(String);mappingDefaults={...defaults};mappingFileName=(qs('tpbi-file').files[0]||{}).name||'';
 root.replaceChildren();
 for(const [key,title] of Object.entries(COLUMN_LABELS)){
  const label=document.createElement('label');label.textContent=title;const sel=document.createElement('select');sel.dataset.column=key;
  putOption(sel,'','— Yo‘q / ishlatilmaydi —');
  headers.forEach((value,i)=>putOption(sel,String(i),`${i+1}. ${value||'Nomsiz ustun'}`));
  if(defaults[key]!==undefined)sel.value=String(defaults[key]);
  label.append(sel);root.append(label);
 }
 details.hidden=false;
}
function activeMapping(defaults){
 const box=qs('tpbi-column-box');if(!box||box.hidden)return defaults;
 const fields={};box.querySelectorAll('select[data-column]').forEach(el=>{if(el.value!=='')fields[el.dataset.column]=Number(el.value);});return fields;
}
async function makePreview(){
 if(!isAdmin()||currentState==='loading'||currentState==='saving')return;
 const file=qs('tpbi-file').files[0];if(!file){qs('tpbi-status').textContent='Excel faylni tanlang.';return;}
 currentState='loading';qs('tpbi-preview').disabled=true;qs('tpbi-save').disabled=true;
 qs('tpbi-status').textContent='Fayl va papkalar tekshirilmoqda…';startProgress('Import ma’lumotlarini olish');setSelectionDisabled(true);
 try{
  await loadLookup();
  const selection=selectedScope();
  updateProgress('Excel fayl o‘qilmoqda',0,0);
  const raw=await loadRows(file);if(!raw.length)throw Error('Jadval bo‘sh.');
  let best={score:-1,index:0,fields:{}};
  raw.slice(0,20).forEach((row,i)=>{
   const matched=findHeader(row);
   const headerSignals=Object.keys(matched.fields).filter(x=>['tp','lat','lng','coords','ps','feeder','district'].includes(x)).length;
   // KTP-5 yozilgan ma’lumot qatorini nomi noma’lum ustunlar o‘rniga sarlavha deb qabul qilmaymiz.
   if(headerSignals>=2&&matched.score>best.score)best={...matched,index:i};
  });
  const headers=raw[best.index];reportHeaders=headers.map((value,i)=>String(value||`Ustun ${i+1}`));columnMappings(headers,best.fields);
  const fields=activeMapping(best.fields);
  if(fields.tp===undefined||((fields.lat===undefined||fields.lng===undefined)&&fields.coords===undefined))
   throw Error('TP raqami va GPS ustunlari aniqlanmadi. «Excel ustunlarini moslashtirish» bo‘limidan tanlang.');
  if(!selection.ps&&fields.ps===undefined)throw Error('PS tanlanmagan va Excelda NS/PS ustuni ko‘rsatilmagan.');
  if(!selection.feeder&&fields.feeder===undefined)throw Error('Fider tanlanmagan va Excelda Fider ustuni ko‘rsatilmagan.');
  if(!selection.district&&fields.district===undefined&&fields.region===undefined)throw Error('Barcha tumanlar tanlangan. Excelda TETK/tuman ustunini ko‘rsating yoki bitta tuman tanlang.');
  const rows=raw.slice(best.index+1).map((row,idx)=>({row,line:best.index+idx+2})).filter(x=>x.row.some(c=>String(c??'').trim()));
  if(rows.length>MAX_ROWS)throw Error(`Eng ko‘pi ${MAX_ROWS} ta qator. Faylni qismlarga bo‘ling.`);
  preview=[];const seen=new Set();let interpretedDistrictRows=0;
  // Qidiruvlarni bir marta indekslaymiz — har qatorda butun bazani qayta aylanmaymiz.
  const cacheDistrict=new Map(),cachePS=new Map(),cacheFeeder=new Map();
  const existingIndex=new Map();
  for(const tp of Object.values(existingTPs)){
   if(!tp)continue;const k=existingKey(tp),id=k.folderId;if(!id||!k.number)continue;
   const raw=base(tp.name||'');const type=/\b(?:gktp|ktp|tp)\b/.test(raw)?k.type:'*';
   for(const z of [type])existingIndex.set(`${id}|${k.number}|${z}`,true);
   for(const folder of Object.keys(tp.folders||{}))if(tp.folders[folder])existingIndex.set(`${folder}|${k.number}|${type}`,true);
  }
  for(let idx=0;idx<rows.length;idx++){
   const {row,line}=rows[idx];const psRaw=fields.ps===undefined?'':String(row[fields.ps]||'').trim();
   const feederRaw=fields.feeder===undefined?'':String(row[fields.feeder]||'').trim();const tpRaw=row[fields.tp];
   const typed=typeAndNumber(tpRaw,headers[fields.tp]),gps=parseGPS(row,fields);
   const result={line,name:typed.name,path:'',status:'error',message:'',workZoneLabel:'—',folderId:'',districtId:'',zoneIds:[],gps,typed,sourceRow:row.slice()};
   preview.push(result);
   const regionRaw=fields.region===undefined?'':String(row[fields.region]||'').trim();
   if(!typed.num){result.message='TP raqami aniqlanmadi';continue;}
   if(!gps){result.message='GPS koordinatasi noto‘g‘ri';continue;}
   let area=selection.district||selection.region;
   const districtRaw=fields.district===undefined?'':String(row[fields.district]||'').trim();
   // Xatirchi TETK kabi qiymat Excelning «Viloyat/HF» ustuniga xato
   // moslangan bo'lishi mumkin. Uni faqat TANLANGAN viloyat ichida yagona
   // TET/ShET sifatida tasdiqlasak tumanga ko'chiramiz; boshqa viloyatga o'tkazmaymiz.
   let districtFromRegion='';
   if(regionRaw&&regionKey(regionRaw)!==regionKey((folders[selection.region]||{}).name)){
    const key=`${selection.region}|${regionRaw}`;
    if(!cacheDistrict.has(key))cacheDistrict.set(key,findDistrictFromName(regionRaw,selection.region));
    const hits=cacheDistrict.get(key);
    if(hits.length===1){
     districtFromRegion=hits[0];
     if(selection.district&&districtFromRegion!==selection.district){
      result.message=`Excelda «${regionRaw}» tumani bor, lekin boshqa TET/ShET tanlangan`;continue;
     }
    }else{
     const hint=hits.length?'TET/ShET nomi takrorlangan':`«${regionRaw}» tanlangan «${(folders[selection.region]||{}).name||'viloyat'}» ichidan topilmadi`;
     result.message=`Hudud mos kelmadi: ${hint}. Excel ustunlarini tekshiring`;continue;
    }
   }
   if(districtRaw){
    const key=`${selection.region}|${districtRaw}`;
    if(!cacheDistrict.has(key))cacheDistrict.set(key,findDistrictFromName(districtRaw,selection.region));
    const matches=cacheDistrict.get(key);
    if(selection.district){if(!matches.includes(selection.district)){result.message='Excel TETK ustuni tanlangan tumanga mos emas';continue;}}
    else if(matches.length!==1){result.message=matches.length?'TET/ShET nomi takrorlangan':'TET/ShET topilmadi';continue;}
    if(districtFromRegion&&!matches.includes(districtFromRegion)){
     result.message='Excelning Viloyat/HF va TETK ustunlari turli tumanlarga tegishli';continue;
    }
    area=selection.district||matches[0];
   }else if(districtFromRegion){
    area=selection.district||districtFromRegion;
   }
   if(!selection.district&&!districtRaw&&!districtFromRegion){
    result.message='TET/ShET aniqlanmadi. Tuman tanlang yoki Excelda TETK ustunini moslang';continue;
   }
   if(districtFromRegion)interpretedDistrictRows++;
   // Excelning NS ustunida faqat 35/10 bo'lishi PS nomi degani emas.
   // Noto'g'ri PSga taxminiy yozmasdan, avval foydalanuvchi aniq PS tanlasin.
   let psId=selection.ps;
   if(psId){
    if(psRaw){
     if(voltageOnly(psRaw)){
      if(!selectedPSVoltageMatches(psId,psRaw)){
       result.message=`Excel NS kuchlanishi (${psRaw}) tanlangan PS kuchlanishiga mos emas`;continue;
      }
     }else{
      const key=`${area}|${psRaw}`;if(!cachePS.has(key))cachePS.set(key,explicitPsCandidates(psRaw,area));
      if(!cachePS.get(key).includes(psId)){result.message='Excel NS/PS ustuni tanlangan PSga mos emas';continue;}
     }
    }
   }else{
    if(voltageOnly(psRaw)){
     result.message=`Excel NS ustunida faqat «${psRaw}» kuchlanish bor. Tepadan aniq PSni tanlang`;continue;
    }
    const key=`${area}|${psRaw}`;if(!cachePS.has(key))cachePS.set(key,explicitPsCandidates(psRaw,area));
    const found=cachePS.get(key);if(found.length!==1){result.message=found.length?'Bir nechta PS mos keldi':'PS topilmadi';continue;}
    psId=found[0];
   }
   let feeder=selection.feeder;
   if(feeder){
    if(feederRaw){const key=`${psId}|${feederRaw}`;if(!cacheFeeder.has(key))cacheFeeder.set(key,findFeeder(psId,feederRaw));
     if(!cacheFeeder.get(key).includes(feeder)){result.message='Excel fideri tanlangan fiderga mos emas';continue;}}
   }else{
    const key=`${psId}|${feederRaw}`;if(!cacheFeeder.has(key))cacheFeeder.set(key,findFeeder(psId,feederRaw));
    const found=cacheFeeder.get(key);if(found.length!==1){result.message=found.length?'Bir nechta fider mos keldi':'Fider topilmadi';continue;}
    feeder=found[0];
   }
   result.folderId=feeder;result.districtId=findDistrictAncestor(feeder,selection.region);result.path=path(feeder);
   if(existingIndex.has(`${feeder}|${typed.num}|${typed.type}`)||existingIndex.has(`${feeder}|${typed.num}|*`)){
    result.status='duplicate';result.message='Mavjud TP — takror kiritilmaydi';continue;
   }
   const key=feeder+'|'+typed.num+'|'+typed.type;
   if(seen.has(key)){result.status='duplicate';result.message='Excel ichida takroriy TP — qayta saqlanmadi';continue;}
   seen.add(key);
   const zone=pickZones(feeder,row,fields.zone);result.zoneIds=zone.ids;
   if(zone.ids.length){result.status='ready';result.message='Importga tayyor';result.workZoneLabel=zone.ids.map(z=>zones[z].name||z).join(', ');}
   else{result.status='unassigned';result.message=zone.reason||'Ustalik joyi kiritilmagan';result.workZoneLabel='Ustalik joyi kiritilmagan';}
   if((idx+1)%75===0||idx===rows.length-1){updateProgress('Excel qatorlari tekshirilmoqda',idx+1,rows.length);render();await tick();}
  }
  imported=false;currentState='ready';
  const readyCount=preview.filter(r=>['ready','unassigned'].includes(r.status)).length;
  const errorRows=preview.filter(r=>r.status==='error');
  const errors=new Map();errorRows.forEach(r=>errors.set(r.message,(errors.get(r.message)||0)+1));
  const frequent=[...errors].sort((a,b)=>b[1]-a[1])[0];
  qs('tpbi-status').textContent=`Tekshiruv tugadi. ${readyCount} ta importga tayyor, ${errorRows.length} ta xato.`+
   (interpretedDistrictRows?` Excelda viloyat ustunidagi TETK qiymatlari ${interpretedDistrictRows} qatorda tumanga moslandi.`:'')+
   (frequent?` Eng ko‘p xato: ${frequent[0]} (${frequent[1]} qator).`:'')+
   (readyCount?' Ma’lumotlarni tekshirib, «Importni tasdiqlash»ni bosing.':' Importga tayyor qator yo‘q, ustunlar va hududni tekshiring.');
  render();
 }catch(e){currentState='error';qs('tpbi-status').textContent='Tekshirish xatosi: '+(e.message||e);preview=[];render();}
 finally{qs('tpbi-preview').disabled=false;finishProgress();setSelectionDisabled(false);}
}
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
 currentState='saving';qs('tpbi-save').disabled=true;qs('tpbi-preview').disabled=true;startProgress('Import boshlanmoqda');setSelectionDisabled(true);
 const missing=new Map();let done=0,failed=0;
 // Previewdan keyin yangi TP paydo bo'lgan bo'lsa takror yaratmaymiz.
 try{updateProgress('Firebase: mavjud TPlar tekshirilmoqda',0,0);existingTPs=(await readWithTimeout(db.ref('TPs').once('value'),'TPs')).val()||existingTPs;}catch(e){currentState='ready';qs('tpbi-preview').disabled=false;qs('tpbi-status').textContent='Joriy bazani qayta tekshirib bo‘lmadi. Saqlash bekor qilindi: '+(e.message||e);render();finishProgress();setSelectionDisabled(false);return;}
 const queue=preview.filter(r=>r.status==='ready'||r.status==='unassigned');
 updateProgress('Mavjud TP lar takroriyligi tekshirilmoqda',0,queue.length);
 const unique=[];for(const r of queue){if(matchExisting(r.folderId,r.typed).length){r.status='duplicate';r.message='Saqlashdan avval bazada mavjudligi aniqlanib, o‘tkazib yuborildi';}else unique.push(r);}
 for(let offset=0;offset<unique.length;offset+=CHUNK_SIZE){
  updateProgress('Firebasega saqlanmoqda',offset,unique.length);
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
  let batchSucceeded=false,batchError='';
  if(window.HETKData&&typeof window.HETKData.saveTPsBatch==='function'){
   try{await window.HETKData.saveTPsBatch(entries);batchSucceeded=true;}
   catch(e){batchError=String(e.message||e);console.error('TP paketi tasdiqlanmadi. Qayta yozilmaydi:',e);}
  }
  if(batchError){
   for(const item of entries){item.row.status='error';item.row.message='Firebase paketi xatosi: '+batchError+'. Baza tekshirilsin; avtomatik qayta yozilmadi.';failed++;}
   updateProgress('Saqlashda xato yuz berdi',done+failed,unique.length);render();break;
  }
  for(const item of entries){const r=item.row;
   try{
    if(!batchSucceeded)await window.HETKData.saveTP(item.id,item.value,null);
    r.status='done';r.message=r.zoneIds.length?'Saqlandi':'Saqlandi — U/J kiritilmagan';r.savedId=item.id;
    if(!r.zoneIds.length){if(!missing.has(r.districtId))missing.set(r.districtId,[]);missing.get(r.districtId).push(r);}
    existingTPs[item.id]=item.value;done++;
   }catch(e){failed++;r.status='error';r.message='Saqlash xatosi: '+(e.message||e);}
  }
  updateProgress('Firebasega saqlanmoqda',done+failed,unique.length);qs('tpbi-status').textContent=`Saqlanmoqda: ${done} ta saqlandi, ${failed} ta xato`;render();
  await new Promise(resolve=>setTimeout(resolve,25));
 }
 updateProgress('Bosh muhandislarga bildirishnomalar',0,0);
 let noticeInfo={sent:0,unrouted:[]},noticeError='';
 try{noticeInfo=await writeChiefNotices(missing,actor,importId);}catch(e){noticeError=String(e.message||e);}
 currentState='complete';imported=true;render();qs('tpbi-preview').disabled=false;finishProgress();setSelectionDisabled(false);
 qs('tpbi-status').textContent=`Import natijasi: ${done} ta saqlandi, ${failed} ta xato. Bosh muhandislarga ${noticeInfo.sent} ta xabarnoma yozildi.${noticeInfo.unrouted.length?' Bosh muhandis topilmagan hududlar: '+noticeInfo.unrouted.join('; ')+'.':''}${noticeError?' Bildirishnoma xatosi: '+noticeError:''}`;
}
// v94: oldin import qilingan (U/Jsi bo'sh) TP larni admin tasdig'i bilan tuzatish.
function tpHasWorkZone(tp){return !!(tp.primaryWorkZoneId||tp.workZoneId||Object.values(tp.workZones||{}).some(v=>v===true||v===1));}
function isUnassignedImport(tp){return !!(tp&&tp.importSource==='excel'&&!tpHasWorkZone(tp));}
function tpPrimaryFolder(tp){return tp.primaryFolderId||tp.folderId||Object.keys(tp.folders||{}).find(k=>tp.folders[k]===true||tp.folders[k]===1)||'';}
function resetRepair(){repairPreview=[];const btn=qs('tpbi-repair-apply'),st=qs('tpbi-repair-status'),body=qs('tpbi-repair-rows');if(btn)btn.disabled=true;if(st)st.textContent='';if(body)body.replaceChildren();}
function renderRepair(){
 const body=qs('tpbi-repair-rows'),apply=qs('tpbi-repair-apply');if(!body)return;
 body.innerHTML=repairPreview.slice(0,300).map(r=>`<tr><td>${escape(r.name)}</td><td>${escape(r.path)}</td><td class="tpbi-${r.zoneId?'ready':'unassigned'}">${escape(r.reason)}</td></tr>`).join('');
 if(repairPreview.length>300)body.insertAdjacentHTML('beforeend',`<tr><td colspan="3">Yana ${repairPreview.length-300} ta obyekt.</td></tr>`);
 if(apply)apply.disabled=!repairPreview.some(r=>r.zoneId)||currentState==='loading'||currentState==='saving';
}
async function previewExistingUnassigned(){
 if(!isAdmin()||currentState==='loading'||currentState==='saving')return;
 const st=qs('tpbi-repair-status'),btn=qs('tpbi-repair-preview');if(!st)return;
 btn.disabled=true;resetRepair();st.textContent='Fiderdagi U/Jlar tekshirilmoqda...';
 try{
  await loadLookup();const scope=selectedScope();repairPreview=[];
  for(const [id,tp] of Object.entries(existingTPs)){
   if(!isUnassignedImport(tp))continue;
   const feederId=tpPrimaryFolder(tp);if(!folders[feederId]||isPS(folders[feederId]))continue;
   if(!inside(feederId,scope.feeder||scope.ps||scope.district||scope.region))continue;
   const zone=pickZones(feederId,[],undefined),zoneId=zone.ids.length===1?zone.ids[0]:'';
   repairPreview.push({id,name:tp.name||id,path:path(feederId),feederId,zoneId,
    reason:zoneId?(zones[zoneId].name||zoneId):zone.reason||'U/J aniqlanmadi'});
  }
  const automatic=repairPreview.filter(r=>r.zoneId).length;
  st.textContent=`Hududdagi U/Jsi bo‘sh Excel importlari: ${repairPreview.length} ta. Aniq bitta U/J topildi: ${automatic} ta. Noaniq: ${repairPreview.length-automatic} ta. Saqlash faqat tasdiqlashdan keyin.`;
  renderRepair();
 }catch(e){resetRepair();st.textContent='Tekshirish xatosi: '+(e.message||e);}
 finally{btn.disabled=false;}
}
async function applyExistingUnassigned(){
 if(!isAdmin()||currentState==='saving'||currentState==='loading')return;
 const targets=repairPreview.filter(r=>r.zoneId),st=qs('tpbi-repair-status');if(!targets.length)return;
 if(!window.confirm(`${targets.length} ta avval import qilingan TPga aniq topilgan U/Jni biriktirasizmi? Qolgan maydonlar saqlanadi.`))return;
 const button=qs('tpbi-repair-apply');button.disabled=true;currentState='saving';setSelectionDisabled(true);
 let saved=0,skipped=0;try{
  const db=firebase.database();const values=await Promise.all([
   readWithTimeout(db.ref('TPs').once('value'),'TPs'),
   readWithTimeout(db.ref('WorkZones').once('value'),'WorkZones'),
   readWithTimeout(db.ref('Folders').once('value'),'Folders')]);
  existingTPs=values[0].val()||{};zones=values[1].val()||{};folders=values[2].val()||{};
  const selected=selectedScope(),entries=[];
  for(const r of targets){
   const before=existingTPs[r.id],folderId=tpPrimaryFolder(before||{});
   if(!isUnassignedImport(before)||folderId!==r.feederId||!inside(folderId,selected.feeder||selected.ps||selected.district||selected.region)){skipped++;continue;}
   const zone=pickZones(folderId,[],undefined);
   if(zone.ids.length!==1||zone.ids[0]!==r.zoneId){skipped++;continue;}
   const id=zone.ids[0],name=(zones[id]||{}).name||id,now=Date.now(),actor=currentUser();
   const value={...before,workZones:{[id]:true},primaryWorkZoneId:id,workZoneId:id,
    workZoneName:name,workZoneNames:{[id]:name},workZoneAssignmentStatus:'assigned',
    updatedAt:now,updatedBy:actor.fullName||'Bosh admin'};
   entries.push({id:r.id,before,value});
  }
  if(typeof window.HETKData?.saveTPsBatch!=='function')throw Error('TP indekslarini xavfsiz yangilash funksiyasi mavjud emas.');
  for(let i=0;i<entries.length;i+=CHUNK_SIZE){const pack=entries.slice(i,i+CHUNK_SIZE);
   await window.HETKData.saveTPsBatch(pack);saved+=pack.length;
   st.textContent=`U/J biriktirilmoqda: ${saved}/${entries.length}`;
  }
  st.textContent=`Tayyor: ${saved} ta TPga U/J biriktirildi. ${skipped} ta obyekt o‘zgartirilmadi. Oldingi bildirishnomalar avtomatik o‘chirilmaydi.`;
  resetRepair();st.textContent=`Tayyor: ${saved} ta TPga U/J biriktirildi. ${skipped} ta obyekt o‘zgartirilmadi. Oldingi bildirishnomalar avtomatik o‘chirilmaydi.`;
 }catch(e){st.textContent=`Tuzatish vaqtida ${saved} ta saqlandi. Xato: ${e.message||e}. Qayta tekshiring.`;}
 finally{currentState='ready';setSelectionDisabled(false);button.disabled=true;}
}
function safeExcelText(value){const s=String(value??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
 return /^[\s]*[=+@-]/.test(s)?"'"+s:s;}
function excelXml(value){return safeExcelText(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');}
function colRef(n){let out='';for(let k=n+1;k>0;k=Math.floor((k-1)/26))out=String.fromCharCode(65+(k-1)%26)+out;return out;}
async function downloadReport(){
 const bad=reportableRows();if(!bad.length){qs('tpbi-status').textContent='Yuklanmagan yoki takroriy qatorlar yo‘q. Excel hisobotini olish talab qilinmaydi.';return;}
 const originalHeaders=reportHeaders.length?reportHeaders:[];
 const headers=['Excel qatori','Import holati','Sabab / xato','Tizimdagi papka',...originalHeaders];
 const rows=bad.map(r=>[r.line,reportStatus(r),r.message||'',r.path||'',...(r.sourceRow||[])]);
 if(!window.JSZip){qs('tpbi-status').textContent='Excel faylini tayyorlash uchun JSZip yuklanmagan. Sahifani qayta yangilang.';return;}
 const btn=qs('tpbi-export');btn.disabled=true;
 try{
  const zip=new JSZip();
  zip.file('[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
  zip.file('_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  zip.file('xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Saqlanmagan va takror" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  zip.file('xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`);
  const all=[headers,...rows],last=colRef(Math.max(0,headers.length-1));
  const xmlRows=all.map((row,i)=>`<row r="${i+1}">${Array.from({length:headers.length},(_,j)=>`<c r="${colRef(j)}${i+1}" t="inlineStr"><is><t xml:space="preserve">${excelXml(row[j]??'')}</t></is></c>`).join('')}</row>`).join('');
  const widths=headers.map((h,j)=>`<col min="${j+1}" max="${j+1}" width="${j===2?48:j===3?45:j===1?29:j===0?14:22}" customWidth="1"/>`).join('');
  zip.file('xl/worksheets/sheet1.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:${last}${all.length}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths}</cols><sheetData>${xmlRows}</sheetData><autoFilter ref="A1:${last}${all.length}"/></worksheet>`);
  const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;
  a.download='HETK-TP-import-saqlanmagan-va-takror.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
  qs('tpbi-status').textContent=`Excel hisobot tayyor: ${bad.length} ta saqlanmagan yoki takroriy qator. Muvaffaqiyatli saqlanganlar qo‘shilmadi.`;
 }catch(e){qs('tpbi-status').textContent='Excel hisobotini yaratib bo‘lmadi: '+(e.message||e);}
 finally{render();}
}
async function refresh(){if(!isAdmin())return;ensureProfileTab();try{await loadLookup();}catch(e){qs('tpbi-status').textContent='Papka yuklanmadi: '+(e.message||e);}}
document.addEventListener('hetk-profile-opened',()=>{ensureProfileTab();if(isAdmin())refresh();});
document.addEventListener('hetk-auth-user-updated',ensureProfileTab);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensureProfileTab);else ensureProfileTab();
window.HETKTPBulkImport={base,norm,inheritedZones,typeAndNumber,findHeader,parseGPS,loadRows,explicitPsCandidates,findFeeder,findDistrictFromName,pickZones,districtChiefs,selectedScope,feederFolderIds,debugSetData:(f,z,u,tp)=>{folders=f;zones=z;users=u;existingTPs=tp;}};
})();
