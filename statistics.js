(function(){
  'use strict';

  const state={
    tps:{},folders:{},zones:{},users:{},presence:{},usage:{},settings:{},
    activeFolderId:'root',refs:[],started:false,currentUid:'',presenceRef:null,
    connectedRef:null,heartbeat:null,lastActivityAt:Date.now(),usageDay:'',
    selectedYear:String(new Date().getFullYear()),selectedMonth:String(new Date().getMonth()+1).padStart(2,'0'),
    adminFolderId:'root',adminFolderExpanded:{},adminFolderSearch:'',adminFolderDocumentBound:false,adminUnit:'all',selectedTeamUid:'',
    safetyMonth:'',safetyScope:'root',safetyUnit:'all',safetyMonthly:{},snapshotSavedMonth:'',safetyTreeOpen:false,safetyTreeExpanded:{},safetyTreeSearch:''
  };
  const ONLINE_LIMIT_MS=150000;
  const ACTIVE_LIMIT_MS=5*60*1000;
  const SAFETY_OFFICER_ROLES=new Set(['super_admin','republic_tb_engineer','regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','tb_engineer']);
  const PERMIT_EXEMPT_ROLES={has:role=>window.HETKAuth.isPermitExempt(role)};
  const REPORT_DISPATCHER_ROLES=new Set(['chief_dispatcher','dispatcher','tchb_electrician','tchb_driver']);
  const REPORT_ASKUE_ROLES=new Set(['askue_sales_deputy','energy_flow_control_engineer','askue_group_head','askue_group_engineer','askue_group_operator','askue_group_electrician']);
  const REPORT_MANAGEMENT_ROLES=new Set(['regional_tb_chief','regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','regional_director','regional_chief_engineer','regional_energy_flow_deputy','regional_capital_construction_deputy','regional_deputy_chief_engineer','regional_special_department_head','regional_secret_mobilization_engineer','regional_hr_head','regional_training_specialist','regional_hr_engineer','regional_press_secretary']);

  function byId(id){return document.getElementById(id);}
  function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function db(){return firebase.database();}
  function me(){return window.HETKAuth&&window.HETKAuth.currentUser;}
  function number(value){return Number(value)||0;}
  function powerNumber(value){
    if(typeof value==='number')return Number.isFinite(value)&&value>0?value:0;
    const normalized=String(value==null?'':value).replace(/\s+/g,'').replace(',','.');
    const match=normalized.match(/\d+(?:\.\d+)?/);
    if(!match)return 0;
    const parsed=Number(match[0]);return Number.isFinite(parsed)&&parsed>0?parsed:0;
  }
  function formatPower(value){
    return number(value).toLocaleString('uz-UZ',{maximumFractionDigits:2})+' kVA';
  }
  function dateKey(date){
    const d=date||new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function formatDuration(seconds){
    seconds=Math.max(0,Math.round(number(seconds)));
    const hours=Math.floor(seconds/3600),minutes=Math.floor((seconds%3600)/60);
    if(hours) return hours+' soat '+minutes+' daq';
    if(minutes) return minutes+' daqiqa';
    return seconds+' soniya';
  }
  function activeFolderId(){
    const api=window.HETKManagementStatsContext;
    return api&&api.getActiveFolderId ? api.getActiveFolderId() : state.activeFolderId;
  }
  function folderName(id){return id==='root'?'Barcha ruxsat etilgan hududlar':((state.folders[id]||{}).name||'Tanlangan hudud');}
  function folderPath(id){
    const parts=[];let cur=id,guard=0;
    while(cur&&cur!=='root'&&state.folders[cur]&&guard<100){parts.unshift(state.folders[cur].name||'Papka');cur=state.folders[cur].parentId;guard++;}
    return parts.join(' / ');
  }
  function isInside(folderId,parentId){
    if(parentId==='root') return true;
    let cur=folderId,guard=0;
    while(cur&&guard<100){if(cur===parentId)return true;const f=state.folders[cur];if(!f)break;cur=f.parentId;guard++;}
    return false;
  }
  function pointFolderIds(tp){
    if(tp&&tp.folders)return Object.keys(tp.folders).filter(function(id){return tp.folders[id];});
    if(tp&&tp.primaryFolderId)return [tp.primaryFolderId];
    if(tp&&tp.folderId)return [tp.folderId];
    return [];
  }
  function pointZoneIds(tp){
    if(tp&&tp.workZones)return Object.keys(tp.workZones).filter(function(id){return tp.workZones[id];});
    if(tp&&tp.primaryWorkZoneId)return [tp.primaryWorkZoneId];
    if(tp&&tp.workZoneId)return [tp.workZoneId];
    return [];
  }
  function userFolderIds(user){return Object.keys((user&&user.folders)||{}).filter(function(id){return user.folders[id];});}
  function viewerAllowsPoint(tp){
    const api=window.HETKManagementStatsContext;
    if(api&&api.pointAllowed){try{return !!api.pointAllowed(tp);}catch(_e){}}
    const account=me();if(!account)return false;if(account.rootAccess)return true;
    const allowed=new Set(window.HETKAuth&&window.HETKAuth.getAccessibleFolderIds?window.HETKAuth.getAccessibleFolderIds(state.folders):[]);
    return pointFolderIds(tp).some(function(id){return allowed.has(id);});
  }
  function pointInScope(tp,folderId){
    if(!viewerAllowsPoint(tp))return false;
    if(folderId==='root')return true;
    return pointFolderIds(tp).some(function(id){return isInside(id,folderId);});
  }
  function zoneFolderIds(zone){return Object.keys((zone&&zone.folders)||{}).filter(function(id){return zone.folders[id];});}
  // Xodim statistikasi: faqat tanlangan hududning o'zi va uning ostidagi papkalar.
  // Yuqori tashkilotga biriktirilgan xodim quyi ShET ga avtomatik tegishli EMAS.
  // Aks yo'nalish (isInside(folderId,id)) Navoiy HF xodimlarini barcha ShET da
  // takror hisoblashga sabab bo'lgan. Boshqa modullarning hudud huquqlariga tegilmaydi.
  function employeeFolderMatch(folderIds,selectedFolderId){
    if(selectedFolderId==='root')return true;
    return (folderIds||[]).some(function(id){return !!id&&isInside(id,selectedFolderId);});
  }
  function zoneVisible(zone,folderId){
    const account=me();if(!account)return false;
    const roots=zoneFolderIds(zone);
    const allowed=account.rootAccess?null:new Set(window.HETKAuth&&window.HETKAuth.getAccessibleFolderIds?window.HETKAuth.getAccessibleFolderIds(state.folders):[]);
    return roots.some(function(id){
      const inViewer=!allowed||allowed.has(id)||Array.from(allowed).some(function(a){return isInside(a,id);});
      const inScope=folderId==='root'||isInside(id,folderId)||isInside(folderId,id);
      return inViewer&&inScope;
    });
  }
  function userInScope(user,folderId){
    const account=me();if(!account||!user)return false;
    if(account.role!=='super_admin'&&!account.rootAccess){
      const allowed=new Set(window.HETKAuth&&window.HETKAuth.getAccessibleFolderIds?window.HETKAuth.getAccessibleFolderIds(state.folders):[]);
      const own=userFolderIds(user);
      if(!own.some(function(id){return allowed.has(id);}))return false;
    }
    if(folderId==='root')return true;
    let roots=userFolderIds(user);
    if(user.workZoneId&&state.zones[user.workZoneId])roots=roots.concat(zoneFolderIds(state.zones[user.workZoneId]));
    return employeeFolderMatch(roots,folderId);
  }
  function monthKey(date){const d=date||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');}
  function recentMonths(){const out=[],names=['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr'],now=new Date();for(let i=0;i<6;i++){const d=new Date(now.getFullYear(),now.getMonth()-i,1);out.push({key:monthKey(d),label:names[d.getMonth()]+' '+d.getFullYear()});}return out;}
  function permitSnapshot(user){
    const api=window.HETKAuth,st=api&&api.getPermitState?api.getPermitState(user):{kind:'none',days:null};
    return {uid:user.uid||'',fullName:user.fullName||user.login||'Hodim',role:user.role||'',active:user.active!==false,group:String(((user.safety||{}).group)||'').toUpperCase(),permitKind:st.kind||'none',days:st.days==null?null:Number(st.days),folderIds:userFolderIds(user),branchService:user.branchService||'',workZoneId:user.workZoneId||'',capturedAt:Date.now()};
  }
  function snapshotFolderMatch(row,folderId){if(folderId==='root')return true;let roots=Array.isArray(row.folderIds)?row.folderIds:Object.keys(row.folderIds||{}).filter(id=>row.folderIds[id]);if(row.workZoneId&&state.zones[row.workZoneId])roots=roots.concat(zoneFolderIds(state.zones[row.workZoneId]));return employeeFolderMatch(roots,folderId);}
  function safetyRows(folderId,unit,period){
    const current=period===monthKey(),source=current?Object.keys(state.users).map(uid=>permitSnapshot(Object.assign({uid},state.users[uid]||{}))):Object.values((((state.safetyMonthly[period]||{}).users)||{})),account=me(),global=account&&(account.role==='super_admin'||account.rootAccess),accessible=global?null:new Set(window.HETKAuth&&window.HETKAuth.getAccessibleFolderIds?window.HETKAuth.getAccessibleFolderIds(state.folders):[]);
    return source.filter(row=>{if(!row||row.active===false||PERMIT_EXEMPT_ROLES.has(row.role))return false;if(!global){const roots=Array.isArray(row.folderIds)?row.folderIds:Object.keys(row.folderIds||{}).filter(id=>row.folderIds[id]);if(row.workZoneId&&state.zones[row.workZoneId])roots.push(...zoneFolderIds(state.zones[row.workZoneId]));if(!roots.some(id=>accessible.has(id)))return false;}return snapshotFolderMatch(row,folderId);}).filter(row=>{if(!unit||unit==='all')return true;const parts=unit.split(':'),kind=parts.shift(),id=parts.join(':');if(kind==='work_zone')return row.workZoneId===id;if(kind==='role_group'){if(id==='dispatcher')return REPORT_DISPATCHER_ROLES.has(row.role);if(id==='askue')return REPORT_ASKUE_ROLES.has(row.role);if(id==='management'||id==='production'){
      const ids=Array.isArray(row.folderIds)?row.folderIds:Object.keys(row.folderIds||{}).filter(fid=>row.folderIds[fid]);
      if(ids.length===1 && window.HETKAuth.isBranchName(folderName(ids[0])))return window.HETKAuth.branchGroup(row)===id;
      return id==='management' && REPORT_MANAGEMENT_ROLES.has(row.role);
    }if(id==='res')return !row.workZoneId&&!REPORT_DISPATCHER_ROLES.has(row.role)&&!REPORT_ASKUE_ROLES.has(row.role)&&!REPORT_MANAGEMENT_ROLES.has(row.role);return true;}return true;});
  }
  function safetySummary(rows){
    const groups={I:0,II:0,III:0,IV:0,V:0,none:0},status={newPosition:0,expired:0,soon:0,valid:0,none:0};
    rows.forEach(row=>{const g=['I','II','III','IV','V'].includes(row.group)?row.group:'none';groups[g]++;if(row.permitKind==='newPosition')status.newPosition++;else if(row.permitKind==='expired')status.expired++;else if(row.days!=null&&row.days<=10)status.soon++;else if(row.permitKind==='none'||row.days==null)status.none++;else status.valid++;});return {total:rows.length,groups,status};
  }
  function donutStyle(values,colors){const total=values.reduce((a,b)=>a+b,0)||1;let angle=0;return values.map((value,i)=>{const start=angle;angle+=value/total*360;return `${colors[i]} ${start}deg ${angle}deg`;}).join(',');}
  function safetyReportHtml(rows,compact){
    const s=safetySummary(rows),groupKeys=['I','II','III','IV','V','none'],groupLabels={I:'I guruh',II:'II guruh',III:'III guruh',IV:'IV guruh',V:'V guruh',none:'Guruh belgilanmagan'},groupColors=['#258cf0','#18a873','#f0b429','#f2773c','#8759e8','#a7b3be'],statusKeys=['newPosition','valid','soon','expired','none'],statusLabels={newPosition:'Yangi lavozim',valid:'Amaldagi',soon:'10 kun qolgan',expired:'Muddati o‘tgan',none:'Muddat kiritilmagan'},statusColors=['#326dda','#20a56b','#f4b52e','#e34b4b','#9aa9b6'];
    const groupLegend=groupKeys.map((key,i)=>{const pct=s.total?Math.round(s.groups[key]/s.total*100):0;return `<span><i style="background:${groupColors[i]}"></i><em>${groupLabels[key]}</em><b>${s.groups[key]} ta · ${pct}%</b></span>`;}).join('');
    const statusLegend=statusKeys.map((key,i)=>{const pct=s.total?Math.round(s.status[key]/s.total*100):0;return `<span><i style="background:${statusColors[i]}"></i><em>${statusLabels[key]}</em><b>${s.status[key]} ta · ${pct}%</b></span>`;}).join('');
    return `<div class="hetk-safety-report ${compact?'compact':''}"><div class="hetk-safety-kpis"><article><small>Jami hodim</small><b>${s.total}</b><span>100%</span></article><article class="good"><small>Amaldagi</small><b>${s.status.valid}</b><span>${s.total?Math.round(s.status.valid/s.total*100):0}%</span></article><article class="warn"><small>10 kun qolgan</small><b>${s.status.soon}</b><span>${s.total?Math.round(s.status.soon/s.total*100):0}%</span></article><article class="bad"><small>Muddati o‘tgan</small><b>${s.status.expired}</b><span>${s.total?Math.round(s.status.expired/s.total*100):0}%</span></article></div><div class="hetk-safety-charts"><section><h5>XTB guruhlari</h5><div class="hetk-safety-chart"><div class="hetk-safety-donut" style="background:conic-gradient(${donutStyle(groupKeys.map(k=>s.groups[k]),groupColors)})"><b>${s.total}</b><small>hodim</small></div><div class="hetk-safety-legend">${groupLegend}</div></div></section><section><h5>Ruxsatnoma va imtihon muddati</h5><div class="hetk-safety-chart"><div class="hetk-safety-donut" style="background:conic-gradient(${donutStyle(statusKeys.map(k=>s.status[k]),statusColors)})"><b>${s.status.expired+s.status.soon}</b><small>nazoratda</small></div><div class="hetk-safety-legend">${statusLegend}</div></div></section></div></div>`;
  }
  function safetyMonthOptions(){return recentMonths().map(row=>`<option value="${row.key}"${(state.safetyMonth||monthKey())===row.key?' selected':''}>${row.label}</option>`).join('');}
  function safetyScopeOptions(){const account=me(),global=account&&(account.role==='super_admin'||account.rootAccess),accessible=global?null:new Set(window.HETKAuth&&window.HETKAuth.getAccessibleFolderIds?window.HETKAuth.getAccessibleFolderIds(state.folders):[]);const allowed=Object.keys(state.folders).filter(id=>global||accessible.has(id)).map(id=>({id,path:folderPath(id)||folderName(id)})).sort((a,b)=>a.path.localeCompare(b.path,'uz'));return `<option value="root">Barcha ruxsat etilgan hududlar</option>`+allowed.map(row=>`<option value="${esc(row.id)}"${state.safetyScope===row.id?' selected':''}>${esc(row.path)}</option>`).join('');}
  function safetyUnitOptions(folderId){const opts=['<option value="all">Barcha bo‘limlar</option>'],account=me(),global=account&&(account.role==='super_admin'||account.rootAccess),accessible=global?null:new Set(window.HETKAuth&&window.HETKAuth.getAccessibleFolderIds?window.HETKAuth.getAccessibleFolderIds(state.folders):[]);const zones=Object.keys(state.zones).filter(id=>{const roots=zoneFolderIds(state.zones[id]);return roots.some(fid=>(global||accessible.has(fid))&&(folderId==='root'||isInside(fid,folderId)||isInside(folderId,fid)));}).sort((a,b)=>String(state.zones[a].name||'').localeCompare(String(state.zones[b].name||''),'uz'));if(zones.length)opts.push('<optgroup label="U/J lar">'+zones.map(id=>`<option value="work_zone:${esc(id)}"${state.safetyUnit==='work_zone:'+id?' selected':''}>${esc(state.zones[id].name||'U/J')}</option>`).join('')+'</optgroup>');return opts.join('');}
  function isDistrictReportFolder(id){if(window.HETKAuth.isBranchName(folderName(id)))return false;const name=String((state.folders[id]||{}).name||'').toLocaleLowerCase('uz');return /(^|\s)(tet|shet|tuman|shahar)(\s|$)|elektr.*tarmoq/.test(name);}
  function districtReportFolder(id){let cur=id,guard=0;while(cur&&cur!=='root'&&state.folders[cur]&&guard++<100){if(isDistrictReportFolder(cur))return cur;cur=state.folders[cur].parentId;}return '';}
  function safetyTreeSelectionLabel(){if(state.safetyUnit.startsWith('work_zone:')){const id=state.safetyUnit.slice(10);return (state.zones[id]||{}).name||'Tanlangan U/J';}if(state.safetyUnit.startsWith('role_group:')){const labels={dispatcher:'Dispetcherlik',askue:'ASKUE bo‘limi',res:'RES hodimlari',management:'Boshqarma',production:'Ishlab chiqarish bazasi'};return `${folderName(state.safetyScope)} — ${labels[state.safetyUnit.slice(11)]||'Guruh'}`;}return state.safetyScope==='root'?'Barcha ruxsat etilgan hududlar':(folderPath(state.safetyScope)||folderName(state.safetyScope));}
  function safetyTreeHtml(){
    const account=me(),global=account&&(account.role==='super_admin'||account.rootAccess),accessible=global?new Set(Object.keys(state.folders)):new Set(window.HETKAuth&&window.HETKAuth.getAccessibleFolderIds?window.HETKAuth.getAccessibleFolderIds(state.folders):[]),included=new Set(),children={root:[]},needle=String(state.safetyTreeSearch||'').trim().toLocaleLowerCase('uz');
    accessible.forEach(id=>{let cur=districtReportFolder(id)||id,guard=0;while(cur&&cur!=='root'&&state.folders[cur]&&guard++<100){included.add(cur);cur=state.folders[cur].parentId;}});
    included.forEach(id=>{const f=state.folders[id]||{},parent=included.has(f.parentId)?f.parentId:'root';if(!children[parent])children[parent]=[];children[parent].push(id);if(!children[id])children[id]=[];});Object.keys(children).forEach(id=>children[id].sort((a,b)=>folderName(a).localeCompare(folderName(b),'uz')));
    const zoneRows=Object.keys(state.zones).filter(id=>{const roots=zoneFolderIds(state.zones[id]);return roots.some(fid=>global||accessible.has(fid));});
    function zonesFor(id){return zoneRows.filter(zid=>zoneFolderIds(state.zones[zid]).some(fid=>districtReportFolder(fid)===id)).sort((a,b)=>String(state.zones[a].name||'').localeCompare(String(state.zones[b].name||''),'uz'));}
    function nodeMatches(id){if(!needle)return true;const own=(folderName(id)+' '+folderPath(id)).toLocaleLowerCase('uz').includes(needle),zones=zonesFor(id).some(zid=>String(state.zones[zid].name||'').toLocaleLowerCase('uz').includes(needle));return own||zones||(children[id]||[]).some(nodeMatches);}
    function branch(id,depth){if(!nodeMatches(id))return '';const district=isDistrictReportFolder(id),childIds=(children[id]||[]).filter(nodeMatches),zones=district?zonesFor(id):[],expanded=!!needle||state.safetyTreeExpanded[id]===true,hf=window.HETKAuth.isBranchName(folderName(id)),hasChildren=childIds.length>0||district||hf;const selected=state.safetyScope===id&&state.safetyUnit==='all';return `<div class="hetk-report-tree-branch"><div class="hetk-report-tree-row ${selected?'selected':''}" style="--depth:${depth}">${hasChildren?`<button type="button" data-report-tree-toggle="${esc(id)}">${expanded?'−':'+'}</button>`:'<span></span>'}<button type="button" data-report-tree-select="folder:${esc(id)}"><i class="fas ${expanded?'fa-folder-open':'fa-folder'}"></i><b>${esc(folderName(id))}</b></button></div>${expanded?`<div class="hetk-report-tree-children">${hf?`<button class="hetk-report-tree-leaf" style="--depth:${depth+1}" data-report-tree-select="group:${esc(id)}:management"><i class="fas fa-briefcase"></i>Boshqarma</button><button class="hetk-report-tree-leaf" style="--depth:${depth+1}" data-report-tree-select="group:${esc(id)}:production"><i class="fas fa-industry"></i>Ishlab chiqarish bazasi</button>`:''}${childIds.map(cid=>branch(cid,depth+1)).join('')}${district?`<button class="hetk-report-tree-leaf" style="--depth:${depth+1}" data-report-tree-select="group:${esc(id)}:res"><i class="fas fa-users"></i>RES hodimlari</button><button class="hetk-report-tree-leaf" style="--depth:${depth+1}" data-report-tree-select="group:${esc(id)}:dispatcher"><i class="fas fa-headset"></i>Dispetcherlik</button><button class="hetk-report-tree-leaf" style="--depth:${depth+1}" data-report-tree-select="group:${esc(id)}:askue"><i class="fas fa-bolt"></i>ASKUE bo‘limi</button>${zones.length?`<details class="hetk-report-tree-zones" open><summary style="--depth:${depth+1}"><i class="fas fa-hard-hat"></i>U/J lar <b>${zones.length}</b></summary>${zones.map(zid=>`<button class="hetk-report-tree-leaf zone" style="--depth:${depth+2}" data-report-tree-select="zone:${esc(id)}:${esc(zid)}"><i class="fas fa-map-marker-alt"></i>${esc(state.zones[zid].name||'U/J')}</button>`).join('')}</details>`:''}`:''}</div>`:''}</div>`;}
    const promoted=[];(children.root||[]).forEach(id=>{/^(o‘zbekiston|uzbekiston)$/i.test(folderName(id))?promoted.push(...(children[id]||[])):promoted.push(id);});return `<button class="hetk-report-tree-all ${state.safetyScope==='root'&&state.safetyUnit==='all'?'selected':''}" data-report-tree-select="all"><i class="fas fa-globe-asia"></i>Barcha ruxsat etilgan hududlar</button>${promoted.map(id=>branch(id,0)).join('')||'<p class="hetk-stats-empty">Ruxsat etilgan hudud topilmadi.</p>'}`;
  }
  function safetyTreePickerHtml(){return `<div class="hetk-report-tree-picker"><span>Hudud yoki bo‘lim</span><button id="hetk-report-tree-trigger" type="button"><i class="fas fa-sitemap"></i><b>${esc(safetyTreeSelectionLabel())}</b><i class="fas fa-chevron-down"></i></button><div id="hetk-report-tree-menu" class="hetk-report-tree-menu" hidden><label><i class="fas fa-search"></i><input id="hetk-report-tree-search" type="search" placeholder="Tuman, shahar yoki U/J qidiring..." value="${esc(state.safetyTreeSearch)}"></label><div id="hetk-report-tree-body" class="hetk-report-tree-body">${safetyTreeHtml()}</div></div></div>`;}
  async function saveSafetyMonthlySnapshot(){
    const account=me(),key=monthKey(),cacheKey='hetk-safety-snapshot-'+key;let last=0;try{last=Number(localStorage.getItem(cacheKey)||0);}catch(_e){}if(!account||!SAFETY_OFFICER_ROLES.has(account.role)||state.snapshotSavedMonth===key||Date.now()-last<6*60*60*1000||!Object.keys(state.users).length)return;state.snapshotSavedMonth=key;const updates={};Object.keys(state.users).forEach(uid=>{const u=state.users[uid]||{};updates[`SafetyStatisticsMonthly/${key}/users/${uid}`]=permitSnapshot(Object.assign({uid},u));});updates[`SafetyStatisticsMonthly/${key}/updatedAt`]=Date.now();try{await db().ref().update(updates);try{localStorage.setItem(cacheKey,String(Date.now()));}catch(_e){}if(account.role==='super_admin'){const keep=new Set(recentMonths().map(r=>r.key)),old=Object.keys(state.safetyMonthly).filter(k=>!keep.has(k));if(old.length){const remove={};old.forEach(k=>remove[`SafetyStatisticsMonthly/${k}`]=null);await db().ref().update(remove);}}}catch(e){state.snapshotSavedMonth='';console.warn('SAFETY MONTHLY SNAPSHOT:',e);}
  }
  function uidOnline(uid){
    const devices=state.presence[uid]||{},now=Date.now();
    return Object.keys(devices).some(function(id){const p=devices[id]||{};return p.online===true&&now-number(p.lastSeen)<ONLINE_LIMIT_MS;});
  }
  function onlineCount(folderId){
    return Object.keys(state.users).filter(function(uid){const u=state.users[uid]||{};return u.active!==false&&userInScope(u,folderId)&&uidOnline(uid);}).length;
  }
  function scopedPoints(folderId){
    return Object.keys(state.tps).map(function(id){return Object.assign({id:id},state.tps[id]||{});}).filter(function(tp){return pointInScope(tp,folderId);});
  }
  function summary(folderId){
    const points=scopedPoints(folderId);let privateCount=0;
    points.forEach(function(tp){if(tp.isPrivate===true)privateCount++;});
    return {total:points.length,privateCount:privateCount,etk:points.length-privateCount,online:onlineCount(folderId),points:points};
  }
  function zoneRows(folderId,points){
    const counts={};
    points.forEach(function(tp){pointZoneIds(tp).forEach(function(id){
      if(!counts[id])counts[id]={total:0,etk:0,privateCount:0};
      counts[id].total++;if(tp.isPrivate)counts[id].privateCount++;else counts[id].etk++;
    });});
    return Object.keys(state.zones).map(function(id){
      const zone=state.zones[id]||{};const c=counts[id]||{total:0,etk:0,privateCount:0};
      return {id:id,name:zone.name||'Nomsiz U/J',masterUid:zone.currentMasterUid||'',total:c.total,etk:c.etk,privateCount:c.privateCount};
    }).filter(function(row){return zoneVisible(state.zones[row.id],folderId);}).sort(function(a,b){return b.total-a.total||a.name.localeCompare(b.name);});
  }

  function ensureOperationalPanel(){
    let overlay=byId('hetk-stats-overlay');
    if(overlay)return overlay;
    overlay=document.createElement('div');
    overlay.id='hetk-stats-overlay';
    overlay.className='hetk-stats-overlay';
    overlay.hidden=true;
    overlay.setAttribute('aria-hidden','true');
    overlay.innerHTML=`<section class="hetk-stats-panel" role="dialog" aria-modal="true" aria-labelledby="hetk-stats-panel-title">
      <header class="hetk-stats-panel-header">
        <div><i class="fas fa-chart-pie"></i><h3 id="hetk-stats-panel-title">Hodimlar statistikasi</h3></div>
        <button id="hetk-stats-close" type="button" aria-label="Statistikani yopish">×</button>
      </header>
      <div class="hetk-stats-panel-body"><section id="hetk-operational-stats" class="hetk-operational-stats"></section></div>
    </section>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click',function(event){if(event.target===overlay)closeOperationalPanel();});
    const close=byId('hetk-stats-close');if(close)close.addEventListener('click',closeOperationalPanel);
    return overlay;
  }
  function mountOperational(){ensureOperationalPanel();return byId('hetk-operational-stats');}
  async function openOperationalPanel(){
    const overlay=ensureOperationalPanel(),button=byId('hetk-stats-open');
    state.activeFolderId=activeFolderId();
    overlay.hidden=false;overlay.setAttribute('aria-hidden','false');
    if(button)button.setAttribute('aria-expanded','true');
    if(!state.started){
      const box=mountOperational();
      if(box)box.innerHTML='<div class="hetk-stats-empty"><i class="fas fa-spinner fa-spin"></i> Statistika yuklanmoqda...</div>';
      try{await startDataListeners(false);}catch(error){
        console.error('STATISTICS LOAD ERROR:',error);
        if(box)box.innerHTML='<div class="hetk-stats-empty">Statistikani yuklab bo‘lmadi.</div>';
      }
    }else renderOperational();
  }
  function closeOperationalPanel(){
    const overlay=byId('hetk-stats-overlay'),button=byId('hetk-stats-open');
    if(overlay){overlay.hidden=true;overlay.setAttribute('aria-hidden','true');}
    if(button)button.setAttribute('aria-expanded','false');
  }
  function bindOperationalPanel(){
    ensureOperationalPanel();
    const open=byId('hetk-stats-open');
    if(open&&!open.dataset.hetkBound){open.dataset.hetkBound='1';open.addEventListener('click',openOperationalPanel);}
    const closeList=byId('close-list');
    if(closeList&&!closeList.dataset.hetkStatsBound){closeList.dataset.hetkStatsBound='1';closeList.addEventListener('click',closeOperationalPanel);}
  }
  function renderOperational(){
    const box=mountOperational();if(!box||!me())return;
    if(!state.safetyMonth)state.safetyMonth=monthKey();const folderId=state.safetyScope||'root',rows=safetyRows(folderId,state.safetyUnit,state.safetyMonth);
    box.innerHTML=`<div class="hetk-stats-heading"><div><b><i class="fas fa-users"></i> Hodimlar hisoboti</b><span>Oxirgi 6 oy</span></div><button type="button" id="hetk-stats-refresh" title="Yangilash"><i class="fas fa-sync-alt"></i></button></div><div class="hetk-safety-report-filters"><label><span>Oy</span><select id="hetk-safety-stat-month">${safetyMonthOptions()}</select></label>${safetyTreePickerHtml()}</div>${safetyReportHtml(rows,true)}${state.safetyMonth!==monthKey()&&!Object.keys(((state.safetyMonthly[state.safetyMonth]||{}).users)||{}).length?'<div class="hetk-stats-empty">Bu oy uchun tarixiy ma’lumot hali saqlanmagan.</div>':''}`;
    const refresh=byId('hetk-stats-refresh');if(refresh)refresh.addEventListener('click',function(){refresh.classList.add('spin');startDataListeners(true);setTimeout(function(){refresh.classList.remove('spin');},700);});
    const month=byId('hetk-safety-stat-month');if(month)month.addEventListener('change',function(){state.safetyMonth=month.value;renderOperational();});bindSafetyTreePicker();
    saveSafetyMonthlySnapshot();
    renderOwnZoneCard();
    renderSelectedUserZoneCard(state.selectedTeamUid);
    renderAdminDashboard();
  }
  function bindSafetyTreePicker(){const trigger=byId('hetk-report-tree-trigger'),menu=byId('hetk-report-tree-menu'),body=byId('hetk-report-tree-body'),search=byId('hetk-report-tree-search');if(!trigger||!menu||!body)return;trigger.addEventListener('click',function(){menu.hidden=!menu.hidden;trigger.classList.toggle('open',!menu.hidden);if(!menu.hidden&&search)setTimeout(()=>search.focus(),0);});if(search)search.addEventListener('input',function(){state.safetyTreeSearch=search.value;body.innerHTML=safetyTreeHtml();});body.addEventListener('click',function(event){const toggle=event.target.closest('[data-report-tree-toggle]');if(toggle){const id=toggle.dataset.reportTreeToggle;state.safetyTreeExpanded[id]=state.safetyTreeExpanded[id]!==true;body.innerHTML=safetyTreeHtml();return;}const select=event.target.closest('[data-report-tree-select]');if(!select)return;const value=select.dataset.reportTreeSelect;if(value==='all'){state.safetyScope='root';state.safetyUnit='all';}else{const parts=value.split(':'),kind=parts.shift(),scope=parts.shift();state.safetyScope=scope||'root';if(kind==='folder')state.safetyUnit='all';else if(kind==='group')state.safetyUnit='role_group:'+parts.join(':');else if(kind==='zone')state.safetyUnit='work_zone:'+parts.join(':');}state.safetyTreeSearch='';renderOperational();});}

  function renderOwnZoneCard(){
    const account=me(),summaryEl=document.querySelector('.hetk-profile-summary');
    if(!summaryEl||!account)return;
    let box=byId('hetk-own-zone-stat');
    if(!['master','electrician'].includes(account.role)||!account.workZoneId){if(box)box.remove();return;}
    const points=Object.keys(state.tps).map(function(id){return state.tps[id]||{};}).filter(function(tp){return pointZoneIds(tp).includes(account.workZoneId)&&viewerAllowsPoint(tp);});
    const privateCount=points.filter(function(tp){return tp.isPrivate===true;}).length;
    if(!box){box=document.createElement('div');box.id='hetk-own-zone-stat';box.className='hetk-own-zone-stat';summaryEl.parentNode.insertBefore(box,summaryEl.nextSibling);}
    box.innerHTML=`<span><i class="fas fa-hard-hat"></i>${esc(account.workZoneName||'Mening U/J')}</span><b>${points.length} ta element</b><small>ETK ${points.length-privateCount} · Xususiy ${privateCount}</small>`;
  }

  function renderSelectedUserZoneCard(uid){
    const detail=byId('hetk-team-detail'),user=state.users[uid];
    if(!detail)return;const old=byId('hetk-selected-zone-stat');if(old)old.remove();
    if(!uid||!user||!user.workZoneId)return;
    const points=Object.keys(state.tps).map(function(id){return state.tps[id]||{};}).filter(function(tp){return pointZoneIds(tp).includes(user.workZoneId)&&viewerAllowsPoint(tp);});
    const privateCount=points.filter(function(tp){return tp.isPrivate===true;}).length;
    const card=document.createElement('div');card.id='hetk-selected-zone-stat';card.className='hetk-selected-zone-stat';
    card.innerHTML=`<span><i class="fas fa-chart-bar"></i>${esc(user.workZoneName||((state.zones[user.workZoneId]||{}).name)||'U/J statistikasi')}</span><b>Jami ${points.length}</b><small>ETK ${points.length-privateCount}</small><small>Xususiy ${privateCount}</small>`;
    const head=detail.querySelector('.hetk-team-detail-head');if(head)head.parentNode.insertBefore(card,head.nextSibling);else detail.prepend(card);
  }

  function activateProfileTab(name){
    document.querySelectorAll('.hetk-profile-tab').forEach(function(tab){const on=tab.dataset.profileTab===name;tab.classList.toggle('active',on);tab.setAttribute('aria-selected',on?'true':'false');});
    document.querySelectorAll('.hetk-profile-pane').forEach(function(pane){const on=pane.dataset.profilePane===name;pane.classList.toggle('active',on);pane.hidden=!on;});
  }
  function ensureAdminTab(){
    const account=me(),tabs=document.querySelector('.hetk-profile-tabs'),content=byId('profile-content');
    let tab=document.querySelector('.hetk-profile-tab[data-profile-tab="statistics"]'),pane=document.querySelector('[data-profile-pane="statistics"]');
    if(!account||account.role!=='super_admin'){
      if(tab)tab.remove();if(pane)pane.remove();return null;
    }
    if(!tab&&tabs){
      tab=document.createElement('button');tab.className='hetk-profile-tab';tab.type='button';tab.dataset.profileTab='statistics';tab.setAttribute('role','tab');tab.setAttribute('aria-selected','false');tab.innerHTML='<i class="fas fa-chart-line"></i><span>Statistika</span>';
      tabs.appendChild(tab);tab.addEventListener('click',function(){activateProfileTab('statistics');renderAdminDashboard();});
    }
    if(!pane&&content){pane=document.createElement('section');pane.className='hetk-profile-pane';pane.dataset.profilePane='statistics';pane.hidden=true;content.appendChild(pane);}
    return pane;
  }
  function monthOptions(){
    const names=['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr'];
    return names.map(function(name,i){const v=String(i+1).padStart(2,'0');return `<option value="${v}" ${state.selectedMonth===v?'selected':''}>${name}</option>`;}).join('');
  }
  function yearOptions(){
    const years=new Set([String(new Date().getFullYear())]);Object.keys(state.usage).forEach(function(key){if(/^\d{4}-/.test(key))years.add(key.slice(0,4));});
    return Array.from(years).sort().reverse().map(function(y){return `<option value="${y}" ${state.selectedYear===y?'selected':''}>${y}</option>`;}).join('');
  }
  function adminFolderLabel(id){
    if(id==='root')return 'Barcha hududlar';
    return folderPath(id)||folderName(id);
  }
  function adminFolderChildren(){
    const children={root:[]};
    Object.keys(state.folders).forEach(function(id){
      const folder=state.folders[id]||{};
      let parent=folder.parentId||'root';
      if(parent===id||parent!=='root'&&!state.folders[parent])parent='root';
      if(!children[parent])children[parent]=[];
      children[parent].push(id);
      if(!children[id])children[id]=[];
    });
    Object.keys(children).forEach(function(parent){children[parent].sort(function(a,b){return folderName(a).localeCompare(folderName(b));});});
    return children;
  }
  function adminFolderTreeHtml(query){
    const children=adminFolderChildren(),needle=String(query||'').trim().toLocaleLowerCase('uz'),memo={};
    function branchMatches(id){
      if(!needle)return true;
      if(Object.prototype.hasOwnProperty.call(memo,id))return memo[id];
      memo[id]=false;
      const own=(folderName(id)+' '+folderPath(id)).toLocaleLowerCase('uz').includes(needle);
      memo[id]=own||(children[id]||[]).some(branchMatches);
      return memo[id];
    }
    function node(id,depth,trail){
      if(trail.has(id))return '';
      if(!branchMatches(id))return '';
      const nextTrail=new Set(trail);nextTrail.add(id);
      const childIds=children[id]||[],hasChildren=childIds.length>0;
      const expanded=!!needle||state.adminFolderExpanded[id]===true;
      return `<div class="hetk-stat-folder-branch">
        <div class="hetk-stat-folder-row ${state.adminFolderId===id?'selected':''}" style="--depth:${depth}">
          ${hasChildren?`<button class="hetk-stat-folder-toggle" type="button" data-stat-folder-toggle="${esc(id)}" aria-label="${expanded?'Yig‘ish':'Ochish'}">${expanded?'−':'+'}</button>`:'<span class="hetk-stat-folder-toggle-spacer"></span>'}
          <button class="hetk-stat-folder-name" type="button" data-stat-folder-select="${esc(id)}" title="${esc(folderPath(id))}"><i class="fas ${expanded&&hasChildren?'fa-folder-open':'fa-folder'}"></i><span>${esc(folderName(id))}</span>${hasChildren?`<small>${childIds.length}</small>`:''}</button>
        </div>
        ${hasChildren&&expanded?`<div class="hetk-stat-folder-children">${childIds.map(function(childId){return node(childId,depth+1,nextTrail);}).join('')}</div>`:''}
      </div>`;
    }
    const roots=(children.root||[]).filter(branchMatches);
    const rootSelected=state.adminFolderId==='root';
    const html=`<div class="hetk-stat-folder-row root ${rootSelected?'selected':''}" style="--depth:0"><span class="hetk-stat-folder-toggle-spacer"></span><button class="hetk-stat-folder-name" type="button" data-stat-folder-select="root"><i class="fas fa-globe-asia"></i><span>Barcha hududlar</span><small>${Object.keys(state.folders).length}</small></button></div>`+roots.map(function(id){return node(id,0,new Set());}).join('');
    return roots.length||!needle?html:`<div class="hetk-stat-folder-empty"><i class="fas fa-search"></i> Papka topilmadi</div>`;
  }
  function adminFolderPickerHtml(){
    return `<div class="hetk-stat-folder-picker">
      <button id="hetk-stat-folder-trigger" class="hetk-stat-folder-trigger" type="button" aria-expanded="false"><i class="fas fa-sitemap"></i><span>${esc(adminFolderLabel(state.adminFolderId))}</span><i class="fas fa-chevron-down"></i></button>
      <div id="hetk-stat-folder-menu" class="hetk-stat-folder-menu" hidden>
        <label class="hetk-stat-folder-search"><i class="fas fa-search"></i><input id="hetk-stat-folder-search" type="search" placeholder="Papka nomini qidiring..." autocomplete="off" value="${esc(state.adminFolderSearch)}"></label>
        <div id="hetk-stat-folder-tree" class="hetk-stat-folder-tree">${adminFolderTreeHtml(state.adminFolderSearch)}</div>
      </div>
    </div>`;
  }
  function periodUsage(){
    const prefix=state.selectedYear+'-'+state.selectedMonth+'-',days=[],userSet=new Set();let seconds=0,visits=0;
    Object.keys(state.usage).sort().forEach(function(day){
      if(day.indexOf(prefix)!==0)return;let daySeconds=0,dayVisits=0;
      const records=state.usage[day]||{};
      Object.keys(records).forEach(function(uid){
        const row=records[uid]||{},user=state.users[uid]||{};
        if(state.adminFolderId!=='root'&&!historicalUserInFolder(row,user,state.adminFolderId))return;
        daySeconds+=number(row.activeSeconds);dayVisits+=number(row.visits);userSet.add(uid);
      });
      seconds+=daySeconds;visits+=dayVisits;days.push({day:Number(day.slice(8,10)),seconds:daySeconds,visits:dayVisits});
    });
    return {days:days,seconds:seconds,visits:visits,users:userSet.size};
  }
  function historicalUserInFolder(row,user,folderId){
    let roots=[];
    if(Array.isArray(row.folderIds))roots=row.folderIds.slice();else roots=userFolderIds(user);
    if(row.workZoneId&&state.zones[row.workZoneId])roots=roots.concat(zoneFolderIds(state.zones[row.workZoneId]));
    return employeeFolderMatch(roots,folderId);
  }
  function activityBars(days){
    const max=Math.max(1,...days.map(function(d){return d.seconds;}));
    const fullDays=new Date(Number(state.selectedYear),Number(state.selectedMonth),0).getDate();
    const map={};days.forEach(function(d){map[d.day]=d;});
    let html='';for(let day=1;day<=fullDays;day++){const item=map[day]||{seconds:0,visits:0};const h=Math.max(item.seconds?5:1,Math.round(item.seconds/max*100));html+=`<div class="hetk-day-bar" title="${day}-kun: ${esc(formatDuration(item.seconds))}, ${item.visits} kirish"><i style="height:${h}%"></i><span>${day}</span></div>`;}
    return html;
  }
  function periodCreatedPoints(){
    const prefix=state.selectedYear+'-'+state.selectedMonth;
    return Object.keys(state.tps).map(function(id){return state.tps[id]||{};}).filter(function(tp){
      if(state.adminFolderId!=='root'&&!pointFolderIds(tp).some(function(id){return isInside(id,state.adminFolderId);}))return false;
      if(!tp.createdAt)return false;const d=new Date(number(tp.createdAt));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')===prefix;
    });
  }
  function topFolderRows(points){
    const rows=Object.keys(state.folders).map(function(id){
      const count=points.filter(function(tp){return pointFolderIds(tp).some(function(folderId){return isInside(folderId,id);});}).length;
      return {id:id,name:state.folders[id].name||'Papka',count:count};
    }).filter(function(row){return row.count>0&&(state.adminFolderId==='root'||isInside(row.id,state.adminFolderId));}).sort(function(a,b){return b.count-a.count;}).slice(0,12);
    const max=Math.max(1,...rows.map(function(row){return row.count;}));
    return rows.length?rows.map(function(row){return `<div class="hetk-rank-row"><span title="${esc(folderPath(row.id))}">${esc(row.name)}</span><i><b style="width:${Math.max(4,Math.round(row.count/max*100))}%"></b></i><strong>${row.count}</strong></div>`;}).join(''):'<div class="hetk-stats-empty">Tanlangan davrda yangi element yo‘q.</div>';
  }
  function adminZoneBars(points){
    const rows=zoneRows(state.adminFolderId,points).slice(0,12),max=Math.max(1,...rows.map(function(r){return r.total;}));
    return rows.length?rows.map(function(row){const etk=Math.round(row.etk/max*100),priv=Math.round(row.privateCount/max*100);return `<div class="hetk-zone-chart-row"><span>${esc(row.name)}</span><i><b class="etk" style="width:${etk}%"></b><b class="private" style="width:${priv}%"></b></i><strong>${row.total}</strong></div>`;}).join(''):'<div class="hetk-stats-empty">U/J ma’lumoti topilmadi.</div>';
  }
  const DISPATCHER_ROLES=new Set(['chief_dispatcher','dispatcher','tchb_electrician','tchb_driver']);
  function adminUnitOptions(){
    const folderId=state.adminFolderId,options=['<option value="all">Barcha bo‘limlar</option>'];
    const zoneRows=Object.keys(state.zones).map(function(id){return Object.assign({id:id},state.zones[id]||{});}).filter(function(zone){return zoneVisible(zone,folderId);}).sort(function(a,b){return String(a.name||'').localeCompare(String(b.name||''),'uz');});
    if(zoneRows.length)options.push('<optgroup label="U/J lar">'+zoneRows.map(function(zone){return `<option value="work_zone:${esc(zone.id)}"${state.adminUnit==='work_zone:'+zone.id?' selected':''}>${esc(zone.name||'Nomsiz U/J')}</option>`;}).join('')+'</optgroup>');
    const dispatcherFolders=new Map();Object.keys(state.users).forEach(function(uid){const u=state.users[uid]||{};if(!DISPATCHER_ROLES.has(u.role)||u.active===false)return;userFolderIds(u).forEach(function(id){if(state.folders[id]&&employeeFolderMatch([id],folderId))dispatcherFolders.set(id,folderPath(id)||folderName(id));});});
    const dispatcherRows=Array.from(dispatcherFolders.entries()).sort(function(a,b){return a[1].localeCompare(b[1],'uz');});
    if(dispatcherRows.length)options.push('<optgroup label="Dispetcherliklar">'+dispatcherRows.map(function(row){return `<option value="dispatcher:${esc(row[0])}"${state.adminUnit==='dispatcher:'+row[0]?' selected':''}>${esc(row[1])} — Dispetcherlik</option>`;}).join('')+'</optgroup>');
    return options.join('');
  }
  function userMatchesAdminUnit(user){
    if(state.adminUnit==='all')return true;const parts=state.adminUnit.split(':'),kind=parts.shift(),id=parts.join(':');
    if(kind==='work_zone')return user.workZoneId===id;
    if(kind==='dispatcher')return DISPATCHER_ROLES.has(user.role)&&employeeFolderMatch(userFolderIds(user),id);
    return true;
  }
  function safetyGroupStats(){
    const ids=Object.keys(state.users).filter(function(uid){const u=state.users[uid]||{};return u.active!==false&&(state.adminFolderId==='root'||userInAdminFolder(u,state.adminFolderId))&&userMatchesAdminUnit(u);}),counts={I:0,II:0,III:0,IV:0,V:0,none:0};
    ids.forEach(function(uid){const group=String((((state.users[uid]||{}).safety||{}).group)||'').toUpperCase();if(Object.prototype.hasOwnProperty.call(counts,group)&&group!=='none')counts[group]++;else counts.none++;});
    const total=ids.length||1,colors={I:'#2490ef',II:'#19a974',III:'#f1b62c',IV:'#f47a3d',V:'#8a5cf6',none:'#a6b3bf'},labels={I:'I guruh',II:'II guruh',III:'III guruh',IV:'IV guruh',V:'V guruh',none:'Guruh belgilanmagan'},keys=['I','II','III','IV','V','none'];let angle=0;
    const segments=keys.map(function(key){const start=angle;angle+=counts[key]/total*360;return `${colors[key]} ${start}deg ${angle}deg`;}).join(',');
    const legend=keys.map(function(key){const pct=ids.length?Math.round(counts[key]/ids.length*100):0;return `<span><i style="background:${colors[key]}"></i><em>${labels[key]}</em><b>${counts[key]} ta · ${pct}%</b></span>`;}).join('');
    return `<div class="hetk-group-chart"><div class="hetk-group-donut" style="background:conic-gradient(${segments||'#e4ebf0 0 360deg'})"><div><b>${ids.length}</b><small>hodim</small></div></div><div class="hetk-group-legend">${legend}</div></div>`;
  }
  function renderAdminDashboard(){
    const pane=ensureAdminTab();if(!pane||!me()||me().role!=='super_admin')return;
    const actual=adminActualSummary(),period=periodUsage(),created=periodCreatedPoints();
    const privatePct=actual.total?Math.round(actual.privateCount/actual.total*100):0;
    pane.innerHTML=`<div class="hetk-admin-stats">
      <div class="hetk-admin-stats-head"><div><h3><i class="fas fa-chart-line"></i> Bosh administrator statistikasi</h3><p>Elementlar, U/J lar, hodimlar va tizimdan foydalanish ko‘rsatkichlari.</p></div><div class="hetk-stat-filters"><select id="hetk-stat-year">${yearOptions()}</select><select id="hetk-stat-month">${monthOptions()}</select>${adminFolderPickerHtml()}<select id="hetk-stat-unit">${adminUnitOptions()}</select></div></div>
      <div class="hetk-admin-cards"><div><span>Jami element</span><b>${actual.total}</b><small>Hozirgi aniq son</small></div><div class="power"><span>TP/KTP umumiy quvvati</span><b>${esc(formatPower(actual.totalPower))}</b><small>${actual.powerMissing?actual.powerMissing+' ta elementda quvvat kiritilmagan':'Barcha element quvvati kiritilgan'}</small></div><div><span>Jami hodim</span><b>${actual.users}</b><small>${actual.activeUsers} ta faol</small></div><div><span>Onlayn</span><b>${actual.online}</b><small>So‘nggi 2,5 daqiqa</small></div><div><span>Faol vaqt</span><b>${esc(formatDuration(period.seconds))}</b><small>${period.users} hodim · ${period.visits} kirish</small></div></div>
      <div class="hetk-chart-grid">
        <section class="hetk-chart-card"><h4>Balans tarkibi</h4><div class="hetk-donut-wrap"><div class="hetk-donut" style="--private:${privatePct*3.6}deg"><b>${actual.total}</b><span>element</span></div><div class="hetk-donut-legend"><span><i class="etk"></i>ETK <b>${actual.etk}</b></span><span><i class="private"></i>Xususiy <b>${actual.privateCount}</b></span></div></div></section>
        <section class="hetk-chart-card wide"><h4>${esc(state.selectedYear)}-${esc(state.selectedMonth)} faolligi</h4><div class="hetk-activity-chart">${activityBars(period.days)}</div></section>
        <section class="hetk-chart-card"><h4>U/J kesimida</h4><div class="hetk-zone-chart">${adminZoneBars(actual.points)}</div><div class="hetk-chart-legend"><span class="etk">ETK</span><span class="private">Xususiy</span></div></section>
        <section class="hetk-chart-card"><h4>Tanlangan oyda yaratilgan elementlar: ${created.length}</h4><div class="hetk-rank-chart">${topFolderRows(created)}</div></section>
        <section class="hetk-chart-card wide hetk-group-card hetk-admin-safety-card"><div class="hetk-admin-safety-head"><div><h4>Hodimlar xavfsizlik hisoboti</h4><p>XTB guruhlari, ruxsatnoma va imtihon muddatlari</p></div><select id="hetk-admin-safety-month">${safetyMonthOptions()}</select></div>${safetyReportHtml(safetyRows(state.adminFolderId,state.adminUnit,state.safetyMonth||monthKey()),false)}</section>
      </div>
      <section class="hetk-reset-card"><div><h4><i class="fas fa-undo-alt"></i> Test statistikasini nolga qaytarish</h4><p>Faqat kirishlar va faol vaqt tarixi o‘chadi. Elementlar, hodimlar, U/J va onlayn holat o‘chmaydi.</p><span id="hetk-stat-reset-status"></span></div><div><button id="hetk-stat-set-pin" type="button"><i class="fas fa-key"></i> Kodni o‘rnatish</button><button id="hetk-stat-reset" type="button" class="danger"><i class="fas fa-eraser"></i> Nolga qaytarish</button></div></section>
    </div>`;
    bindAdminDashboard();
  }
  function adminActualSummary(){
    const folderId=state.adminFolderId,points=Object.keys(state.tps).map(function(id){return Object.assign({id:id},state.tps[id]||{});}).filter(function(tp){return folderId==='root'||pointFolderIds(tp).some(function(id){return isInside(id,folderId);});});
    const privateCount=points.filter(function(tp){return tp.isPrivate===true;}).length;
    const totalPower=points.reduce(function(total,tp){return total+powerNumber(tp.power);},0);
    const powerMissing=points.filter(function(tp){return powerNumber(tp.power)===0;}).length;
    const users=Object.keys(state.users).filter(function(uid){return folderId==='root'||userInAdminFolder(state.users[uid]||{},folderId);});
    return {total:points.length,etk:points.length-privateCount,privateCount:privateCount,totalPower:totalPower,powerMissing:powerMissing,points:points,users:users.length,activeUsers:users.filter(function(uid){return (state.users[uid]||{}).active!==false;}).length,online:users.filter(uidOnline).length};
  }
  function userInAdminFolder(user,folderId){
    let roots=userFolderIds(user);if(user.workZoneId&&state.zones[user.workZoneId])roots=roots.concat(zoneFolderIds(state.zones[user.workZoneId]));
    return employeeFolderMatch(roots,folderId);
  }
  function bindAdminDashboard(){
    const year=byId('hetk-stat-year'),month=byId('hetk-stat-month');
    if(year)year.addEventListener('change',function(){state.selectedYear=year.value;renderAdminDashboard();});
    if(month)month.addEventListener('change',function(){state.selectedMonth=month.value;renderAdminDashboard();});
    const unit=byId('hetk-stat-unit');if(unit)unit.addEventListener('change',function(){state.adminUnit=unit.value||'all';renderAdminDashboard();});
    const safetyMonth=byId('hetk-admin-safety-month');if(safetyMonth)safetyMonth.addEventListener('change',function(){state.safetyMonth=safetyMonth.value;renderAdminDashboard();});
    bindAdminFolderPicker();
    const setPin=byId('hetk-stat-set-pin');if(setPin)setPin.addEventListener('click',setResetPin);
    const reset=byId('hetk-stat-reset');if(reset)reset.addEventListener('click',resetUsageStatistics);
  }
  function bindAdminFolderPicker(){
    const picker=document.querySelector('.hetk-stat-folder-picker'),trigger=byId('hetk-stat-folder-trigger'),menu=byId('hetk-stat-folder-menu'),search=byId('hetk-stat-folder-search'),tree=byId('hetk-stat-folder-tree');
    if(!picker||!trigger||!menu||!tree)return;
    trigger.addEventListener('click',function(event){
      event.stopPropagation();const opening=menu.hidden;menu.hidden=!opening;trigger.setAttribute('aria-expanded',opening?'true':'false');
      if(opening&&search)setTimeout(function(){search.focus();search.select();},0);
    });
    if(search){
      search.addEventListener('click',function(event){event.stopPropagation();});
      search.addEventListener('input',function(){state.adminFolderSearch=search.value;tree.innerHTML=adminFolderTreeHtml(state.adminFolderSearch);});
    }
    tree.addEventListener('click',function(event){
      event.stopPropagation();
      const toggle=event.target.closest('[data-stat-folder-toggle]');
      if(toggle){const id=toggle.dataset.statFolderToggle;state.adminFolderExpanded[id]=state.adminFolderExpanded[id]!==true;tree.innerHTML=adminFolderTreeHtml(state.adminFolderSearch);return;}
      const select=event.target.closest('[data-stat-folder-select]');
      if(select){state.adminFolderId=select.dataset.statFolderSelect||'root';state.adminFolderSearch='';state.adminUnit='all';renderAdminDashboard();}
    });
    if(!state.adminFolderDocumentBound){
      state.adminFolderDocumentBound=true;
      document.addEventListener('click',function(event){
        const currentPicker=document.querySelector('.hetk-stat-folder-picker'),currentMenu=byId('hetk-stat-folder-menu'),currentTrigger=byId('hetk-stat-folder-trigger');
        if(currentPicker&&currentMenu&&!currentPicker.contains(event.target)){currentMenu.hidden=true;if(currentTrigger)currentTrigger.setAttribute('aria-expanded','false');}
      });
      document.addEventListener('keydown',function(event){if(event.key==='Escape'){const currentMenu=byId('hetk-stat-folder-menu'),currentTrigger=byId('hetk-stat-folder-trigger');if(currentMenu&&!currentMenu.hidden){currentMenu.hidden=true;if(currentTrigger)currentTrigger.setAttribute('aria-expanded','false');}}});
    }
  }
  async function sha256(value){
    const data=new TextEncoder().encode(String(value));const hash=await crypto.subtle.digest('SHA-256',data);
    return Array.from(new Uint8Array(hash)).map(function(b){return b.toString(16).padStart(2,'0');}).join('');
  }
  function resetStatus(message,error){const el=byId('hetk-stat-reset-status');if(el){el.textContent=message||'';el.className=error?'error':'success';}}
  async function setResetPin(){
    if(!me()||me().role!=='super_admin')return;
    const first=window.prompt('Yangi 6 xonali maxfiy kodni kiriting:');if(first===null)return;
    if(!/^\d{6}$/.test(first))return resetStatus('Kod aynan 6 ta raqam bo‘lishi kerak.',true);
    const second=window.prompt('Kodni yana bir marta kiriting:');if(second===null)return;
    if(first!==second)return resetStatus('Ikki kod bir xil emas.',true);
    try{await db().ref('SystemSettings/statisticsResetCodeHash').set(await sha256(first));resetStatus('Maxfiy kod saqlandi.');}
    catch(e){resetStatus('Kodni saqlab bo‘lmadi: '+(e.message||e),true);}
  }
  async function resetUsageStatistics(){
    if(!me()||me().role!=='super_admin')return;
    const savedHash=state.settings.statisticsResetCodeHash||'';
    if(!savedHash)return resetStatus('Avval 6 xonali maxfiy kodni o‘rnating.',true);
    const pin=window.prompt('Statistikani nolga qaytarish kodini kiriting:');if(pin===null)return;
    if(!/^\d{6}$/.test(pin)||await sha256(pin)!==savedHash)return resetStatus('Maxfiy kod noto‘g‘ri.',true);
    if(!window.confirm('Kirishlar va faol vaqt tarixini nolga qaytarasizmi? Elementlar va hodimlar o‘chmaydi.'))return;
    try{
      const now=Date.now(),account=me();
      await db().ref().update({UsageDaily:null,StatisticsEvents:null,'SystemSettings/statisticsResetAt':now,'SystemSettings/statisticsResetBy':account.uid,'SystemSettings/statisticsResetByName':account.fullName||account.login||'Bosh administrator'});
      resetStatus('Test statistikasi nolga qaytarildi.');
    }catch(e){resetStatus('Nolga qaytarib bo‘lmadi: '+(e.message||e),true);}
  }

  function listen(path,key){
    const ref=db().ref(path);ref.on('value',function(snap){state[key]=snap.val()||{};renderOperational();});state.refs.push(ref);
  }
  async function startDataListeners(force){
    if(state.started&&!force)return;
    if(force){state.refs.forEach(function(ref){ref.off('value');});state.refs=[];state.started=false;}
    state.started=true;
    const lightweight=!!(me()&&SAFETY_OFFICER_ROLES.has(me().role)&&me().role!=='super_admin'&&!me().rootAccess);
    if(lightweight&&window.HETKData){
      const usersSnap=await window.HETKData.readUsers(true);state.users=usersSnap.val()||{};state.tps={};state.presence={};
    }else if(window.HETKData){
      const scoped=await Promise.all([window.HETKData.readTPs(true),window.HETKData.readUsers(true)]);
      state.tps=scoped[0].val()||{};state.users=scoped[1].val()||{};state.presence={};
      Object.keys(state.users).forEach(function(uid){
        const ref=db().ref('UserPresence/'+uid);ref.on('value',function(snap){state.presence[uid]=snap.val()||{};renderOperational();});state.refs.push(ref);
      });
      if(window.HETKData.isGlobal())listen('UsageDaily','usage');
    }else{
      listen('TPs','tps');listen('users','users');listen('UserPresence','presence');listen('UsageDaily','usage');
    }
    listen('Folders','folders');listen('WorkZones','zones');if(!lightweight)listen('SystemSettings','settings');listen('SafetyStatisticsMonthly','safetyMonthly');renderOperational();setTimeout(saveSafetyMonthlySnapshot,1200);
  }
  function stopDataListeners(){state.refs.forEach(function(ref){ref.off('value');});state.refs=[];state.started=false;}

  function deviceId(){
    let id='';try{id=localStorage.getItem('hetk-stat-device-id')||'';}catch(_e){}
    if(!id){id='web_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,10);try{localStorage.setItem('hetk-stat-device-id',id);}catch(_e){}}
    return id;
  }
  function presencePayload(online){
    const account=me()||{};return {online:online===true,lastSeen:firebase.database.ServerValue.TIMESTAMP,sessionStartedAt:Date.now(),role:account.role||'',fullName:account.fullName||account.login||'',workZoneId:account.workZoneId||'',folderIds:userFolderIds(account),userAgent:String(navigator.userAgent||'').slice(0,180)};
  }
  function recordVisit(){
    const account=me();if(!account)return;state.usageDay=dateKey();
    db().ref('UsageDaily/'+state.usageDay+'/'+account.uid).transaction(function(raw){raw=raw||{};raw.visits=number(raw.visits)+1;raw.activeSeconds=number(raw.activeSeconds);raw.lastActiveAt=Date.now();raw.fullName=account.fullName||account.login||'';raw.role=account.role||'';raw.workZoneId=account.workZoneId||'';raw.folderIds=userFolderIds(account);return raw;});
  }
  function recordActiveMinute(){
    const account=me();if(!account||document.hidden||Date.now()-state.lastActivityAt>ACTIVE_LIMIT_MS)return;
    const today=dateKey();if(state.usageDay!==today){state.usageDay=today;recordVisit();return;}
    db().ref('UsageDaily/'+today+'/'+account.uid).transaction(function(raw){raw=raw||{};raw.visits=number(raw.visits);raw.activeSeconds=number(raw.activeSeconds)+60;raw.lastActiveAt=Date.now();raw.fullName=account.fullName||account.login||'';raw.role=account.role||'';raw.workZoneId=account.workZoneId||'';raw.folderIds=userFolderIds(account);return raw;});
  }
  function heartbeat(){
    if(!state.presenceRef||!me())return;
    state.presenceRef.update({online:true,lastSeen:firebase.database.ServerValue.TIMESTAMP,role:me().role||'',workZoneId:me().workZoneId||'',folderIds:userFolderIds(me())});recordActiveMinute();
  }
  function markActivity(){state.lastActivityAt=Date.now();}
  function startPresence(){
    const account=me();if(!account||state.currentUid===account.uid)return;stopPresence();state.currentUid=account.uid;state.lastActivityAt=Date.now();
    state.presenceRef=db().ref('UserPresence/'+account.uid+'/'+deviceId());state.connectedRef=db().ref('.info/connected');
    state.connectedRef.on('value',function(snap){if(snap.val()===true&&state.presenceRef){state.presenceRef.onDisconnect().set(Object.assign(presencePayload(false),{sessionStartedAt:null}));state.presenceRef.set(presencePayload(true));}});
    ['click','keydown','touchstart','mousemove','scroll'].forEach(function(name){document.addEventListener(name,markActivity,{passive:true});});
    recordVisit();state.heartbeat=setInterval(heartbeat,60000);
  }
  function stopPresence(){
    if(state.heartbeat){clearInterval(state.heartbeat);state.heartbeat=null;}
    if(state.connectedRef){state.connectedRef.off('value');state.connectedRef=null;}
    if(state.presenceRef){state.presenceRef.update({online:false,lastSeen:firebase.database.ServerValue.TIMESTAMP}).catch(function(){});state.presenceRef=null;}
    ['click','keydown','touchstart','mousemove','scroll'].forEach(function(name){document.removeEventListener(name,markActivity);});state.currentUid='';
  }

  function onAuthReady(){state.activeFolderId=activeFolderId();bindOperationalPanel();startPresence();ensureAdminTab();}
  document.addEventListener('hetk-auth-ready',onAuthReady);
  document.addEventListener('hetk-auth-user-updated',function(){startPresence();ensureAdminTab();if(state.started)renderOperational();});
  document.addEventListener('hetk-auth-cleared',function(){closeOperationalPanel();stopPresence();stopDataListeners();const tab=document.querySelector('.hetk-profile-tab[data-profile-tab="statistics"]'),pane=document.querySelector('[data-profile-pane="statistics"]');if(tab)tab.remove();if(pane)pane.remove();});
  document.addEventListener('hetk-management-scope-changed',function(event){state.activeFolderId=(event.detail&&event.detail.folderId)||activeFolderId();if(state.started)renderOperational();});
  document.addEventListener('hetk-profile-tab-changed',function(event){
    if(event.detail&&event.detail.tab==='statistics'&&!state.started)startDataListeners(false).catch(error=>console.error('STATISTICS LOAD ERROR:',error));
  });
  document.addEventListener('click',function(event){
    const row=event.target&&event.target.closest?event.target.closest('[data-team-uid]'):null;
    if(!row)return;state.selectedTeamUid=row.dataset.teamUid||'';if(state.started)setTimeout(function(){renderSelectedUserZoneCard(state.selectedTeamUid);},0);
  });
  window.addEventListener('beforeunload',function(){if(state.presenceRef)state.presenceRef.update({online:false,lastSeen:firebase.database.ServerValue.TIMESTAMP});});
  window.HETKStatistics={refresh:renderOperational,open:openOperationalPanel,close:closeOperationalPanel,getSummary:function(folderId){return summary(folderId||activeFolderId());}};
  bindOperationalPanel();
  if(me())onAuthReady();
})();
