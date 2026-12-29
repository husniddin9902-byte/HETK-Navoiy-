(function(){
  'use strict';

  const INDEX_VERSION=3;
  const GLOBAL_ROLES=new Set(['super_admin','republic_tb_engineer']);
  const GLOBAL_TP_ROLES=new Set(['super_admin','republic_tb_engineer']);
  const NO_FOLDER_ACCESS_ROLES=new Set(['unassigned','execution_discipline_inspector','warehouse_manager','gardener','cleaner','guard']);
  let tpCache={};
  let userCache={};
  let indexVersionCache=null;
  let indexVersionRequest=null;
  let tpCacheReady=false,userCacheReady=false;
  let tpCacheAt=0,userCacheAt=0;
  let tpRequest=null,userRequest=null;
  let foldersCache=null,foldersCacheAt=0,foldersRequest=null;
  // Odatdagi o'qishda qisqa kesh. 'force' so'rovi esa Firebase'dan
  // majburiy yangi nusxa oladi; boshqa xodimning o'zgarishi yashirinib qolmaydi.
  const READ_CACHE_MS=15000;

  function db(){return firebase.database();}
  function me(){return window.HETKAuth&&window.HETKAuth.currentUser;}
  function snapshot(value){return {val:function(){return value||{};},exists:function(){return !!value&&Object.keys(value).length>0;}};}
  function keysTrue(value){return Object.keys(value||{}).filter(function(key){return value[key]===true||value[key]===1;});}
  function globalAccount(account){return !!(account&&(account.rootAccess||GLOBAL_ROLES.has(account.role)));}
  function globalTPAccount(account){return !!(account&&(account.rootAccess||GLOBAL_TP_ROLES.has(account.role)));}
  function tpFolderIds(tp){
    const ids=keysTrue(tp&&tp.folders);
    if(tp&&tp.primaryFolderId)ids.push(tp.primaryFolderId);
    if(tp&&tp.folderId)ids.push(tp.folderId);
    return Array.from(new Set(ids.filter(Boolean)));
  }
  function tpWorkZoneIds(tp){
    const ids=keysTrue(tp&&tp.workZones);
    if(tp&&tp.primaryWorkZoneId)ids.push(tp.primaryWorkZoneId);
    if(tp&&tp.workZoneId)ids.push(tp.workZoneId);
    return Array.from(new Set(ids.filter(Boolean)));
  }
  function ancestors(folderId,folders){
    const found=[],seen=new Set();let current=folderId,guard=0;
    while(current&&current!=='root'&&!seen.has(current)&&guard<150){
      found.push(current);seen.add(current);
      current=folders[current]&&folders[current].parentId;
      guard++;
    }
    return found;
  }
  function ancestorFolderIds(tp,folders){
    const found=new Set();tpFolderIds(tp).forEach(function(id){ancestors(id,folders).forEach(function(parent){found.add(parent);});});return Array.from(found);
  }
  function topRoots(ids,folders){
    const unique=Array.from(new Set((ids||[]).filter(Boolean)));
    const set=new Set(unique);
    return unique.filter(function(id){return !ancestors(id,folders).slice(1).some(function(parent){return set.has(parent);});});
  }
  async function indexVersion(){
    if(indexVersionCache!==null)return indexVersionCache;
    if(indexVersionRequest)return indexVersionRequest;
    indexVersionRequest=db().ref('AccessIndexMeta/version').once('value').then(function(snap){indexVersionCache=Number(snap.val()||0);return indexVersionCache;}).catch(function(){indexVersionCache=0;return 0;}).finally(function(){indexVersionRequest=null;});
    return indexVersionRequest;
  }
  function userFolderRoots(user,zones){
    const ids=keysTrue(user&&user.folders);
    const zone=user&&user.workZoneId&&zones&&zones[user.workZoneId];
    keysTrue(zone&&zone.folders).forEach(function(id){ids.push(id);});
    return Array.from(new Set(ids.filter(Boolean)));
  }
  function accessibleFolderIds(folders){
    const account=me();
    if(!account)return [];
    if(window.HETKAuth&&window.HETKAuth.getAccessibleFolderIds){
      return window.HETKAuth.getAccessibleFolderIds(folders||{});
    }
    return keysTrue(account.folders);
  }
  async function mapLimit(values,limit,worker){
    let cursor=0;
    const jobs=Array.from({length:Math.min(limit,values.length)},async function(){
      while(cursor<values.length){const index=cursor++;await worker(values[index],index);}
    });
    await Promise.all(jobs);
  }
  async function readFolders(){
    if(foldersCache&&Date.now()-foldersCacheAt<READ_CACHE_MS)return foldersCache;
    if(foldersRequest)return foldersRequest;
    foldersRequest=db().ref('Folders').once('value').then(function(snap){foldersCache=snap.val()||{};foldersCacheAt=Date.now();return foldersCache;}).finally(function(){foldersRequest=null;});
    return foldersRequest;
  }
  async function readTPs(force){
    const account=me();if(!account)return snapshot({});
    // Navbatchi elektromontyorga TP/KTP elementlari umuman yuklanmaydi.
    if(account.role==='duty_electrician'||window.HETKAuth?.additionalStaffRoles?.includes(account.role))return snapshot({});
    if(tpRequest)return tpRequest;
    if(tpCacheReady&&!force&&Date.now()-tpCacheAt<READ_CACHE_MS)return snapshot(tpCache);
    tpRequest=(async function(){
      if(globalTPAccount(account)){tpCache=(await db().ref('TPs').once('value')).val()||{};}
      else{
        const folders=await readFolders(),allowed=accessibleFolderIds(folders),result={};
        const optimized=(await indexVersion())>=INDEX_VERSION;
        if(optimized&&(account.role==='master'||account.role==='electrician')&&account.workZoneId)tpCache=(await db().ref('TPsByWorkZone/'+account.workZoneId).once('value')).val()||{};
        else{
          const paths=optimized?topRoots(allowed,folders):allowed;
          await mapLimit(paths,12,async function(folderId){
            const path=(optimized?'TPsByAncestor/':'TPsByFolder/')+folderId;
            const rows=(await db().ref(path).once('value')).val()||{};
            Object.keys(rows).forEach(function(id){if(!result[id])result[id]=rows[id];});
          });
          tpCache=result;
        }
      }
      tpCacheReady=true;tpCacheAt=Date.now();return snapshot(tpCache);
    })().finally(function(){tpRequest=null;});
    return tpRequest;
  }
  async function readTP(id){
    if(me()&&(me().role==='duty_electrician'||window.HETKAuth?.additionalStaffRoles?.includes(me().role)))return snapshot(null);
    if(tpCache[id])return snapshot(tpCache[id]);
    const all=(await readTPs(true)).val();return snapshot(all[id]||null);
  }
  async function readUsers(force){
    const account=me();if(!account)return snapshot({});
    if(userRequest)return userRequest;
    if(userCacheReady&&!force&&Date.now()-userCacheAt<READ_CACHE_MS)return snapshot(userCache);
    userRequest=(async function(){
      if(globalAccount(account))userCache=(await db().ref('users').once('value')).val()||{};
      else{
        const folders=await readFolders(),allowed=accessibleFolderIds(folders),result={},optimized=(await indexVersion())>=INDEX_VERSION;
        const paths=optimized?topRoots(allowed,folders):allowed;
        await mapLimit(paths,12,async function(folderId){
          const path=(optimized?'UsersByAncestor/':'UsersByFolder/')+folderId;
          const rows=(await db().ref(path).once('value')).val()||{};
          Object.keys(rows).forEach(function(uid){if(!result[uid])result[uid]=rows[uid];});
        });
        const extraPaths=['users/'+account.uid];if(account.actingForUid)extraPaths.push('users/'+account.actingForUid);
        const extras=await Promise.all(extraPaths.map(function(path){return db().ref(path).once('value');}));
        const own=extras[0]&&extras[0].val();if(own)result[account.uid]=own;
        if(account.actingForUid){const absent=extras[1]&&extras[1].val();if(absent)result[account.actingForUid]=absent;}
        userCache=result;
      }
      userCacheReady=true;userCacheAt=Date.now();return snapshot(userCache);
    })().finally(function(){userRequest=null;});
    return userRequest;
  }
  async function saveTP(id,value,before){
    const folders=await readFolders(),updates={};updates['TPs/'+id]=value;
    tpFolderIds(before).forEach(function(folderId){if(!tpFolderIds(value).includes(folderId))updates['TPsByFolder/'+folderId+'/'+id]=null;});
    tpFolderIds(value).forEach(function(folderId){updates['TPsByFolder/'+folderId+'/'+id]=value;});
    const oldAncestors=ancestorFolderIds(before,folders),newAncestors=ancestorFolderIds(value,folders);
    oldAncestors.forEach(function(folderId){if(!newAncestors.includes(folderId))updates['TPsByAncestor/'+folderId+'/'+id]=null;});
    newAncestors.forEach(function(folderId){updates['TPsByAncestor/'+folderId+'/'+id]=value;});
    const oldZones=tpWorkZoneIds(before),newZones=tpWorkZoneIds(value);
    oldZones.forEach(function(zoneId){if(!newZones.includes(zoneId))updates['TPsByWorkZone/'+zoneId+'/'+id]=null;});
    newZones.forEach(function(zoneId){updates['TPsByWorkZone/'+zoneId+'/'+id]=value;});
    await db().ref().update(updates);tpCache[id]=value;tpCacheReady=true;tpCacheAt=Date.now();document.dispatchEvent(new CustomEvent('hetk-scoped-data-changed',{detail:{type:'tps',id:id}}));
  }
  // v89: Bosh admin Excel importi uchun 50 tagacha TPni bitta atomik Firebase update bilan saqlash.
  // Har bir TP uchun odatdagi indekslar (fider, ajdod papkalar va U/J) birgalikda yoziladi.
  async function saveTPsBatch(entries){
    if(!Array.isArray(entries)||!entries.length)return;
    if(entries.length>50)throw new Error('Bitta paketda eng ko‘pi 50 ta TP');
    const account=me();
    if(!account||account.role!=='super_admin')throw new Error('Import faqat Bosh admin uchun');
    const folders=await readFolders(),updates={};
    for(const item of entries){
      const id=item&&item.id,value=item&&item.value,before=item&&item.before;
      if(!id||!value||!tpFolderIds(value).length)throw new Error('TP yoki fider ID noto‘g‘ri');
      updates['TPs/'+id]=value;
      tpFolderIds(before).forEach(folderId=>{if(!tpFolderIds(value).includes(folderId))updates['TPsByFolder/'+folderId+'/'+id]=null;});
      tpFolderIds(value).forEach(folderId=>{updates['TPsByFolder/'+folderId+'/'+id]=value;});
      const oldAncestors=ancestorFolderIds(before,folders),newAncestors=ancestorFolderIds(value,folders);
      oldAncestors.forEach(folderId=>{if(!newAncestors.includes(folderId))updates['TPsByAncestor/'+folderId+'/'+id]=null;});
      newAncestors.forEach(folderId=>{updates['TPsByAncestor/'+folderId+'/'+id]=value;});
      const oldZones=tpWorkZoneIds(before),newZones=tpWorkZoneIds(value);
      oldZones.forEach(zoneId=>{if(!newZones.includes(zoneId))updates['TPsByWorkZone/'+zoneId+'/'+id]=null;});
      newZones.forEach(zoneId=>{updates['TPsByWorkZone/'+zoneId+'/'+id]=value;});
    }
    await db().ref().update(updates);
    entries.forEach(item=>{tpCache[item.id]=item.value;});
    tpCacheReady=true;tpCacheAt=Date.now();
    document.dispatchEvent(new CustomEvent('hetk-scoped-data-changed',{detail:{type:'tps',bulk:true,count:entries.length}}));
  }
  async function removeTP(id,before,additionalUpdates){
    const folders=await readFolders(),updates=Object.assign({},additionalUpdates||{});updates['TPs/'+id]=null;tpFolderIds(before).forEach(function(folderId){updates['TPsByFolder/'+folderId+'/'+id]=null;});
    ancestorFolderIds(before,folders).forEach(function(folderId){updates['TPsByAncestor/'+folderId+'/'+id]=null;});
    tpWorkZoneIds(before).forEach(function(zoneId){updates['TPsByWorkZone/'+zoneId+'/'+id]=null;});
    await db().ref().update(updates);delete tpCache[id];tpCacheReady=true;tpCacheAt=Date.now();document.dispatchEvent(new CustomEvent('hetk-scoped-data-changed',{detail:{type:'tps',id:id}}));
  }
  function descendants(rootId,folders){
    const found=[];const queue=[rootId],seen=new Set();
    while(queue.length){const id=queue.shift();if(!id||seen.has(id))continue;seen.add(id);found.push(id);Object.keys(folders).forEach(function(child){if(folders[child]&&folders[child].parentId===id)queue.push(child);});}
    return found;
  }
  function userIndexUpdates(uid,user,oldUser,folders,zones){
    const updates={},oldRoots=userFolderRoots(oldUser,zones),newRoots=userFolderRoots(user,zones);
    oldRoots.forEach(function(id){if(!newRoots.includes(id))updates['UsersByFolder/'+id+'/'+uid]=null;});
    newRoots.forEach(function(id){updates['UsersByFolder/'+id+'/'+uid]=user;});
    const oldAncestors=new Set(),newAncestors=new Set();
    oldRoots.forEach(function(id){ancestors(id,folders).forEach(function(parent){oldAncestors.add(parent);});});
    newRoots.forEach(function(id){ancestors(id,folders).forEach(function(parent){newAncestors.add(parent);});});
    oldAncestors.forEach(function(id){if(!newAncestors.has(id))updates['UsersByAncestor/'+id+'/'+uid]=null;});
    newAncestors.forEach(function(id){updates['UsersByAncestor/'+id+'/'+uid]=user;});
    const oldAccess=new Set();oldRoots.forEach(function(id){descendants(id,folders).forEach(function(x){oldAccess.add(x);});});
    const newAccess=new Set();newRoots.forEach(function(id){descendants(id,folders).forEach(function(x){newAccess.add(x);});});
    if(oldUser&&(oldUser.rootAccess||GLOBAL_TP_ROLES.has(oldUser.role)))Object.keys(folders).forEach(function(id){oldAccess.add(id);});
    if(user&&(user.rootAccess||GLOBAL_TP_ROLES.has(user.role)))Object.keys(folders).forEach(function(id){newAccess.add(id);});
    if(user&&(NO_FOLDER_ACCESS_ROLES.has(user.role)||window.HETKAuth?.additionalStaffRoles?.includes(user.role)))newAccess.clear();
    oldAccess.forEach(function(id){if(!newAccess.has(id))updates['FolderAccess/'+uid+'/'+id]=null;});
    newAccess.forEach(function(id){updates['FolderAccess/'+uid+'/'+id]=true;});
    return updates;
  }
  async function syncUserAccess(uid,user,oldUser){
    const values=await Promise.all([readFolders(),db().ref('WorkZones').once('value')]),folders=values[0],zones=values[1].val()||{};
    const updates=userIndexUpdates(uid,user,oldUser||{},folders,zones);await db().ref().update(updates);userCache[uid]=user;userCacheReady=true;userCacheAt=Date.now();
    document.dispatchEvent(new CustomEvent('hetk-scoped-data-changed',{detail:{type:'users',id:uid}}));
  }
  async function syncUserField(uid,user,field,value){
    if(!uid||!user||!field)throw new Error('Hodim indeksi uchun ma’lumot yetarli emas.');
    const account=me();
    const values=await Promise.all([readFolders(),db().ref('WorkZones').once('value'),account?db().ref('FolderAccess/'+account.uid).once('value'):Promise.resolve(snapshot({})),account?db().ref('DelegatedFolderAccess/'+account.uid+'/folders').once('value'):Promise.resolve(snapshot({}))]);
    const folders=values[0],zones=values[1].val()||{},updates={};
    // Firebase qoidasidagi aynan o‘sha ruxsat ro‘yxatidan foydalanamiz.
    // JS hisoblagan avlod papkalari eski indeksda hali yaratilmagan bo‘lsa,
    // ko‘p manzilli update to‘liq PERMISSION_DENIED bilan qaytmasligi kerak.
    const allowed=globalAccount(account)?null:new Set(keysTrue(values[2].val()||{}).concat(keysTrue(values[3].val()||{})));
    const canSyncFolder=function(folderId){return !allowed||allowed.has(folderId);};
    const roots=userFolderRoots(user,zones);
    roots.forEach(function(folderId){if(canSyncFolder(folderId))updates['UsersByFolder/'+folderId+'/'+uid+'/'+field]=value==null?null:value;});
    const indexedAncestors=new Set();
    roots.forEach(function(folderId){ancestors(folderId,folders).forEach(function(parentId){indexedAncestors.add(parentId);});});
    // Safety yozuvi pastki hududda tahrirlanganda yuqori (tuman/viloyat/
    // respublika) ro‘yxatlarida ham darhol bir xil bo‘lishi kerak.
    // Boshqa maydonlarda avvalgi hududiy cheklov saqlanadi.
    indexedAncestors.forEach(function(folderId){if(field==='safety'||canSyncFolder(folderId))updates['UsersByAncestor/'+folderId+'/'+uid+'/'+field]=value==null?null:value;});
    const paths=Object.keys(updates);
    if(paths.length){
      if(globalAccount(account)||field==='safety') await db().ref().update(updates);
      else{
        // Bir ruxsatsiz eski indeks manzili qolgan bo‘lsa, Firebase ko‘p
        // manzilli update'ning hammasini bekor qiladi. Hududiy profillarda
        // nusxalarni alohida yozib, ruxsatli nusxalarni saqlab qolamiz.
        let saved=0,lastError=null;
        for(const path of paths){
          try{await db().ref(path).set(updates[path]);saved++;}
          catch(error){lastError=error;console.warn('Hodim indeksi yozilmadi:',path,error);}
        }
        if(!saved&&lastError)throw new Error('Hududiy hodim nusxasi saqlanmadi: '+(lastError.message||'ruxsat yo‘q'));
      }
    }
    if(userCache[uid])userCache[uid]=Object.assign({},userCache[uid],{[field]:value});userCacheAt=Date.now();
    document.dispatchEvent(new CustomEvent('hetk-scoped-data-changed',{detail:{type:'users',id:uid,field:field}}));
  }
  async function syncDelegation(row,active){
    if(!row||!row.delegateUid)return;
    const path='DelegatedFolderAccess/'+row.delegateUid;
    if(!active){await db().ref(path).remove();return;}
    const visibleUsers=(await readUsers(true)).val()||{},absent=visibleUsers[row.absentUid]||{},folders=await readFolders(),zones=(await db().ref('WorkZones').once('value')).val()||{},access={};
    userFolderRoots(absent,zones).forEach(function(root){descendants(root,folders).forEach(function(id){access[id]=true;});});
    await db().ref(path).set({delegationId:row.id,absentUid:row.absentUid,folders:access,workZoneId:absent.workZoneId||'',expiresAt:row.endDate?new Date(row.endDate+'T23:59:59').getTime():0,status:'active'});
  }
  async function chunkedUpdate(updates,onProgress){
    const entries=Object.entries(updates),size=180,total=Math.max(1,Math.ceil(entries.length/size));
    for(let i=0;i<entries.length;i+=size){const part={};entries.slice(i,i+size).forEach(function(row){part[row[0]]=row[1];});await db().ref().update(part);if(onProgress)onProgress(Math.min(total,Math.floor(i/size)+1),total);}
  }
  async function migrate(onProgress){
    const account=me();if(!(account&&(account.rootAccess||account.role==='super_admin')))throw new Error('Migratsiyani faqat bosh administrator bajaradi.');
    const snaps=await Promise.all(['Folders','WorkZones','users','TPs','TemporaryDelegations'].map(function(path){return db().ref(path).once('value');}));
    const folders=snaps[0].val()||{},zones=snaps[1].val()||{},users=snaps[2].val()||{},tps=snaps[3].val()||{},delegations=snaps[4].val()||{},updates={};
    Object.keys(tps).forEach(function(id){
      tpFolderIds(tps[id]).forEach(function(folderId){updates['TPsByFolder/'+folderId+'/'+id]=tps[id];});
      ancestorFolderIds(tps[id],folders).forEach(function(folderId){updates['TPsByAncestor/'+folderId+'/'+id]=tps[id];});
      tpWorkZoneIds(tps[id]).forEach(function(zoneId){updates['TPsByWorkZone/'+zoneId+'/'+id]=tps[id];});
    });
    Object.keys(users).forEach(function(uid){Object.assign(updates,userIndexUpdates(uid,users[uid]||{},null,folders,zones));});
    await db().ref('AccessIndexMeta/version').set(1);indexVersionCache=1;
    await Promise.all(['TPsByAncestor','TPsByWorkZone','UsersByAncestor','UsersByFolder','FolderAccess','DelegatedFolderAccess'].map(function(path){return db().ref(path).remove();}));
    await chunkedUpdate(updates,onProgress);
    for(const id of Object.keys(delegations)){const row=Object.assign({id:id},delegations[id]||{});if(row.status==='active')await syncDelegation(row,true);}
    await db().ref('AccessIndexMeta').set({version:INDEX_VERSION,completedAt:Date.now(),completedBy:account.uid,tpCount:Object.keys(tps).length,userCount:Object.keys(users).length});
    indexVersionCache=INDEX_VERSION;tpCache={};userCache={};tpCacheReady=false;userCacheReady=false;tpCacheAt=0;userCacheAt=0;return {tpCount:Object.keys(tps).length,userCount:Object.keys(users).length};
  }
  async function refreshAll(){
    clear();
    const values=await Promise.all([readUsers(true),readTPs(true),readFolders()]);
    const detail={users:values[0].val()||{},tps:values[1].val()||{},folders:values[2]||{},refreshedAt:Date.now()};
    document.dispatchEvent(new CustomEvent('hetk-manual-data-refreshed',{detail:detail}));
    return detail;
  }
  // FAQAT BOSH ADMIN: asosiy TPs va U/J indekslarini solishtirish.
  // Hech qanday yozuv, migratsiya yoki qayta indekslash bajarilmaydi.
  async function auditLargeWorkZones(minExpected){
    const account=me();
    if(!account || !(account.rootAccess || account.role==='super_admin'))
      throw new Error('U/J indeksini faqat bosh administrator tekshirishi mumkin.');
    const threshold=(typeof minExpected==='number' && Number.isFinite(minExpected)) ? Math.max(0,Math.floor(minExpected)) : 50;
    const values=await Promise.all([db().ref('TPs').once('value'),db().ref('WorkZones').once('value')]);
    const tps=values[0].val()||{},zones=values[1].val()||{};
    const expectedByZone={},unassigned=[];
    Object.keys(tps).forEach(function(id){
      const ids=tpWorkZoneIds(tps[id]);
      if(!ids.length)unassigned.push(id);
      ids.forEach(function(zoneId){(expectedByZone[zoneId]||(expectedByZone[zoneId]=new Set())).add(id);});
    });
    const zoneIds=Array.from(new Set(Object.keys(zones).concat(Object.keys(expectedByZone))))
      .filter(function(id){return (expectedByZone[id]||new Set()).size>=threshold;});
    const rows=[];
    await mapLimit(zoneIds,4,async function(id){
      const snap=await db().ref('TPsByWorkZone/'+id).once('value');
      const indexed=snap.val()||{},expected=expectedByZone[id]||new Set();
      const indexedIds=Object.keys(indexed),missing=Array.from(expected).filter(function(tpId){return !Object.prototype.hasOwnProperty.call(indexed,tpId);});
      const extra=indexedIds.filter(function(tpId){return !expected.has(tpId);});
      rows.push({zoneId:id,zoneName:(zones[id]&&zones[id].name)||'(U/J yozuvi yo‘q)',inTPs:expected.size,inIndex:indexedIds.length,missing:missing.length,extra:extra.length});
    });
    rows.sort(function(a,b){return b.missing-a.missing||b.inTPs-a.inTPs;});
    console.table(rows);
    console.info('U/J ga biriktirilmagan TPs soni:',unassigned.length,'; tekshirilgan U/J soni:',rows.length);
    console.info('Bu tekshiruv HECH NIMA YOZMADI. "missing" > 0 bo‘lsa indeks to‘liq emas.');
    return {zones:rows,unassignedCount:unassigned.length,checkedAt:Date.now()};
  }
  function clear(){tpCache={};userCache={};indexVersionCache=null;indexVersionRequest=null;tpCacheReady=false;userCacheReady=false;tpCacheAt=0;userCacheAt=0;tpRequest=null;userRequest=null;foldersCache=null;foldersCacheAt=0;foldersRequest=null;}
  document.addEventListener('hetk-auth-cleared',clear);
  document.addEventListener('hetk-auth-ready',clear);
  document.addEventListener('hetk-auth-user-updated',clear);
  window.HETKData={INDEX_VERSION,readTPs,readTP,readUsers,saveTP,saveTPsBatch,removeTP,syncUserAccess,syncUserField,syncDelegation,migrate,clear,refreshAll,auditLargeWorkZones,isGlobal:function(){const account=me();return !!(account&&(account.rootAccess||account.role==='super_admin'));}};
})();
