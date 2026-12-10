// "Bismillahir Rohmanir Rohim" — "Mehribon va Rahmli Alloh nomi bilan boshlayman" 
// 1. Firebase Sozlamalari 
const firebaseConfig = {
  apiKey: "AIzaSyBFOoT_ZhvE1tT1Qglh5GjPPhs8ZsyRWoc",
  authDomain: "energo-monitoring.firebaseapp.com", 
  databaseURL: "https://energo-monitoring-default-rtdb.firebaseio.com",
  projectId: "energo-monitoring",
  storageBucket: "energo-monitoring.firebasestorage.app",
  messagingSenderId: "514032923022",
  appId: "1:514032923022:web:fe2f57b81a30d0c2fd74df"
};

firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Hududiy indeks tayyor bo‘lganda elementlarning faqat joriy hodimga ruxsat
// etilgan nusxalarini oladi. Eski baza migratsiya qilinmaguncha xavfsiz
// moslashuv uchun odatiy o‘qish saqlanadi.
let hetkScopedTPsSnapshot = null;
let hetkScopedTPsLoadedAt = 0;
let hetkScopedTPsRequest = null;
const HETK_SCOPED_TPS_CACHE_MS = 10000;

// Bir vaqtda daraxt, qidiruv va xarita bir xil elementlarni so‘rasa Firebase'ga
// faqat bitta so‘rov yuboriladi. 10 soniyadan keyin navbatdagi amal yangi
// ma’lumotni oladi, shuning uchun boshqa hodim kiritgan element ham yo‘qolmaydi.
function hetkScopedTPsOnce(forceRefresh = false){
    // Foydalanuvchi almashganda yoki eski kesh qolsa ham navbatchiga TP berilmaydi.
    if(window.HETKAuth && window.HETKAuth.currentUser && window.HETKAuth.currentUser.role==='duty_electrician')
        return Promise.resolve({val:()=>({}),exists:()=>false});
    const fresh = hetkScopedTPsSnapshot && (Date.now() - hetkScopedTPsLoadedAt < HETK_SCOPED_TPS_CACHE_MS);
    if(!forceRefresh && fresh) return Promise.resolve(hetkScopedTPsSnapshot);
    if(hetkScopedTPsRequest) return hetkScopedTPsRequest;
    const request = window.HETKData ? window.HETKData.readTPs(true) : database.ref('TPs').once('value');
    hetkScopedTPsRequest = Promise.resolve(request).then(snapshot => {
        hetkScopedTPsSnapshot = snapshot;
        hetkScopedTPsLoadedAt = Date.now();
        return snapshot;
    }).finally(() => {
        hetkScopedTPsRequest = null;
    });
    return hetkScopedTPsRequest;
}

function hetkInvalidateScopedTPs(){
    hetkScopedTPsSnapshot = null;
    hetkScopedTPsLoadedAt = 0;
}

document.addEventListener('hetk-scoped-data-changed', hetkInvalidateScopedTPs);
document.addEventListener('hetk-auth-ready', hetkInvalidateScopedTPs);
document.addEventListener('hetk-auth-user-updated', hetkInvalidateScopedTPs);
document.addEventListener('hetk-auth-cleared', hetkInvalidateScopedTPs);
function hetkScopedTPOnce(tpId){
    if(window.HETKAuth && window.HETKAuth.currentUser && window.HETKAuth.currentUser.role==='duty_electrician')
        return Promise.resolve({val:()=>null,exists:()=>false});
    return window.HETKData ? window.HETKData.readTP(tpId) : database.ref('TPs/'+tpId).once('value');
}
function hetkScopedUsersOnce(){
    return window.HETKData ? window.HETKData.readUsers(true) : database.ref('users').once('value');
}

// 2. O'zgaruvchilar
var map = L.map('map', { zoomControl: false }).setView([40.10, 65.81], 16);
var userMarker = null; 
var selectedMarker = null;
var lastPos = null;
var isUserInteracting = false; 
var isManualSelection = false; 
let currentFolders = {}; 
let hetkFolderChildrenIndex = {};
let activeFolderId = 'root'; 
let editingFolderId = null;
let activeMapMarkers = []; // Xaritadagi dinamik markerlarni nazorat qilish uchun massiv
let isSaving = false;

function hetkRebuildFolderChildrenIndex(){
    const next={};
    Object.keys(currentFolders).forEach(id=>{
        const parentId=currentFolders[id]&&currentFolders[id].parentId||'root';
        if(!next[parentId])next[parentId]=[];
        next[parentId].push(id);
    });
    hetkFolderChildrenIndex=next;
}

function hetkChildFolderIds(parentId){
    return (hetkFolderChildrenIndex[parentId]||[]).filter(id=>hetkCanSeeFolder(id));
}

// Statistika moduli boshqaruv panelidagi amaldagi papkani kuzatishi uchun.
function hetkNotifyManagementScopeChanged(reason){
    document.dispatchEvent(new CustomEvent('hetk-management-scope-changed',{
        detail:{folderId:activeFolderId,reason:reason || 'update'}
    }));
}

// ===============================
// Performance Cache
// ===============================
let folderPathCache = {};
let folderIndex = {};
let tpIndex = {};

function showSaveLoader(percent,text){
document
.getElementById("save-loader")
.classList.remove("hidden");
document
.getElementById("save-progress-fill")
.style.width = percent + "%";
document
.getElementById("save-progress-percent")
.innerText = percent + "%";
document
.getElementById("save-loader-text")
.innerText = text;
}
function hideSaveLoader(){
document
.getElementById("save-loader")
.classList.add("hidden");
}

// Google Satellit qatlami
L.tileLayer('http://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}',{
    maxZoom: 20,
    subdomains:['mt0','mt1','mt2','mt3']
}).addTo(map);

// 3. Panelni yangilovchi asosiy funksiya
function updatePanelValues(lat, lng, acc = null, force = false) {
    if (isManualSelection && !force) return;

    const latEl = document.getElementById('latitude');
    const lngEl = document.getElementById('longitude');
    const accEl = document.getElementById('accuracy');

    if (latEl && lngEl) {
        latEl.innerText = lat.toFixed(6);
        lngEl.innerText = lng.toFixed(6);
    }
    
    if (accEl && acc !== null) {
        accEl.innerText = acc;
    }
}

function updateAddress(lat, lng, force = false) {
    if (isManualSelection && !force) return;

    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
        .then(res => res.json())
        .then(data => {
            if(document.getElementById('address')) {
                document.getElementById('address').innerText = data.display_name || "Manzil topilmadi";
            }
        }).catch(() => {
            if(document.getElementById('address')) document.getElementById('address').innerText = "Internetda xatolik";
        });
}

// 4. Lokatsiyani aniqlash funksiyasi (GPS)
function onLocation(p) {
    const lat = p.coords.latitude;
    const lng = p.coords.longitude;
    const acc = Math.round(p.coords.accuracy);
    lastPos = { lat: lat, lng: lng };
    
    var newLatLng = new L.LatLng(lat, lng);

    if (userMarker) { map.removeLayer(userMarker); }

    var customIcon = L.divIcon({
        className: 'user-location-container',
        html: `<div style="position: relative; display: flex; align-items: center; justify-content: center; width: 40px; height: 40px;">
                <div style="position: absolute; width: 40px; height: 40px; background: rgba(0, 122, 255, 0.2); border: 1px solid rgba(0, 122, 255, 0.4); border-radius: 50%;"></div>
                <div style="width: 12px; height: 12px; background: #007AFF; border: 2px solid white; border-radius: 50%; z-index: 2; box-shadow: 0 0 5px rgba(0,0,0,0.3);"></div>
            </div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
    });

    userMarker = L.marker(newLatLng, { icon: customIcon }).addTo(map);

    if (!isUserInteracting) {
        map.setView(newLatLng, 18);
    }

    updatePanelValues(lat, lng, acc, false);
    updateAddress(lat, lng, false);
}

function closeLocationPermissionDialog() {
    const old = document.getElementById('hetk-location-permission-dialog');
    if (old) old.remove();
}

function showLocationPermissionDialog(error) {
    closeLocationPermissionDialog();
    const denied = error && Number(error.code) === 1;
    const dialog = document.createElement('div');
    dialog.id = 'hetk-location-permission-dialog';
    dialog.style.cssText = 'position:fixed;inset:0;z-index:2147483645;background:rgba(5,24,38,.72);display:grid;place-items:center;padding:18px;font-family:system-ui,-apple-system,Segoe UI,sans-serif';
    dialog.innerHTML = `<section role="dialog" aria-modal="true" style="width:min(430px,100%);background:#fff;border-radius:22px;padding:24px;box-shadow:0 22px 70px rgba(0,0,0,.32);color:#15384f">
        <div style="width:58px;height:58px;border-radius:18px;background:#e4f3ff;color:#087bd1;display:grid;place-items:center;font-size:25px;margin-bottom:16px"><i class="fas fa-location-crosshairs"></i></div>
        <h2 style="margin:0 0 9px;font-size:21px">Joylashuvga ruxsat kerak</h2>
        <p style="margin:0;color:#567186;line-height:1.55;font-size:14px">${denied ? 'Telefon sozlamasidan <b>HETK Navoiy</b> ilovasi uchun <b>Joylashuv → Ilovadan foydalanayotganda ruxsat berish</b>ni yoqing.' : 'Aniq turgan joyingizni topish uchun telefon joylashuvini (GPS) yoqing va ilovaga ruxsat bering.'}</p>
        <div style="margin-top:16px;padding:12px 14px;border-radius:13px;background:#f0f7fc;color:#365b73;font-size:13px;line-height:1.5"><b>Android:</b> Sozlamalar → Ilovalar → HETK Navoiy → Ruxsatlar → Joylashuv</div>
        <div style="display:flex;gap:10px;margin-top:18px"><button type="button" data-location-close style="flex:1;border:0;border-radius:12px;padding:12px;background:#edf3f7;color:#36566b;font-weight:750">Yopish</button><button type="button" data-location-retry style="flex:1;border:0;border-radius:12px;padding:12px;background:#087bd1;color:#fff;font-weight:800"><i class="fas fa-rotate"></i> Qayta tekshirish</button></div>
    </section>`;
    dialog.querySelector('[data-location-close]').onclick = closeLocationPermissionDialog;
    dialog.querySelector('[data-location-retry]').onclick = () => { closeLocationPermissionDialog(); requestCurrentLocation(true); };
    document.body.appendChild(dialog);
}

function requestCurrentLocation(showError) {
    const button = document.getElementById('locate-btn');
    if (!navigator.geolocation) {
        if (showError) showLocationPermissionDialog({code:0});
        return;
    }
    if (button) {
        button.disabled = true;
        button.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i>';
    }
    navigator.geolocation.getCurrentPosition(position => {
        closeLocationPermissionDialog();
        isUserInteracting = false;
        isManualSelection = false;
        if (selectedMarker) { map.removeLayer(selectedMarker); selectedMarker = null; }
        onLocation(position);
        if (button) { button.disabled = false; button.innerHTML = '<i class="fas fa-crosshairs"></i>'; }
    }, error => {
        if (button) { button.disabled = false; button.innerHTML = '<i class="fas fa-crosshairs"></i>'; }
        if (showError) showLocationPermissionDialog(error);
    }, {enableHighAccuracy:true, timeout:25000, maximumAge:0});
}

if (navigator.geolocation) {
    navigator.geolocation.watchPosition(onLocation, () => {}, { enableHighAccuracy: true, timeout: 30000, maximumAge: 15000 });
}

// 5. Xaritadan nuqta tanlash (Context Menu)
map.on('contextmenu', function(e) { 
    if (selectedMarker) map.removeLayer(selectedMarker);

    isManualSelection = true; 
    selectedMarker = L.marker(e.latlng).addTo(map);
    
    var deleteBtn = `<div class="marker-delete-popup" onclick="resetToUserLocation()">
                        Bu joylashuv o‘chirilsinmi?
                     </div>`;
    
    selectedMarker.bindPopup(deleteBtn, {
        closeButton: false, 
        offset: [0, -30],
        className: 'custom-popup'
    }).openPopup();

// Agar element oynasi ochiq bo'lsa koordinatani unga ham yozamiz

    inputLatitude.value = e.latlng.lat.toFixed(6);
    inputLongitude.value = e.latlng.lng.toFixed(6);

  
    updatePanelValues(e.latlng.lat, e.latlng.lng, null, true);
    updateAddress(e.latlng.lat, e.latlng.lng, true);
});

function resetToUserLocation() {
    if (selectedMarker) {
        map.removeLayer(selectedMarker);
        selectedMarker = null;
    }
    
    isManualSelection = false; 
    
    if (lastPos) {
        updatePanelValues(lastPos.lat, lastPos.lng, null, true);
        updateAddress(lastPos.lat, lastPos.lng, true);
    }
}

// 6. Xarita va Panel nazorati
map.on('movestart', function() { isUserInteracting = true; });

if(document.getElementById('locate-btn')) {
    document.getElementById('locate-btn').addEventListener('click', () => {
        isUserInteracting = false; 
        if (selectedMarker) {
            map.removeLayer(selectedMarker);
            selectedMarker = null;
        }
        isManualSelection = false; 

        if(lastPos) {
            map.setView([lastPos.lat, lastPos.lng], 18);
            updatePanelValues(lastPos.lat, lastPos.lng, null, true);
            updateAddress(lastPos.lat, lastPos.lng, true);
        }
        requestCurrentLocation(true);
    });
}

function showToast(message) {
    const oldToast = document.querySelector('.toast-message');
    if (oldToast) oldToast.remove();
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.innerText = message;
    toast.style.cssText = `position: fixed; bottom: 120px; left: 50%; transform: translateX(-50%); background: rgba(0, 0, 0, 0.85); color: white; padding: 12px 25px; border-radius: 30px; font-size: 14px; z-index: 3000; box-shadow: 0 4px 15px rgba(0,0,0,0.4); transition: opacity 0.5s; white-space: nowrap; pointer-events: none;`;
    document.body.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 500); }, 2000);
}

// 7. Nusxa olish
// Eslatma: elementni Firebase'ga saqlash faqat elementMainForm submit ichida bajariladi.
// Eski .save-btn orqali yarim TP yozadigan handler olib tashlandi.

function copyCoords() {
    const lat = document.getElementById('latitude').innerText;
    const lng = document.getElementById('longitude').innerText;
    const address = document.getElementById('address').innerText;
    const fullText = `Kenglik: ${lat}\nUzunlik: ${lng}\nManzil: ${address}\nGoogle Maps: http://maps.google.com/?q=${lat},${lng}`;
    navigator.clipboard.writeText(fullText).then(() => { showToast("Ma’lumot nusxalandi"); });
}

// PAPKALAR VA IERARXIYA MANTIQI
const listBtn = document.getElementById('list-btn');
const menuBtn = document.getElementById('menu-btn'); // 4 ta chiziqli menyu tugmasi
const listModal = document.getElementById('list-container');
const closeList = document.getElementById('close-list');
const openAddBtn = document.getElementById('open-add-folder');
const addFolderPanel = document.getElementById('add-folder-panel');
const cancelFolder = document.getElementById('cancel-folder');
const hueSlider = document.getElementById('color-slider');

// Boshqaruv paneli har safar toza boshlang'ich holatda ochiladi.
if(listBtn) listBtn.addEventListener('click', () => {
    hetkResetManagementPanelState();
    listModal.style.display = 'flex';
    loadFolders();
});

// Profil oynasini ochish/yopish profile-container.js ichida boshqariladi.

if(closeList) closeList.addEventListener('click', () => {
    listModal.style.display = 'none';
    hetkResetManagementPanelState();
});


if(openAddBtn) openAddBtn.addEventListener('click', () => { 
    if(!hetkHasPermission('manageFolders')) return showToast("Sizda papka yaratish ruxsati yo'q.");
    addFolderPanel.classList.remove('hidden'); 
    updateParentSelect('parent-folder-select'); 
});
if(cancelFolder) cancelFolder.addEventListener('click', () => { addFolderPanel.classList.add('hidden'); });

if(hueSlider) {
    hueSlider.addEventListener('input', (e) => {
        const color = `hsl(${e.target.value}, 100%, 50%)`;
        const preview = document.getElementById('color-preview');
        if(preview) preview.style.background = color;
    });
}

// PS papkalari fiderdan mustaqil obyekt; nom oldidagi tirnoqlar ham qabul qilinadi.
// Universal PS detection: names may begin with U+02BC, U+02BB, acute/backtick/quotes,
// and may be under ANY territorial folder (Navoiy, Toshkent, etc.).
// A manual PS checkbox covers legacy names without a voltage or PS prefix.
function hetkIsPsFolderName(name){
    const clean=String(name||'').normalize('NFKC').trim()
        .replace(/^[^\p{L}\p{N}]+/u, '').trim();
    if(/^(?:PS|ПС)(?=$|[\s.\-–—_:\/'‘’ʼʻ`´"«»(])/iu.test(clean))return true;
    if(/(?:fider|fedir|fid[eі]r|фидер)/iu.test(clean))return false;
    return /(?:^|[^\d])(?:500|220|110|35)\s*\/\s*(?:110|35|10|6)(?=\s|$|[’ʼʻ'"«»])/iu.test(clean);
}
// Fiderning xizmat hududi (parentId) va elektr manbasi (sourcePsFolderId) mustaqil.
// Boshqa tumandagi PSga bog'lash papkalarni ko'chirmaydi va nusxalamaydi.
function hetkIsFeederFolderName(name){
    return /(?:fider|fedir|fid[eі]r|фидер)/iu.test(String(name||'')) && !hetkIsPsFolderName(name);
}
function hetkFeederSourceControls(prefix){
    return {box:document.getElementById('hetk-'+prefix+'-feeder-source'),
      select:document.getElementById('hetk-'+prefix+'-source-ps'),
      hint:document.getElementById('hetk-'+prefix+'-source-hint')};
}
function hetkPsPathName(folderId){
    const parts=[];let id=folderId;const visited=new Set();
    while(id&&id!=='root'&&currentFolders[id]&&!visited.has(id)){
        visited.add(id);parts.unshift(currentFolders[id].name||'Papka');id=currentFolders[id].parentId;
    }
    return parts.join(' / ');
}
function hetkUpdateFeederSource(prefix,name,savedSource){
    const src=hetkFeederSourceControls(prefix);
    if(!src.select)return;
    const feeder=hetkIsFeederFolderName(name);
    if(src.box)src.box.hidden=!feeder;
    if(!feeder)return;
    const current=savedSource===undefined?src.select.value:(savedSource||'');
    const all=Object.keys(currentFolders||{}).filter(id=>hetkIsPsFolderName(currentFolders[id]?.name)||currentFolders[id]?.psFolder===true);
    // Use DOM options, never unescaped user-created folder names in HTML.
    src.select.replaceChildren();
    const blank=document.createElement('option');blank.value='';blank.textContent='Papka iyerarxiyasidan avtomatik (PS ichida bo‘lsa)';src.select.appendChild(blank);
    all.sort((a,b)=>hetkPsPathName(a).localeCompare(hetkPsPathName(b),'uz'));
    for(const id of all){const op=document.createElement('option');op.value=id;op.textContent=hetkPsPathName(id);src.select.appendChild(op);}
    if(current&&!all.includes(current)){
        const op=document.createElement('option');op.value=current;op.disabled=true;op.textContent='⚠ Avval bog‘langan PS topilmadi (ID: '+current+')';src.select.appendChild(op);
    }
    src.select.value=current;
    if(src.hint)src.hint.textContent=current?'Manba PS boshqa papkada bo‘lsa ham fider shu xizmat hududida qoladi.':'PS ichidagi fider uchun tanlash shart emas. Boshqa hududdagi PSdan chiqsa, ro‘yxatdan tanlang.';
}
function hetkFeederSourcePayload(prefix,name){
    if(!hetkIsFeederFolderName(name))return {};
    const id=hetkFeederSourceControls(prefix).select?.value||'';
    if(id&&(!currentFolders[id]||!(hetkIsPsFolderName(currentFolders[id].name)||currentFolders[id].psFolder===true)))return false;
    // null intentionally clears a previous explicit link; empty means inherit from closest parent PS.
    return {sourcePsFolderId:id||null};
}
function hetkPsGpsControls(prefix){
    return {box:document.getElementById('hetk-'+prefix+'-ps-gps'),
      lat:document.getElementById('hetk-'+prefix+'-ps-lat'),
      lng:document.getElementById('hetk-'+prefix+'-ps-lng'),
      isPs:document.getElementById('hetk-'+prefix+'-is-ps')};
}
function hetkTogglePsGps(prefix,name){
    const gps=hetkPsGpsControls(prefix);
    const auto=hetkIsPsFolderName(name);
    if(gps.isPs){
        const prevAuto=gps.isPs.dataset.auto==='1';
        if(auto)gps.isPs.checked=true;
        else if(prevAuto)gps.isPs.checked=false;
        gps.isPs.disabled=auto;
        gps.isPs.dataset.auto=auto?'1':'0';
    }
    if(gps.box)gps.box.hidden=!(auto||gps.isPs?.checked);
}
function hetkParsePsCoord(raw,limit){
    const str=String(raw==null?'':raw).trim().replace(',', '.');
    if(!str)return null;
    const value=Number(str);
    return Number.isFinite(value)&&Math.abs(value)<=limit?value:NaN;
}
function hetkGetPsGpsFromForm(prefix,folderName){
    const gps=hetkPsGpsControls(prefix);
    if(!(hetkIsPsFolderName(folderName)||gps.isPs?.checked))return {psFolder:null};
    const la=String(gps.lat?.value||'').trim(), lo=String(gps.lng?.value||'').trim();
    if(!la&&!lo)return {psFolder:true,lat:null,lng:null};
    const lat=hetkParsePsCoord(la,90),lng=hetkParsePsCoord(lo,180);
    if(lat===null||lng===null||!Number.isFinite(lat)||!Number.isFinite(lng)||
       (lat===0&&lng===0))return false;
    return {psFolder:true,lat,lng};
}
const hetkNewPsNameInput=document.getElementById('new-group-name');
const hetkEditPsNameInput=document.getElementById('edit-group-name');
hetkNewPsNameInput?.addEventListener('input',()=>{hetkTogglePsGps('new',hetkNewPsNameInput.value);hetkUpdateFeederSource('new',hetkNewPsNameInput.value);});
hetkEditPsNameInput?.addEventListener('input',()=>{hetkTogglePsGps('edit',hetkEditPsNameInput.value);hetkUpdateFeederSource('edit',hetkEditPsNameInput.value);});
['new','edit'].forEach(prefix=>{
    const gps=hetkPsGpsControls(prefix);
    gps.isPs?.addEventListener('change',()=>{
        const name=prefix==='new'?hetkNewPsNameInput?.value:hetkEditPsNameInput?.value;
        hetkTogglePsGps(prefix,name);
    });
});

['new','edit'].forEach(prefix=>{
    const id=prefix==='new'?'parent-folder-select':'edit-parent-folder-select';
    document.getElementById(id)?.addEventListener('change',()=>{
        const name=(prefix==='new'?hetkNewPsNameInput:hetkEditPsNameInput)?.value||'';
        hetkUpdateFeederSource(prefix,name);
    });
});

const saveFolderBtn = document.getElementById('save-folder');
if(saveFolderBtn) {
    saveFolderBtn.addEventListener('click', () => {
        if(!hetkHasPermission('manageFolders')) return showToast("Sizda papka yaratish ruxsati yo'q.");
        const name = document.getElementById('new-group-name').value;
        const parentId = document.getElementById('parent-folder-select').value;
        if(parentId === 'root' && !hetkHasRootAccess()) return showToast("Siz faqat o'zingizga biriktirilgan hudud ichida papka yarata olasiz.");
        if(parentId !== 'root' && !hetkCanAccessFolder(parentId)) return showToast("Bu papkaga ruxsatingiz yo'q.");
        const hue = hueSlider ? hueSlider.value : 0;
        const color = `hsl(${hue}, 100%, 50%)`;

        if (!name) return showToast("Guruh nomini yozing!");

        const coords=hetkGetPsGpsFromForm('new',name);
        if(coords===false)return showToast('PS koordinatasini tekshiring: kenglik va uzunlikni to‘liq kiriting.');
        const feederSource=hetkFeederSourcePayload('new',name);
        if(feederSource===false)return showToast('Elektr manbasi sifatida haqiqiy PS papkasini tanlang.');
        const folderData={
            name: name,
            parentId: parentId,
            hue: hue,
            color: color,
            createdAt: Date.now(),
            ...coords,
            ...feederSource
        };
        const createdRef=database.ref('Folders').push();
        createdRef.set(folderData).then(async () => {
            const createdId=createdRef.key;
            if(createdId){
                currentFolders[createdId]=folderData;
                hetkRebuildFolderChildrenIndex();
                hetkRenderFolderTreePreservingState();
                updateParentSelect('parent-folder-select');
                await hetkSafeNotifyFolderActivity('create',createdId,null,folderData);
            }
            showToast("Guruh yaratildi!");
            document.getElementById('new-group-name').value = "";
            const gps=hetkPsGpsControls('new');
            if(gps.lat)gps.lat.value='';if(gps.lng)gps.lng.value='';
            if(gps.isPs){gps.isPs.checked=false;gps.isPs.dataset.auto='0';}
            hetkTogglePsGps('new','');
            hetkUpdateFeederSource('new','',null);
            addFolderPanel.classList.add('hidden');
        });
    });
}

let hetkFoldersValueRef = null;
function hetkRenderFolderTreePreservingState() {
    const treeRoot = document.getElementById('tree-root');
    if(!treeRoot) return;

    // Papka o'zgarganda ochiq tarmoqlar yopilib ketmasin.
    const openedIds = Array.from(treeRoot.querySelectorAll('.folder-children'))
        .filter(box => box.style.display === 'block')
        .map(box => String(box.id || '').replace(/^children-/, ''))
        .filter(Boolean);

    renderTree('root', treeRoot);
    openedIds.forEach(id => {
        const childDiv = document.getElementById(`children-${id}`);
        const btn = document.querySelector(`#folder-${id} .toggle-btn`);
        if(!childDiv || !btn || !currentFolders[id]) return;
        renderTree(id, childDiv);
        renderElementsInTree(id, childDiv);
        childDiv.dataset.loaded = 'true';
        childDiv.style.display = 'block';
        btn.innerText = '-';
    });
    hetkRefreshTreeFocus();
}

function loadFolders() {
    if(hetkFoldersValueRef) {
        const treeRoot = document.getElementById('tree-root');
        if(treeRoot) hetkRenderFolderTreePreservingState();
        return;
    }
    hetkFoldersValueRef = database.ref('Folders');
    hetkFoldersValueRef.on('value', (snapshot) => {
        currentFolders = snapshot.val() || {};
        window.currentFolders = currentFolders;
        hetkRebuildFolderChildrenIndex();
        hetkRenderFolderTreePreservingState();
        hetkNotifyManagementScopeChanged('folders');
    }, (error) => {
        console.error('FOLDERS LISTENER ERROR:', error);
        hetkFoldersValueRef = null;
    });
}

function renderTree(parentId, container) {
    container.innerHTML = "";
    const children = hetkChildFolderIds(parentId);
    
    children.forEach(id => {
        const folder = currentFolders[id];
        const item = document.createElement('div');
        item.className = 'folder-item';
        
        item.innerHTML = `
            <div class="folder-header" id="folder-${id}" onclick="selectFolder('${id}')">
                <span class="toggle-btn" style="width: 20px; text-align: center; font-size: 16px; display: inline-block;" onclick="event.stopPropagation(); toggleFolderView('${id}')">+</span>
                <i class="fas fa-folder" style="color: ${folder.color}; margin-right: 5px;"></i>
                <span style="flex-grow: 1; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: inline-block;">${folder.name}</span>
                <i class="fas fa-edit edit-icon" style="cursor: pointer; display:${hetkHasPermission('manageFolders') && hetkCanAccessFolder(id) ? 'inline-block' : 'none'};" onclick="event.stopPropagation(); openEditFolder('${id}', null, ${folder.hue || 0})"></i>
            </div>
            <div id="children-${id}" class="folder-children" style="display: none;"></div>
        `;
        container.appendChild(item);
        renderTree(id, item.querySelector(`#children-${id}`));
    });
}


//====================================================
// MAHALLA MODULI
//====================================================
let selectedMahallas = [];
let primaryMahalla = null;

// Mahallalarni ekranga chiqarish
function renderMahallaList(){
    const container =
        document.getElementById("mahalla-found-items");
    container.innerHTML = "";

   
    foundMahallas.forEach((m,index)=>{
        container.innerHTML += `
<div
class="mahalla-item"
onclick="toggleMahalla(${index})"
style="
display:flex;
justify-content:space-between;
align-items:center;
padding:10px 0;
border-bottom:1px solid rgba(255,255,255,.05);
cursor:pointer;
">
<div>
<span
style="
font-size:18px;
margin-right:10px;
">
${selectedMahallas.some(x => x.name === m.name) ? "●" : "○"}
</span>
<b>${m.name}</b>

</div>
<div
style="
display:flex;
flex-direction:column;
gap:8px;
">
<span
style="
color:#88a0b0;
font-size:13px;
">
${m.distance} km
</span>
</div>
</div>
`;
    });
}


// Biriktirilganlarni chiqarish
function renderSelectedMahallas(){
    const container =
        document.getElementById("mahalla-selected-items");
    if(!container){
        return;
    }
    container.innerHTML = "";
    selectedMahallas.forEach(item=>{
        container.innerHTML += `
<div
onclick="setPrimaryMahalla('${item.name}')"
style="
display:flex;
justify-content:space-between;
align-items:center;
padding:12px;
margin-bottom:10px;
background:#001a2c;
border-radius:10px;
cursor:pointer;
transition:.2s;
">
<div>
🏘 ${item.name}
</div>
<div>
${
item.isPrimary
?
'<span style="color:#00bfff;font-weight:bold;">📍 Manzil</span>'
:
''
}
</div>
</div>
`;
    });

  const preview =
document.getElementById(
    "selected-mahallas-preview"
);
const previewList =
document.getElementById(
    "selected-mahallas-preview-list"
);
if(preview && previewList){
    previewList.innerHTML = "";
    if(selectedMahallas.length){
        preview.style.display = "block";
        selectedMahallas.forEach(item=>{
            previewList.innerHTML += `
<div style="
display:flex;
justify-content:space-between;
margin-bottom:6px;
">
<span>🏘 ${item.name}</span>
<span>
${item.isPrimary ? "📍" : ""}
</span>
</div>
`;
        });
    }else{
        preview.style.display = "none";
    }
}
  
}


function toggleMahalla(index){
    const mahalla = foundMahallas[index];
    const existingIndex =
        selectedMahallas.findIndex(
            x => x.name === mahalla.name
        );
    if(existingIndex >= 0){
        // Olib tashlash
        selectedMahallas.splice(existingIndex,1);
    }else{
        // Qo'shish
       selectedMahallas.push({
    name:mahalla.name,
    distance:mahalla.distance,
    isPrimary:selectedMahallas.length===0
});
    }
    renderMahallaList();
    renderSelectedMahallas();
}

function setPrimaryMahalla(name){
    selectedMahallas.forEach(item=>{
        item.isPrimary = false;
    });
    const current =
        selectedMahallas.find(
            x=>x.name===name
        );
    if(current){
        current.isPrimary = true;
    }
    renderSelectedMahallas();
}


// Yagona va to'g'rilangan selectFolder funksiyasi
window.selectFolder = function(id) {
    if(id !== 'root' && !hetkCanSeeFolder(id)) return showToast("Bu papkaga ruxsatingiz yo'q.");
    activeFolderId = id;
    hetkSyncResponsibleFilterWithActiveFolder();
    
    document.querySelectorAll('.folder-header').forEach(el => {
        el.classList.remove('active-folder');
    });
    
    const currentFolderEl = document.getElementById(`folder-${id}`);
    if (currentFolderEl) {
        currentFolderEl.classList.add('active-folder');
    }
 loadFilteredPoints();
    searchState.folderId = id;
    refreshSearchResults();
    if(typeof hetkSelectPrintFolder === 'function') hetkSelectPrintFolder(id);
    if(responsibleOptions && responsibleOptions.style.display==='block'){
        renderResponsibleWorkZoneFilter();
    }
    showToast(`Tanlandi: ${currentFolders[id] ? currentFolders[id].name : "Barcha ruxsat etilgan papkalar"}`);
    hetkNotifyManagementScopeChanged('folder');
};



function hetkSetTreeFocus(folderId){
    const treeRoot=document.getElementById('tree-root');
    if(!treeRoot)return;
    treeRoot.querySelectorAll('.hetk-tree-focus-branch,.hetk-tree-focus-ancestor').forEach(item=>{
        item.classList.remove('hetk-tree-focus-branch','hetk-tree-focus-ancestor');
    });
    if(!folderId){
        treeRoot.classList.remove('hetk-tree-focus-active');
        return;
    }
    const header=document.getElementById(`folder-${folderId}`);
    const branch=header&&header.closest('.folder-item');
    if(!branch){treeRoot.classList.remove('hetk-tree-focus-active');return;}
    treeRoot.classList.add('hetk-tree-focus-active');
    branch.classList.add('hetk-tree-focus-branch');
    let ancestor=branch.parentElement&&branch.parentElement.closest('.folder-item');
    while(ancestor){
        ancestor.classList.add('hetk-tree-focus-ancestor');
        ancestor=ancestor.parentElement&&ancestor.parentElement.closest('.folder-item');
    }
}

function hetkRefreshTreeFocus(){
    const treeRoot=document.getElementById('tree-root');
    if(!treeRoot)return;
    const opened=Array.from(treeRoot.querySelectorAll('.folder-children')).filter(box=>box.style.display==='block');
    if(!opened.length){hetkSetTreeFocus(null);return;}
    const branchDepth=box=>{
        let depth=0,item=box&&box.closest('.folder-item');
        while(item){depth++;item=item.parentElement&&item.parentElement.closest('.folder-item');}
        return depth;
    };
    const deepest=opened.reduce((best,box)=>branchDepth(box)>=branchDepth(best)?box:best,null);
    const item=deepest&&deepest.closest('.folder-item');
    const header=item&&item.querySelector(':scope > .folder-header');
    hetkSetTreeFocus(header ? header.id.replace(/^folder-/,'') : null);
}

window.toggleFolderView = function(id) {
    const childDiv = document.getElementById(`children-${id}`);
    const btn = document.querySelector(`#folder-${id} .toggle-btn`);
    if(!childDiv || !btn) return;

    function closeFolderBranch(branch){
        if(!branch) return;
        branch.style.display = "none";
        branch.querySelectorAll('.folder-children').forEach(children=>{
            children.style.display = "none";
        });
        branch.querySelectorAll('.toggle-btn').forEach(toggle=>{
            toggle.innerText = "+";
        });
        const ownerToggle = branch.parentElement && branch.parentElement.querySelector(':scope > .folder-header .toggle-btn');
        if(ownerToggle) ownerToggle.innerText = "+";
    }

    if (childDiv.style.display === "none" || childDiv.style.display === "") {
        // Bir darajadagi faqat bitta tarmoq ochiq turadi. Ota tarmoq yopilmaydi.
        const siblingsContainer = childDiv.parentElement && childDiv.parentElement.parentElement;
        if(siblingsContainer){
            siblingsContainer.querySelectorAll(':scope > .folder-item > .folder-children').forEach(sibling=>{
                if(sibling !== childDiv) closeFolderBranch(sibling);
            });
        }
        // Yopiq tarmoqning minglab ichki DOM elementlarini oldindan chizmaymiz.
        // Birinchi marta [+] bosilgandagina shu papkaning bevosita bolalari va
        // elementlari yaratiladi; keyingi ochishda tayyor holati ishlatiladi.
        if(childDiv.dataset.loaded !== 'true'){
            renderTree(id, childDiv);
            renderElementsInTree(id, childDiv);
            childDiv.dataset.loaded = 'true';
        }
        childDiv.style.display = "block";
        btn.innerText = "-";
        hetkSetTreeFocus(id);
    } else {
        closeFolderBranch(childDiv);
        hetkRefreshTreeFocus();
    }
};

function updateParentSelect(selectId, excludeId = null) {
    const select = document.getElementById(selectId);
    if(!select) return;
    select.innerHTML = hetkHasRootAccess() ? '<option value="root">Asosiy (Bosh guruh)</option>' : '';
    Object.keys(currentFolders).forEach(id => {
        if (id !== excludeId && hetkCanAccessFolder(id)) {
            const option = document.createElement('option');
            option.value = id;
            option.innerText = currentFolders[id].name;
            select.appendChild(option);
       }
    });
    
    // Asosiy select o'zgarganda dynamic daraxt dropdownlarni yangilaymiz
    refreshTreeDropdowns(excludeId);
}

window.addEventListener('load', function() {
    setTimeout(function() { map.invalidateSize(); }, 500);
});

function togglePanel() {
    const panel = document.getElementById('panel');
    const icon = document.getElementById('toggle-icon');
    panel.classList.toggle('minimized');
    icon.style.transform = panel.classList.contains('minimized') ? 'rotate(0deg)' : 'rotate(180deg)';
    setTimeout(() => { map.invalidateSize(); }, 400);
}

// KELISHILGAN TAB TIZIMI VA DINAMIK MARKERLAR FUNKSIYASI
const tabFolders = document.getElementById('tab-folders');
const tabItems = document.getElementById('tab-items');
const foldersSection = document.getElementById('folders-section');
const itemsSection = document.getElementById('items-section');
const searchContainerBox = document.getElementById('search-container-box');

if (tabFolders && tabItems) {
    tabFolders.addEventListener('click', () => {
        tabFolders.classList.add('active');
        tabItems.classList.remove('active');
        foldersSection.classList.add('active');
        itemsSection.classList.remove('active');
    });

    tabItems.addEventListener('click', () => {
        tabItems.classList.add('active');
        tabFolders.classList.remove('active');
        itemsSection.classList.add('active');
        foldersSection.classList.remove('active');
        
        // Tab yuklanganda elementlarni filterlab yuklash mantiqi
        loadFilteredPoints();
    });
}



// ===============================
// Qidiruv tizimi
// ===============================

const elementSearchInput = document.getElementById("element-search");

const searchState = {
    folderId: "root",
    text: "",
    results: []
};

// Chrome va parol menejerlari saqlangan loginni qidiruv maydonlariga yozib
// yubormasligi uchun umumiy himoya. Bu funksiya profil, naryad, himoya vositalari
// va keyinchalik JavaScript orqali yaratiladigan qidiruv maydonlariga ham ishlaydi.
(function installSearchAutofillProtection() {
    const isSearchField = input => {
        if (!input || input.tagName !== 'INPUT') return false;
        const type = String(input.type || '').toLowerCase();
        const id = String(input.id || '').toLowerCase();
        const placeholder = String(input.placeholder || '').toLowerCase();
        return type === 'search' || id.includes('search') ||
            placeholder.includes('qidir') || placeholder.includes('izlash');
    };

    const protectSearch = input => {
        if (!isSearchField(input) || input.dataset.hetkSearchProtected === '1') return;
        input.dataset.hetkSearchProtected = '1';
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('autocorrect', 'off');
        input.setAttribute('autocapitalize', 'none');
        input.setAttribute('spellcheck', 'false');
        input.setAttribute('data-lpignore', 'true');
        input.setAttribute('data-1p-ignore', 'true');
        input.setAttribute('data-bwignore', 'true');
        input.setAttribute('data-form-type', 'other');
        input.setAttribute('name', 'hetk-search-' + (input.id || 'query'));

        // Bo‘sh qidiruv foydalanuvchi tegmaguncha readonly turadi. Shu usul
        // Chrome'ning autocomplete="off"ni e'tiborsiz qoldirishini ham to‘sadi.
        // Dastur qidiruv qiymatini qayta chizgan bo‘lsa, u qiymat o‘chirilmaydi.
        const hasProgramValue = input.hasAttribute('value') && input.getAttribute('value') !== '';
        if (hasProgramValue || input.disabled) return;
        input.readOnly = true;
        let activated = false;
        const activate = () => {
            if (activated) return;
            activated = true;
            input.readOnly = false;
            input.value = '';
            if (input === elementSearchInput) searchState.text = '';
        };
        input.addEventListener('pointerdown', activate, { once: true });
        input.addEventListener('touchstart', activate, { once: true, passive: true });
        input.addEventListener('keydown', activate, { once: true });
        [100, 500, 1500].forEach(delay => setTimeout(() => {
            if (!activated && input.isConnected && input.value) {
                input.value = '';
                if (input === elementSearchInput) searchState.text = '';
            }
        }, delay));
    };

    const protectInside = root => {
        if (!root) return;
        if (root.nodeType === 1 && root.tagName === 'INPUT') protectSearch(root);
        if (root.querySelectorAll) root.querySelectorAll('input').forEach(protectSearch);
    };

    protectInside(document);
    const observer = new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(protectInside));
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.HETKProtectSearchInputs = protectInside;
})();

const filterState = {
    balance: "none",
    responsible: "none",
    created: "none",
    updated: "none",
    comment: "none",
    dual: "none",
    power: "none",
    status: "none"
};

let appliedFilterState = { ...filterState };

function resetFilters() {

    filterState.balance = "none";
    filterState.responsible = "none";
    filterState.created = "none";
    filterState.updated = "none";
    filterState.comment = "none";
    filterState.dual = "none";
    filterState.power = "none";
    filterState.status = "none";
}

// Qidiruv inputi
let searchTimer = null;
if (elementSearchInput) {
    elementSearchInput.addEventListener("input", function () {
        searchState.text = this.value.trim();
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
            refreshSearchResults();
        }, 300);
    });
}


// 🔑 Qidiruv turi kodi
   const searchTypeBtn = document.getElementById("search-type-btn");
const searchTypeMenu = document.getElementById("search-type-menu");
const applySearchType = document.getElementById("apply-search-type");
const cancelSearchType = document.getElementById("cancel-search-type");
let currentSearchType = "name";

function getSearchTypeName() {
    switch (currentSearchType) {
        case "name": return "Nomi";
        case "address": return "Manzil";
        case "responsible": return "Ustalik joyi (U/J)";
        case "note": return "Izohi ";
        case "company": return "Korxona (F/X) nomi ";
        case "phone": return "Egasining telefoni";
        case "owner": return "Egasining ism-sharifi";
        case "meter": return "Hisoblagich raqami";
        case "all": return "Barcha maydonlarda";
        default: return "Nomi";
    }
}

let tempSearchType = "name";
if (searchTypeBtn && searchTypeMenu) {
    searchTypeBtn.onclick = function (e) {
        e.stopPropagation();
        tempSearchType = currentSearchType;
        const radio = document.querySelector(
            `input[name="searchType"][value="${currentSearchType}"]`
        );

        if (radio) radio.checked = true;
        searchTypeMenu.style.display = "block";
    };
    cancelSearchType.onclick = function () {
        searchTypeMenu.style.display = "none";
    };
    applySearchType.onclick = function () {
        const selected = document.querySelector(
            'input[name="searchType"]:checked'
        );
      
        if (selected) {
    currentSearchType = selected.value;
}

searchTypeMenu.style.display = "none";

// Agar qidiruv matni yozilgan bo'lsa, darhol natijani yangilash
if (searchState.text !== "") {
    refreshSearchResults();
}
    };
    document.addEventListener("click", function (e) {
        if (
            !searchTypeMenu.contains(e.target) &&
            !searchTypeBtn.contains(e.target)
        ) {
         
            searchTypeMenu.style.display = "none";
        }
    });
//  updateFilterCount();
}

 // ===============================
// Filtr paneli
// ===============================
const filterBtn = document.getElementById("filter-btn");
const filterMenu = document.getElementById("filter-menu");
const applyFilterBtn = document.getElementById("apply-filter");
const cancelFilterBtn = document.getElementById("cancel-filter");
const clearFilterBtn = document.getElementById("clear-filter");
const filterCount = document.getElementById("filter-count");

// Balans dropdown
const balanceSelected = document.getElementById("balance-selected");
const balanceSelectedText = document.getElementById("balance-selected-text");
const balanceOptions = document.getElementById("balance-options");

// Mas'ul shaxs dropdown
const responsibleSelected = document.getElementById("responsible-selected");
const responsibleSelectedText = document.getElementById("responsible-selected-text");
const responsibleOptions = document.getElementById("responsible-options");
const HETK_FILTER_ZONE_RENDER_LIMIT = 80;
let hetkFilterWorkZones = [];

function hetkFilterWorkZonePaths(zone){
    return Object.keys((zone && zone.folders) || {})
        .filter(id => zone.folders[id] && currentFolders[id])
        .map(id => getFolderPath(id))
        .filter(Boolean);
}

// U/J tanlangan papkaning o'ziga yoki uning ichki papkalariga tegishlimi?
// U/J yuqori papkaga biriktirilgan bo'lsa, uning ichidagi papka tanlanganda ham ko'rinadi.
function hetkWorkZoneMatchesActiveFolder(zone){
    if(activeFolderId === 'root') return true;
    const zoneFolderIds=Object.keys((zone && zone.folders) || {})
        .filter(id => zone.folders[id] && currentFolders[id]);
    if(!zoneFolderIds.length) return false;
    return zoneFolderIds.some(folderId =>
        isPointInsideFolder(folderId,activeFolderId) ||
        isPointInsideFolder(activeFolderId,folderId)
    );
}

function hetkActiveFolderFilterLabel(){
    if(activeFolderId === 'root') return 'Ruxsat doirasidagi barcha U/J';
    const folder=currentFolders[activeFolderId];
    return folder && folder.name
        ? `${folder.name} va ichki papkalardagi barcha U/J`
        : 'Tanlangan papkadagi barcha U/J';
}

function hetkVisibleWorkZonesForFilter(){
    const me=hetkCurrentAccount();
    if(!me) return [];
    return Object.keys(elementWorkZonesCache || {})
        .map(id => Object.assign({id},elementWorkZonesCache[id] || {}))
        .filter(zone =>
            hetkZoneAllowedForCurrentUser(zone) &&
            hetkWorkZoneMatchesActiveFolder(zone)
        )
        .sort((a,b) => String(a.name || '').localeCompare(String(b.name || '')));
}

function hetkSyncResponsibleFilterWithActiveFolder(){
    hetkFilterWorkZones=hetkVisibleWorkZonesForFilter();
    const visibleIds=new Set(hetkFilterWorkZones.map(zone=>zone.id));
    let changed=false;

    if(filterState.responsible!=='none' && !visibleIds.has(filterState.responsible)){
        filterState.responsible='none';
        changed=true;
    }
    if(appliedFilterState.responsible!=='none' && !visibleIds.has(appliedFilterState.responsible)){
        appliedFilterState.responsible='none';
        changed=true;
    }

    if(changed){
        hetkSetResponsibleFilterSelection('none');
        updateFilterCount();
    }
}

function hetkSetResponsibleFilterSelection(value){
    const selectedValue=value && value!=='all' ? value : 'none';
    const zone=elementWorkZonesCache && elementWorkZonesCache[selectedValue];
    if(responsibleSelectedText){
        responsibleSelectedText.textContent=selectedValue==='none'
            ? 'Hammasi'
            : ((zone && zone.name) || 'Tanlangan U/J');
    }
    if(responsibleOptions){
        responsibleOptions.querySelectorAll('.responsible-option').forEach(option=>{
            option.classList.toggle('active',option.dataset.value===selectedValue);
        });
    }
}

function hetkPaintResponsibleWorkZoneList(query){
    const list=responsibleOptions && responsibleOptions.querySelector('#hetk-filter-workzone-list');
    const info=responsibleOptions && responsibleOptions.querySelector('#hetk-filter-workzone-info');
    if(!list) return;
    const normalizedQuery=normalizeSearch(String(query || '').trim());
    let matches=hetkFilterWorkZones.filter(zone=>{
        if(!normalizedQuery) return true;
        const paths=hetkFilterWorkZonePaths(zone);
        return normalizeSearch([zone.name || '',...paths].join(' ')).includes(normalizedQuery);
    });
    const selectedId=filterState.responsible;
    if(selectedId!=='none' && !normalizedQuery){
        const selected=hetkFilterWorkZones.find(zone=>zone.id===selectedId);
        const selectedIndex=matches.findIndex(zone=>zone.id===selectedId);
        if(selected && selectedIndex>0){
            matches.splice(selectedIndex,1);
            matches.unshift(selected);
        }
    }
    const visible=matches.slice(0,HETK_FILTER_ZONE_RENDER_LIMIT);
    const allActive=filterState.responsible==='none';
    const rows=[`<button type="button" class="responsible-option ${allActive?'active':''}" data-value="none" style="width:100%;padding:10px 12px;border:0;border-bottom:1px solid rgba(255,255,255,.08);background:${allActive?'rgba(0,122,255,.22)':'transparent'};color:#fff;text-align:left;cursor:pointer"><span style="font-weight:700">Hammasi</span><small style="display:block;color:#8fa8ba;margin-top:3px">${hetkEscapeHtml(hetkActiveFolderFilterLabel())}</small></button>`];
    visible.forEach(zone=>{
        const paths=hetkFilterWorkZonePaths(zone);
        const pathText=paths.length>2 ? paths.slice(0,2).join(' • ')+' • +'+(paths.length-2) : paths.join(' • ');
        const active=filterState.responsible===zone.id;
        rows.push(`<button type="button" class="responsible-option ${active?'active':''}" data-value="${hetkEscapeHtml(zone.id)}" style="width:100%;padding:10px 12px;border:0;border-bottom:1px solid rgba(255,255,255,.08);background:${active?'rgba(0,122,255,.22)':'transparent'};color:#fff;text-align:left;cursor:pointer"><span style="font-weight:700">${hetkEscapeHtml(zone.name || 'Nomsiz U/J')}</span>${pathText?`<small style="display:block;color:#8fa8ba;margin-top:3px;white-space:normal">${hetkEscapeHtml(pathText)}</small>`:''}</button>`);
    });
    if(!visible.length){
        rows.push('<div style="padding:14px;color:#8fa8ba;text-align:center">U/J topilmadi</div>');
    }
    list.innerHTML=rows.join('');
    if(info){
        const hidden=Math.max(0,matches.length-visible.length);
        const scopeName=activeFolderId === 'root'
            ? 'Ruxsat doirasi'
            : ((currentFolders[activeFolderId] && currentFolders[activeFolderId].name) || 'Tanlangan papka');
        info.textContent=hidden
            ? `${scopeName}: yana ${hidden} ta U/J bor — nomi yoki hududini yozing.`
            : `${scopeName}: ${matches.length} ta U/J ko‘rinmoqda`;
    }
    list.querySelectorAll('.responsible-option').forEach(option=>{
        option.onclick=function(event){
            event.stopPropagation();
            filterState.responsible=this.dataset.value || 'none';
            hetkSetResponsibleFilterSelection(filterState.responsible);
            responsibleOptions.style.display='none';
        };
    });
}

async function renderResponsibleWorkZoneFilter(){
    if(!responsibleOptions) return;
    responsibleOptions.innerHTML='<div style="padding:12px;color:#8fa8ba;text-align:center">U/J lar yuklanmoqda...</div>';
    try{
        await loadElementWorkZones(true);
        hetkFilterWorkZones=hetkVisibleWorkZonesForFilter();
        if(filterState.responsible!=='none' && !hetkFilterWorkZones.some(zone=>zone.id===filterState.responsible)){
            filterState.responsible='none';
            appliedFilterState.responsible='none';
        }
        responsibleOptions.innerHTML=`
          <div style="position:sticky;top:0;z-index:2;padding:9px;background:#06263a;border-bottom:1px solid rgba(255,255,255,.1)">
            <input id="hetk-filter-workzone-search" type="search" placeholder="U/J yoki hudud nomini yozing..." style="width:100%;box-sizing:border-box;padding:10px 11px;border:1px solid rgba(255,255,255,.18);border-radius:8px;background:#071f31;color:#fff;outline:none">
            <div id="hetk-filter-workzone-info" style="margin-top:7px;color:#8fa8ba;font-size:11px"></div>
          </div>
          <div id="hetk-filter-workzone-list" style="max-height:320px;overflow-y:auto"></div>`;
        const input=responsibleOptions.querySelector('#hetk-filter-workzone-search');
        if(input){
            input.onclick=event=>event.stopPropagation();
            input.oninput=()=>hetkPaintResponsibleWorkZoneList(input.value);
        }
        hetkPaintResponsibleWorkZoneList('');
        hetkSetResponsibleFilterSelection(filterState.responsible);
        if(input && hetkFilterWorkZones.length>12) setTimeout(()=>input.focus(),0);
    }catch(error){
        responsibleOptions.innerHTML='<div style="padding:14px;color:#ff8b8b;text-align:center">U/J larni yuklab bo‘lmadi</div>';
    }
}

function hetkPointMatchesResponsibleFilter(tp,value){
    if(!value || value==='none' || value==='all') return true;
    const ids=hetkGetTPWorkZoneIds(tp);
    if(ids.includes(value)) return true;
    if(ids.length) return false;
    const zone=elementWorkZonesCache && elementWorkZonesCache[value];
    const oldName=normalizeSearch((tp && (tp.responsiblePerson || tp.responsible)) || '');
    return !!(zone && oldName && oldName===normalizeSearch(zone.name || ''));
}

// Oxirgi yangilangan dropdown
const updatedSelected = document.getElementById("updated-selected");
const updatedSelectedText = document.getElementById("updated-selected-text");
const updatedOptions = document.getElementById("updated-options");

// Yaratilgan sana dropdown
const createdSelected = document.getElementById("created-selected");
const createdSelectedText = document.getElementById("created-selected-text");
const createdOptions = document.getElementById("created-options");

// Oxirgi izoh dropdown
const commentSelected = document.getElementById("comment-selected");
const commentSelectedText = document.getElementById("comment-selected-text");
const commentOptions = document.getElementById("comment-options");

// Ikki tomonlama ta'minlangan dropdown
const dualSelected = document.getElementById("dual-selected");
const dualSelectedText = document.getElementById("dual-selected-text");
const dualOptions = document.getElementById("dual-options");

// Quvvat dropdown
const powerSelected = document.getElementById("power-selected");
const powerSelectedText = document.getElementById("power-selected-text");
const powerOptions = document.getElementById("power-options");

// Texnik holati dropdown
const statusSelected =
document.getElementById("status-selected");
const statusSelectedText =
document.getElementById("status-selected-text");
const statusOptions =
document.getElementById("status-options");


function updateFilterCount() {
    let count = 0;
    Object.values(appliedFilterState).forEach(value => {
        if (value !== "none") {
            count++;
        }
    });
    if (count === 0) {
        filterCount.style.display = "none";
    } else {
        filterCount.style.display = "flex";
        filterCount.textContent = count;
    }
}

function setFilterDropdown(
    optionClass,
    value,
    selectedTextElement
){
    document.querySelectorAll("." + optionClass).forEach(option => {
        option.classList.remove("active");
        if (option.dataset.value === value) {
            option.classList.add("active");
            selectedTextElement.textContent =
                option.querySelector("span").textContent;
        }
    });
}

// filtir menyusi birini ochsa ikkinchisini yopish uchun.
function closeAllFilterDropdowns() {
    balanceOptions.style.display = "none";
    responsibleOptions.style.display = "none";
    updatedOptions.style.display = "none";
    createdOptions.style.display = "none";
    commentOptions.style.display = "none";
    dualOptions.style.display = "none";
    powerOptions.style.display = "none";
    statusOptions.style.display = "none";

}

function initFilterDropdown(
    optionClass,
    stateKey,
    selectedTextElement,
    optionsContainer
){
    document.querySelectorAll("." + optionClass).forEach(option => {
        option.onclick = function () {
            const value = this.dataset.value;
            document.querySelectorAll("." + optionClass).forEach(x => {
                x.classList.remove("active");
            });
            this.classList.add("active");
            filterState[stateKey] = value;
            selectedTextElement.textContent =
                this.querySelector("span").textContent;
            optionsContainer.style.display = "none";
        };
    });
}

if (filterBtn && filterMenu) {
    filterBtn.onclick = function (e) {
        e.stopPropagation();
        filterMenu.style.display = "block";
    };

 balanceSelected.onclick = function (e) {
    e.stopPropagation();

    const isOpen = balanceOptions.style.display === "block";
    closeAllFilterDropdowns();
    balanceOptions.style.display = isOpen ? "none" : "block";
};

  
  responsibleSelected.onclick = async function (e) {
    e.stopPropagation();

    const isOpen = responsibleOptions.style.display === "block";
    closeAllFilterDropdowns();
    if(isOpen){
        responsibleOptions.style.display="none";
        return;
    }
    responsibleOptions.style.display="block";
    await renderResponsibleWorkZoneFilter();
};

  updatedSelected.onclick = function (e) {
    e.stopPropagation();

    const isOpen = updatedOptions.style.display === "block";
    closeAllFilterDropdowns();
    updatedOptions.style.display = isOpen ? "none" : "block";
};

  createdSelected.onclick = function (e) {
    e.stopPropagation();

    const isOpen = createdOptions.style.display === "block";
    closeAllFilterDropdowns();
    createdOptions.style.display = isOpen ? "none" : "block";
};

 commentSelected.onclick = function (e) {
    e.stopPropagation();

    const isOpen = commentOptions.style.display === "block";
    closeAllFilterDropdowns();
    commentOptions.style.display = isOpen ? "none" : "block";
};

dualSelected.onclick = function (e) {
    e.stopPropagation();

    const isOpen = dualOptions.style.display === "block";
    closeAllFilterDropdowns();
    dualOptions.style.display = isOpen ? "none" : "block";
};
  
powerSelected.onclick = function (e) {
    e.stopPropagation();

    const isOpen = powerOptions.style.display === "block";
    closeAllFilterDropdowns();
    powerOptions.style.display = isOpen ? "none" : "block";
};

  statusSelected.onclick = function (e) {
    e.stopPropagation();

    const isOpen = statusOptions.style.display === "block";
    closeAllFilterDropdowns();
    statusOptions.style.display = isOpen ? "none" : "block";
};
  
  
  initFilterDropdown(
    "balance-option",
    "balance",
    balanceSelectedText,
    balanceOptions
);

  initFilterDropdown(
    "responsible-option",
    "responsible",
    responsibleSelectedText,
    responsibleOptions
);

initFilterDropdown(
    "updated-option",
    "updated",
    updatedSelectedText,
    updatedOptions
);

initFilterDropdown(
    "created-option",
    "created",
    createdSelectedText,
    createdOptions
);

initFilterDropdown(
    "comment-option",
    "comment",
    commentSelectedText,
    commentOptions
);

initFilterDropdown(
    "dual-option",
    "dual",
    dualSelectedText,
    dualOptions
);

initFilterDropdown(
    "power-option",
    "power",
    powerSelectedText,
    powerOptions
);

 initFilterDropdown(
"status-option",
"status",
statusSelectedText,
statusOptions
);

    cancelFilterBtn.onclick = function () {

    Object.assign(filterState, appliedFilterState);

    setFilterDropdown(
        "balance-option",
        filterState.balance,
        balanceSelectedText
    );

    hetkSetResponsibleFilterSelection(filterState.responsible);

    setFilterDropdown(
        "created-option",
        filterState.created,
        createdSelectedText
    );

    setFilterDropdown(
        "updated-option",
        filterState.updated,
        updatedSelectedText
    );

    setFilterDropdown(
        "comment-option",
        filterState.comment,
        commentSelectedText
    );

    setFilterDropdown(
        "dual-option",
        filterState.dual,
        dualSelectedText
    );

    setFilterDropdown(
        "power-option",
        filterState.power,
        powerSelectedText
    );

      setFilterDropdown(
    "status-option",
    filterState.status,
    statusSelectedText
);
      

    updateFilterCount();
filterMenu.style.display = "none";
};

applyFilterBtn.onclick = function () {
    appliedFilterState = { ...filterState };
    updateFilterCount();
    filterMenu.style.display = "none";
    refreshSearchResults();
};

clearFilterBtn.onclick = function () {
    Object.keys(filterState).forEach(key => {
        filterState[key] = "none";
    });
    setFilterDropdown(
        "balance-option",
        "none",
        balanceSelectedText
    );
    hetkSetResponsibleFilterSelection("none");
    setFilterDropdown(
        "created-option",
        "none",
        createdSelectedText
    );
    setFilterDropdown(
        "updated-option",
        "none",
        updatedSelectedText
    );
    setFilterDropdown(
        "comment-option",
        "none",
        commentSelectedText
    );
    setFilterDropdown(
        "dual-option",
        "none",
        dualSelectedText
    );
    setFilterDropdown(
        "power-option",
        "none",
        powerSelectedText
    );

  setFilterDropdown(
    "status-option",
    "none",
    statusSelectedText
);
  
  updateFilterCount();
};
  
   document.addEventListener("click", function (e) {
    if (
        !filterMenu.contains(e.target) &&
        !filterBtn.contains(e.target)
    ) {
        balanceOptions.style.display = "none";
        responsibleOptions.style.display = "none";
        updatedOptions.style.display = "none";
        createdOptions.style.display = "none";
        commentOptions.style.display = "none";
        dualOptions.style.display = "none";
        powerOptions.style.display = "none";
      statusOptions.style.display = "none";
      filterMenu.style.display = "none";
    }
});
}

// TAHRIRLASH VA O'ZGARTIRISH PANELI
const editColorSlider = document.getElementById('edit-color-slider');
const editColorPreview = document.getElementById('edit-color-preview');

if(editColorSlider) {
    editColorSlider.addEventListener('input', () => {
        editColorPreview.style.background = `hsl(${editColorSlider.value}, 100%, 50%)`;
    });
}

window.openEditFolder = function(id, name, hue) {
    if(!hetkHasPermission('manageFolders') || !hetkCanAccessFolder(id)) return showToast("Bu papkani tahrirlash ruxsati yo'q.");
    editingFolderId = id;
    const folder=currentFolders[id]||{};
    document.getElementById('edit-group-name').value = folder.name || name || '';
    const gps=hetkPsGpsControls('edit');
    if(gps.lat)gps.lat.value=folder.lat == null ? '' : String(folder.lat);
    if(gps.lng)gps.lng.value=folder.lng == null ? '' : String(folder.lng);
    if(gps.isPs){gps.isPs.checked=folder.psFolder===true;gps.isPs.dataset.auto='0';}
    hetkTogglePsGps('edit',folder.name || name || '');
    hetkUpdateFeederSource('edit',folder.name || name || '',folder.sourcePsFolderId);
    if(editColorSlider) {
        editColorSlider.value = hue || 0;
        editColorPreview.style.background = `hsl(${hue || 0}, 100%, 50%)`;
    }
    updateParentSelect('edit-parent-folder-select', id);
    if(currentFolders[id] && currentFolders[id].parentId) {
        document.getElementById('edit-parent-folder-select').value = currentFolders[id].parentId;
    }
    
    // Tahrirlash oynasi ochilganda ierarxik dropdownni ham yangilash
    refreshTreeDropdowns(id);
    document.getElementById('edit-folder-panel').classList.remove('hidden');
};

document.getElementById('delete-folder-btn').addEventListener('click', () => {
    if(!hetkHasPermission('manageFolders') || !hetkCanAccessFolder(editingFolderId)) return showToast("Bu papkani o'chirish ruxsati yo'q.");
    if (confirm("Ushbu guruhni o'chirmoqchimisiz? Ichidagi barcha ma'lumotlar o'chib ketishi mumkin!")) {
        const deletedFolder=Object.assign({},currentFolders[editingFolderId] || {});
        const deletedFolderId=editingFolderId;
        database.ref('Folders/' + deletedFolderId).remove().then(async () => {
            delete currentFolders[deletedFolderId];
            hetkRebuildFolderChildrenIndex();
            hetkRenderFolderTreePreservingState();
            await hetkSafeNotifyFolderActivity('delete',deletedFolderId,deletedFolder,null);
            showToast("Guruh o'chirildi");
            document.getElementById('edit-folder-panel').classList.add('hidden');
        });
    }
});


// 489-qatordan boshlab faylning eng oxirigacha bo'lgan qism:
document.getElementById('update-folder-btn').addEventListener('click', () => {
    if(!hetkHasPermission('manageFolders') || !hetkCanAccessFolder(editingFolderId)) return showToast("Bu papkani tahrirlash ruxsati yo'q.");
    const newName = document.getElementById('edit-group-name').value;
    const newParentId = document.getElementById('edit-parent-folder-select').value;
    if(newParentId === 'root' && !hetkHasRootAccess()) return showToast("Papka faqat sizga ruxsat etilgan hudud ichida bo'lishi kerak.");
    if(newParentId !== 'root' && !hetkCanAccessFolder(newParentId)) return showToast("Bu ota papkaga ruxsatingiz yo'q.");
    const newHue = editColorSlider ? editColorSlider.value : 0;

    if (newName.trim() === "") return alert("Nomini kiriting");

    const oldFolder=Object.assign({},currentFolders[editingFolderId] || {});
    const coords=hetkGetPsGpsFromForm('edit',newName);
    if(coords===false)return showToast('PS koordinatasini tekshiring: kenglik va uzunlikni to‘liq kiriting.');
    const feederSource=hetkFeederSourcePayload('edit',newName);
    if(feederSource===false)return showToast('Elektr manbasi sifatida haqiqiy PS papkasini tanlang.');
    // Changing the physical source changes the first span of any previously
    // drawn route. Keep the route points and require explicit confirmation.
    if(Object.prototype.hasOwnProperty.call(feederSource,'sourcePsFolderId') &&
       (oldFolder.sourcePsFolderId||'')!==(feederSource.sourcePsFolderId||'') &&
       oldFolder.feederRoute6kv?.points?.length &&
       !window.confirm('Bu fiderga tayanchlar kiritilgan. Manba PSni o‘zgartirsangiz, chizma yangi PSdan boshlanadi. Tayanchlar saqlanadi, ammo trassani qayta tekshirish kerak. Davom etasizmi?'))return;
    const changedFolder={
        name: newName,
        parentId: newParentId,
        hue: newHue,
        color: `hsl(${newHue}, 100%, 50%)`,
        ...coords,
        ...feederSource
    };
    database.ref('Folders/' + editingFolderId).update(changedFolder).then(async () => {
        currentFolders[editingFolderId]=Object.assign({},oldFolder,changedFolder);
        if(changedFolder.sourcePsFolderId===null)delete currentFolders[editingFolderId].sourcePsFolderId;
        hetkRebuildFolderChildrenIndex();
        hetkRenderFolderTreePreservingState();
        updateParentSelect('parent-folder-select');
        await hetkSafeNotifyFolderActivity('edit',editingFolderId,oldFolder,Object.assign({},oldFolder,changedFolder));
        showToast("Guruh yangilandi!");
        document.getElementById('edit-folder-panel').classList.add('hidden');
    });
});

// =========================================================================
// MUKAMMAL SIZ AYTGAN IERARXIK JUMLADAN DARAXTSIMON DROPDOWNLAR MANTIQI
// =========================================================================
// =========================================================================
// MUKAMMAL IERARXIK DARAXTSIMON DROPDOWNLAR MANTIQI (TUGLAR TO'G'RI ISHLAYDI)
// =========================================================================
function refreshTreeDropdowns(excludeId = null) {
    buildTreeInDiv('parent-folder-tree', 'parent-folder-select', excludeId);
    buildTreeInDiv('edit-parent-folder-tree', 'edit-parent-folder-select', excludeId);
}

function buildTreeInDiv(treeContainerId, nativeSelectId, excludeId = null) {
    const container = document.getElementById(treeContainerId);
    const nativeSelect = document.getElementById(nativeSelectId);
    if (!container || !nativeSelect) return;

    container.innerHTML = "";

    // 1. Asosiy (Bosh guruh) variantini yaratish
    const rootRow = document.createElement('div');
    rootRow.style.cssText = "display:flex; align-items:center; padding:8px; cursor:pointer; color:white; font-size:14px; border-radius:6px;";
    rootRow.innerHTML = `<span style="width:20px; text-align:center; color:#88a0b0; font-weight:bold; margin-right:5px;">•</span><i class="fas fa-home" style="color:#88a0b0; margin-right:8px;"></i> Asosiy (Bosh guruh)`;
    
    if (nativeSelect.value === 'root' || !nativeSelect.value) {
        rootRow.style.background = "#007AFF";
    }
    
    rootRow.addEventListener('click', () => {
        nativeSelect.value = 'root';
        refreshTreeDropdownSelection(container, 'root');
    });
    if(hetkHasRootAccess()) container.appendChild(rootRow);

    // 2. To'g'ri ierarxik rekursiya funksiyasi
    function appendChildrenNodes(parentId, level, targetBox) {
        const children = hetkChildFolderIds(parentId);
        
        children.forEach(id => {
            if (excludeId && id === excludeId) return; // O'zini o'ziga ichki guruh qilishni cheklash

            const folder = currentFolders[id];
            const hasSubFolders = hetkChildFolderIds(id).length>0;
            
            const rowWrapper = document.createElement('div');
            rowWrapper.style.margin = "2px 0";

            const row = document.createElement('div');
            row.id = `tree-item-${treeContainerId}-${id}`;
            row.style.cssText = `display:flex; align-items:center; padding:8px; cursor:pointer; color:white; font-size:14px; border-radius:6px;`;
            row.style.paddingLeft = `${(level + 1) * 16}px`;

            // Farzandi bor guruhlarga dynamic [+] aks holda nuqta [•]
            const prefixIcon = hasSubFolders ? `<span class="dropdown-toggle-icon" style="width:20px; text-align:center; color:#88a0b0; font-weight:bold; margin-right:5px; cursor:pointer; background:rgba(255,255,255,0.05); border-radius:4px;">+</span>` : `<span style="width:20px; text-align:center; color:#557080; margin-right:5px;">•</span>`;

            row.innerHTML = `
                ${prefixIcon}
                <i class="fas fa-folder" style="color: ${folder.color}; margin-right:8px;"></i>
                <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${folder.name}</span>
            `;

            if (nativeSelect.value === id) {
                row.style.background = "#007AFF";
            }

            rowWrapper.appendChild(row);

            // Guruh tanlanishi mantiqi
            if(!hetkCanAccessFolder(id)) row.style.opacity = '0.55';
            row.addEventListener('click', () => {
                if(!hetkCanAccessFolder(id)) return;
                nativeSelect.value = id;
                refreshTreeDropdownSelection(container, id);
            });

            // Agar ichki guruhlari bo'lsa, ularni yashirin qutiga (childBox) joylash
            if (hasSubFolders) {
                const childBox = document.createElement('div');
                childBox.id = `tree-child-box-${treeContainerId}-${id}`;
                childBox.style.display = "none"; // BOSHIDA HAMMASI ZICX VA YASHIRIN TURADI
                childBox.style.borderLeft = "1px dashed rgba(255,255,255,0.1)";
                childBox.style.marginLeft = `${(level + 1) * 10}px`;
                
                rowWrapper.appendChild(childBox);

                // Rekursiv ravishda bolalarini shu yashirin qutiga voris qilib biriktiramiz
                appendChildrenNodes(id, level + 1, childBox);

                // [+] yoki [-] bosilganda ochilish/yopilish hodisasi
                const toggleIconNode = row.querySelector('.dropdown-toggle-icon');
                if (toggleIconNode) {
                    toggleIconNode.addEventListener('click', (event) => {
                        event.stopPropagation(); // Satr bosilib ketishini to'xtatadi
                        if (childBox.style.display === "none") {
                            childBox.style.display = "block";
                            toggleIconNode.innerText = "-";
                        } else {
                            childBox.style.display = "none";
                            toggleIconNode.innerText = "+";
                        }
                    });
                }
            }

            // Elementni target qutiga qo'shish
            targetBox.appendChild(rowWrapper);
        });
    }

    // Eng yuqori darajadagi guruhlarni (root) asosiy konteynerga chizish
    appendChildrenNodes('root', 0, container);
}

// Tanlangan guruhni ko'k rang bilan belgilash funksiyasi
function refreshTreeDropdownSelection(container, selectedId) {
    container.querySelectorAll('div[id^="tree-item-"]').forEach(el => {
        el.style.background = "transparent";
    });
    
    const targetDiv = container.querySelector(`[id$="-${selectedId}"]`);
    
    if (targetDiv) {
        targetDiv.style.background = "#007AFF";
    } else if (selectedId === 'root') {
        const firstDiv = container.querySelector('div');
        if (firstDiv) firstDiv.style.background = "#007AFF";
    }
}

// 1. Telegram Secure Worker sozlamalari. Bot tokeni va kanal IDlari app.js ichida saqlanmaydi.
const TELEGRAM_WORKER_URL = "https://hetk-telegram.husniddin-99-02.workers.dev";

async function getTelegramAuthToken(){
if(window.HETKAuth && typeof window.HETKAuth.getIdToken === "function"){
return await window.HETKAuth.getIdToken(false);
}
const user = firebase.auth().currentUser;
if(!user) throw new Error("AUTH_REQUIRED");
return await user.getIdToken();
}

async function telegramWorkerFetch(method, channel, options = {}){
async function send(forceRefresh){
const token = window.HETKAuth && typeof window.HETKAuth.getIdToken === "function"
? await window.HETKAuth.getIdToken(forceRefresh)
: await getTelegramAuthToken();
const headers = new Headers(options.headers || {});
headers.set("Authorization", `Bearer ${token}`);
return await fetch(
`${TELEGRAM_WORKER_URL}/telegram/${method}?channel=${encodeURIComponent(channel)}`,
{...options, headers}
);
}
let response = await send(false);
if(response.status === 401) response = await send(true);
return response;
}

async function deleteTelegramMessages(messageIds){
if(!messageIds || !messageIds.length) return;
for(const messageId of messageIds){
try{
await telegramWorkerFetch("deleteMessage", "archive",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({message_id: messageId})
}
);
}catch(err){
console.error(
"Telegram delete error:",
err
);
}
}
}

function telegramFileUrl(fileId){
if(!fileId) return null;
return `${TELEGRAM_WORKER_URL}/telegram/file?file_id=${encodeURIComponent(fileId)}`;
}

async function getTelegramFileUrl(fileId){
return telegramFileUrl(fileId);
}

let currentUploadedImageUrl = ""; // Telegramdan kelgan rasm linkini vaqtincha saqlash uchun
let editingElementId = null; // Tahrirlash rejimi uchun element IDsi
let originalElementData = null;
let returnToElementPanel = false;
let previewState = {
    active: false,
    mode: null,          // "create" | "edit"
    editingElementId: null,
    mapCenter: null,
    mapZoom: null
};

// 2. Global Element Kiritish Oynasini Boshqarish Elementlari
const elementManagePanel = document.getElementById('element-manage-panel');
const elementMainForm = document.getElementById('element-main-form');
const inputLatitude = document.getElementById('input-latitude');
const inputLongitude = document.getElementById('input-longitude');
const showOnMapBtn =
document.getElementById("show-on-map-btn");
const returnElementBtn =
document.getElementById("return-element-btn");

// Qidiruv so'rovlarini boshqarish
let searchRequestId = 0;

if(showOnMapBtn){
showOnMapBtn.addEventListener("click",function(e){

  if(listModal){
    listModal.style.display = "none";
}
document.getElementById("list-container").style.display = "none";
  
e.preventDefault();
previewState.active = true;
previewState.mode =
editingElementId ? "edit" : "create";
previewState.editingElementId =
editingElementId;
elementManagePanel.classList.add("hidden");

// Preview Mode
document.getElementById("panel").style.display = "none";
if(listModal){
    listModal.style.display = "none";
}
const locateBtn = document.getElementById("locate-btn");
if(locateBtn){
    locateBtn.style.display = "none";
}
const menuBtn = document.getElementById("menu-btn");
if(menuBtn){
    menuBtn.style.display = "none";
}
  
if(returnElementBtn){
    returnElementBtn.style.display="block";
}
const lat=parseFloat(inputLatitude.value);
const lng=parseFloat(inputLongitude.value);
if(!isNaN(lat) && !isNaN(lng)){
    if(selectedMarker){
        map.removeLayer(selectedMarker);
    }
    selectedMarker = L.marker([lat,lng]).addTo(map);
    map.setView([lat,lng],18);
}
map.invalidateSize();
});
}

if(returnElementBtn){
returnElementBtn.addEventListener("click",function(){
    returnElementBtn.style.display = "none";
 document.getElementById("panel").style.display = "";
    const locateBtn = document.getElementById("locate-btn");
    if(locateBtn){
        locateBtn.style.display = "";
    }
    const menuBtn = document.getElementById("menu-btn");
    if(menuBtn){
        menuBtn.style.display = "";
    }
    elementManagePanel.classList.remove("hidden");
});
}

const inputElementName = document.getElementById('input-element-name');
const inputElementAddress = document.getElementById('input-element-address');

const inputPowerSelect =
document.getElementById("input-power-select");
const customPowerBox =
document.getElementById("custom-power-box");
const inputCustomPower =
document.getElementById("input-custom-power");

//const inputElementPhone = document.getElementById('input-element-phone');
const inputWorkZonePicker = document.getElementById('input-workzone-picker');
const inputWorkZoneIds = document.getElementById('input-workzone-ids');
let elementWorkZonesCache = {};
const inputElementNote = document.getElementById('input-element-note');
const inputBalanceMeterSerial = document.getElementById('input-balance-meter-serial');
const inputConcentratorSerial = document.getElementById('input-concentrator-serial');
const inputBalanceToggle = document.getElementById('input-balance-toggle');
const balanceStatusText = document.getElementById('balance-status-text');
const privateOwnerInfoBlock = document.getElementById('private-owner-info-block');

// Xususiy TP inputlari
const inputOwnerFirm = document.getElementById('input-owner-firm');
const inputOwnerName = document.getElementById('input-owner-name');
const inputOwnerPhone = document.getElementById('input-owner-phone');
const inputMeterNumber = document.getElementById('input-meter-number');

// Ekspluatatsiya va ta'mirlash ma'lumotlari
const inputCommissionedDate = document.getElementById('input-commissioned-date');
const maintenanceSection = document.getElementById('hetk-maintenance-section');
const maintenancePermissionNote = document.getElementById('hetk-maintenance-permission-note');
const addRepairBtn = document.getElementById('hetk-add-repair');
const repairList = document.getElementById('hetk-repair-list');
const repairEmpty = document.getElementById('hetk-repair-empty');
let repairDrafts = [];

// Rasm elementlari
const elementImageInput = document.getElementById('element-image-input');
const elementImagePreview = document.getElementById('element-image-preview');
const imageIconPlaceholder = document.getElementById('image-icon-placeholder');
const imageStatusText = document.getElementById('image-status-text');
const removeImageBtn = document.getElementById('remove-image-btn');
const deleteElementBtn = document.getElementById('delete-element-btn');

// Mahalla biriktirish uchun
const btnOpenMahallaPanel =
document.getElementById("btn-open-mahalla-panel");
const mahallaPanel =
document.getElementById("mahalla-panel");
const closeMahallaPanel =
document.getElementById("close-mahalla-panel");
const cancelMahallaPanel =
document.getElementById("cancel-mahalla-panel");
const btnSaveMahallaPanel =
document.getElementById("save-mahalla-panel");
const manualMahallaInput =
document.getElementById("manual-mahalla-input");
const btnAddManualMahalla =
document.getElementById("add-manual-mahalla");

// 3. "Save Location" tugmasi bosilganda formani ochish mantiqi (Plus knopka shartmas!)
document.querySelector('.save-btn').addEventListener('click', function() {
    if(!hetkHasPermission('createElements')) return showToast("Siz element kirita olmaysiz. Faqat ko‘rish va izoh yozish mumkin.");
    // Joriy paneldagi textlardan koordinatalarni ajratib olamiz
    const currentLat = parseFloat(document.getElementById('latitude').innerText);
    const currentLng = parseFloat(document.getElementById('longitude').innerText);
    const currentAddr = document.getElementById('address').innerText;

    if (isNaN(currentLat) || isNaN(currentLng) || currentLat === 0) {
        return showToast("Koordinata aniqlanmadi!");
    }

    // Formani tozalab yangi kiritish rejimiga o'tkazamiz
    resetElementForm();
    editingElementId = null;
    originalElementData = null;
    renderElementWorkZonePicker([]);
    document.getElementById('element-panel-title').innerText = "Joylashuv qo‘shish";
    deleteElementBtn.classList.add('hidden');

    // Qiymatlarni kiritamiz
    inputLatitude.value = currentLat;
    inputLongitude.value = currentLng;
    inputElementAddress.value = currentAddr;

    // Guruhlar daraxt dropdownini dynamic chizamiz
    renderElementTreeDropdown();

    // Panelni ochamiz
    elementManagePanel.classList.remove('hidden');
});

// 4. Balans turi o'zgarganda (Tumbler switch bosilganda) yashirin bloklarni boshqarish
if (inputBalanceToggle) {
    inputBalanceToggle.addEventListener('change', function() {
        if (this.checked) {
            balanceStatusText.innerText = "Xususiy";
            balanceStatusText.style.color = "#ff4444";
            privateOwnerInfoBlock.classList.remove('hidden');
            // Maydonlarni to'ldirish majburiy bo'ladi
            togglePrivateFieldsRequired(true);
        } else {
            balanceStatusText.innerText = "ETK";
            balanceStatusText.style.color = "#007AFF";
            privateOwnerInfoBlock.classList.add('hidden');
            togglePrivateFieldsRequired(false);
        }
    });

const multiSourceToggle = document.getElementById("input-multi-source-toggle");
const sourceModeText = document.getElementById("source-mode-text");
const primaryFolderContainer = document.getElementById("primary-folder-container");

multiSourceToggle.addEventListener("change", function () {

    if (this.checked) {
        sourceModeText.textContent = "Ko'p manbali";
        sourceModeText.style.color = "#ff9800";
        primaryFolderContainer.style.display = "block";
    } else {
        sourceModeText.textContent = "Oddiy bir";
        sourceModeText.style.color = "#00c853";
        primaryFolderContainer.style.display = "none";
    }

});
  
}

function updatePowerInput() {
    if (!inputPowerSelect) return;
    if (inputPowerSelect.value === "other") {
        customPowerBox.style.display = "block";
    } else {
        customPowerBox.style.display = "none";
        inputCustomPower.value = "";
    }
}
if (inputPowerSelect) {
    inputPowerSelect.addEventListener("change", updatePowerInput);
}

if (inputCustomPower) {
    inputCustomPower.addEventListener("wheel", function(e) {
        e.preventDefault();
    }, { passive: false });
}


function togglePrivateFieldsRequired(isRequired) {
    inputOwnerFirm.required = isRequired;
    inputOwnerName.required = isRequired;
}

function hetkCanEditMaintenance(){
    const me=hetkCurrentAccount();
    return !!(me && me.role === 'pto_engineer');
}

function hetkRepairId(){
    return 'repair_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,8);
}

function hetkPrintSimpleDate(value){
    if(!value) return '—';
    if(/^\d{4}-\d{2}-\d{2}$/.test(String(value))){
        const parts=String(value).split('-');
        return parts[2]+'.'+parts[1]+'.'+parts[0];
    }
    const date=new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('uz-UZ');
}

function hetkNormalizeRepair(item){
    const row=item || {};
    return {
        id:String(row.id || hetkRepairId()),
        type:row.type === 'capital' ? 'capital' : 'current',
        date:String(row.date || ''),
        work:String(row.work || ''),
        note:String(row.note || ''),
        createdAt:Number(row.createdAt || 0),
        createdByUid:String(row.createdByUid || ''),
        createdByName:String(row.createdByName || ''),
        createdByRole:String(row.createdByRole || ''),
        updatedAt:Number(row.updatedAt || 0),
        updatedByUid:String(row.updatedByUid || ''),
        updatedByName:String(row.updatedByName || ''),
        updatedByRole:String(row.updatedByRole || '')
    };
}

function hetkRenderRepairDrafts(){
    if(!repairList || !repairEmpty || !maintenanceSection) return;
    const canEdit=hetkCanEditMaintenance();
    maintenanceSection.classList.toggle('is-readonly',!canEdit);
    if(inputCommissionedDate) inputCommissionedDate.disabled=!canEdit;
    if(maintenancePermissionNote){
        maintenancePermissionNote.textContent=canEdit
            ? 'Ishga tushirish va ta’mir tarixini kiritishingiz mumkin.'
            : 'Ma’lumotni faqat PTO/texnik muhandis tahrirlaydi.';
    }
    repairList.innerHTML='';
    repairEmpty.style.display=repairDrafts.length ? 'none' : 'block';
    repairDrafts.forEach((repair,index)=>{
        const card=document.createElement('div');
        card.className='hetk-repair-card';
        const metaName=repair.updatedByName || repair.createdByName || '';
        const metaTime=repair.updatedAt || repair.createdAt;
        card.innerHTML=`
          ${canEdit ? `<button type="button" class="hetk-repair-remove" aria-label="Ta’mir yozuvini o‘chirish">×</button>` : ''}
          <div class="hetk-repair-grid">
            <select data-repair-field="type" ${canEdit ? '' : 'disabled'}>
              <option value="current" ${repair.type==='current'?'selected':''}>Joriy ta’mir</option>
              <option value="capital" ${repair.type==='capital'?'selected':''}>Kapital ta’mir</option>
            </select>
            <input type="date" data-repair-field="date" value="${hetkEscapeHtml(repair.date)}" ${canEdit ? '' : 'disabled'}>
            <input type="text" data-repair-field="work" value="${hetkEscapeHtml(repair.work)}" placeholder="Bajarilgan ishlar" ${canEdit ? '' : 'disabled'}>
          </div>
          <textarea data-repair-field="note" placeholder="Qo‘shimcha izoh" ${canEdit ? '' : 'disabled'}>${hetkEscapeHtml(repair.note)}</textarea>
          ${metaName || metaTime ? `<small class="hetk-repair-meta">${hetkEscapeHtml(metaName || 'Noma’lum')} ${metaTime ? '• '+hetkEscapeHtml(formatDate(metaTime)) : ''}</small>` : ''}`;
        card.querySelectorAll('[data-repair-field]').forEach(input=>{
            input.addEventListener('input',()=>{ repairDrafts[index][input.dataset.repairField]=input.value; });
            input.addEventListener('change',()=>{ repairDrafts[index][input.dataset.repairField]=input.value; });
        });
        const remove=card.querySelector('.hetk-repair-remove');
        if(remove) remove.addEventListener('click',()=>{repairDrafts.splice(index,1);hetkRenderRepairDrafts();});
        repairList.appendChild(card);
    });
}

function hetkLoadMaintenanceIntoForm(tp){
    const source=tp || {};
    if(inputCommissionedDate) inputCommissionedDate.value=String(source.commissionedDate || '');
    const history=Array.isArray(source.maintenanceHistory)
        ? source.maintenanceHistory
        : Object.values(source.maintenanceHistory || {});
    repairDrafts=history.filter(Boolean).map(hetkNormalizeRepair).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
    hetkRenderRepairDrafts();
}

function hetkMaintenanceDataForSave(){
    if(!hetkCanEditMaintenance()){
        return {
            commissionedDate:String((originalElementData && originalElementData.commissionedDate) || ''),
            maintenanceHistory:originalElementData && originalElementData.maintenanceHistory
                ? JSON.parse(JSON.stringify(originalElementData.maintenanceHistory))
                : []
        };
    }
    const actor=hetkAuditActor();
    const now=Date.now();
    const originalSource=originalElementData && originalElementData.maintenanceHistory;
    const originalRows=Array.isArray(originalSource) ? originalSource : Object.values(originalSource || {});
    const originalById=new Map(originalRows.filter(Boolean).map(row=>[String(row.id || ''),hetkNormalizeRepair(row)]));
    const clean=repairDrafts.map(hetkNormalizeRepair).filter(row=>row.date || row.work || row.note).map(row=>{
        const old=originalById.get(row.id);
        const changed=!old || ['type','date','work','note'].some(key=>String(old[key]||'')!==String(row[key]||''));
        return {
            ...row,
            createdAt:row.createdAt || now,
            createdByUid:row.createdByUid || actor.uid,
            createdByName:row.createdByName || actor.name,
            createdByRole:row.createdByRole || actor.role,
            updatedAt:changed ? now : (row.updatedAt || row.createdAt || now),
            updatedByUid:changed ? actor.uid : (row.updatedByUid || row.createdByUid || actor.uid),
            updatedByName:changed ? actor.name : (row.updatedByName || row.createdByName || actor.name),
            updatedByRole:changed ? actor.role : (row.updatedByRole || row.createdByRole || actor.role)
        };
    });
    repairDrafts=clean;
    return {commissionedDate:inputCommissionedDate ? inputCommissionedDate.value : '',maintenanceHistory:clean};
}

if(addRepairBtn){
    addRepairBtn.addEventListener('click',()=>{
        if(!hetkCanEditMaintenance()) return showToast('Ta’mir tarixini faqat PTO/texnik muhandis kiritadi.');
        repairDrafts.push(hetkNormalizeRepair({type:'current',date:'',work:'',note:''}));
        hetkRenderRepairDrafts();
        const cards=repairList.querySelectorAll('.hetk-repair-card');
        if(cards.length) cards[cards.length-1].scrollIntoView({behavior:'smooth',block:'nearest'});
    });
}

// 5. Siz aytgan eng muhim mantiq: Koordinatalar qo'lda o'zgartirilganda dynamic adresni aniqlash
if (inputLatitude && inputLongitude) {
    const triggerGeocoding = debounce(() => {
        const lat = parseFloat(inputLatitude.value);
        const lng = parseFloat(inputLongitude.value);
        
        if (!isNaN(lat) && !isNaN(lng)) {
            inputElementAddress.value = "Yangi manzil aniqlanmoqda...";
            
            // OpenStreetMap Reverse Geocoding API
                    // 734-qator: OpenStreetMap so'roviga o'zbek tili &accept-language=uz qo'shildi
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=uz`)
            .then(res => res.json())
            .then(data => {
                inputElementAddress.value = data.display_name || "Manzil topilmadi";
                
                // ⚡ YANGI: Matn so'z o'rtasidan bo'linib, xunuk bo'lib ketmasligi uchun stillar
                inputElementAddress.style.wordBreak = "keep-all";
                inputElementAddress.style.overflowWrap = "break-word";
                inputElementAddress.style.whiteSpace = "normal";

                // Agar xaritada marker bo'lsa uni yangi koordinataga suramiz
                if (selectedMarker) {
                    selectedMarker.setLatLng([lat, lng]);
                } else {
                    isManualSelection = true;
                    selectedMarker = L.marker([lat, lng]).addTo(map);
                }
                map.setView([lat, lng], 17);
            }).catch(() => {
                inputElementAddress.value = "Internetda xatolik yuz berdi";
            });
          
        }
    }, 1000); // Foydalanuvchi yozib bo'lishini 1 sekund kutadi

    inputLatitude.addEventListener('input', triggerGeocoding);
    inputLongitude.addEventListener('input', triggerGeocoding);
}

// Debounce funksiyasi - har bir harfda serverga so'rov yuborib qotib qolmasligi uchun
function debounce(func, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => func.apply(this, args), delay);
    };
}



// 6. Rasm yuklash va uni orqa fonda xarajatsiz Telegram Botga yuborish mantiqi
// 6. Rasm yuklash va uni orqa fonda xarajatsiz Telegram Botga yuborish mantiqi

let selectedFiles=[];
let mainImageIndex = 0;
let existingImages=[];
let uploadedTelegramImages=[];

function renderMultiImagePreview(){
const previewContainer=document.getElementById('multi-image-preview');
if(!previewContainer)return;
previewContainer.innerHTML='';
existingImages.forEach((img,index)=>{
const box=document.createElement('div');
box.className='multi-image-box';

box.innerHTML=`

<img src="${img.url || ''}"
onerror="this.style.opacity='0.3';"

style="width:100%;height:100%;object-fit:cover;">

style="width:100%;height:100%;object-fit:cover;">
<div class="main-image-badge">
${mainImageIndex===index ? '⭐ Asosiy' : ''}
</div>
<button type="button"
class="set-main-image"
data-index="${index}">
${mainImageIndex===index ? '⭐' : '☆'}
</button>
<button type="button"
class="existing-image-remove"
data-index="${index}">
×
</button>
`;
previewContainer.appendChild(box);
});
selectedFiles.forEach((file,index)=>{
const reader=new FileReader();
reader.onload=function(e){
const box=document.createElement('div');
box.className='multi-image-box';
box.innerHTML=`
<img src="${e.target.result}">
<div class="main-image-badge">
${mainImageIndex === (existingImages.length + index)
? '⭐ Asosiy' : ''}
</div>
<button
type="button"
class="set-main-image"
data-index="${existingImages.length + index}">
${mainImageIndex === (existingImages.length + index)
? '⭐'
: '☆'}
</button>
<button
type="button"
class="multi-image-remove"
data-index="${index}">
×
</button>
`;
  
previewContainer.appendChild(box);
};
reader.readAsDataURL(file);
});
previewContainer.onclick=function(e){
  if(e.target.classList.contains('set-main-image')){
mainImageIndex =
parseInt(e.target.dataset.index);
document
.querySelectorAll('.main-image-badge')
.forEach(x => x.innerHTML = '');
document
.querySelectorAll('.set-main-image')
.forEach(x => x.innerHTML = '☆');
const currentStar = e.target;
currentStar.innerHTML = '⭐';
const badge =
currentStar.parentElement
.querySelector('.main-image-badge');
if(badge){
badge.innerHTML = '⭐ Asosiy';
}
return;
}
if(e.target.classList.contains('existing-image-remove')){
const index=parseInt(e.target.dataset.index);
existingImages.splice(index,1);
renderMultiImagePreview();
imageStatusText.innerText=
`${existingImages.length + selectedFiles.length} ta rasm`;
return;
}
if(e.target.classList.contains('multi-image-remove')){
const index=parseInt(e.target.dataset.index);
selectedFiles.splice(index,1);
renderMultiImagePreview();
imageStatusText.innerText=
`${existingImages.length + selectedFiles.length} ta rasm`;
return;
}
};
}
if(elementImageInput){
elementImageInput.setAttribute('multiple','multiple');
elementImageInput.addEventListener('change',function(e){
const files=Array.from(e.target.files);
  if(
existingImages.length +
selectedFiles.length +
files.length > 5
){
alert(
"⚠️ Maksimal 5 ta rasm yuklash mumkin!"
);
return;
}
if(!files.length)return;
files.forEach(file=>{
if(file.type.startsWith('image/')){
selectedFiles.push(file);
}
});
imageStatusText.innerText=
`+ Rasm qo'shish (${selectedFiles.length})`;
imageStatusText.style.color="#34C759";
renderMultiImagePreview();
this.value="";
});
}
if(removeImageBtn){
removeImageBtn.addEventListener('click',function(e){
e.preventDefault();
selectedFiles=[];
existingImages=[];
uploadedTelegramImages=[];
renderMultiImagePreview();
currentUploadedImageUrl="";
elementImagePreview.src="";
elementImagePreview.classList.add('hidden');
removeImageBtn.classList.add('hidden');
imageStatusText.innerText="Rasm";
imageStatusText.style.color="#88a0b0";
elementImageInput.value="";
});
}

// =====================================
// TELEGRAM UCHUN PAPKA YO'LINI YIG'ISH
// =====================================
function getFolderPath(folderId){
    const path = [];
    let currentId = folderId;
    while(
        currentId &&
        currentFolders[currentId] &&
        currentId !== 'root'
    ){
        path.unshift(currentFolders[currentId].name);
        currentId = currentFolders[currentId].parentId;
    }
    return path.join(' / ');
}

function formatDate(timestamp){
if(!timestamp) return "-";
const d = new Date(timestamp);
const day =
String(d.getDate()).padStart(2,"0");
const month =
String(d.getMonth()+1).padStart(2,"0");
const year =
d.getFullYear();
const hour =
String(d.getHours()).padStart(2,"0");
const minute =
String(d.getMinutes()).padStart(2,"0");
const second =
String(d.getSeconds()).padStart(2,"0");
return `${day}.${month}.${year}, ${hour}:${minute}:${second}`;
}

// 7. Element Formasi uchun daraxtsimon Multiselect (Many-to-Many fiderlar tanlash) dropdown chizish
function renderElementTreeDropdown() {
    const dropdownContainer = document.getElementById('element-parent-folder-tree');
    if (!dropdownContainer) return;

    dropdownContainer.innerHTML = "";
    const selectedFoldersInput = document.getElementById('element-selected-folders');

function refreshPrimaryFolderList() {
    const box = document.getElementById("primary-folder-container");
    if (!box) return;
    const isMulti =
        document.getElementById("input-multi-source-toggle").checked;
    if (!isMulti) {
        box.innerHTML = "";
        return;
    }
    const selected =
        selectedFoldersInput.value
            ? selectedFoldersInput.value.split(",").filter(Boolean)
            : [];
    if (selected.length === 0) {
        box.innerHTML = "";
        return;
    }
    let html = `
        <div style="margin:10px 0 6px;font-weight:bold;color:#fff;">
            Asosiy ta'minot manbai
        </div>
    `;
    selected.forEach((id,index)=>{
        const folder=currentFolders[id];
        if(!folder) return;
        html += `
        <label style="
            display:flex;
            align-items:center;
            gap:8px;
            margin:6px 0;
            cursor:pointer;
            color:white;
        ">
            <input
                type="radio"
                name="primary-folder"
                value="${id}"
                ${index===0 ? "checked":""}
            >
            <i class="fas fa-folder"
               style="color:${folder.color};"></i>

            ${folder.name}
        </label>
        `;
    });
    box.innerHTML = html;
}
  
    // Avvaldan tanlangan fiderlar massivi (Tahrirlash rejimi uchun)
    let selectedArray = selectedFoldersInput.value ? selectedFoldersInput.value.split(',') : [];

    function buildNode(parentId, level, targetBox) {
        const folders = hetkChildFolderIds(parentId);
        
        folders.forEach(id => {
            const folder = currentFolders[id];
            const isChecked = selectedArray.includes(id) ? "checked" : "";
            const hasSubFolders = hetkChildFolderIds(id).length>0;
            
            // Har bir element va uning bolalari uchun umumiy wrapper quti
            const nodeWrapper = document.createElement('div');
            nodeWrapper.style.cssText = "margin: 4px 0; width: 100%; display: block;";

            // Qator dizayni
            const row = document.createElement('div');
            row.style.cssText = `display: flex; align-items: center; gap: 8px; padding: 6px 4px; border-radius: 6px; transition: background 0.2s;`;
            row.style.paddingLeft = `${level * 12}px`; // Ichkariga surilish masofasi
            row.style.background = selectedArray.includes(id) ? "rgba(0,122,255,0.15)" : "transparent";

            // Ochilib yopilish belgisi dynamic yaratiladi
           const toggleSign = hasSubFolders
    ? `<button type="button"
        class="elem-tree-toggle"
        style="
        width:20px;
        height:20px;
        display:flex;
        align-items:center;
        justify-content:center;
        color:#88a0b0;
        font-weight:bold;
        cursor:pointer;
        background:rgba(255,255,255,0.07);
        border:none;
        border-radius:4px;
        font-size:13px;
        user-select:none;
        padding:0;
        ">
        +
       </button>`
    : `<span style="width: 20px; text-align: center; color: #4b6575; font-size: 12px;">•</span>`;

            row.innerHTML = `
                ${toggleSign}
                <input type="checkbox" value="${id}" ${isChecked} ${hetkCanAccessFolder(id) ? '' : 'disabled'} class="element-folder-checkbox" style="width:18px; height:18px; cursor:pointer; margin: 0; flex-shrink: 0;">
                <i class="fas fa-folder" style="color: ${folder.color}; font-size:15px; flex-shrink: 0;"></i>
                <span style="font-size:14px; color:white; cursor:pointer; user-select:none; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; flex-grow: 1;">${folder.name}</span>
            `;

            // Checkbox o'zgarganda input elementga yozish mantiqi
            const checkbox = row.querySelector('.element-folder-checkbox');
            checkbox.addEventListener('change', function() {
              
                let currentSelected = selectedFoldersInput.value ? selectedFoldersInput.value.split(',') : [];
                
              if (this.checked) {

    // Oddiy bir rejimi bo'lsa faqat bitta papka tanlanadi
    const isMultiSource = document.getElementById("input-multi-source-toggle").checked;

if (!isMultiSource) {
    
        document
            .querySelectorAll("#element-parent-folder-tree .element-folder-checkbox")
            .forEach(cb => {
                if (cb !== this) {
                    cb.checked = false;
                    const r = cb.closest(".tree-node-row");
                    if (r) {
                        r.style.background = "transparent";
                    }
                }
            });
        currentSelected = [];
    }
    if (!currentSelected.includes(this.value)) {
        currentSelected.push(this.value);
    }
    row.style.background = "rgba(0,122,255,0.15)";
} else {
                    currentSelected = currentSelected.filter(v => v !== this.value);
                    row.style.background = "transparent";
                }
                selectedFoldersInput.value = currentSelected.filter(Boolean).join(',');
              refreshPrimaryFolderList();
            });

            // Matn (Guruh nomi) bosilganda ham checkbox belgilansin
            row.querySelector('span').addEventListener('click', () => {
                if(checkbox.disabled) return;
                checkbox.checked = !checkbox.checked;
                checkbox.dispatchEvent(new Event('change'));
            });

            nodeWrapper.appendChild(row);

            // Agar ichki guruhlar bo'lsa, ularni zichlab yashirin qutiga (childBox) solamiz
            if (hasSubFolders) {
                const childBox = document.createElement('div');
                childBox.className = "tree-child-container";
                childBox.style.cssText = "display: none; border-left: 1px dashed rgba(255,255,255,0.12); margin-top: 2px;";
                childBox.style.marginLeft = `${(level * 16) + 10}px`; // Chiziq to'g'ri tushishi uchun surish
                
                nodeWrapper.appendChild(childBox);

                // Rekursiya: Bolalarini o'zidan bitta katta level bilan yangi childBox ichiga soladi
                buildNode(id, level + 1, childBox);

                // [+] yoki [-] bosilganda ochilish va yopilish hodisasi
                const toggleBtn = row.querySelector('.elem-tree-toggle');
                if (toggleBtn) {
                   toggleBtn.addEventListener('click', (event) => {

    event.preventDefault();
    event.stopPropagation();

    if (childBox.style.display === "none") {
        childBox.style.display = "block";
        toggleBtn.innerText = "-";
        toggleBtn.style.background = "rgba(0,122,255,0.2)";
        toggleBtn.style.color = "#007AFF";
    } else {
        childBox.style.display = "none";
        toggleBtn.innerText = "+";
        toggleBtn.style.background = "rgba(255,255,255,0.07)";
        toggleBtn.style.color = "#88a0b0";
    }
});
                }
            }

            targetBox.appendChild(nodeWrapper);
        });
    }

    // Eng yuqori (Bosh guruh - root) elementlardan daraxtni yopiq holda yaratishni boshlaymiz
    buildNode('root', 0, dropdownContainer);
  refreshPrimaryFolderList();
}


// ===== U/J (USTALIK JOYI) VA AUDIT TIZIMI =====
function hetkEscapeHtml(value){
    return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function hetkCurrentAccount(){
    return (window.HETKAuth && window.HETKAuth.currentUser) ? window.HETKAuth.currentUser : null;
}

const HETK_DIRECTOR_ROLES=new Set(['director','regional_director','district_director']);
const HETK_CHIEF_ENGINEER_ROLES=new Set(['chief_engineer','regional_chief_engineer','district_chief_engineer']);
const HETK_TERRITORIAL_MANAGER_ROLES=new Set([...HETK_DIRECTOR_ROLES,...HETK_CHIEF_ENGINEER_ROLES]);

function hetkAccountRoleLabel(account){
    if(!account) return 'Foydalanuvchi';
    if(window.HETKAuth && window.HETKAuth.getAccountRoleLabel) return window.HETKAuth.getAccountRoleLabel(account);
    if(account.role === 'master' && account.workZoneName) return account.workZoneName + ' Masteri';
    if(account.role === 'electrician' && account.workZoneName) return account.workZoneName + ' Elektromontyori';
    if(account.role === 'duty_electrician') return 'Navbatchi elektromontyor';
    return account.roleLabel || account.role || 'Foydalanuvchi';
}

function hetkAuditActor(){
    const me=hetkCurrentAccount();
    if(!me) return {uid:'',name:'Noma’lum foydalanuvchi',role:'Foydalanuvchi',roleCode:'',display:'Noma’lum foydalanuvchi'};
    const name=me.fullName || me.login || 'Foydalanuvchi';
    const role=hetkAccountRoleLabel(me);
    return {uid:me.uid || '',name,role,roleCode:me.role || '',display:name + ' — ' + role};
}

// ===== ELEMENT / PAPKA BILDIRISHNOMALARI VA O'CHIRISH TASDIG'I =====
const HETK_NOTICE_LIFETIME_MS=30*24*60*60*1000;
const HETK_ELEMENT_COMMENT_LIFETIME_MS=180*24*60*60*1000;
let hetkCommentCleanupTimer=null;

function hetkElementFolderIds(tp){
    if(!tp) return [];
    const ids=[];
    if(tp.folders) Object.keys(tp.folders).forEach(id=>{if(tp.folders[id]) ids.push(id);});
    if(tp.primaryFolderId) ids.push(tp.primaryFolderId);
    if(tp.folderId) ids.push(tp.folderId);
    return [...new Set(ids)];
}

function hetkFolderIsInside(folderId,rootId){
    if(!folderId || !rootId) return false;
    if(folderId===rootId) return true;
    let current=folderId,guard=0;
    while(current && current!=='root' && currentFolders[current] && guard<120){
        current=currentFolders[current].parentId;
        if(current===rootId) return true;
        guard++;
    }
    return false;
}

function hetkFolderRelated(firstId,secondId){
    return hetkFolderIsInside(firstId,secondId) || hetkFolderIsInside(secondId,firstId);
}

function hetkAddBusinessDays(timestamp,days){
    const date=new Date(timestamp);
    let left=Number(days)||0;
    while(left>0){
        date.setDate(date.getDate()+1);
        const weekday=date.getDay();
        if(weekday!==0 && weekday!==6) left--;
    }
    return date.getTime();
}

function hetkStatusText(value){
    const labels={excellent:"A'lo",good:'Yaxshi',satisfactory:'Qoniqarli',emergency:'Avariya',unknown:"Maʼlumot kiritilmagan"};
    return labels[value] || value || '—';
}

function hetkElementValue(tp,key){
    tp=tp || {};
    if(key==='folders') return hetkElementFolderIds(tp).map(id=>getFolderPath(id)).filter(Boolean).join('; ') || '—';
    if(key==='workZones') return hetkGetTPWorkZoneNames(tp).join(', ') || '—';
    if(key==='primaryFolderId'){
        const id=tp.primaryFolderId || tp.folderId;
        return id ? (getFolderPath(id) || id) : '—';
    }
    if(key==='primaryWorkZoneId'){
        const id=tp.primaryWorkZoneId || tp.workZoneId;
        return id ? hetkWorkZoneName(id,tp) : '—';
    }
    if(key==='mahallaLinks'){
        const links=Array.isArray(tp.mahallaLinks) ? tp.mahallaLinks : [];
        return links.map(item=>item && (item.name || item.title || item.mahalla || item.id)).filter(Boolean).join(', ') || tp.primaryMahalla || '—';
    }
    if(key==='status') return hetkStatusText(tp.status);
    if(key==='isPrivate') return tp.isPrivate ? 'Xususiy balans' : 'ETK balansi';
    if(key==='commissionedDate') return hetkPrintSimpleDate(tp.commissionedDate);
    if(key==='maintenanceHistory'){
        const rows=Array.isArray(tp.maintenanceHistory) ? tp.maintenanceHistory : Object.values(tp.maintenanceHistory || {});
        const clean=rows.filter(Boolean).map(hetkNormalizeRepair);
        if(!clean.length) return 'Ta’mir tarixi mavjud emas';
        const last=clean.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];
        return `${clean.length} ta yozuv; oxirgisi: ${last.type==='capital'?'Kapital':'Joriy'} ta’mir — ${hetkPrintSimpleDate(last.date)}`;
    }
    if(key==='images') return (Array.isArray(tp.images) ? tp.images.length : 0)+' ta rasm';
    if(key==='mainImageIndex'){
        const count=Array.isArray(tp.images) ? tp.images.length : 0;
        return count ? `${Number(tp.mainImageIndex || 0)+1}-rasm` : '—';
    }
    if(key==='coordinates') return `${tp.lat || '—'}, ${tp.lng || '—'}`;
    const value=tp[key];
    return value===undefined || value===null || value==='' ? '—' : String(value);
}

function hetkElementCompareValue(tp,key){
    tp=tp || {};
    if(key==='folders') return JSON.stringify(hetkElementFolderIds(tp).slice().sort());
    if(key==='workZones') return JSON.stringify(hetkGetTPWorkZoneIds(tp).slice().sort());
    if(key==='primaryFolderId') return String(tp.primaryFolderId || tp.folderId || '');
    if(key==='primaryWorkZoneId') return String(tp.primaryWorkZoneId || tp.workZoneId || '');
    if(key==='coordinates') return JSON.stringify([String(tp.lat ?? ''),String(tp.lng ?? '')]);
    if(key==='mahallaLinks'){
        const links=Array.isArray(tp.mahallaLinks) ? tp.mahallaLinks : [];
        return JSON.stringify(links.map(item=>({
            id:item && (item.id || item.key || ''),
            name:item && (item.name || item.title || item.mahalla || ''),
            isPrimary:!!(item && item.isPrimary)
        })));
    }
    if(key==='images'){
        const images=Array.isArray(tp.images) ? tp.images : [];
        return JSON.stringify(images.map(img=>img && (img.fileId || img.telegramFileId || img.url || img.src || img.name || '')));
    }
    if(key==='maintenanceHistory'){
        const rows=Array.isArray(tp.maintenanceHistory) ? tp.maintenanceHistory : Object.values(tp.maintenanceHistory || {});
        return JSON.stringify(rows.filter(Boolean).map(hetkNormalizeRepair).map(row=>({
            id:row.id,type:row.type,date:row.date,work:row.work,note:row.note
        })).sort((a,b)=>String(a.id).localeCompare(String(b.id))));
    }
    if(key==='isPrivate') return tp.isPrivate===true ? '1' : '0';
    const value=tp[key];
    return value===undefined || value===null ? '' : String(value);
}

function hetkElementChanges(before,after){
    const fields=[
        ['name','Nomi'],['power','Quvvati (kVA)'],['status','Texnik holati'],['note','Izoh'],
        ['folders','Papka / fider'],['workZones','Ustalik joyi'],['address','Manzil'],
        ['primaryFolderId','Asosiy papka / fider'],['primaryWorkZoneId','Asosiy ustalik joyi'],
        ['mahallaLinks','Mahalla'],
        ['coordinates','Koordinata'],['isPrivate','Balans'],['ownerFirm','Korxona'],
        ['ownerName','Korxona vakili'],['ownerPhone','Korxona telefoni'],
        ['meterNumber','Hisoblagich'],['balanceMeterSerial','Balans hisoblagichi'],
        ['concentratorSerial','Konsentrator'],['commissionedDate','Ishga tushirilgan sana'],
        ['maintenanceHistory','Ta’mirlash tarixi'],['images','Rasmlar'],['mainImageIndex','Asosiy rasm']
    ];
    return fields.filter(([key])=>hetkElementCompareValue(before,key)!==hetkElementCompareValue(after,key)).map(([key,label])=>{
        let oldValue=hetkElementValue(before,key);
        let newValue=hetkElementValue(after,key);
        if(key==='images' && oldValue===newValue){
            oldValue=`${oldValue} (avvalgi)`;
            newValue=`${newValue} (yangi)`;
        }
        return {key,label,before:oldValue,after:newValue};
    });
}

function hetkChangesForDatabase(changes){
    const result={};
    (changes || []).forEach((change,index)=>{result[String(index)]=change;});
    return result;
}

async function hetkNotificationRecipients(tp,excludeUid){
    await loadElementWorkZones(true);
    const usersSnap=await hetkScopedUsersOnce();
    const users=usersSnap.val() || {};
    const recipients=new Set();
    hetkGetTPWorkZoneIds(tp).forEach(zoneId=>{
        const zone=elementWorkZonesCache[zoneId];
        const masterUid=zone && zone.currentMasterUid;
        if(masterUid && masterUid!==excludeUid && users[masterUid] && users[masterUid].active!==false) recipients.add(masterUid);
    });
    const targetFolders=hetkElementFolderIds(tp);
    const actor=hetkCurrentAccount()||{};
    if(['regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','tb_engineer'].includes(actor.role))Object.keys(users).forEach(uid=>{
        const user=users[uid]||{};if(uid===excludeUid||user.active===false||user.role!=='regional_tb_chief')return;
        if(user.rootAccess||Object.keys(user.folders||{}).some(rootId=>user.folders[rootId]&&targetFolders.some(folderId=>hetkFolderIsInside(folderId,rootId))))recipients.add(uid);
    });
    if(!recipients.size){
        Object.keys(users).forEach(uid=>{
            const user=users[uid] || {};
            if(uid===excludeUid || user.active===false || !(user.role==='super_admin'||HETK_TERRITORIAL_MANAGER_ROLES.has(user.role))) return;
            if(user.rootAccess || user.role==='super_admin') return recipients.add(uid);
            const roots=Object.keys(user.folders || {}).filter(id=>user.folders[id]);
            if(targetFolders.some(folderId=>roots.some(rootId=>hetkFolderIsInside(folderId,rootId)))) recipients.add(uid);
        });
    }
    return Array.from(recipients);
}

function hetkMasterOwnsElement(tp,account){
    const me=account || hetkCurrentAccount();
    if(!me || me.role!=='master') return false;
    const zoneIds=hetkGetTPWorkZoneIds(tp);
    if(zoneIds.length) return !!me.workZoneId && zoneIds.includes(me.workZoneId);
    return hetkElementFolderIds(tp).some(folderId=>hetkCanAccessFolder(folderId));
}

async function hetkChiefEngineerRecipients(tp,excludeUid){
    await loadElementWorkZones(true);
    const usersSnap=await hetkScopedUsersOnce();
    const users=usersSnap.val() || {};
    const targetFolders=new Set(hetkElementFolderIds(tp));
    hetkGetTPWorkZoneIds(tp).forEach(zoneId=>{
        const zone=elementWorkZonesCache[zoneId] || {};
        Object.keys(zone.folders || {}).forEach(folderId=>{if(zone.folders[folderId]) targetFolders.add(folderId);});
    });
    return Object.keys(users).filter(uid=>{
        const user=users[uid] || {};
        if(uid===excludeUid || user.active===false || !HETK_CHIEF_ENGINEER_ROLES.has(user.role)) return false;
        if(user.rootAccess) return true;
        const roots=Object.keys(user.folders || {}).filter(id=>user.folders[id]);
        return Array.from(targetFolders).some(folderId=>roots.some(rootId=>hetkFolderIsInside(folderId,rootId)));
    });
}

async function hetkDeletionApprovers(tp,excludeUid){
    const zoneIds=hetkGetTPWorkZoneIds(tp);
    if(!zoneIds.length) return {uids:[],mode:'none'};
    await loadElementWorkZones(true);
    const usersSnap=await hetkScopedUsersOnce();
    const users=usersSnap.val() || {};
    const masters=new Set();
    zoneIds.forEach(zoneId=>{
        const zone=elementWorkZonesCache[zoneId] || {};
        const uid=zone.currentMasterUid;
        if(uid && uid!==excludeUid && users[uid] && users[uid].active!==false) masters.add(uid);
    });
    if(masters.size){let uids=Array.from(masters);if(window.HETKAuth&&window.HETKAuth.expandRecipientUids)uids=await window.HETKAuth.expandRecipientUids(uids);return {uids,mode:'master'};}
    const chiefs=await hetkChiefEngineerRecipients(tp,excludeUid);
    return {uids:chiefs,mode:chiefs.length ? 'chief_engineer' : 'none'};
}

async function hetkNotifyChiefEngineerDeletion(tpId,tp,actor,action){
    let recipients=await hetkChiefEngineerRecipients(tp,actor.uid);if(window.HETKAuth&&window.HETKAuth.expandRecipientUids)recipients=await window.HETKAuth.expandRecipientUids(recipients);
    if(!recipients.length) return 0;
    const now=Date.now();
    const noticeId=database.ref('UserNotifications').push().key;
    const approved=action==='approved';
    const title=approved
        ? `${actor.name} ${tp.name || 'element'}ni o‘chirishni tasdiqladi`
        : `${actor.name} ${tp.name || 'element'}ni o‘chirdi`;
    const folderPath=hetkElementFolderIds(tp).map(id=>getFolderPath(id)).filter(Boolean).join('; ');
    const payload={
        id:noticeId,kind:'activity',action:approved?'deletion_approved_by_master':'element_deleted_by_master',read:false,
        title,actorUid:actor.uid,actorName:actor.name,actorRole:actor.role,
        elementId:tpId,elementName:tp.name || 'Element',folderPath:folderPath || 'Papka biriktirilmagan',
        workZoneName:hetkGetTPWorkZoneNames(tp).join(', ') || 'U/J biriktirilmagan',
        createdAt:now,expiresAt:now+HETK_NOTICE_LIFETIME_MS
    };
    const updates={};
    recipients.forEach(uid=>{updates[`UserNotifications/${uid}/${noticeId}`]=payload;});
    await database.ref().update(updates);
    await hetkSafeSendPush(recipients,'notifications',payload);
    return recipients.length;
}

async function hetkFolderNotificationRecipients(folderId,excludeUid){
    await loadElementWorkZones(true);
    const usersSnap=await hetkScopedUsersOnce();
    const users=usersSnap.val() || {};
    const recipients=new Set();
    Object.keys(elementWorkZonesCache).forEach(zoneId=>{
        const zone=elementWorkZonesCache[zoneId] || {};
        const related=Object.keys(zone.folders || {}).some(rootId=>zone.folders[rootId] && hetkFolderRelated(folderId,rootId));
        const masterUid=zone.currentMasterUid;
        if(related && masterUid && masterUid!==excludeUid && users[masterUid] && users[masterUid].active!==false) recipients.add(masterUid);
    });
    if(!recipients.size){
        Object.keys(users).forEach(uid=>{
            const user=users[uid] || {};
            if(uid===excludeUid || user.active===false || !(user.role==='super_admin'||HETK_TERRITORIAL_MANAGER_ROLES.has(user.role))) return;
            if(user.rootAccess || user.role==='super_admin') recipients.add(uid);
        });
    }
    return Array.from(recipients);
}

function hetkPushNoticeBody(payload){
    payload=payload || {};
    const changes=Object.values(payload.changes || {}).filter(Boolean);
    if(changes.length){
        const first=changes[0] || {};
        const extra=changes.length>1 ? ` (+${changes.length-1} ta)` : '';
        return `${first.label || 'Ma’lumot'}: ${first.before || '—'} → ${first.after || '—'}${extra}`;
    }
    if(payload.commentText) return String(payload.commentText).slice(0,220);
    if(payload.folderPath) return String(payload.folderPath).slice(0,220);
    if(payload.workZoneName) return `U/J: ${String(payload.workZoneName).slice(0,200)}`;
    return 'Yangi ma’lumotni ko‘rish uchun saytni oching.';
}

async function hetkSafeSendPush(recipientUids,kind,payload){
    try{
        if(!window.HETKPush || typeof window.HETKPush.safeSendToUsers!=='function') return;
        await window.HETKPush.safeSendToUsers(
            recipientUids,kind,
            payload && payload.title ? payload.title : 'HETK bildirishnomasi',
            hetkPushNoticeBody(payload),
            {
                action:String((payload && payload.action) || ''),
                elementId:String((payload && payload.elementId) || ''),
                requestId:String((payload && payload.requestId) || '')
            }
        );
    }catch(error){console.warn('HETK push:',error && error.message ? error.message : error);}
}

async function hetkWriteUserNotices(recipientUids,payload,noticeId){
    let recipients=Array.from(new Set((recipientUids || []).filter(Boolean)));
    if(payload&&payload.actorUid){
        const snap=await hetkScopedUsersOnce(),all=snap.val()||{},actor=all[payload.actorUid]||{},actorRoots=Object.keys(actor.folders||{}).filter(id=>actor.folders[id]);
        if(['regional_tb_operations_engineer','regional_tb_engineer','regional_fire_safety_engineer','tb_engineer'].includes(actor.role))Object.keys(all).forEach(uid=>{const head=all[uid]||{};if(head.active===false||head.role!=='regional_tb_chief')return;const roots=Object.keys(head.folders||{}).filter(id=>head.folders[id]);if(head.rootAccess||actorRoots.some(id=>roots.some(root=>hetkFolderIsInside(id,root))))recipients.push(uid);});
    }
    if(window.HETKAuth&&window.HETKAuth.expandRecipientUids)recipients=await window.HETKAuth.expandRecipientUids(recipients);
    recipients=Array.from(new Set(recipients.filter(Boolean)));
    if(!recipients.length) return '';
    const id=noticeId || database.ref('UserNotifications').push().key;
    const updates={};
    recipients.forEach(uid=>{
        updates[`UserNotifications/${uid}/${id}`]=Object.assign({id,read:false},payload);
    });
    await database.ref().update(updates);
    await hetkSafeSendPush(recipients,payload && payload.kind==='approval' ? 'approvals' : 'notifications',payload);
    return id;
}

function hetkElementCommentId(tp){
    return String((tp && (tp.id || tp.tpId)) || '');
}

function hetkFormatCommentTime(value){
    const date=new Date(Number(value)||0);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('uz-UZ');
}

async function hetkNotifyElementComment(tpId,tp,comment){
    const actor=hetkAuditActor();
    const recipients=await hetkNotificationRecipients(tp,actor.uid);
    if(!recipients.length) return 0;
    const folderPaths=hetkElementFolderIds(tp).map(id=>getFolderPath(id)).filter(Boolean);
    await hetkWriteUserNotices(recipients,{
        kind:'activity',action:'comment',
        title:`${actor.name} ${tp.name || 'element'}ga izoh yozdi`,
        actorUid:actor.uid,actorName:actor.name,actorRole:actor.role,
        elementId:tpId,elementName:tp.name || 'Element',commentId:comment.id,
        commentText:comment.text,
        folderPath:folderPaths.join('; ') || 'Papka biriktirilmagan',
        workZoneName:hetkGetTPWorkZoneNames(tp).join(', ') || 'U/J biriktirilmagan',
        createdAt:comment.createdAt,expiresAt:Date.now()+HETK_NOTICE_LIFETIME_MS
    });
    return recipients.length;
}

async function hetkRenderElementComments(tp){
    const list=document.getElementById('detail-comments-list');
    const count=document.getElementById('detail-comments-count');
    const textarea=document.getElementById('detail-comment-input');
    const button=document.getElementById('detail-comment-submit');
    const legacy=document.getElementById('detail-legacy-note');
    if(!list || !count || !textarea || !button || !legacy) return;
    const tpId=hetkElementCommentId(tp);
    const canComment=!!tpId && hetkHasPermission('commentElements') && hetkPointAllowedByUser(tp);
    textarea.disabled=!canComment;
    button.disabled=!canComment;
    legacy.style.display=String((tp && tp.note) || '').trim() ? 'block' : 'none';
    legacy.innerHTML=legacy.style.display==='block'
        ? `<b>📝 Elementning asosiy izohi</b><p>${hetkEscapeHtml(tp.note)}</p>`
        : '';
    if(!tpId){
        list.innerHTML='<div class="hetk-element-comments-empty">Element ID topilmadi.</div>';
        count.textContent='0';
        return;
    }
    list.innerHTML='<div class="hetk-element-comments-loading"><i class="fas fa-spinner fa-spin"></i> Izohlar yuklanmoqda...</div>';
    try{
        const snap=await database.ref(`TPComments/${tpId}`).once('value');
        const raw=snap.val() || {};
        const now=Date.now(),expiredUpdates={};
        const comments=Object.keys(raw).map(id=>Object.assign({id},raw[id] || {})).filter(comment=>{
            const expired=Number(comment.expiresAt || 0)>0 && Number(comment.expiresAt)<now;
            if(expired) expiredUpdates[`TPComments/${tpId}/${comment.id}`]=null;
            return !expired && comment.text;
        }).sort((a,b)=>Number(b.createdAt||0)-Number(a.createdAt||0));
        if(Object.keys(expiredUpdates).length) database.ref().update(expiredUpdates).catch(()=>{});
        count.textContent=String(comments.length);
        list.innerHTML=comments.length ? comments.map(comment=>`
          <article class="hetk-element-comment-item">
            <div class="hetk-element-comment-avatar"><i class="fas fa-user"></i></div>
            <div class="hetk-element-comment-main">
              <div class="hetk-element-comment-meta">
                <button type="button" data-comment-author="${hetkEscapeHtml(comment.authorUid || '')}" title="Profilni ochish">${hetkEscapeHtml(comment.authorName || 'Foydalanuvchi')}</button>
                <span>${hetkEscapeHtml(comment.authorRole || '')}</span>
                <time>${hetkEscapeHtml(hetkFormatCommentTime(comment.createdAt))}</time>
              </div>
              <p>${hetkEscapeHtml(comment.text)}</p>
            </div>
          </article>`).join('') : '<div class="hetk-element-comments-empty"><i class="far fa-comment-dots"></i><span>Hali izoh yozilmagan.</span></div>';
        list.querySelectorAll('[data-comment-author]').forEach(author=>author.addEventListener('click',()=>{
            const uid=author.dataset.commentAuthor;
            if(uid) hetkShowPersonProfile(uid,{fullName:author.textContent});
        }));
    }catch(error){
        list.innerHTML='<div class="hetk-element-comments-empty">Izohlarni yuklab bo‘lmadi.</div>';
    }
}

async function hetkSubmitElementComment(){
    const tp=currentTP;
    const tpId=hetkElementCommentId(tp);
    const textarea=document.getElementById('detail-comment-input');
    const button=document.getElementById('detail-comment-submit');
    if(!tp || !tpId || !textarea || !button) return;
    if(!hetkHasPermission('commentElements') || !hetkPointAllowedByUser(tp)) return showToast('Bu elementga izoh yozish ruxsati yo‘q.');
    const text=String(textarea.value || '').trim();
    if(text.length<2) return showToast('Izoh matnini kiriting!');
    if(text.length>1000) return showToast('Izoh 1000 ta belgidan oshmasin!');
    const actor=hetkAuditActor();
    if(!actor.uid) return showToast('Foydalanuvchi aniqlanmadi.');
    const ref=database.ref(`TPComments/${tpId}`).push();
    const now=Date.now();
    const comment={
        id:ref.key,text,authorUid:actor.uid,authorName:actor.name,authorRole:actor.role,
        createdAt:now,expiresAt:now+HETK_ELEMENT_COMMENT_LIFETIME_MS
    };
    button.disabled=true;
    button.innerHTML='<i class="fas fa-spinner fa-spin"></i> Saqlanmoqda...';
    try{
        await ref.set(comment);
        textarea.value='';
        let recipientCount=0;
        try{recipientCount=await hetkNotifyElementComment(tpId,tp,comment);}catch(error){console.warn('Izoh bildirishnomasi yuborilmadi:',error);}
        await hetkRenderElementComments(tp);
        showToast(recipientCount ? 'Izoh saqlandi va Masterga yuborildi.' : 'Izoh saqlandi. Bu elementga Master biriktirilmagan.');
    }catch(error){
        showToast('Izohni saqlab bo‘lmadi: '+(error.message || 'Noma’lum xato'));
    }finally{
        button.disabled=false;
        button.innerHTML='<i class="fas fa-paper-plane"></i> Izoh yuborish';
    }
}

async function hetkCleanupExpiredElementComments(){
    try{
        const snap=await database.ref('TPComments').once('value');
        const groups=snap.val() || {},now=Date.now(),updates={};
        Object.keys(groups).forEach(tpId=>Object.keys(groups[tpId] || {}).forEach(commentId=>{
            const comment=groups[tpId][commentId] || {};
            if(Number(comment.expiresAt || 0)>0 && Number(comment.expiresAt)<now) updates[`TPComments/${tpId}/${commentId}`]=null;
        }));
        if(Object.keys(updates).length) await database.ref().update(updates);
    }catch(error){console.warn('Eski element izohlari tozalanmadi:',error);}
}

function hetkStartElementCommentCleanup(){
    if(hetkCommentCleanupTimer) clearInterval(hetkCommentCleanupTimer);
    hetkCleanupExpiredElementComments();
    hetkCommentCleanupTimer=setInterval(hetkCleanupExpiredElementComments,6*60*60*1000);
}

async function hetkNotifyElementActivity(action,tpId,before,after){
    const actor=hetkAuditActor();
    const element=action==='edit' ? Object.assign({},before || {},after || {}) : (after || before || {});
    const recipientSet=new Set(await hetkNotificationRecipients(element,actor.uid));
    if(before && after){
        (await hetkNotificationRecipients(before,actor.uid)).forEach(uid=>recipientSet.add(uid));
    }
    const recipients=Array.from(recipientSet);
    if(!recipients.length) return;
    const changes=action==='edit' ? hetkElementChanges(before || {},element) : [];
    if(action==='edit' && !changes.length) return;
    const actualAction=action==='edit' && changes.length===1 && changes[0].key==='note' ? 'comment' : action;
    const verbs={create:'yangi element kiritdi',edit:'elementni tahrirladi',comment:'elementga izoh yozdi'};
    const folderPaths=hetkElementFolderIds(element).map(id=>getFolderPath(id)).filter(Boolean);
    await hetkWriteUserNotices(recipients,{
        kind:'activity',action:actualAction,
        title:`${actor.name} ${element.name || 'element'} — ${verbs[actualAction] || 'o‘zgartirdi'}`,
        actorUid:actor.uid,actorName:actor.name,actorRole:actor.role,
        elementId:tpId,elementName:element.name || 'Element',
        folderPath:folderPaths.join('; ') || 'Papka biriktirilmagan',
        workZoneName:hetkGetTPWorkZoneNames(element).join(', ') || 'U/J biriktirilmagan',
        changes:hetkChangesForDatabase(changes),changeCount:changes.length,
        createdAt:Date.now(),expiresAt:Date.now()+HETK_NOTICE_LIFETIME_MS
    });
}

async function hetkNotifyFolderActivity(action,folderId,before,after){
    const actor=hetkAuditActor();
    const folder=after || before || {};
    const recipientSet=new Set(await hetkFolderNotificationRecipients(folderId,actor.uid));
    const relatedParents=[before && before.parentId,after && after.parentId].filter(id=>id && id!=='root');
    for(const parentId of relatedParents){
        (await hetkFolderNotificationRecipients(parentId,actor.uid)).forEach(uid=>recipientSet.add(uid));
    }
    const recipients=Array.from(recipientSet);
    if(!recipients.length) return;
    const verbs={create:'yangi papka yaratdi',edit:'papkani tahrirladi',delete:'papkani o‘chirdi'};
    const changes=[];
    if(action==='edit'){
        if(String(before.name||'')!==String(after.name||'')) changes.push({label:'Papka nomi',before:before.name||'—',after:after.name||'—'});
        const oldParent=before.parentId ? getFolderPath(before.parentId) : '—';
        const newParent=after.parentId ? getFolderPath(after.parentId) : '—';
        if(oldParent!==newParent) changes.push({label:'Joylashuvi',before:oldParent,after:newParent});
    }
    await hetkWriteUserNotices(recipients,{
        kind:'activity',action:'folder_'+action,
        title:`${actor.name} ${folder.name || 'papka'} — ${verbs[action] || 'o‘zgartirdi'}`,
        actorUid:actor.uid,actorName:actor.name,actorRole:actor.role,
        folderId,folderPath:getFolderPath(folderId) || folder.name || 'Papka',changes,
        createdAt:Date.now(),expiresAt:Date.now()+HETK_NOTICE_LIFETIME_MS
    });
}

async function hetkSafeNotifyElementActivity(action,tpId,before,after){
    try{await hetkNotifyElementActivity(action,tpId,before,after);}catch(error){console.warn('Bildirishnoma yuborilmadi:',error);}
}

async function hetkSafeNotifyFolderActivity(action,folderId,before,after){
    try{await hetkNotifyFolderActivity(action,folderId,before,after);}catch(error){console.warn('Papka bildirishnomasi yuborilmadi:',error);}
}

async function loadElementWorkZones(force){
    if(!force && Object.keys(elementWorkZonesCache).length) return elementWorkZonesCache;
    const snap=await database.ref('WorkZones').once('value');
    elementWorkZonesCache=snap.val() || {};
    Object.keys(elementWorkZonesCache).forEach(id => {
        if(elementWorkZonesCache[id]) elementWorkZonesCache[id].id=id;
    });
    return elementWorkZonesCache;
}

function hetkGetTPWorkZoneIds(tp){
    if(!tp) return [];
    const ids=[];
    if(tp.workZones) Object.keys(tp.workZones).forEach(id=>{if(tp.workZones[id]) ids.push(id);});
    if(tp.primaryWorkZoneId) ids.push(tp.primaryWorkZoneId);
    if(tp.workZoneId) ids.push(tp.workZoneId);
    return [...new Set(ids)];
}

function hetkWorkZoneName(id,tp){
    const zone=elementWorkZonesCache[id];
    if(zone && zone.name) return zone.name;
    if(tp && tp.workZoneNames && tp.workZoneNames[id]) return tp.workZoneNames[id];
    if(tp && (tp.primaryWorkZoneId===id || tp.workZoneId===id) && tp.workZoneName) return tp.workZoneName;
    return 'Noma’lum U/J';
}

function hetkGetTPWorkZoneNames(tp){
    const ids=hetkGetTPWorkZoneIds(tp);
    if(ids.length) return ids.map(id => hetkWorkZoneName(id,tp));
    if(tp && tp.responsiblePerson) return [tp.responsiblePerson]; // eski ma'lumotlar uchun fallback
    // v89: Excel orqali kiritilgan, hali U/J aniqlanmagan TP ochiq belgilansin.
    if(tp && tp.workZoneAssignmentStatus==='unassigned') return ['Ustalik joyi kiritilmagan'];
    return [];
}

function hetkCanManageElementWorkZones(){
    const me=hetkCurrentAccount();
    return !!(me && (me.role==='super_admin'||HETK_TERRITORIAL_MANAGER_ROLES.has(me.role)));
}

function hetkZoneAllowedForCurrentUser(zone){
    const me=hetkCurrentAccount();
    if(!me || !zone || zone.active===false) return false;
    if(me.rootAccess || me.role==='super_admin') return true;
    if(me.workZoneId && me.workZoneId===zone.id) return true;
    const roots=Object.keys(zone.folders || {}).filter(id => zone.folders[id]);
    if(!roots.length) return false;
    return roots.every(id => hetkCanAccessFolder(id));
}

function hetkSetWorkZoneIds(ids){
    if(!inputWorkZoneIds) return;
    inputWorkZoneIds.value=Array.from(new Set((ids || []).filter(Boolean))).join(',');
}

function hetkGetWorkZoneIdsFromForm(){
    if(!inputWorkZoneIds) return [];
    return String(inputWorkZoneIds.value || '').split(',').map(x=>x.trim()).filter(Boolean);
}

async function renderElementWorkZonePicker(selectedIds){
    if(!inputWorkZonePicker || !inputWorkZoneIds) return;
    await loadElementWorkZones(true);
    const me=hetkCurrentAccount();
    let selected=Array.from(new Set((selectedIds || []).filter(Boolean)));
    const existing=editingElementId && originalElementData ? hetkGetTPWorkZoneIds(originalElementData) : [];

    if(!me){
        hetkSetWorkZoneIds([]);
        inputWorkZonePicker.innerHTML='<div class="hetk-element-uj-warning">Foydalanuvchi aniqlanmadi.</div>';
        return;
    }

    if(!hetkCanManageElementWorkZones()){
        if(!me.workZoneId){
            hetkSetWorkZoneIds([]);
            inputWorkZonePicker.innerHTML='<div class="hetk-element-uj-warning">Profilingizga U/J biriktirilmagan. Administrator avval U/J biriktirishi kerak.</div>';
            return;
        }
        if(editingElementId && existing.length && !existing.includes(me.workZoneId)){
            hetkSetWorkZoneIds(existing);
            inputWorkZonePicker.innerHTML='<div class="hetk-element-uj-warning">Bu element boshqa U/J ga biriktirilgan. Siz U/J biriktirishini o‘zgartira olmaysiz.</div>';
            return;
        }
        // Master/elektromontyor tahrir qilganda admin biriktirgan qo'shimcha U/J larni saqlab qolamiz.
        selected=existing.length ? existing : [me.workZoneId];
        if(!selected.includes(me.workZoneId)) selected.unshift(me.workZoneId);
        hetkSetWorkZoneIds(selected);
        const ownName=(elementWorkZonesCache[me.workZoneId] && elementWorkZonesCache[me.workZoneId].name) || me.workZoneName || 'U/J';
        const extras=selected.filter(id=>id!==me.workZoneId).map(id=>hetkWorkZoneName(id,originalElementData));
        inputWorkZonePicker.innerHTML=`
          <div class="hetk-element-uj-locked"><i class="fas fa-lock"></i><span>${hetkEscapeHtml(ownName)}</span></div>
          ${extras.length ? `<div class="hetk-element-uj-help">Admin biriktirgan qo‘shimcha U/J: ${extras.map(hetkEscapeHtml).join(', ')}</div>` : ''}
          <div class="hetk-element-uj-help">Siz o‘z U/Jingizni o‘zgartira olmaysiz.</div>`;
        return;
    }

    const zones=Object.keys(elementWorkZonesCache)
        .map(id=>Object.assign({id},elementWorkZonesCache[id] || {}))
        .filter(z=>hetkZoneAllowedForCurrentUser(z))
        .sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')));
    if(!selected.length && editingElementId) selected=existing;
    hetkSetWorkZoneIds(selected);
    if(!zones.length){
        inputWorkZonePicker.innerHTML='<div class="hetk-element-uj-warning">Hali U/J yaratilmagan. Avval Profil → Hodimlar bo‘limida Master yaratib U/J yarating.</div>';
        return;
    }
    inputWorkZonePicker.innerHTML=`
      <div class="hetk-element-uj-title"><span>Bir yoki bir nechta U/J tanlash mumkin</span><span>${selected.length} ta</span></div>
      <div class="hetk-element-uj-list">
        ${zones.map(z=>`<label class="hetk-element-uj-option"><input type="checkbox" class="hetk-element-uj-check" value="${hetkEscapeHtml(z.id)}" ${selected.includes(z.id)?'checked':''}><span>${hetkEscapeHtml(z.name || 'Nomsiz U/J')}</span></label>`).join('')}
      </div>
      <div class="hetk-element-uj-help">Direktor va Bosh/Asosiy muhandis elementni boshqa U/J ga o‘tkazishi yoki bir nechta U/J ga biriktirishi mumkin.</div>`;
    inputWorkZonePicker.querySelectorAll('.hetk-element-uj-check').forEach(cb=>cb.addEventListener('change',()=>{
        const ids=Array.from(inputWorkZonePicker.querySelectorAll('.hetk-element-uj-check:checked')).map(x=>x.value);
        hetkSetWorkZoneIds(ids);
        const count=inputWorkZonePicker.querySelector('.hetk-element-uj-title span:last-child');
        if(count) count.textContent=ids.length+' ta';
    }));
}

function hetkAuditText(tp,prefix){
    const name=tp && tp[prefix+'ByName'];
    const role=tp && tp[prefix+'ByRole'];
    if(name && role) return name+' — '+role;
    if(name) return name;
    return (tp && tp[prefix+'By']) || '-';
}

function hetkShortPersonName(name){
    const clean=String(name || '').trim().replace(/\s+/g,' ');
    if(!clean) return '-';
    const parts=clean.split(' ');
    if(parts.length===1) return parts[0].length>14 ? parts[0].slice(0,13)+'…' : parts[0];
    const surname=parts[0];
    const first=parts[1] || '';
    const initial=first ? first.charAt(0).toUpperCase()+"'" : '';
    return (surname+' '+initial).trim();
}

// 8. Elementni Firebase Realtime Database'ga Saqlash va Tahrirlash (Many-to-Many tizimda)
if (elementMainForm) {
    elementMainForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const requiredPermission=editingElementId ? 'editElements' : 'createElements';
        if(!hetkHasPermission(requiredPermission)){
            return showToast(editingElementId
                ? "Siz elementni tahrirlay olmaysiz. Faqat izoh yozish mumkin."
                : "Siz element kirita olmaysiz. Faqat ko‘rish va izoh yozish mumkin.");
        }

if(isSaving){
return;
}
isSaving = true;
showSaveLoader(
10,
"Ma'lumotlar tekshirilmoqda..."
);
      
        const selectedFolders = document.getElementById('element-selected-folders').value;
        if (!selectedFolders){
hideSaveLoader();
isSaving = false;
return showToast(
"Kamida bitta fiderni (guruh) belgilang!"
);
}

        const folderIdsArray = selectedFolders.split(',').filter(Boolean);

        await loadElementWorkZones();
        let workZoneIdsArray = hetkGetWorkZoneIdsFromForm();
        const meForZone = hetkCurrentAccount();
        const existingWorkZoneIds = editingElementId && originalElementData ? hetkGetTPWorkZoneIds(originalElementData) : [];
        if(!hetkCanManageElementWorkZones()){
            if(!meForZone || !meForZone.workZoneId){
                hideSaveLoader();isSaving=false;
                return showToast("Profilingizga U/J biriktirilmagan!");
            }
            if(editingElementId && existingWorkZoneIds.length && !existingWorkZoneIds.includes(meForZone.workZoneId)){
                hideSaveLoader();isSaving=false;
                return showToast("Bu element boshqa U/J ga biriktirilgan. Siz U/J ni o‘zgartira olmaysiz!");
            }
            workZoneIdsArray = existingWorkZoneIds.length ? existingWorkZoneIds : [meForZone.workZoneId];
            if(!workZoneIdsArray.includes(meForZone.workZoneId)) workZoneIdsArray.unshift(meForZone.workZoneId);
        }
        workZoneIdsArray = Array.from(new Set(workZoneIdsArray.filter(id => elementWorkZonesCache[id])));
        if(!workZoneIdsArray.length){
            hideSaveLoader();isSaving=false;
            return showToast("Kamida bitta U/J biriktirish majburiy!");
        }
        const workZoneNamesArray = workZoneIdsArray.map(id => hetkWorkZoneName(id,originalElementData));
        const workZoneNamesText = workZoneNamesArray.join(", ");

uploadedTelegramImages=[];
if(selectedFiles.length > 10){
hideSaveLoader();
isSaving = false;
showToast(
"10 tadan ortiq rasm yuborib bo'lmaydi!"
);
return;
}
      
const primaryFolderId =
document.querySelector('input[name="primary-folder"]:checked')?.value
|| folderIdsArray[0];

const folderPath =
getFolderPath(primaryFolderId);

const dualText =
folderIdsArray.length > 1
? "\n🔀 Qo'shimcha ta'minot mavjud"
: "";
      
//const folderPath = selectedFolders;

      const createdDate =
formatDate(
originalElementData?.createdAt ||
Date.now()
);
const updatedDate =
formatDate(Date.now());
const auditActor = hetkAuditActor();
const updatedBy = auditActor.display;
      
      const tpTag =
inputElementName.value.replace(/\s+/g,'');

const primaryFolderPath =
getFolderPath(primaryFolderId);

const additionalFolderPaths =
folderIdsArray
.filter(id => id !== primaryFolderId)
.map(id => `📂 ${getFolderPath(id)}`)
.join('\n\n');

const folderSection =
additionalFolderPaths
? `📂 Asosiy ta'minot

${primaryFolderPath}

🔀 Qo'shimcha ta'minotlar

${additionalFolderPaths}`
: `📂 ${primaryFolderPath}`;
      
const caption =
`⚡ HETK Monitoring

📍 ${inputElementName.value}     ⚡ Quvvati: ${inputPowerSelect.value === "other"
? inputCustomPower.value
: inputPowerSelect.value} kVA

${inputBalanceToggle.checked ? '🔴 XUSUSIY' : '🔵 ETK'}

${folderSection}

📍 Manzil:
${inputElementAddress.value || "-"}

📌 Kenglik (Latitude): ${inputLatitude.value}

📌 Uzunlik (Longitude): ${inputLongitude.value}

🚗 Navigatsiya:
https://maps.google.com/?q=${inputLatitude.value},${inputLongitude.value}

🕒 Yaratilgan:
${createdDate}

✏️ Oxirgi tahrir:
${updatedDate}

👤 Tahrirlagan:
${updatedBy}

🛠 Biriktirilgan U/J:
${workZoneNamesText || "-"}

${inputBalanceMeterSerial && inputBalanceMeterSerial.value.trim() ? `⚖️ Balans hisoblagichi: ${inputBalanceMeterSerial.value.trim()}\n` : ""}${inputConcentratorSerial && inputConcentratorSerial.value.trim() ? `📡 Konsentrator: ${inputConcentratorSerial.value.trim()}\n` : ""}

${inputBalanceToggle.checked ? `

🏢 Korxona:
${inputOwnerFirm.value || "-"}

👤 Korxona vakili:
${inputOwnerName.value || "-"}

☎️ Korxona telefoni:
${inputOwnerPhone.value || "-"}

🔢 Hisoblagich:
${inputMeterNumber.value || "-"}
` : ""}

🔎 Qidiruv teglari

#${tpTag}
#${inputBalanceToggle.checked ? 'XUSUSIY' : 'ETK'}`;
      
let albumMessageIds = [];
let mainTelegramMessageId = null;      
const media = [];
//return;
for(const file of selectedFiles){
const formData = new FormData();
formData.append("photo", file);
const sendResponse = await telegramWorkerFetch("sendPhoto", "archive",
{
method:"POST",
body:formData
}
);
const sendResult =
await sendResponse.json();
if(!sendResult.ok){
hideSaveLoader();
isSaving = false;
showToast("Telegramga rasm yuborishda xatolik!");
return;
}
const photoArray =
sendResult.result.photo;
const fileId =
photoArray[photoArray.length-1].file_id;
const messageId =
sendResult.result.message_id;
  
media.push({
type:"photo",
media:fileId
});
const imageUrl =
await getTelegramFileUrl(fileId);
  
uploadedTelegramImages.push({
fileId:fileId,
messageId:messageId,
url:imageUrl
});
}
   
     if(media.length && !editingElementId) {
media[0].caption = caption
const albumResponse = await telegramWorkerFetch("sendMediaGroup", "archive",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({media: media})
}
);
const albumResult =
await albumResponse.json();

 albumMessageIds =
albumResult.result
? albumResult.result.map(x => x.message_id)
: albumResult.map(x => x.message_id);
  archiveAlbumMessageIds = albumMessageIds;
console.log(albumResult);
console.log("ALBUM OK");
}
       for(const img of uploadedTelegramImages){
if(img.messageId){
try{
await telegramWorkerFetch("deleteMessage", "archive",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({message_id: img.messageId})
}
);
}catch(err){
console.error(
"Delete temp photo error:",
err
);
}
}
}


let mainImage = null;
const allImages = [
...existingImages,
...uploadedTelegramImages
];
const maintenanceData = hetkMaintenanceDataForSave();

let tpPageLink = "";

const mainCaption =
`⚡️ HETK Monitoring
📍 ${inputElementName.value}   ⚡ Quvvati: ${inputPowerSelect.value === "other"
? inputCustomPower.value
: inputPowerSelect.value} kVA
                                           
${inputBalanceToggle.checked ? '🔴 XUSUSIY' : '🔵 ETK'}
📂 ${folderPath}${dualText}
🛠 U/J: ${workZoneNamesText || "-"}
${inputBalanceMeterSerial && inputBalanceMeterSerial.value.trim() ? `⚖️ Balans hisoblagichi: ${inputBalanceMeterSerial.value.trim()}\n` : ""}${inputConcentratorSerial && inputConcentratorSerial.value.trim() ? `📡 Konsentrator: ${inputConcentratorSerial.value.trim()}\n` : ""}
📍 Manzil:
${inputElementAddress.value || "-"}
🚗 Navigatsiya:
https://maps.google.com/?q=${inputLatitude.value},${inputLongitude.value}
🕒 Yaratilgan:
${createdDate}
✏️ Oxirgi tahrir:
${updatedDate}
👤 Tahrirlagan shaxs:
${updatedBy}
🔎 Qidiruv teglari

#${tpTag}
#${inputBalanceToggle.checked ? 'XUSUSIY' : 'ETK'}

📖 Qo'shimcha ma'lumot mavjud`;
      
 mainImage = allImages[mainImageIndex];
if(
mainImage &&
mainImage.fileId &&
!editingElementId
){

const mainResponse = await telegramWorkerFetch("sendPhoto", "main",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
photo: mainImage.fileId,
caption: mainCaption
})
}
);

const mainResult = await mainResponse.json();
if(mainResult.ok){
mainTelegramMessageId =
mainResult.result.message_id;
console.log("MAIN POST OK");
}else{
console.error(mainResult);
}
}

    
        // Saqlanadigan obyekt strukturasi
        const elementData = {
            name: inputElementName.value,
            lat: inputLatitude.value,
            lng: inputLongitude.value,
            address: inputElementAddress.value,
 
power:
inputPowerSelect.value === "" ? null :
inputPowerSelect.value === "other"
? Number(inputCustomPower.value)
: Number(inputPowerSelect.value),
          
           // Endi shaxs emas, doimiy U/J ga bog'lanadi
           workZones: workZoneIdsArray.reduce((acc,id)=>{acc[id]=true;return acc;},{}),
           primaryWorkZoneId: workZoneIdsArray[0],
           workZoneId: workZoneIdsArray[0],
           workZoneName: workZoneNamesArray[0] || "",
           workZoneNames: workZoneIdsArray.reduce((acc,id)=>{acc[id]=hetkWorkZoneName(id,originalElementData);return acc;},{}),
           responsiblePerson: null,
           responsiblePhone: null,

          status:
document.querySelector(
'input[name="input-status"]:checked'
)?.value || "excellent",
          
            note: inputElementNote.value,
            balanceMeterSerial: inputBalanceMeterSerial
                ? inputBalanceMeterSerial.value.trim()
                : (originalElementData?.balanceMeterSerial || ""),
            concentratorSerial: inputConcentratorSerial
                ? inputConcentratorSerial.value.trim()
                : (originalElementData?.concentratorSerial || ""),
            commissionedDate: maintenanceData.commissionedDate,
            maintenanceHistory: maintenanceData.maintenanceHistory,
          mahallaLinks: selectedMahallas,
          primaryMahalla:
selectedMahallas.find(x => x.isPrimary)?.name || "",
          images: [...existingImages, ...uploadedTelegramImages],
          mainImageIndex: mainImageIndex,
          
  telegramMainMessageId:
mainTelegramMessageId ||
originalElementData?.telegramMainMessageId,

telegramArchiveMessageIds:
albumMessageIds.length
? albumMessageIds
: originalElementData?.telegramArchiveMessageIds,
          
            isPrivate: inputBalanceToggle.checked,
          
            // Many-to-Many: fiderlarni obyekt ichida saqlash (qidirish oson bo'lishi uchun)
           folders: folderIdsArray.reduce((acc, id) => ({ ...acc, [id]: true }), {}),

primaryFolderId:
document.querySelector('input[name="primary-folder"]:checked')?.value
|| folderIdsArray[0],

// Eski kodlar buzilmasligi uchun birinchi fiderni standart folderId ga ham yozib qo'yamiz
folderId: folderIdsArray[0],
            
            // Xususiy fieldlar agar o'chiq bo'lsa bo'sh ketadi
            ownerFirm: inputBalanceToggle.checked ? inputOwnerFirm.value : "",
            ownerName: inputBalanceToggle.checked ? inputOwnerName.value : "",
            ownerPhone: inputBalanceToggle.checked ? inputOwnerPhone.value : "",
            meterNumber: inputBalanceToggle.checked ? inputMeterNumber.value : "",
       
          createdAt:
originalElementData?.createdAt ||
Date.now(),
          createdBy: originalElementData?.createdBy || auditActor.display,
          createdByUid: originalElementData?.createdByUid || auditActor.uid,
          createdByName: originalElementData?.createdByName || auditActor.name,
          createdByRole: originalElementData?.createdByRole || auditActor.role,
          updatedAt: Date.now(),
          updatedBy: updatedBy,
          updatedByUid: auditActor.uid,
          updatedByName: auditActor.name,
          updatedByRole: auditActor.role,
        };

      
let needTelegramRepost = false;
     if(editingElementId && originalElementData){ 
if(
originalElementData.name !== elementData.name ||
originalElementData.address !== elementData.address ||
originalElementData.lat !== elementData.lat ||
originalElementData.lng !== elementData.lng ||
originalElementData.phone !== elementData.phone ||
originalElementData.folderId !== elementData.folderId ||
originalElementData.mainImageIndex !== elementData.mainImageIndex ||

originalElementData.isPrivate !== elementData.isPrivate ||

JSON.stringify(hetkGetTPWorkZoneIds(originalElementData).slice().sort()) !== JSON.stringify(workZoneIdsArray.slice().sort()) ||

originalElementData.ownerFirm !== elementData.ownerFirm ||
originalElementData.ownerName !== elementData.ownerName ||
originalElementData.ownerPhone !== elementData.ownerPhone ||
originalElementData.meterNumber !== elementData.meterNumber ||
originalElementData.balanceMeterSerial !== elementData.balanceMeterSerial ||
originalElementData.concentratorSerial !== elementData.concentratorSerial ||

originalElementData.note !== elementData.note
){
needTelegramRepost = true;
}

}

let needArchiveCaptionEdit = false;
if(editingElementId && originalElementData){
if(
originalElementData.name !== elementData.name ||
originalElementData.address !== elementData.address ||
originalElementData.phone !== elementData.phone ||
originalElementData.power !== elementData.power ||
originalElementData.note !== elementData.note ||
originalElementData.power !== elementData.power ||
originalElementData.folderId !== elementData.folderId ||
originalElementData.lat !== elementData.lat ||
originalElementData.lng !== elementData.lng ||

originalElementData.isPrivate !== elementData.isPrivate ||

JSON.stringify(hetkGetTPWorkZoneIds(originalElementData).slice().sort()) !== JSON.stringify(workZoneIdsArray.slice().sort()) ||

originalElementData.ownerFirm !== elementData.ownerFirm ||
originalElementData.ownerName !== elementData.ownerName ||
originalElementData.ownerPhone !== elementData.ownerPhone ||
originalElementData.meterNumber !== elementData.meterNumber ||
originalElementData.balanceMeterSerial !== elementData.balanceMeterSerial ||
originalElementData.concentratorSerial !== elementData.concentratorSerial
){
needArchiveCaptionEdit = true;
}
}      
let needArchiveRebuild = false;
if(
editingElementId &&
originalElementData &&
(
selectedFiles.length > 0 ||
existingImages.length !== (originalElementData.images || []).length
)
){
needArchiveRebuild = true;
}
         
       if (!editingElementId) {
          
    // Yangi element yaratish holati
    elementData.createdAt = Date.now();
   const newRef =
database.ref('TPs').push();
const tpId = newRef.key;
       elementData.tpId = tpId;
         
try {
    if(window.HETKData) await window.HETKData.saveTP(tpId,elementData,null);
    else await newRef.set(elementData);
    await hetkSafeNotifyElementActivity('create',tpId,null,elementData);
    showSaveLoader(100,"Yakunlanmoqda...");
    setTimeout(()=>{
        hideSaveLoader();
        isSaving = false;
        showToast("Yangi element muvaffaqiyatli saqlandi!");
        elementManagePanel.classList.add('hidden');
        resetToUserLocation();

        if(document.getElementById('tab-items').classList.contains('active')){
            loadFilteredPoints();
        }
    },500);
} catch (firebaseSaveError) {
    console.error('FIREBASE CREATE ERROR:', firebaseSaveError);
    hideSaveLoader();
    isSaving = false;
    showToast('Firebase saqlash xatosi: ' + (firebaseSaveError.message || firebaseSaveError.code || 'Noma’lum xato'));
}
} else {
         
   // Mavjud elementni yangilash holati
 /* if(
    needTelegramRepost &&
    originalElementData &&
    originalElementData.telegramArchiveMessageIds
){
    await deleteTelegramMessages(
        originalElementData.telegramArchiveMessageIds
    );
} */

         
console.log(elementData);

if(
needArchiveCaptionEdit &&
originalElementData?.telegramArchiveMessageIds?.length
){
try{
const editResponse = await telegramWorkerFetch("editMessageCaption", "archive",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
message_id:
originalElementData.telegramArchiveMessageIds[0],
caption: caption
})
}
);
const editResult =
await editResponse.json();
console.log(
"ARCHIVE EDIT RESULT:",
editResult
);
}catch(err){
console.error(
"ARCHIVE EDIT ERROR:",
err
);
}
}

if(
needArchiveCaptionEdit &&
originalElementData?.telegramMainMessageId
){
try{
const mainEditResponse = await telegramWorkerFetch("editMessageCaption", "main",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
message_id:
originalElementData.telegramMainMessageId,
caption: mainCaption
})
}
);
const mainEditResult =
await mainEditResponse.json();
console.log(
"MAIN EDIT RESULT:",
mainEditResult
);
}catch(err){
console.error(
"MAIN EDIT ERROR:",
err
);
}
}

if(
needTelegramRepost &&
originalElementData?.telegramMainMessageId
){
const mainImage =
elementData.images[
elementData.mainImageIndex
];
if(mainImage?.fileId){
try{
const mediaResponse = await telegramWorkerFetch("editMessageMedia", "main",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
message_id:
originalElementData.telegramMainMessageId,
media:{
type:"photo",
media: mainImage.fileId,
caption: mainCaption
}
})
}
);
const mediaResult =
await mediaResponse.json();
console.log(
"MAIN MEDIA RESULT:",
mediaResult
);
}catch(err){
console.error(
"MAIN MEDIA ERROR:",
err
);
}
}
}
         
         if(
needArchiveRebuild &&
originalElementData?.telegramArchiveMessageIds?.length
){
await deleteTelegramMessages(
originalElementData.telegramArchiveMessageIds
);

           const archiveMedia = [];
for(const img of elementData.images){
if(img.fileId){
archiveMedia.push({
type:"photo",
media:img.fileId
});
}
}
if(archiveMedia.length){
archiveMedia[0].caption = caption;
const rebuildResponse = await telegramWorkerFetch("sendMediaGroup", "archive",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({media: archiveMedia})
}
);
const rebuildResult =
await rebuildResponse.json();
  elementData.telegramArchiveMessageIds =
rebuildResult.result.map(
x => x.message_id
);
console.log(
"ARCHIVE REBUILD RESULT:",
rebuildResult
);
}

}
         
    try {
        const updatedElementId=editingElementId;
        const beforeUpdate=JSON.parse(JSON.stringify(originalElementData || {}));
        if(window.HETKData) await window.HETKData.saveTP(updatedElementId,elementData,beforeUpdate);
        else await database.ref('TPs/' + updatedElementId).update(elementData);
        await hetkSafeNotifyElementActivity('edit',updatedElementId,beforeUpdate,elementData);
        showSaveLoader(100,"Yakunlanmoqda...");
        setTimeout(()=>{
            hideSaveLoader();
            isSaving = false;
            showToast("Element ma'lumotlari yangilandi!");
            console.log("UPDATE OK");

            elementManagePanel.classList.add('hidden');
            editingElementId = null;

            if(document.getElementById('tab-items').classList.contains('active')){
                loadFilteredPoints();
            }
        },500);
    } catch (firebaseSaveError) {
        console.error('FIREBASE UPDATE ERROR:', firebaseSaveError);
        hideSaveLoader();
        isSaving = false;
        showToast('Firebase saqlash xatosi: ' + (firebaseSaveError.message || firebaseSaveError.code || 'Noma’lum xato'));
    }

}
    });
}


async function hetkRequestElementDeletion(tpId,tp){
    if(!tpId || !tp) throw new Error('Element topilmadi.');
    if(tp.deletionPending) throw new Error('Bu element uchun o‘chirish so‘rovi avval yuborilgan.');
    const actor=hetkAuditActor();
    const approverResult=await hetkDeletionApprovers(tp,actor.uid);
    const approverUids=approverResult.uids;
    if(!approverUids.length) throw new Error('Biriktirilgan U/J uchun faol Master yoki hudud Bosh muhandisi topilmadi.');
    const now=Date.now();
    const dueAt=hetkAddBusinessDays(now,3);
    const requestId=database.ref('ElementDeletionRequests').push().key;
    const noticeId=database.ref('UserNotifications').push().key;
    const approvers={};approverUids.forEach(uid=>approvers[uid]=true);
    const request={
        id:requestId,tpId,elementName:tp.name || 'Element',elementSnapshot:JSON.parse(JSON.stringify(tp)),
        requesterUid:actor.uid,requesterName:actor.name,requesterRole:actor.role,
        approvers,approverMode:approverResult.mode,noticeId,status:'pending',createdAt:now,dueAt,
        expiresAt:now+HETK_NOTICE_LIFETIME_MS
    };
    const updates={};
    updates[`ElementDeletionRequests/${requestId}`]=request;
    updates[`TPs/${tpId}/deletionPending`]=true;
    updates[`TPs/${tpId}/deletionRequestId`]=requestId;
    updates[`TPs/${tpId}/deletionRequestedAt`]=now;
    updates[`TPs/${tpId}/deletionDueAt`]=dueAt;
    updates[`TPs/${tpId}/deletionRequestedBy`]=actor.uid;
    updates[`TPs/${tpId}/deletionRequestedByName`]=actor.name;
    const folderPath=hetkElementFolderIds(tp).map(id=>getFolderPath(id)).filter(Boolean).join('; ');
    approverUids.forEach(uid=>{
        updates[`UserNotifications/${uid}/${noticeId}`]={
            id:noticeId,kind:'approval',action:'deletion_request',requestId,status:'pending',read:false,
            title:`${actor.name} ${tp.name || 'element'}ni o‘chirishni so‘radi`,
            actorUid:actor.uid,actorName:actor.name,actorRole:actor.role,
            elementId:tpId,elementName:tp.name || 'Element',folderPath:folderPath || 'Papka biriktirilmagan',
            workZoneName:hetkGetTPWorkZoneNames(tp).join(', ') || 'U/J biriktirilmagan',
            createdAt:now,dueAt,expiresAt:now+HETK_NOTICE_LIFETIME_MS
        };
    });
    await database.ref().update(updates);
    await hetkSafeSendPush(approverUids,'approvals',{
        kind:'approval',action:'deletion_request',requestId,
        title:`${actor.name} ${tp.name || 'element'}ni o‘chirishni so‘radi`,
        elementId:tpId,folderPath:folderPath || 'Papka biriktirilmagan'
    });
    elementManagePanel.classList.add('hidden');
    editingElementId=null;
    originalElementData=null;
    if(typeof loadFilteredPoints==='function') loadFilteredPoints();
    if(typeof refreshSearchResults==='function') refreshSearchResults();
    const treeRoot=document.getElementById('tree-root');
    if(treeRoot) renderTree('root',treeRoot);
    return approverResult;
}

function hetkDeletedCaption(tpId,tp,request,actor){
    const folders=hetkElementFolderIds(tp).map(id=>getFolderPath(id)).filter(Boolean).join('\n📂 ');
    const actionRows=request.directDelete
        ? `🗑 O‘chirgan: ${actor.name || '-'}\n🕒 O‘chirilgan: ${new Date().toLocaleString('uz-UZ')}`
        : `🗑 So‘ragan: ${request.requesterName || '-'}\n✅ Tasdiqlagan: ${actor.name || '-'}\n🕒 Tasdiqlangan: ${new Date().toLocaleString('uz-UZ')}`;
    return `❌ ELEMENT O‘CHIRILDI

📍 ${tp.name || '-'}    ⚡ Quvvati: ${tp.power || '-'} kVA
${tp.isPrivate ? '🔴 XUSUSIY' : '🔵 ETK'}
📂 ${folders || '-'}
🛠 U/J: ${hetkGetTPWorkZoneNames(tp).join(', ') || '-'}
📍 Manzil: ${tp.address || '-'}
📌 Koordinata: ${tp.lat || '-'}, ${tp.lng || '-'}
📝 Izoh: ${tp.note || '-'}

${actionRows}
🆔 Element ID: ${tpId}`;
}

async function hetkSendDeletedElementToTelegram(tpId,tp,request,actor){
    const deletedCaption=hetkDeletedCaption(tpId,tp,request,actor);
    const deletedMedia=(Array.isArray(tp.images) ? tp.images : []).filter(img=>img && img.fileId).map(img=>({type:'photo',media:img.fileId}));
    if(deletedMedia.length){
        deletedMedia[0].caption=deletedCaption.slice(0,1024);
        await telegramWorkerFetch('sendMediaGroup','deleted',{
            method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({media:deletedMedia})
        });
    }else{
        await telegramWorkerFetch('sendMessage','deleted',{
            method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:deletedCaption})
        });
    }
    if(tp.telegramMainMessageId){
        await telegramWorkerFetch('deleteMessage','main',{
            method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message_id:tp.telegramMainMessageId})
        });
    }
    if(tp.telegramArchiveMessageIds && tp.telegramArchiveMessageIds.length) await deleteTelegramMessages(tp.telegramArchiveMessageIds);
}

// v79: Actual TP/KTP deletion remains exclusively in Boshqaruv paneli.
// Attach a U/J Master's completion notice to the SAME atomic Firebase deletion
// update. Includes the current Master when the Master performed the deletion.
async function hetkAppendUJMasterDeletionNotice(tpId,tp,actor,updates,now){
    const zones=hetkGetTPWorkZoneIds(tp);
    if(!zones.length) return {uids:[],payload:null};
    await loadElementWorkZones(true);
    const uids=Array.from(new Set(zones.map(zoneId=>elementWorkZonesCache[zoneId]?.currentMasterUid).filter(Boolean)));
    if(!uids.length) return {uids:[],payload:null};
    const id=database.ref('UserNotifications').push().key;
    const payload={id,kind:'activity',action:'element_deleted',read:false,
        title:`${actor.name || 'Mas’ul xodim'} ${tp.name || 'element'}ni o‘chirdi`,
        actorUid:actor.uid||'',actorName:actor.name||'',actorRole:actor.role||'',
        elementId:tpId,elementName:tp.name||'Element',
        workZoneName:hetkGetTPWorkZoneNames(tp).join(', ')||'',
        createdAt:now,expiresAt:now+HETK_NOTICE_LIFETIME_MS};
    uids.forEach(uid=>{updates[`UserNotifications/${uid}/${id}`]=payload;});
    return {uids,payload};
}

async function hetkDeleteElementImmediately(tpId,tp){
    if(!tpId || !tp) throw new Error('Element topilmadi.');
    if(tp.deletionPending) throw new Error('Bu elementda faol o‘chirish so‘rovi bor. Uni Bildirishnomalar bo‘limidan tasdiqlang yoki bekor qiling.');
    const me=hetkCurrentAccount();
    const actor=hetkAuditActor();
    if(!me) throw new Error('Foydalanuvchi topilmadi.');
    if(me.role==='master' && !hetkMasterOwnsElement(tp,me)) throw new Error('Master faqat o‘z U/J hududidagi elementni o‘chira oladi.');
    if(!['master','super_admin'].includes(me.role)) throw new Error('Bu elementni darhol o‘chirishga ruxsat yo‘q.');
    const request={requesterUid:actor.uid,requesterName:actor.name,requesterRole:actor.role,directDelete:true};
    const now=Date.now();
    const updates={};
    updates[`DeletedTPs/${tpId}`]=Object.assign({},tp,{
        deletedAt:now,deletedBy:actor.uid,deletedByName:actor.name,
        approvedBy:actor.uid,approvedByName:actor.name,expiresAt:now+HETK_NOTICE_LIFETIME_MS
    });
    updates[`TPComments/${tpId}`]=null;
    const masterNotice=await hetkAppendUJMasterDeletionNotice(tpId,tp,actor,updates,now);
    if(window.HETKData)await window.HETKData.removeTP(tpId,tp,updates);
    else{updates[`TPs/${tpId}`]=null;await database.ref().update(updates);}
    if(masterNotice.uids.length)await hetkSafeSendPush(masterNotice.uids,'notifications',masterNotice.payload);
    let telegramSent=true;
    try{await hetkSendDeletedElementToTelegram(tpId,tp,request,actor);}
    catch(error){telegramSent=false;console.warn('Element o‘chirildi, lekin Telegram e’loni yuborilmadi:',error);}
    let chiefNotified=0;
    if(me.role==='master'){
        try{chiefNotified=await hetkNotifyChiefEngineerDeletion(tpId,tp,actor,'deleted');}
        catch(error){console.warn('Bosh muhandisga o‘chirish bildirishnomasi yuborilmadi:',error);}
    }
    elementManagePanel.classList.add('hidden');
    editingElementId=null;
    originalElementData=null;
    if(typeof loadFilteredPoints==='function') loadFilteredPoints();
    if(typeof refreshSearchResults==='function') refreshSearchResults();
    const treeRoot=document.getElementById('tree-root');
    if(treeRoot) renderTree('root',treeRoot);
    return {chiefNotified,telegramSent};
}

async function hetkFinalizeApprovedElementDeletion(requestId,request){
    const actor=hetkAuditActor();
    if(!(request.approvers && request.approvers[actor.uid]) && actor.roleCode!=='super_admin') throw new Error('Bu so‘rovni tasdiqlashga ruxsatingiz yo‘q.');
    if(Number(request.dueAt||0)<Date.now()) throw new Error('Tasdiqlash muddati tugagan. Element o‘chirilmaydi.');
    const statusRef=database.ref(`ElementDeletionRequests/${requestId}/status`);
    // Firebase tranzaksiyasi birinchi chaqiriqda kesh hali yuklanmagan bo‘lsa `null`
    // berishi mumkin. So‘rov yuqorida `pending` deb tekshirilgan, shuning uchun shu
    // dastlabki `null` ham serverdagi haqiqiy qiymat bilan qayta solishtiriladi.
    const lock=await statusRef.transaction(status=>(status===null || status==='pending') ? 'processing' : undefined,undefined,false);
    if(!lock.committed || lock.snapshot.val()!=='processing') throw new Error('Bu so‘rov avval ko‘rib chiqilgan.');
    try{
        await database.ref(`ElementDeletionRequests/${requestId}`).update({processingAt:Date.now(),processingBy:actor.uid});
        const tpSnap=await database.ref(`TPs/${request.tpId}`).once('value');
        const tp=tpSnap.val();
        if(!tp) throw new Error('Element bazadan topilmadi.');
        const now=Date.now();
        const updates={};
        updates[`DeletedTPs/${request.tpId}`]=Object.assign({},tp,{
            deletedAt:now,deletedBy:request.requesterUid || '',deletedByName:request.requesterName || '',
            approvedBy:actor.uid,approvedByName:actor.name,expiresAt:now+HETK_NOTICE_LIFETIME_MS
        });
        updates[`TPComments/${request.tpId}`]=null;
        const masterNotice=await hetkAppendUJMasterDeletionNotice(request.tpId,tp,actor,updates,now);
        updates[`ElementDeletionRequests/${requestId}/status`]='approved';
        updates[`ElementDeletionRequests/${requestId}/resolvedAt`]=now;
        updates[`ElementDeletionRequests/${requestId}/resolvedBy`]=actor.uid;
        updates[`ElementDeletionRequests/${requestId}/resolvedByName`]=actor.name;
        Object.keys(request.approvers || {}).forEach(uid=>{
            updates[`UserNotifications/${uid}/${request.noticeId}/status`]='approved';
            updates[`UserNotifications/${uid}/${request.noticeId}/read`]=true;
        });
        let requesterNotice=null;
        if(request.requesterUid){
            const resultId=database.ref('UserNotifications').push().key;
            requesterNotice={
                id:resultId,kind:'activity',action:'deletion_approved',read:false,
                title:`${actor.name} ${tp.name || 'element'}ni o‘chirishni tasdiqladi`,
                actorUid:actor.uid,actorName:actor.name,actorRole:actor.role,
                elementId:request.tpId,elementName:tp.name || 'Element',createdAt:now,expiresAt:now+HETK_NOTICE_LIFETIME_MS
            };
            updates[`UserNotifications/${request.requesterUid}/${resultId}`]=requesterNotice;
        }
        if(window.HETKData)await window.HETKData.removeTP(request.tpId,tp,updates);
        else{updates[`TPs/${request.tpId}`]=null;await database.ref().update(updates);}
        if(masterNotice.uids.length)await hetkSafeSendPush(masterNotice.uids,'notifications',masterNotice.payload);
        try{await hetkSendDeletedElementToTelegram(request.tpId,tp,request,actor);}
        catch(telegramError){console.warn('Element o‘chirildi, lekin Telegram e’loni yuborilmadi:',telegramError);}
        if(request.requesterUid && requesterNotice) await hetkSafeSendPush([request.requesterUid],'notifications',requesterNotice);
        if(actor.roleCode==='master'){
            try{await hetkNotifyChiefEngineerDeletion(request.tpId,tp,actor,'approved');}
            catch(noticeError){console.warn('Bosh muhandisga tasdiq bildirishnomasi yuborilmadi:',noticeError);}
        }
        showToast('Element o‘chirildi. Tasdiq saqlandi.');
    }catch(error){
        await database.ref(`ElementDeletionRequests/${requestId}`).update({status:'pending',processingAt:null,processingBy:null});
        throw error;
    }
}

async function hetkRejectElementDeletion(requestId,request,status){
    const actor=hetkAuditActor();
    const resultStatus=status || 'rejected';
    if(resultStatus==='rejected' && !(request.approvers && request.approvers[actor.uid]) && actor.roleCode!=='super_admin') throw new Error('Bu so‘rovni bekor qilishga ruxsatingiz yo‘q.');
    const tpSnap=await database.ref(`TPs/${request.tpId}`).once('value');
    const tp=tpSnap.val() || request.elementSnapshot || {};
    const now=Date.now();
    const updates={};
    if(tp.deletionRequestId===requestId){
        ['deletionPending','deletionRequestId','deletionRequestedAt','deletionDueAt','deletionRequestedBy','deletionRequestedByName'].forEach(key=>updates[`TPs/${request.tpId}/${key}`]=null);
    }
    updates[`ElementDeletionRequests/${requestId}/status`]=resultStatus;
    updates[`ElementDeletionRequests/${requestId}/resolvedAt`]=now;
    updates[`ElementDeletionRequests/${requestId}/resolvedBy`]=actor.uid || 'system';
    updates[`ElementDeletionRequests/${requestId}/resolvedByName`]=resultStatus==='expired' ? 'Muddat tugadi' : actor.name;
    Object.keys(request.approvers || {}).forEach(uid=>{
        updates[`UserNotifications/${uid}/${request.noticeId}/status`]=resultStatus;
        updates[`UserNotifications/${uid}/${request.noticeId}/read`]=true;
    });
    let requesterNotice=null;
    if(request.requesterUid){
        const resultId=database.ref('UserNotifications').push().key;
        requesterNotice={
            id:resultId,kind:'activity',action:'deletion_'+resultStatus,read:false,
            title:resultStatus==='expired'
                ? `${tp.name || 'Element'}ni o‘chirish so‘rovi 3 ish kunida tasdiqlanmadi`
                : `${actor.name} ${tp.name || 'element'}ni o‘chirishni bekor qildi`,
            actorUid:actor.uid || '',actorName:actor.name || 'Tizim',actorRole:actor.role || '',
            elementId:request.tpId,elementName:tp.name || 'Element',createdAt:now,expiresAt:now+HETK_NOTICE_LIFETIME_MS
        };
        updates[`UserNotifications/${request.requesterUid}/${resultId}`]=requesterNotice;
    }
    await database.ref().update(updates);
    if(request.requesterUid && requesterNotice) await hetkSafeSendPush([request.requesterUid],'notifications',requesterNotice);
    if(resultStatus==='rejected') showToast('O‘chirish bekor qilindi. Element saqlandi.');
}

async function hetkResolveDeletionRequest(requestId,action){
    const snap=await database.ref(`ElementDeletionRequests/${requestId}`).once('value');
    const request=snap.val();
    if(!request || request.status!=='pending') throw new Error('Bu so‘rov faol emas.');
    if(action==='approve') await hetkFinalizeApprovedElementDeletion(requestId,request);
    else await hetkRejectElementDeletion(requestId,request,'rejected');
    if(typeof loadFilteredPoints==='function') loadFilteredPoints();
    if(typeof refreshSearchResults==='function') refreshSearchResults();
    const treeRoot=document.getElementById('tree-root');if(treeRoot) renderTree('root',treeRoot);
}

async function hetkCleanupDeletionRequests(){
    try{
        const now=Date.now();
        const requestsSnap=await database.ref('ElementDeletionRequests').once('value');
        const requests=requestsSnap.val() || {};
        for(const requestId of Object.keys(requests)){
            const request=requests[requestId] || {};
            if(request.status==='processing' && Number(request.processingAt||0)>0 && Number(request.processingAt)<now-10*60*1000){
                await database.ref(`ElementDeletionRequests/${requestId}`).update({status:'pending',processingAt:null,processingBy:null});
                request.status='pending';
            }
            if(request.status==='pending' && Number(request.dueAt||0)>0 && Number(request.dueAt)<now){
                await hetkRejectElementDeletion(requestId,request,'expired');
            }else if(request.status!=='pending' && request.status!=='processing' && Number(request.resolvedAt||request.createdAt||0)<now-HETK_NOTICE_LIFETIME_MS){
                await database.ref(`ElementDeletionRequests/${requestId}`).remove();
            }
        }
        const deletedSnap=await database.ref('DeletedTPs').once('value');
        const deleted=deletedSnap.val() || {};
        const oldUpdates={};
        Object.keys(deleted).forEach(tpId=>{
            if(Number((deleted[tpId]||{}).expiresAt||0)>0 && Number(deleted[tpId].expiresAt)<now) oldUpdates[`DeletedTPs/${tpId}`]=null;
        });
        if(Object.keys(oldUpdates).length) await database.ref().update(oldUpdates);
    }catch(error){console.warn('Eski o‘chirish so‘rovlari tozalanmadi:',error);}
}

window.HETKElementActions={resolveDeletionRequest:hetkResolveDeletionRequest};

// Elementni o'chirish tugmasi mantiqi
if (deleteElementBtn) {
    deleteElementBtn.addEventListener('click', async function() {
       if(!hetkHasPermission('deleteElements')) return showToast("Siz elementni o‘chira olmaysiz. Faqat izoh yozish mumkin.");
       if(editingElementId && originalElementData){
           try{
               const me=hetkCurrentAccount();
               const zoneIds=hetkGetTPWorkZoneIds(originalElementData);
               if(me && me.role==='master'){
                   if(!hetkMasterOwnsElement(originalElementData,me)) return showToast("Master faqat o‘z U/J hududidagi elementni o‘chira oladi.");
                   if(originalElementData.deletionPending) return showToast("Bu elementda o‘chirish so‘rovi bor. Uni Bildirishnomalar bo‘limidan tasdiqlang yoki bekor qiling.");
                   if(!confirm("Element darhol o‘chiriladi va hudud Bosh muhandisiga bildirishnoma yuboriladi.\n\nElement o‘chirilsinmi?")) return;
                   const directResult=await hetkDeleteElementImmediately(editingElementId,originalElementData);
                   showToast(directResult.chiefNotified
                       ? "Element o‘chirildi. Bosh muhandisga bildirishnoma yuborildi."
                       : "Element o‘chirildi.");
                   return;
               }
               if(me && me.role==='super_admin' && !zoneIds.length){
                   if(!confirm("Elementga U/J biriktirilmagan. Element darhol o‘chiriladi.\n\nDavom etilsinmi?")) return;
                   await hetkDeleteElementImmediately(editingElementId,originalElementData);
                   showToast("U/J biriktirilmagan element o‘chirildi.");
                   return;
               }
               if(!confirm("Element darhol o‘chmaydi. Biriktirilgan U/J Masteriga tasdiqlash uchun yuboriladi va 3 ish kuni kutiladi.\n\nO‘chirish so‘rovi yuborilsinmi?")) return;
               const approverResult=await hetkRequestElementDeletion(editingElementId,originalElementData);
               showToast(approverResult.mode==='master'
                   ? "O‘chirish so‘rovi U/J Masteriga yuborildi!"
                   : "U/J Masteri topilmadi. So‘rov hudud Bosh muhandisiga yuborildi!");
           }catch(error){showToast(error.message || "O‘chirish so‘rovi yuborilmadi!");}
           return;
       }
       if (
false &&
editingElementId &&
confirm(
"⚠️ DIQQAT!\n\nMa'lumotlar 30 kun davomida arxivda saqlanadi.\n\nTiklash uchun administratorga murojaat qiling!.\n\nElement o'chirilsinmi?"
)
) {

  const folderIdsArray =
originalElementData.folders
? Object.keys(originalElementData.folders)
: [originalElementData.folderId];

const primaryFolderId =
originalElementData.primaryFolderId ||
originalElementData.folderId ||
folderIdsArray[0];

const primaryFolderPath =
getFolderPath(primaryFolderId);

const additionalFolderPaths =
folderIdsArray
.filter(id => id !== primaryFolderId)
.map(id => `📂 ${getFolderPath(id)}`)
.join("\n\n");

const folderSection =
additionalFolderPaths
? `📂 Asosiy ta'minot

${primaryFolderPath}

🔀 Qo'shimcha ta'minotlar

${additionalFolderPaths}`
: `📂 ${primaryFolderPath}`;
         
 const deletedCaption =
`❌ TP O'CHIRILDI

📍 ${originalElementData.name || "-"}    ⚡ Quvvati: ${originalElementData.power || "-"} kVA

${originalElementData.isPrivate ? "🔴 XUSUSIY" : "🔵 ETK"}

${folderSection}

📍 Manzil:
${originalElementData.address || "-"}

📌 Kenglik:
${originalElementData.lat || "-"}

📌 Uzunlik:
${originalElementData.lng || "-"}

🛠 Biriktirilgan U/J:
${hetkGetTPWorkZoneNames(originalElementData).join(", ") || "-"}

${originalElementData.isPrivate ? `

🏢 Korxona:
${originalElementData.ownerFirm || "-"}

👤 Korxona vakili:
${originalElementData.ownerName || "-"}

☎️ Korxona telefoni:
${originalElementData.ownerPhone || "-"}

🔢 Hisoblagich:
${originalElementData.meterNumber || "-"}
` : ""}

📝 Izoh:
${originalElementData.note || "-"}

🕒 Yaratilgan:
${originalElementData.createdAt
? new Date(originalElementData.createdAt).toLocaleString("uz-UZ")
: "-"}

✏️ Oxirgi tahrir:
${originalElementData.updatedAt
? new Date(originalElementData.updatedAt).toLocaleString("uz-UZ")
: "-"}

🗑 O'chirilgan:
${new Date().toLocaleString("uz-UZ")}

🆔 Element ID:
${editingElementId}`;
    
const deletedMedia = [];
for(const img of originalElementData.images || []){
if(img.fileId){
deletedMedia.push({
type:"photo",
media: img.fileId
});
}
}
if(deletedMedia.length){
deletedMedia[0].caption = deletedCaption;
await telegramWorkerFetch("sendMediaGroup", "deleted",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({media: deletedMedia})
}
);
}else{
await telegramWorkerFetch("sendMessage", "deleted",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({text: deletedCaption})
}
);
}

         if(originalElementData.telegramMainMessageId){
await telegramWorkerFetch("deleteMessage", "main",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
message_id:
originalElementData.telegramMainMessageId
})
}
);
}
if(
originalElementData.telegramArchiveMessageIds &&
originalElementData.telegramArchiveMessageIds.length
){
await deleteTelegramMessages(
originalElementData.telegramArchiveMessageIds
);
}
         
            const deletingElementId=editingElementId;
            const removePromise=window.HETKData
                ? window.HETKData.removeTP(deletingElementId,originalElementData)
                : database.ref('TPs/' + deletingElementId).remove();
            removePromise.then(() => {
                showToast("Element o'chirib tashlandi!");
                elementManagePanel.classList.add('hidden');
                editingElementId = null;
                if(document.getElementById('tab-items').classList.contains('active')) loadFilteredPoints();
            });
        }
    });
              }
      
             // Formani tozalash funksiyasi
function resetElementForm() {
    elementMainForm.reset();
    currentUploadedImageUrl = "";
    elementImagePreview.src = "";
    elementImagePreview.classList.add('hidden');
    removeImageBtn.classList.add('hidden');
    imageStatusText.innerText = "Rasm";
    imageStatusText.style.color = "#88a0b0";
    balanceStatusText.innerText = "ETK";
    balanceStatusText.style.color = "#007AFF";
    privateOwnerInfoBlock.classList.add('hidden');
    togglePrivateFieldsRequired(false);
    document.getElementById('element-selected-folders').value = "";
    hetkSetWorkZoneIds([]);
    if(inputWorkZonePicker) inputWorkZonePicker.innerHTML='<div class="hetk-element-uj-warning">U/J ma’lumotlari yuklanmoqda...</div>';
  selectedFiles=[];
  existingImages=[];
uploadedTelegramImages=[];
    if(inputCommissionedDate) inputCommissionedDate.value='';
    repairDrafts=[];
    hetkRenderRepairDrafts();

document.getElementById('multi-image-preview').innerHTML='';

// ===== Mahalla modulini tozalash =====
foundMahallas = [];
selectedMahallas = [];
const manualInput =
document.getElementById("manual-mahalla-input");
if(manualInput){
    manualInput.value = "";
}
renderMahallaList();
renderSelectedMahallas();
  
}


// =========================================================================
// 🔄 ESKI FUNKSIYALARNI INTEGRATSIYA QILISH VA SCADA ANIMATSIYALARI (OVERRIDE)
// =========================================================================

let currentTP = null;
let selectedTreeElementRow = null;

// 1. ESKI renderTree funksiyasini tahrirlash (✏️ Qalamcha bosilganda TP elementlarini ham ochish imkoni)
// Guruhlar bo'limida har bir fiderning ostiga unga biriktirilgan TPlarni ketma-ket joylashtiramiz.
function renderTree(parentId, container) {
    if(parentId==='root')hetkSetTreeFocus(null);
    container.innerHTML = "";
    const children = hetkChildFolderIds(parentId);
    
    children.forEach(id => {
        const folder = currentFolders[id];
        const item = document.createElement('div');
        item.className = 'folder-item';
        
        item.innerHTML = `
            <div class="folder-header" id="folder-${id}" onclick="selectFolder('${id}')">
                <span class="toggle-btn" style="width: 20px; text-align: center; font-size: 16px; display: inline-block;" onclick="event.stopPropagation(); toggleFolderView('${id}')">+</span>
                <i class="fas fa-folder" style="color: ${folder.color}; margin-right: 5px;"></i>
                <span style="flex-grow: 1; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: inline-block;">${folder.name}</span>
                <i class="fas fa-edit edit-icon" style="cursor: pointer; display:${hetkHasPermission('manageFolders') && hetkCanAccessFolder(id) ? 'inline-block' : 'none'};" onclick="event.stopPropagation(); openEditFolder('${id}', null, ${folder.hue || 0})"></i>
            </div>
            <div id="children-${id}" class="folder-children" style="display: none; padding-left: 15px;"></div>
        `;
        container.appendChild(item);
        
        // Ichki papkalar va elementlar toggleFolderView ichida, foydalanuvchi
        // aynan shu tarmoqni ochgan paytda yuklanadi.
    });
}

// Guruhlar ichida TPlarni chiroyli ketma-ketlikda qalamcha (✏️) bilan chizish funksiyasi
function renderElementsInTree(folderId, childContainer) {
    if(!hetkCanAccessFolder(folderId)) return;
    hetkScopedTPsOnce().then((snapshot) => {
        const allPoints = snapshot.val() || {};
        Object.keys(allPoints).forEach(tpId => {
            const tp = allPoints[tpId];
            
            // Ko'p tomonlama bog'liqlikni tekshirish (folders massivi yoki eski folderId)
            const isBelongsToFolder = hetkElementFolderIds(tp).includes(folderId);
            
            if (isBelongsToFolder && hetkPointAllowedByUser(tp)) {
                const tpRow = document.createElement('div');
                tpRow.style.cssText = "display:flex; align-items:center; padding: 6px 8px; margin: 2px 0; cursor:pointer; border-radius:4px; transition: background 0.2s;";
                tpRow.className = "tp-tree-row-item"+(tp.deletionPending ? " hetk-deletion-pending" : "");
                tpRow.dataset.tpId = tpId;
                
                // Balans turiga qarab ikonka rangi
                const iconColor = tp.isPrivate ? "#ff4444" : "#007AFF";

// TP tegishli bo'lgan boshqa papkalarni tayyorlash
let otherFoldersHtml = "";
              const isMobile = window.innerWidth < 768;

const otherFoldersIndent = isMobile ? "22px" : "30px";
const otherFoldersFontSize = isMobile ? "12px" : "13px";
const otherFoldersGap = isMobile ? "2px" : "3px";
              
if (tp.folders) {
    Object.keys(tp.folders).forEach(otherFolderId => {
        // Hozir ochiq turgan papkani qayta ko'rsatmaymiz
        if (otherFolderId === folderId) return;
        const folder = currentFolders[otherFolderId];
        if (!folder) return;
        otherFoldersHtml += `
<div style="
    display:flex;
    align-items:flex-start;
    gap:6px;
    margin-top:${otherFoldersGap};
    margin-left:${otherFoldersIndent};
    font-size:${otherFoldersFontSize};
    color:${folder.color};
    line-height:1.35;
    max-width:100%;
">

    <span style="
        flex-shrink:0;
        margin-top:1px;
    ">
        ↳
    </span>

    <span style="
        flex:1;
        min-width:0;
        overflow-wrap:anywhere;
        word-break:break-word;
    ">
        ${getFolderPath(otherFolderId)}
    </span>

</div>
`;
    });
}

// Element yaratish, tahrirlash yoki o'chirishdan keyin ochiq papkalardagi
// elementlarni sahifani yangilamasdan darhol qayta chizamiz.
document.addEventListener('hetk-scoped-data-changed', event => {
    if(!event.detail || event.detail.type !== 'tps') return;
    const treeRoot=document.getElementById('tree-root');
    if(!treeRoot) return;
    treeRoot.querySelectorAll('.folder-children').forEach(childDiv => {
        if(childDiv.style.display !== 'block') return;
        const folderId=String(childDiv.id || '').replace(/^children-/, '');
        if(!folderId || !currentFolders[folderId]) return;
        childDiv.querySelectorAll(':scope > .tp-tree-row-item').forEach(row=>row.remove());
        renderElementsInTree(folderId,childDiv);
    });
});
              
                tpRow.innerHTML = `
    <div style="
        display:flex;
        align-items:center;
        width:100%;
    ">
        <i class="fas fa-bolt"
           style="
                color:${iconColor};
                margin-right:8px;
                font-size:13px;
                flex-shrink:0;
           ">
        </i>

        <span class="hetk-element-title" style="
            flex:1;
            min-width:0;
            font-size:14px;
            color:#e0e0e0;
            white-space:nowrap;
            overflow:hidden;
            text-overflow:ellipsis;
        ">
            ${tp.name || "TP"}
        </span>

        <span class="tp-tree-selected-actions"
              style="display:flex;align-items:center;gap:8px;opacity:0;pointer-events:none;transition:.2s;flex-shrink:0;margin-right:4px;">
            <i class="fas fa-map-marked-alt"
               title="Xaritada ko‘rsatish"
               style="color:#43c6ff;font-size:13px;padding:4px;cursor:pointer;"
               onclick="event.stopPropagation(); showElementOnPanelMap('${tpId}')"></i>
            <i class="far fa-file-alt"
               title="Element ma’lumotlari"
               style="color:#ffffff;font-size:13px;padding:4px;cursor:pointer;"
               onclick="event.stopPropagation(); showElementModal()"></i>
        </span>

        <i class="fas fa-pencil-alt element-edit-pencil-icon"
           style="
                display:${hetkHasPermission('editElements') ? 'inline-block' : 'none'};
                color:#88a0b0;
                font-size:12px;
                padding:4px;
                cursor:pointer;
                opacity:.6;
                flex-shrink:0;
           "
           onclick="event.stopPropagation(); openEditElement('${tpId}')">
        </i>
    </div>

   ${
    otherFoldersHtml
        ? `<div style="margin-top:4px;">
                ${otherFoldersHtml}
           </div>`
        : ""
}
`;

                // Hover va tanlangan element foni
                tpRow.addEventListener('mouseenter', () => {
                    if(!tpRow.classList.contains('selected')) tpRow.style.background="rgba(255,255,255,0.05)";
                });
                tpRow.addEventListener('mouseleave', () => {
                    tpRow.style.background=tpRow.classList.contains('selected') ? "rgba(33,126,180,.38)" : "transparent";
                });

                // TP bosilsa faqat tanlanadi; xaritaga alohida tugma olib o'tadi
                tpRow.addEventListener('click', () => {
                    document.querySelectorAll('.tp-tree-row-item').forEach(row=>{
                        row.classList.remove('selected');
                        row.style.background='transparent';
                        row.style.boxShadow='none';
                        const actions=row.querySelector('.tp-tree-selected-actions');
                        if(actions){actions.style.opacity='0';actions.style.pointerEvents='none';}
                    });
                    tpRow.classList.add('selected');
                    tpRow.style.background="rgba(33,126,180,.38)";
                    tpRow.style.boxShadow="inset 3px 0 0 #43c6ff";
                    const actions=tpRow.querySelector('.tp-tree-selected-actions');
                    if(actions){actions.style.opacity='1';actions.style.pointerEvents='auto';}
                    selectedTreeElementRow=tpRow;
                    currentTP=Object.assign({},tp,{id:tpId});
                    if(typeof hetkSelectPrintElement === 'function') hetkSelectPrintElement(currentTP);
                });

                childContainer.appendChild(tpRow);
            }
        });
    });
}

// 2. Elementni tahrirlash uchun oynani ochish funksiyasi (✏️ Bosilganda hamma ma'lumot yuklanadi)
 window.openEditElement = function(tpId) {
    if(!hetkHasPermission('editElements')) return showToast("Siz elementni tahrirlay olmaysiz. Faqat izoh yozish mumkin.");
    hetkScopedTPOnce(tpId).then((snapshot) => {
        const tp = snapshot.val();
        if (!tp) return;
        const editMe=hetkCurrentAccount();
        const tpZoneIds=hetkGetTPWorkZoneIds(tp);
        if(editMe && !hetkCanManageElementWorkZones() && editMe.workZoneId && tpZoneIds.length && !tpZoneIds.includes(editMe.workZoneId)){
            showToast("Bu element boshqa U/J ga biriktirilgan. Tahrirlashga ruxsat yo‘q!");
            return;
        }
   originalElementData = JSON.parse(JSON.stringify(tp));
      
        resetElementForm();
        editingElementId = tpId;
        document.getElementById('element-panel-title').innerText = "Joylashuvni tahrirlash";
        deleteElementBtn.classList.toggle('hidden',!hetkHasPermission('deleteElements'));

        // Ma'lumotlarni formaga yuklaymiz
        inputElementName.value = tp.name || "";
        inputLatitude.value = tp.lat;
        inputLongitude.value = tp.lng;
        inputElementAddress.value = tp.address || "";
        hetkLoadMaintenanceIntoForm(tp);

// Quvvatni yuklash
const standardPowers = [
25,40,63,100,160,250,315,400,
630,1000,1250,1600,2000,2500
];
if (standardPowers.includes(Number(tp.power))) {
    inputPowerSelect.value = String(tp.power);
    customPowerBox.style.display = "none";
    inputCustomPower.value = "";
} else if (tp.power) {
    inputPowerSelect.value = "other";
    customPowerBox.style.display = "block";
    inputCustomPower.value = tp.power;
} else {
    inputPowerSelect.value = tp.importSource === "excel" ? "" : "250";
    customPowerBox.style.display = "none";
    inputCustomPower.value = "";
}
      
       renderElementWorkZonePicker(hetkGetTPWorkZoneIds(tp));
        inputElementNote.value = tp.note || "";
        if(inputBalanceMeterSerial) inputBalanceMeterSerial.value = tp.balanceMeterSerial || "";
        if(inputConcentratorSerial) inputConcentratorSerial.value = tp.concentratorSerial || "";

// Mahallalarni yuklash
selectedMahallas = JSON.parse(
    JSON.stringify(tp.mahallaLinks || [])
);
      renderSelectedMahallas();
      
// Texnik holatini yuklash
const status =
    tp.status || (tp.importSource === "excel" ? "unknown" : "excellent");

document.querySelector(
    'input[name="input-status"][value="' + status + '"]'
).checked = true;
      
        // Many-to-Many fiderlar ro'yxatini yuklash
        let folderIds = [];
        if (tp.folders) {
            folderIds = Object.keys(tp.folders);
        } else if (tp.folderId) {
            folderIds = [tp.folderId];
        }
        document.getElementById('element-selected-folders').value = folderIds.join(',');

const multiSourceToggle =
    document.getElementById("input-multi-source-toggle");

const sourceModeText =
    document.getElementById("source-mode-text");

const primaryFolderContainer =
    document.getElementById("primary-folder-container");

if (folderIds.length > 1) {
    multiSourceToggle.checked = true;
    sourceModeText.textContent = "Ko'p manbali";
    sourceModeText.style.color = "#ff9800";
    primaryFolderContainer.style.display = "block";
} else {
    multiSourceToggle.checked = false;
    sourceModeText.textContent = "Oddiy bir";
    sourceModeText.style.color = "#00c853";
    primaryFolderContainer.style.display = "none";
}
      
      // Rasm mavjudligini tekshirish 
      if(tp.images && tp.images.length){
existingImages = tp.images || [];
        
mainImageIndex =
tp.mainImageIndex || 0;
    
renderMultiImagePreview();

// Telegram rasmlarini previewga yuklash
const previewImages =
document.querySelectorAll(
"#multi-image-preview .multi-image-box img"
);
existingImages.forEach(async (img,index)=>{
    if(!img.fileId) return;
    const url =
    await getTelegramFileUrl(img.fileId);
    if(
        url &&
        previewImages[index]
    ){
        previewImages[index].src = url;
    }
});
        
imageStatusText.innerText =
`${tp.images.length} ta rasm`;
imageStatusText.style.color = "#34C759";
}

        // Balans holati (Tumbler)
        if (tp.isPrivate) {
            inputBalanceToggle.checked = true;
            balanceStatusText.innerText = "Xususiy";
            balanceStatusText.style.color = "#ff4444";
            privateOwnerInfoBlock.classList.remove('hidden');
            togglePrivateFieldsRequired(true);

            // Xususiy fieldlar ma'lumotlari
            inputOwnerFirm.value = tp.ownerFirm || "";
            inputOwnerName.value = tp.ownerName || "";
            inputOwnerPhone.value = tp.ownerPhone || "";
            inputMeterNumber.value = tp.meterNumber || "";
        } else {
            inputBalanceToggle.checked = false;
            togglePrivateFieldsRequired(false);
        }

        // Guruh daraxtini dropdown ichida qayta chizish (Belgilangan fiderlarni galochka qilish uchun)
        renderElementTreeDropdown();

        // Oynani ko'rsatish
        elementManagePanel.classList.remove('hidden');
    });
};

// Element tanlangan papka ichidami?
function isPointInsideFolder(pointFolderId, selectedFolderId){
    if(selectedFolderId==="root") return true;
    let current = pointFolderId;
    while(current){
        if(current===selectedFolderId){
            return true;
        }
        const folder = currentFolders[current];
        if(!folder) break;
        current = folder.parentId;
    }
    return false;
}

 // Bola guruhlarni (fiderlarni) recursively yig'ish funksiyasi (Ona papka bosilganda hamma pastidagilarni ko'rish uchun)
        function getAllChildFolderIds(parentId) {
            let ids = [parentId];
            Object.keys(currentFolders).forEach(id => {
                if (currentFolders[id].parentId === parentId) {
                    ids = ids.concat(getAllChildFolderIds(id));
                }
            });
          
            return ids;
        }



// =====================================================
// HETK FOYDALANUVCHI / PAPKA RUXSATLARI (STAGE 2)
// =====================================================
function hetkHasPermission(name){
    return !!(window.HETKAuth && window.HETKAuth.currentUser && window.HETKAuth.hasPermission && window.HETKAuth.hasPermission(name));
}

function hetkHasRootAccess(){
    return !!(window.HETKAuth && window.HETKAuth.currentUser && window.HETKAuth.currentUser.rootAccess);
}

// U/J ga biriktirilgan xizmat hududlari ham shu U/J ning masteri va
// elektromontyoriga ko'rinishi kerak. Faqat WorkZones dagi aniq U/J ID
// orqali ruxsat beriladi; begona U/J ning elementlari ochilmaydi.
function hetkOwnZoneFolderRoots(){
    const me=hetkCurrentAccount();
    if(!me || (me.role!=='master' && me.role!=='electrician') || !me.workZoneId) return [];
    const zone=elementWorkZonesCache[me.workZoneId];
    if(!zone || zone.active===false) return [];
    return Object.keys(zone.folders||{}).filter(id=>!!zone.folders[id] && !!currentFolders[id]);
}

function hetkOwnZoneContainsFolder(folderId,includeAncestors){
    if(!folderId || folderId==='root') return false;
    return hetkOwnZoneFolderRoots().some(rootId=>
        hetkFolderIsInside(folderId,rootId) ||
        (includeAncestors && hetkFolderIsInside(rootId,folderId))
    );
}

function hetkCanAccessFolder(folderId){
    if(!window.HETKAuth || !window.HETKAuth.currentUser || !window.HETKAuth.canAccessFolder) return false;
    // WorkZones.folders ma'lumotiga asoslangan U/J hududi. Eski xodimning
    // users/{uid}/folders nusxasi bo'sh qolgan bo'lsa ham daraxt yashirilmaydi.
    if(hetkOwnZoneContainsFolder(folderId,false)) return true;
    return !!window.HETKAuth.canAccessFolder(folderId,currentFolders);
}

function hetkCanSeeFolder(folderId){
    if(!window.HETKAuth || !window.HETKAuth.currentUser || !window.HETKAuth.canSeeFolder) return false;
    if(hetkOwnZoneContainsFolder(folderId,true)) return true;
    return !!window.HETKAuth.canSeeFolder(folderId,currentFolders);
}

function hetkPointAllowedByUser(tp){
    if(!window.HETKAuth || !window.HETKAuth.currentUser || !tp) return false;
    const me=window.HETKAuth.currentUser;
    if(me.role==='duty_electrician') return false;
    if(me.rootAccess) return true;

    // U/J uchun asosiy manba: server himoyasi bilan o'qilgan TPsByWorkZone
    // va elementning haqiqiy workZone ID si. Eski users.folders ro'yxati
    // bo'sh bo'lgani uchun U/J ga aniq biriktirilgan 60+ elementni yashirmaymiz.
    // Shu yerda papka bo'yicha qo'shimcha tekshiruv qo'yish noto'g'ri edi.
    if(me.role==='master' || me.role==='electrician'){
        return !!me.workZoneId && hetkGetTPWorkZoneIds(tp).includes(me.workZoneId);
    }

    // Boshqa lavozimlar uchun avvalgi hududiy ruxsat sharti saqlanadi.
    // `folders: {}` bo'lgan eski elementlarda primaryFolderId/folderId ham
    // tekshirilishi shart.
    const allowed=new Set(window.HETKAuth.getAccessibleFolderIds
        ? window.HETKAuth.getAccessibleFolderIds(currentFolders) : []);
    return hetkElementFolderIds(tp).some(id=>allowed.has(id));
}

function applyHETKAccessControls(){
    const canManageFolders=hetkHasPermission('manageFolders');
    const canCreateElements=hetkHasPermission('createElements');
    const addBtn=document.getElementById('open-add-folder');
    if(addBtn) addBtn.style.display=canManageFolders ? '' : 'none';
    const addElementBtn=document.querySelector('.save-btn');
    if(addElementBtn) addElementBtn.style.display=canCreateElements ? '' : 'none';
    const deleteBtn=document.getElementById('delete-folder-btn');
    const updateBtn=document.getElementById('update-folder-btn');
    if(deleteBtn) deleteBtn.style.display=canManageFolders ? '' : 'none';
    if(updateBtn) updateBtn.style.display=canManageFolders ? '' : 'none';
}

document.addEventListener('hetk-auth-ready', function(){
    applyHETKAccessControls();
    hetkCleanupDeletionRequests();
    hetkStartElementCommentCleanup();
    loadElementWorkZones(true).then(()=>{
        hetkFilterWorkZones=hetkVisibleWorkZonesForFilter();
        if(responsibleOptions && responsibleOptions.style.display==='block') renderResponsibleWorkZoneFilter();
        // U/J hududi asinxron yuklanadi. U/J ning xizmat papkalari
        // kelgach daraxtni qayta ochib, avval bo'sh ko'ringan filiallarni chizamiz.
        const account=hetkCurrentAccount();
        if(account && (account.role==='master'||account.role==='electrician')){
            if(typeof hetkRenderFolderTreePreservingState==='function') hetkRenderFolderTreePreservingState();
            if(typeof loadFilteredPoints==='function') loadFilteredPoints();
        }
    }).catch(error=>console.warn('U/J hududlari yuklanmadi:',error));
    const treeRoot=document.getElementById('tree-root');
    if(treeRoot && typeof renderTree==='function') renderTree('root',treeRoot);
    if(typeof renderElementTreeDropdown==='function') renderElementTreeDropdown();
    if(typeof loadFilteredPoints==='function') loadFilteredPoints();
    if(typeof refreshSearchResults==='function') refreshSearchResults();
});

document.addEventListener('hetk-auth-user-updated', function(){
    applyHETKAccessControls();
    loadElementWorkZones(true).then(()=>{
        hetkFilterWorkZones=hetkVisibleWorkZonesForFilter();
        if(filterState.responsible!=='none' && !hetkFilterWorkZones.some(zone=>zone.id===filterState.responsible)){
            filterState.responsible='none';
            appliedFilterState.responsible='none';
            hetkSetResponsibleFilterSelection('none');
        }
        if(responsibleOptions && responsibleOptions.style.display==='block') renderResponsibleWorkZoneFilter();
    }).catch(()=>{});
});

document.addEventListener('hetk-auth-cleared', function(){
    if(hetkCommentCleanupTimer){clearInterval(hetkCommentCleanupTimer);hetkCommentCleanupTimer=null;}
    elementWorkZonesCache={};
    hetkFilterWorkZones=[];
    filterState.responsible='none';
    appliedFilterState.responsible='none';
    hetkSetResponsibleFilterSelection('none');
    const treeRoot=document.getElementById('tree-root');
    if(treeRoot) treeRoot.innerHTML='';
    activeMapMarkers.forEach(m => { try{map.removeLayer(m);}catch(e){} });
    activeMapMarkers=[];
});

// qidiruv tizim funksiyalari
function buildFolderTree(){
    const tree = {};
    Object.keys(currentFolders).forEach(folderId=>{
        if(!hetkCanSeeFolder(folderId)) return;
        const folder = currentFolders[folderId];
        tree[folderId]={
            id:folderId,
            name:folder.name,
            color:folder.color,
            parentId:folder.parentId,
            children:[],
            items:[]
        };
    });
    Object.values(tree).forEach(folder=>{
        if(
            folder.parentId &&
            folder.parentId!=="root" &&
            tree[folder.parentId]
        ){
            tree[folder.parentId]
                .children
                .push(folder);
        }
    });
    return tree;
}

function hetkSearchResultFolderId(tp){
    const folderIds=hetkElementFolderIds(tp).filter(id=>currentFolders[id] && hetkCanSeeFolder(id));
    if(!folderIds.length) return '';

    if(activeFolderId && activeFolderId!=='root'){
        if(folderIds.includes(activeFolderId)) return activeFolderId;
        const primaryId=tp.primaryFolderId || tp.folderId;
        if(primaryId && folderIds.includes(primaryId) && hetkFolderIsInside(primaryId,activeFolderId)) return primaryId;
        const insideSelected=folderIds.find(id=>hetkFolderIsInside(id,activeFolderId));
        if(insideSelected) return insideSelected;
    }

    return tp.primaryFolderId || tp.folderId || folderIds[0];
}

function attachResultsToTree(tree, results){
    results.forEach(tp=>{
        const folderId=hetkSearchResultFolderId(tp);
        if(tree[folderId]){
            tree[folderId].items.push(tp);
        }
    });
}

function renderSearchTree(tree){
    let html = "";
    const renderedTPs = new Set();

    function nodeHasResults(node){
        return !!(node && (node.items.length || node.children.some(nodeHasResults)));
    }
  
    function renderNode(node, level, treePrefix = "", isLast = true){
        if(!nodeHasResults(node)) return;

        const countText =
            node.items.length > 0
                ? ` (${node.items.length})`
                : "";

        html += `
<div class="search-folder"
     data-folder-id="${node.id}"
     onclick="
selectFolder('${node.id}');
updateSearchHighlight();
"
     style="
        padding-left:${level*22}px;
        cursor:pointer;
        position:relative;
        margin:2px 0;
        border-radius:6px;
        padding-top:4px;
        padding-bottom:4px;
        padding-right:6px;
        background:${activeFolderId===node.id ? "rgba(0,122,255,.20)" : "transparent"};
        color:${activeFolderId===node.id ? "#4FC3FF" : (node.color || "#ffffff")};
">

${
level>0
? `<span style="
position:absolute;
left:${(level-1)*22+8}px;
top:-8px;
bottom:-8px;
border-left:1px dashed rgba(255,255,255,.25);
"></span>`
: ""
}

<span style="color:${node.color || '#ffffff'};">📁</span>
<span style="color:${activeFolderId===node.id ? '#4FC3FF' : (node.color || '#ffffff')};">
    ${node.name}${countText}
</span>
</div>
`;
        node.items.forEach(tp=>{
if (!tp.id) {
    tp.id = tp.tpId || tp.firebaseKey || "";
}
          const tpId = tp.id;
          tp.__index = tp;
if (renderedTPs.has(tpId)) {
    return;
}
renderedTPs.add(tpId);

// Qidiruvda faqat topilgan elementga olib boruvchi bitta tanlangan papka yo'li ko'rsatiladi.

html += `
<div class="search-item${tp.deletionPending ? ' hetk-deletion-pending' : ''}"
    data-id="${tp.id || ''}"
     data-folder-id="${node.id}"
    onclick="openSearchResult(this)"
     style="
        padding-left:${(level+1)*22}px;
        margin:2px 0;
        cursor:pointer;
">
  <div style="
display:flex;
justify-content:space-between;
align-items:center;
">

<div class="hetk-element-title">
    <i class="fas fa-bolt"
       style="
           color:${tp.isPrivate ? '#ff4444' : '#1e88e5'};
           margin-right:6px;
           font-size:15px;
       ">
    </i>

    ${tp.name}
</div>

<div class="search-item-actions"
     style="
display:flex;
gap:10px;
font-size:15px;
opacity:0;
transition:.2s;
">

<i class="fas fa-map-marked-alt"
   title="Xaritada ko‘rsatish"
   onclick="event.stopPropagation();showElementOnPanelMap('${tp.id}')"
   style="cursor:pointer;color:#43c6ff;">
</i>

<i class="far fa-file-alt"
   title="Element kartasi"
   onclick="event.stopPropagation(); showElementModal();"
   style="cursor:pointer;">
</i>

<i class="fas fa-edit"
   title="Tahrirlash"
  onclick="event.stopPropagation();openEditElement('${tp.id}')"
   style="cursor:pointer;display:${hetkHasPermission('editElements') ? 'inline-block' : 'none'};">
</i>

</div>

</div>

</div>`;
        });
        const visibleChildren=node.children.filter(nodeHasResults);
        visibleChildren.forEach((child,index)=>{
            const last = index === visibleChildren.length - 1;
            const nextPrefix =
                treePrefix +
                (level===0 ? "" : (isLast ? "    " : "│   "));

            renderNode(
                child,
                level+1,
                nextPrefix,
                last
            );
        });
    }

    Object.values(tree)
        .filter(n => n.parentId === "root" && nodeHasResults(n))
        .forEach(root => {
            if(root.items.length===0 && root.children.length===0){
                return;
            }
            renderNode(root,0);
        });
    return html;
}
let selectedSearchItem = null;

window.openSearchResult = function(item){
    document.querySelectorAll(".search-item").forEach(el=>{
        el.classList.remove("selected");
        el.style.background="transparent";
        el.style.boxShadow="none";
        const actions=el.querySelector('.search-item-actions');
        if(actions) actions.style.opacity='0';
    });
    item.classList.add("selected");
    item.style.background="rgba(33,126,180,.55)";
    item.style.boxShadow="inset 3px 0 0 #43c6ff";
    const actions=item.querySelector('.search-item-actions');
    if(actions) actions.style.opacity='1';
    selectedSearchItem = item;
    const id = item.dataset.id;
    currentTP = searchState.results.find(tp => tp.id === id) || null;
    if(currentTP && typeof hetkSelectPrintElement === 'function') hetkSelectPrintElement(currentTP);
};

function updateSearchHighlight(){
    document.querySelectorAll(".search-folder").forEach(folder=>{
        const id = folder.dataset.folderId;
        if(id===activeFolderId){
            folder.style.background="rgba(0,122,255,.20)";
            folder.style.color="#4FC3FF";
        }else{
            folder.style.background="transparent";
            folder.style.color="#ffffff";
        }
    });

    const ids = getAllChildFolderIds(activeFolderId);
    ids.push(activeFolderId);
    document.querySelectorAll(".search-item").forEach(item=>{
        const folder = item.closest(".search-folder");
        if(!folder) return;
        const folderId = folder.dataset.folderId;
        if(ids.includes(folderId)){
            item.style.background="rgba(0,122,255,.10)";
        }else{
            item.style.background="transparent";
        }
    });
}

function isPointInSelectedFolder(tp) {
    if (!hetkPointAllowedByUser(tp)) return false;
    if (activeFolderId === "root") {
        return true;
    }
    const allowedFolderIds = getAllChildFolderIds(activeFolderId);
    allowedFolderIds.push(activeFolderId);
    const tpFolders=hetkElementFolderIds(tp);
    return tpFolders.some(id => allowedFolderIds.includes(id));
}

function hetkFolderBranchUnderSelected(folderId,selectedFolderId){
    if(!folderId || !currentFolders[folderId]) return '';
    if(!selectedFolderId || selectedFolderId==='root'){
        let current=folderId,guard=0;
        while(currentFolders[current] && currentFolders[current].parentId!=='root' && guard<120){
            current=currentFolders[current].parentId;
            guard++;
        }
        return current;
    }
    if(folderId===selectedFolderId) return selectedFolderId;
    if(!hetkFolderIsInside(folderId,selectedFolderId)) return '';
    let current=folderId,guard=0;
    while(currentFolders[current] && currentFolders[current].parentId!==selectedFolderId && guard<120){
        current=currentFolders[current].parentId;
        guard++;
    }
    return currentFolders[current] ? current : selectedFolderId;
}

function hetkMapMarkerPalette(point,selectedFolderId){
    const allFolderIds=hetkElementFolderIds(point).filter(id=>currentFolders[id]);
    const primaryId=(point && (point.primaryFolderId || point.folderId)) || allFolderIds[0] || '';
    const orderedFolderIds=[primaryId,...allFolderIds].filter((id,index,list)=>id && list.indexOf(id)===index);
    const branchIds=[];

    orderedFolderIds.forEach(folderId=>{
        const branchId=hetkFolderBranchUnderSelected(folderId,selectedFolderId);
        if(branchId && !branchIds.includes(branchId)) branchIds.push(branchId);
    });

    const fallbackId=primaryId || branchIds[0];
    const firstId=branchIds[0] || fallbackId;
    const firstColor=(currentFolders[firstId] && currentFolders[firstId].color) || '#007AFF';
    const isDual=allFolderIds.length>1;
    const secondId=branchIds.length>1 ? branchIds[1] : '';
    const secondColor=isDual
        ? ((secondId && currentFolders[secondId] && currentFolders[secondId].color) || '#000000')
        : '';

    return {firstColor,secondColor,isDual,branchIds};
}

// Natijalarni yangilash

function filterVisiblePoints(allTPs) {
    const text = searchState.text.trim().toLowerCase();
  
   const found = [];
  
    Object.entries(allTPs).forEach(([firebaseKey, tp]) => {
    tp.id = firebaseKey;


    if (!isPointInSelectedFolder(tp)) {
        return;
    }

    const q = text;
    let matched = false;

    switch (currentSearchType) {
       case "name":
    matched = normalizeSearch(tp.name || "").includes(q);
    break;

        case "address":
            matched = normalizeSearch(tp.address || "").includes(q);
            break;

        case "responsible":
            matched = normalizeSearch(tp.responsible || "").includes(q);
            break;

        case "note":
            matched = normalizeSearch(tp.note || "").includes(q);
            break;

        case "company":
            matched = normalizeSearch(tp.company || "").includes(q);
            break;

        case "phone":
            matched = normalizeSearch(tp.company || "").includes(q);
            break;

        case "owner":
            matched = normalizeSearch(tp.company || "").includes(q);
            break;

        case "meter":
            matched = normalizeSearch([tp.meterNumber,tp.balanceMeterSerial,tp.concentratorSerial].filter(Boolean).join(" ")).includes(q);
            break;

        case "all":
            matched =
normalizeSearch(tp.name || "").includes(q) ||
normalizeSearch(tp.address || "").includes(q) ||
normalizeSearch(hetkGetTPWorkZoneNames(tp).join(" ") || tp.responsiblePerson || "").includes(q) ||
normalizeSearch(tp.note || "").includes(q) ||
normalizeSearch(tp.ownerFirm || "").includes(q) ||
normalizeSearch(tp.ownerPhone || "").includes(q) ||
normalizeSearch(tp.ownerName || "").includes(q) ||
normalizeSearch(tp.meterNumber || "").includes(q) ||
normalizeSearch(tp.balanceMeterSerial || "").includes(q) ||
normalizeSearch(tp.concentratorSerial || "").includes(q);
            break;
    }

    if (text !== "" && !matched) {
        return;
    }

    if(!hetkPointMatchesResponsibleFilter(tp,filterState.responsible)){
        return;
    }

  found.push(tp); 
      });
    return found;
}

function normalizeSearch(text) {

    return (text || "")
        .toLowerCase()

        // Kirill -> Lotin
        .replace(/қ/g, "q")
        .replace(/ғ/g, "g")
        .replace(/ҳ/g, "h")
        .replace(/ў/g, "o")
        .replace(/ё/g, "yo")
        .replace(/ю/g, "yu")
        .replace(/я/g, "ya")
        .replace(/ч/g, "ch")
        .replace(/ш/g, "sh")
        .replace(/ж/g, "j")
        .replace(/ц/g, "s")

        .replace(/а/g, "a")
        .replace(/б/g, "b")
        .replace(/в/g, "v")
        .replace(/г/g, "g")
        .replace(/д/g, "d")
        .replace(/е/g, "e")
        .replace(/з/g, "z")
        .replace(/и/g, "i")
        .replace(/й/g, "y")
        .replace(/к/g, "k")
        .replace(/л/g, "l")
        .replace(/м/g, "m")
        .replace(/н/g, "n")
        .replace(/о/g, "o")
        .replace(/п/g, "p")
        .replace(/р/g, "r")
        .replace(/с/g, "s")
        .replace(/т/g, "t")
        .replace(/у/g, "u")
        .replace(/ф/g, "f")
        .replace(/х/g, "x")
        .replace(/ы/g, "i")
        .replace(/э/g, "e")

        // TP
        .replace(/тп/g, "tp");
}

function refreshSearchResults(){
    searchState.folderId = activeFolderId;
    const resultsBox = document.getElementById("search-results");
    const foldersBox = document.getElementById("folders-section");
    const text = searchState.text.trim();
  
 const hasFilter =
    filterState.balance !== "none" ||
    filterState.responsible !== "none" ||
    filterState.created !== "none" ||
    filterState.updated !== "none" ||
    filterState.comment !== "none" ||
    filterState.dual !== "none" ||
    filterState.power !== "none" ||
    filterState.status !== "none";

  const isSearching =
    text !== "" || hasFilter;

 if (text === "" && !hasFilter) {
    resultsBox.style.display = "none";
    resultsBox.innerHTML = "";
   updateSearchLayout();
   showFoldersTab();
   if(typeof hetkRefreshPrintSelection === 'function') hetkRefreshPrintSelection();
    return;
}
  
    if(searchState.folderId==="root" && filterState.responsible==="none"){
        resultsBox.style.display="block";
        foldersBox.style.display="block";
        resultsBox.innerHTML=`
            <div class="search-info">
                ⚠ Qidiruvni boshlash uchun avval papkani tanlang.
            </div>
        `;
        return;
    }

    hetkScopedTPsOnce().then((snapshot)=>{
        const allTPs = snapshot.val() || {};
        const found = [];
      
        const allowedFolderIds = getAllChildFolderIds(searchState.folderId);
        allowedFolderIds.push(searchState.folderId);
      Object.entries(allTPs).forEach(([firebaseKey, tp]) => {
    tp.id = firebaseKey;

          if (!isPointInSelectedFolder(tp)) {
    return;
}
         
         const q = normalizeSearch(text);
let matched = false;
switch (currentSearchType) {
    case "name":
        matched = (tp.name || "").toLowerCase().includes(q);
        break;

    case "address":
        matched = (tp.address || "").toLowerCase().includes(q);
        break;

    case "responsible":
        matched = hetkGetTPWorkZoneNames(tp).join(" ").toLowerCase().includes(q) || (tp.responsiblePerson || "").toLowerCase().includes(q);
        break;

    case "note":
        matched = (tp.note || "").toLowerCase().includes(q);
        break;

    case "company":
        matched = (tp.ownerFirm || "").toLowerCase().includes(q);
        break;

    case "phone":
        matched = (tp.ownerPhone || "").toLowerCase().includes(q);
        break;

    case "owner":
        matched = (tp.ownerName || "").toLowerCase().includes(q);
        break;

    case "meter":
        matched = [tp.meterNumber,tp.balanceMeterSerial,tp.concentratorSerial].filter(Boolean).join(" ").toLowerCase().includes(q);
        break;

    case "all":
        matched =
            (tp.name || "").toLowerCase().includes(q) ||
            (tp.address || "").toLowerCase().includes(q) ||
            hetkGetTPWorkZoneNames(tp).join(" ").toLowerCase().includes(q) ||
            (tp.responsiblePerson || "").toLowerCase().includes(q) ||
            (tp.note || "").toLowerCase().includes(q) ||
            (tp.ownerFirm || "").toLowerCase().includes(q) ||
            (tp.ownerPhone || "").toLowerCase().includes(q) ||
            (tp.ownerName || "").toLowerCase().includes(q) ||
            (tp.meterNumber || "").toLowerCase().includes(q) ||
            (tp.balanceMeterSerial || "").toLowerCase().includes(q) ||
            (tp.concentratorSerial || "").toLowerCase().includes(q);
        break;
}

if (text !== "" && !matched) {
    return;
}

// Keyingi barcha filtrlar shu yerga ulanadi

// Ustalik joyi (U/J) filtri
if(!hetkPointMatchesResponsibleFilter(tp,filterState.responsible)){
    return;
}
          
// Balans filtri
if (filterState.balance !== "all") {
    if (filterState.balance === "etk" && tp.isPrivate) {
        return;
    }
    if (filterState.balance === "private" && !tp.isPrivate) {
        return;
    }
}

       // Yaratilgan sana filtri
if (filterState.created !== "none") {
    if (!tp.createdAt) {
        return;
    }
    const createdDate = new Date(tp.createdAt);
    const now = new Date();
    const diffDays = (now - createdDate) / (1000 * 60 * 60 * 24);
    if (diffDays > Number(filterState.created)) {
        return;
    }
}   

// Oxirgi yangilangan filtri
if (filterState.updated !== "none") {
    if (!tp.updatedAt) {
        return;
    }

    const updatedDate = new Date(tp.updatedAt);
    const now = new Date();
    const diffDays = (now - updatedDate) / (1000 * 60 * 60 * 24);
    if (diffDays > Number(filterState.updated)) {
        return;
    }
}

// Quvvat filtri
if (filterState.power !== "none") {
    if (!tp.power) {
        return;
    }
    if (filterState.power === "other") {
        const standartPowers = [
            "25", "40", "63", "100", "160",
            "250", "315", "400", "630",
            "1000", "1250", "1600",
            "2000", "2500"
        ];
        if (standartPowers.includes(String(tp.power))) {
            return;
        }
    } else {
        if (String(tp.power) !== String(filterState.power)) {
            return;
        }
    }
}

// Texnik holati filtri
// Texnik holati filtri
if (filterState.status !== "none") {
    if ((tp.status || "") !== filterState.status) {
        return;
    }
}
        
// Ikki tomonlama ta'minlangan filtri
if (filterState.dual !== "none") {
    const folderCount = tp.folders
        ? Object.keys(tp.folders).length
        : (tp.folderId ? 1 : 0);
    if (filterState.dual === "yes" && folderCount < 2) {
        return;
    }
    if (filterState.dual === "no" && folderCount !== 1) {
        return;
    }
}
          
   found.push({
    ...tp,
    id: tp.id
});
        });

    
window.__lastFilteredPoints = found;

searchState.results = found;
searchState.resultIds = new Set(
    found.map(tp => tp.tpId || tp.id)
);
      if(typeof hetkRefreshPrintSelection === 'function') hetkRefreshPrintSelection();
      
        const folderTree = buildFolderTree();
        attachResultsToTree(folderTree, searchState.results);
        resultsBox.style.display="block";
foldersBox.style.display="none";
      
      resultsBox.innerHTML = `
    <div class="search-info">
        🔑 ${getSearchTypeName()} • Topildi: ${found.length} ta element
    </div>
    ${renderSearchTree(folderTree)}
`;

      updateSearchLayout();

if (currentPanelTab === "map") {
    loadFilteredPoints();
}   
    });
}

// 3. SIZ AYTGAN ASOSIY SCADA MANTIQI: Xaritada filtrlash, Birlashish va Miltillovchi markerlar (Override)
function loadFilteredPoints() {
  
    const tpListContainer = document.getElementById('tp-list');
    if (!tpListContainer) return;
    
    tpListContainer.innerHTML = "<p style='color:gray; padding:15px; text-align:center;'>Yuklanmoqda...</p>";

    // Eski markerlarni xaritadan butunlay tozalash
    activeMapMarkers.forEach(m => map.removeLayer(m));
    activeMapMarkers = [];

    hetkScopedTPsOnce().then((snapshot) => {

const useSearchResults =
    searchState.text.trim() !== "" ||
    filterState.balance !== "none" ||
    filterState.responsible !== "none" ||
    filterState.created !== "none" ||
    filterState.updated !== "none" ||
    filterState.comment !== "none" ||
    filterState.dual !== "none" ||
    filterState.power !== "none" ||
    filterState.status !== "none";
       
        const allPoints = snapshot.val() || {};

const sourcePoints = useSearchResults
    ? searchState.results
    : Object.values(allPoints);
      
        tpListContainer.innerHTML = ""; 

        let bounds = [];
        const displayedPointsMap = new Map(); // Ona papkada bitta nuqtani bir marta chizish (dublikat oldini olish) uchun

      

        // Tanlangan guruh va uning pastki fiderlari IDlari ro'yxati
        const allowedFolderIds = activeFolderId === 'root' ? [] : getAllChildFolderIds(activeFolderId);

      
// Tez tekshirish uchun Set
const allowedFolderSet = new Set(allowedFolderIds);
      
        sourcePoints.forEach(point => {
           
            const lat = parseFloat(point.lat);
            const lng = parseFloat(point.lng);

            if (isNaN(lat) || isNaN(lng)) return;

            // Element tegishli bo'lgan barcha fiderlar massivi
            let tpFoldersArr = hetkElementFolderIds(point);

         
if (!hetkPointAllowedByUser(point)) {
    return;
}
if (!useSearchResults && !isPointInSelectedFolder(point)) {
    return;
}

            // 📍 DUBLIKAT NUQTALARNI OLDINI OLISH VA SCADA MILTILLASH MANTIQI
            const coordKey = `${lat.toFixed(6)}_${lng.toFixed(6)}`;

            if (displayedPointsMap.has(coordKey)) {
                // Agar ona papka ochilganda ushbu koordinatada rasm allaqachon chizilgan bo'lsa, uni miltillovchi ro'yxatga olamiz
                const existingMarkerObj = displayedPointsMap.get(coordKey);
                existingMarkerObj.associatedFolders = [...existingMarkerObj.associatedFolders, ...tpFoldersArr];
                return; 
            }

            bounds.push([lat, lng]);
            const displayName = point.name || point.address.split(',')[0] || "TP";

            // Rang tanlangan ota papkaning bevosita ichki tarmog'idan olinadi.
            const markerPalette=hetkMapMarkerPalette(point,activeFolderId);
            const primaryColor=markerPalette.firstColor;
            const secondaryColor=markerPalette.secondColor;
            const isBlinking=markerPalette.isDual;

            // Xususiy yoki ETK ekanligiga qarab sarlavha tayyorlash
            const balanceBadge = point.isPrivate ? `<span style="color:#ff4444; font-weight:bold;">[Xususiy - ${point.ownerFirm || ''}]</span>` : `<span style="color:#007AFF; font-weight:bold;">[ETK balansi]</span>`;

            // Maxsus divIcon marker yaratish
          const markerDiv = document.createElement('div');
markerDiv.className = 'custom-tp-marker';

markerDiv.innerHTML = `
<div style="
width:78px;
height:78px;
display:flex;
align-items:flex-end;
justify-content:center;
">
<span class="hetk-map-marker-wrap ${point.deletionPending ? 'hetk-map-marker-pending' : ''}"><i class="fas fa-map-marker-alt ${isBlinking ? 'hetk-dual-source-marker' : ''}"
style="
font-size:78px;
color:${primaryColor};
--marker-color-1:${primaryColor};
--marker-color-2:${secondaryColor || primaryColor};
line-height:78px;
text-shadow:0 0 6px black;
"></i>${point.deletionPending ? '<i class="hetk-map-marker-slash"></i>' : ''}</span>
</div>`;

const mIcon = L.divIcon({
    className: 'custom-leaflet-tp-wrapper',
    html: markerDiv,
    iconSize: [78,78],
    iconAnchor: [39,78]
});

const marker = L.marker([lat, lng], {
    icon: mIcon
}).addTo(map);
            
            // Popup oynasida barcha muhandislik va schotchik ma'lumotlarini chiroyli chiqarish
            let popupHtml = `
                <div style="color:white; background:#001a2c; padding:10px; border-radius:8px; border:1px solid rgba(255,255,255,0.1); min-width:200px;">
                    <b style="font-size:15px; color:#fff; display:block; margin-bottom:4px;">⚡ ${displayName}</b>
                    ${balanceBadge}<br>
                    <span style="font-size:12px; color:#88a0b0; display:block; margin-top:5px;"><b>Manzil:</b> ${point.address}</span>
            `;
            if (point.isPrivate) {
                popupHtml += `
                    <div style="border-top:1px dashed rgba(255,255,255,0.1); margin-top:6px; padding-top:6px; font-size:11px; color:#ffcc00;">
                        👤 <b>Egasining ismi:</b> ${point.ownerName || '-'}<br>
                        📞 <b>Tel:</b> ${point.ownerPhone || '-'}<br>
                        🔢 <b>Hisoblagich №:</b> ${point.meterNumber || '-'}
                    </div>
                `;
            }
           if(point.images && point.images.length){

popupHtml += `<div style="margin-top:8px;
display:flex;
gap:5px;
overflow-x:auto;">`;

point.images.forEach(img=>{
const secureImageUrl = telegramFileUrl(img.fileId) || img.url || '';
popupHtml += `
<img src="${secureImageUrl}"
style="
width:90px;
height:90px;
object-fit:cover;
border-radius:6px;
cursor:pointer;"
onclick="window.open('${secureImageUrl}','_blank')">
`;
});

popupHtml += `</div>`;
}

            marker.bindPopup(popupHtml, { className: 'custom-popup-scada' });
            activeMapMarkers.push(marker);

            // Obyektimizni xaritaga (Map) saqlaymiz (keyingi dublikat daxldorliklarni tekshirish uchun)
            displayedPointsMap.set(coordKey, { marker: marker, associatedFolders: tpFoldersArr });

            // Pastki ro'yxat elementini (Tab items) yaratish va bo'yash
            const item = document.createElement('div');
            item.className = 'tp-item'+(point.deletionPending ? ' hetk-deletion-pending' : '');
            item.style.cssText = `padding: 12px; margin: 6px 0; background: #00223a; border-radius: 8px; cursor: pointer; border-left: 4px solid ${primaryColor}; color: white;`;
            
            item.innerHTML = `
                <div style="font-weight: bold; font-size: 14px; display:flex; justify-content:space-between; align-items:center;">
                    <span class="hetk-element-title">⚡ ${displayName}</span> 
                    <span style="font-size:10px; opacity:0.6;">${point.isPrivate ? 'Xususiy' : 'ETK'}</span>
                </div>
                <div style="color: #88a0b0; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top:2px;">${point.address}</div>
            `;

            // Ro'yxat elementi bosilganda xaritani focus qilib yopish
            item.addEventListener('click', () => {
                if(listModal) listModal.style.display = 'none';
                map.setView([lat, lng], 18);
                marker.openPopup();
                updatePanelValues(lat, lng, null, true);
                updateAddress(lat, lng, true);
            });

            item.setAttribute('data-search-name', displayName.toLowerCase() + point.address.toLowerCase());
            tpListContainer.appendChild(item);
        });

        // Agar biror papka ichiga kirilgan bo'lsa, xaritani shundoq o'sha fiderlar hududiga o'tkazish
        if (bounds.length > 0 && activeFolderId !== 'root') {
            map.fitBounds(bounds, { padding: [50, 50] });
        }

        if (tpListContainer.innerHTML === "") {
            tpListContainer.innerHTML = "<p style='color:gray; padding:15px; text-align:center;'>Elementlar mavjud emas.</p>";
        }
    }).catch(error => {
        console.error('TP/KTP elementlarini yuklashda xato:', error);
        tpListContainer.textContent = 'Elementlar yuklanmadi. Internet yoki U/J ma’lumotlariga ruxsatni tekshiring.';
    });
                             }

// 🔥 BAZANI PANELNI OCHMASDAN ORQA FONDA YUKLASH (YAKUNIY KOD)
document.addEventListener('DOMContentLoaded', () => {
    console.log("Tizim yuklanmoqda...");

    // 1. Kodingiz ichidagi guruhlarni yuklaydigan funksiyalarni panelni ochmasdan, xotirada to'g'ridan-to'g'ri chaqiramiz
    const coreFunctions = ['loadGroups', 'fetchGroups', 'listenToGroups', 'loadUserGroups', 'listenToGroupsData', 'loadFolders'];
    coreFunctions.forEach(fName => {
        if (typeof window[fName] === "function") {
            try { window[fName](); } catch(e) {}
        }
    });

    // 2. KAFOLAT: Agar tizimda boshqaruv paneli ochilib ketadigan bo'lsa, uni srazi yopib qo'yamiz
    const listContainer = document.getElementById('list-container');
    if (listContainer) {
        listContainer.style.display = 'none'; // Uni vizual yashiramiz
    }

    // Yuklanish oynasini auth + qurilma seansi + qurilma qulfi birgalikda
    // boshqaradi. Vaqt bo‘yicha majburan yopilmaydi.
});                                                 

// =========================================================================
// BOSHQRUV PANELIDAGI ICHKI XARITA MANTIQI (GLAVNIYGA TA'SIR QILMAYDI)
// =========================================================================
var panelMap = null;
var panelMarkersArray = [];


// =========================================================================
// UNIVERSAL ICHKI XARITA: FAQAT "XARITA" TABI BOSILGANDA ISHLAYDI
// =========================================================================
const panelTabFolders = document.getElementById('tab-folders');
const panelTabItems = document.getElementById('tab-items');
const panelSecFolders = document.getElementById('folders-section');
const panelSecItems = document.getElementById('items-section');

// ======================================================
// PANEL TAB BOSHQARUVI (MARKAZIY)
// ======================================================

let currentPanelTab = "folders";
function showFoldersTab() {
    currentPanelTab = "folders";

  const text = searchState.text.trim();

const hasFilter =
    filterState.balance !== "none" ||
    filterState.responsible !== "none" ||
    filterState.created !== "none" ||
    filterState.updated !== "none" ||
    filterState.comment !== "none" ||
    filterState.dual !== "none" ||
    filterState.power !== "none" ||
    filterState.status !== "none";
  
    if (panelTabFolders) panelTabFolders.classList.add("active");
    if (panelTabItems) panelTabItems.classList.remove("active");

    if (panelSecFolders) panelSecFolders.style.display = "block";
if (panelSecItems) panelSecItems.style.display = "none";

if (text !== "" || hasFilter) {
    refreshSearchResults();
}
}

function showMapTab() {
    currentPanelTab = "map";
    if (panelTabItems) panelTabItems.classList.add("active");
    if (panelTabFolders) panelTabFolders.classList.remove("active");

    if (panelSecFolders) panelSecFolders.style.display = "none";
    if (panelSecItems) panelSecItems.style.display = "block";

const resultsBox = document.getElementById("search-results");
if (resultsBox) {
    resultsBox.style.display = "none";
}
  
    if (panelInternalMap) {
        setTimeout(() => {
            panelInternalMap.invalidateSize();
        }, 50);
    }
      // Yangi xarita tizimi
   // if (typeof loadFilteredPoints === "function") {
   //     loadFilteredPoints();
   //  }
}

// 1. "Guruhlar" bo'limi bosilganda (Xarita butunlay yo'qoladi, ro'yxat pastgacha ochiladi)
if (panelTabFolders) {
    panelTabFolders.addEventListener('click', () => {
        showFoldersTab();
    });
}

// 2. "Xarita" bo'limi bosilganda (Panel ichida universal to'liq xarita ochiladi)
var panelInternalMap = null;
var panelInternalMarkers = [];
let panelMapRequestedElementId = null;
const HETK_PANEL_MAP_DEFAULT_CENTER = [40.10,65.81];
const HETK_PANEL_MAP_DEFAULT_ZOOM = 14;

function hetkResetManagementPanelState(){
    activeFolderId='root';
    searchState.folderId='root';
    searchState.text='';
    searchState.results=[];
    searchState.resultIds=new Set();
    window.__lastFilteredPoints=[];

    if(elementSearchInput) elementSearchInput.value='';
    currentSearchType='name';
    tempSearchType='name';
    const nameSearchRadio=document.querySelector('input[name="searchType"][value="name"]');
    if(nameSearchRadio) nameSearchRadio.checked=true;
    if(searchTypeMenu) searchTypeMenu.style.display='none';

    resetFilters();
    appliedFilterState={...filterState};
    setFilterDropdown('balance-option','none',balanceSelectedText);
    hetkSetResponsibleFilterSelection('none');
    setFilterDropdown('created-option','none',createdSelectedText);
    setFilterDropdown('updated-option','none',updatedSelectedText);
    setFilterDropdown('comment-option','none',commentSelectedText);
    setFilterDropdown('dual-option','none',dualSelectedText);
    setFilterDropdown('power-option','none',powerSelectedText);
    setFilterDropdown('status-option','none',statusSelectedText);
    updateFilterCount();
    if(filterMenu) filterMenu.style.display='none';
    if(typeof closeAllFilterDropdowns==='function') closeAllFilterDropdowns();

    document.querySelectorAll('.folder-header').forEach(row=>row.classList.remove('active-folder'));
    document.querySelectorAll('.tp-tree-row-item,.search-item').forEach(row=>{
        row.classList.remove('selected');
        row.style.background='transparent';
        row.style.boxShadow='none';
    });
    selectedTreeElementRow=null;
    selectedSearchItem=null;
    currentTP=null;
    if(typeof hetkResetPrintSelection === 'function') hetkResetPrintSelection();

    const resultsBox=document.getElementById('search-results');
    if(resultsBox){
        resultsBox.innerHTML='';
        resultsBox.style.display='none';
    }
    const foldersBox=document.getElementById('folders-section');
    if(foldersBox) foldersBox.style.display='block';

    panelMapRequestedElementId=null;
    if(window.HETKPSFeederMap)window.HETKPSFeederMap.clear();
    if(panelInternalMap){
        panelInternalMap.closePopup();
        panelInternalMarkers.forEach(marker=>{
            try{panelInternalMap.removeLayer(marker);}catch(_e){}
        });
        panelInternalMarkers=[];
        panelInternalMap.setView(HETK_PANEL_MAP_DEFAULT_CENTER,HETK_PANEL_MAP_DEFAULT_ZOOM);
    }
    showFoldersTab();
    hetkNotifyManagementScopeChanged('reset');
}

// Yangi statistika moduli eski ishlayotgan kodga aralashmasdan kerakli
// kontekstni shu xavfsiz, faqat o'qiladigan interfeys orqali oladi.
window.HETKManagementStatsContext={
    getActiveFolderId:function(){return activeFolderId;},
    getFolders:function(){return currentFolders;},
    pointAllowed:function(tp){return hetkPointAllowedByUser(tp);},
    getPointWorkZoneIds:function(tp){return hetkGetTPWorkZoneIds(tp);}
};

function hetkEnsurePanelMapCardStyles(){
    if(document.getElementById('hetk-panel-map-card-styles')) return;
    const style=document.createElement('style');
    style.id='hetk-panel-map-card-styles';
    style.textContent=`
      .hetk-panel-map-popup .leaflet-popup-content-wrapper{
        padding:0!important;background:transparent!important;border-radius:14px!important;
        box-shadow:0 12px 34px rgba(0,0,0,.48)!important;overflow:hidden;
      }
      .hetk-panel-map-popup .leaflet-popup-content{margin:0!important;width:auto!important;line-height:1.3!important;}
      .hetk-panel-map-popup .leaflet-popup-tip{background:#0d2a40!important;box-shadow:none!important;}
      .hetk-panel-map-popup .leaflet-popup-close-button{display:none!important;}
      .hetk-panel-map-card{
        width:min(520px,calc(100vw - 48px));max-width:520px;color:#fff;background:#0c2134;
        border:1px solid rgba(92,174,226,.28);border-radius:14px;overflow:hidden;
        font-family:inherit;box-sizing:border-box;
      }
      .hetk-panel-map-card *{box-sizing:border-box;}
      .hetk-panel-map-card-head{display:flex;align-items:center;gap:9px;padding:12px 14px;background:#173d5b;}
      .hetk-panel-map-card-folder{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:38%;}
      .hetk-panel-map-card-name{font-weight:800;font-size:17px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      .hetk-panel-map-card-close{margin-left:auto;width:32px;height:32px;border:0;background:transparent;color:#fff;font-size:25px;line-height:1;cursor:pointer;}
      .hetk-panel-map-card-path{padding:9px 14px;background:#102c43;color:#9abbd3;font-size:12px;border-bottom:1px solid rgba(255,255,255,.08);overflow-wrap:anywhere;}
      .hetk-panel-map-card-body{display:grid;grid-template-columns:132px minmax(0,1fr);min-height:138px;}
      .hetk-panel-map-card-photo{margin:12px;width:108px;height:108px;border-radius:10px;background:#173854;border:2px solid rgba(92,174,226,.25);overflow:hidden;display:flex;align-items:center;justify-content:center;text-align:center;color:#9ab0c1;font-size:12px;}
      .hetk-panel-map-card-photo img{width:100%;height:100%;object-fit:cover;object-position:50% 25%;display:none;}
      .hetk-panel-map-card-info{padding:13px 14px 10px;border-left:1px solid rgba(255,255,255,.08);min-width:0;}
      .hetk-panel-map-card-status{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:13px;font-weight:800;font-size:16px;}
      .hetk-panel-map-card-dot{display:inline-block;width:15px;height:15px;border-radius:50%;margin-left:5px;box-shadow:0 0 0 2px rgba(255,255,255,.12);vertical-align:-2px;}
      .hetk-panel-map-card-power{color:#ffd54f;font-size:21px;white-space:nowrap;}
      .hetk-panel-map-card-zone-title{color:#9ab0c1;font-size:12px;margin-bottom:7px;}
      .hetk-panel-map-card-zones{display:flex;flex-wrap:wrap;gap:6px;}
      .hetk-panel-map-card-zone{border:1px solid #2f81b8;background:#12344e;color:#d8efff;border-radius:18px;padding:6px 10px;font:inherit;font-size:12px;cursor:pointer;}
      .hetk-panel-map-card-zone-static{cursor:default;border-color:#526b7d;color:#c0ccd5;}
      .hetk-panel-map-card-master-note{font-size:11px;color:#ffb4b4;margin-top:6px;}
      .hetk-panel-map-card-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:10px 12px 12px;border-top:1px solid rgba(255,255,255,.08);}
      .hetk-panel-map-card-action{border:1px solid rgba(92,174,226,.35);border-radius:9px;background:#173854;color:#fff;padding:10px 9px;font:inherit;font-weight:700;cursor:pointer;text-align:center;}
      .hetk-panel-map-card-action:hover{background:#205175;}
      .hetk-panel-map-card-nav{background:#1266a2;border-color:#258bd1;}
      @media(max-width:560px){
        .hetk-panel-map-card{width:min(390px,calc(100vw - 38px));}
        .hetk-panel-map-card-head{padding:10px 11px;gap:7px;}
        .hetk-panel-map-card-folder{max-width:42%;font-size:13px;}
        .hetk-panel-map-card-name{font-size:15px;}
        .hetk-panel-map-card-body{grid-template-columns:112px minmax(0,1fr);}
        .hetk-panel-map-card-photo{width:88px;height:96px;margin:11px;}
        .hetk-panel-map-card-info{padding:11px 10px 9px;}
        .hetk-panel-map-card-status{font-size:14px;margin-bottom:10px;}
        .hetk-panel-map-card-power{font-size:18px;}
        .hetk-panel-map-card-action{padding:9px 6px;font-size:12px;}
      }
    `;
    document.head.appendChild(style);
}

function hetkPanelMapPrimaryFolderId(point){
    const folderIds=point && point.folders
        ? Object.keys(point.folders).filter(id=>point.folders[id])
        : [];
    return (point && (point.primaryFolderId || point.folderId)) || folderIds[0] || '';
}

function hetkPanelMapStatusColor(status){
    if(status==='emergency') return '#ff3b30';
    if(status==='satisfactory') return '#ffd43b';
    if(status) return '#24cf5f';
    return '#7d91a2';
}

function hetkCreatePanelMapCard(point,tpId){
    const primaryFolderId=hetkPanelMapPrimaryFolderId(point);
    const folderName=(currentFolders[primaryFolderId] && currentFolders[primaryFolderId].name) || 'Papka';
    const folderPath=primaryFolderId ? getFolderPath(primaryFolderId) : 'Papka biriktirilmagan';
    const balanceColor=point.isPrivate ? '#ff4444' : '#1e88e5';
    const statusColor=hetkPanelMapStatusColor(point.status);
    const workZoneIds=hetkGetTPWorkZoneIds(point);
    const card=document.createElement('div');
    card.className='hetk-panel-map-card';

    const zonesHtml=workZoneIds.length
        ? workZoneIds.map(id=>`<button type="button" class="hetk-panel-map-card-zone" data-uj-id="${hetkEscapeHtml(id)}">${hetkEscapeHtml(hetkWorkZoneName(id,point))}</button>`).join('')
        : ((point.responsiblePerson || point.responsible)
            ? `<span class="hetk-panel-map-card-zone hetk-panel-map-card-zone-static">${hetkEscapeHtml(point.responsiblePerson || point.responsible)}</span>`
            : '<span style="color:#7d91a2;font-size:12px">U/J biriktirilmagan</span>');

    card.innerHTML=`
      <div class="hetk-panel-map-card-head">
        <span class="hetk-panel-map-card-folder">📂 ${hetkEscapeHtml(folderName)}</span>
        <i class="fas fa-bolt" style="color:${balanceColor};font-size:18px;flex-shrink:0"></i>
        <span class="hetk-panel-map-card-name">${hetkEscapeHtml(point.name || 'Element')}</span>
        <button type="button" class="hetk-panel-map-card-close" aria-label="Yopish">×</button>
      </div>
      <div class="hetk-panel-map-card-path">📂 ${hetkEscapeHtml(folderPath)}</div>
      ${point.deletionPending ? '<div class="hetk-panel-map-card-pending">⏳ O‘chirish so‘rovi Master tasdig‘ini kutmoqda</div>' : ''}
      <div class="hetk-panel-map-card-body">
        <div class="hetk-panel-map-card-photo">
          <span class="hetk-panel-map-card-photo-empty">📷<br>Rasm mavjud emas</span>
          <img alt="${hetkEscapeHtml(point.name || 'Element rasmi')}">
        </div>
        <div class="hetk-panel-map-card-info">
          <div class="hetk-panel-map-card-status">
            <span>Holati <span class="hetk-panel-map-card-dot" style="background:${statusColor}"></span></span>
            <span class="hetk-panel-map-card-power">⚡ ${hetkEscapeHtml(point.power || '-')}</span>
          </div>
          <div class="hetk-panel-map-card-zone-title">🛠 Biriktirilgan ustalik joyi</div>
          <div class="hetk-panel-map-card-zones">${zonesHtml}</div>
          <div class="hetk-panel-map-card-master-note"></div>
        </div>
      </div>
      <div class="hetk-panel-map-card-actions">
        <button type="button" class="hetk-panel-map-card-action hetk-panel-map-card-details">📄 Batafsil</button>
        <button type="button" class="hetk-panel-map-card-action hetk-panel-map-card-nav">🚗 Navigatsiya</button>
      </div>`;

    const fullPoint=Object.assign({},point,{id:tpId});
    card.querySelector('.hetk-panel-map-card-close').onclick=event=>{
        event.stopPropagation();
        if(panelInternalMap) panelInternalMap.closePopup();
    };
    card.querySelector('.hetk-panel-map-card-details').onclick=async event=>{
        event.stopPropagation();
        currentTP=fullPoint;
        await showElementModal();
    };
    const navButton=card.querySelector('.hetk-panel-map-card-nav');
    if(point.lat && point.lng){
        navButton.onclick=event=>{
            event.stopPropagation();
            window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(point.lat)},${encodeURIComponent(point.lng)}`,'_blank','noopener');
        };
    }else{
        navButton.disabled=true;
        navButton.style.opacity='.45';
        navButton.title='Koordinata mavjud emas';
    }
    const masterNote=card.querySelector('.hetk-panel-map-card-master-note');
    card.querySelectorAll('[data-uj-id]').forEach(button=>{
        button.onclick=async event=>{
            event.stopPropagation();
            await hetkShowCurrentMaster(button.dataset.ujId,masterNote);
        };
    });

    const images=Array.isArray(point.images) ? point.images : [];
    const mainIndex=Number.isInteger(Number(point.mainImageIndex)) ? Number(point.mainImageIndex) : 0;
    const mainImage=images[mainIndex] || images[0];
    const imageUrl=mainImage && (telegramFileUrl(mainImage.fileId) || mainImage.url || '');
    if(imageUrl){
        const image=card.querySelector('.hetk-panel-map-card-photo img');
        const empty=card.querySelector('.hetk-panel-map-card-photo-empty');
        image.onload=()=>{
            image.style.display='block';
            if(empty) empty.style.display='none';
        };
        image.onerror=()=>{
            image.style.display='none';
            if(empty) empty.style.display='block';
        };
        image.src=imageUrl;
    }
    return card;
}

window.showElementOnPanelMap = function(tpId){
    if(!tpId) return showToast("Element topilmadi!");
    if(!panelTabItems) return showToast("Xarita bo‘limi topilmadi!");
    panelMapRequestedElementId=tpId;
    panelTabItems.click();
};

if (panelTabItems) {
    panelTabItems.addEventListener('click', () => {
        const requestedElementId=panelMapRequestedElementId;
        panelMapRequestedElementId=null;

      showMapTab();
  
      
        // Ichki xaritani bir marta yaratib olamiz
        if (!panelInternalMap) {
            hetkEnsurePanelMapCardStyles();
            panelInternalMap = L.map('panel-map', { zoomControl: true, closePopupOnClick: true })
                .setView(HETK_PANEL_MAP_DEFAULT_CENTER, HETK_PANEL_MAP_DEFAULT_ZOOM);
            
            L.tileLayer('http://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}', {
                maxZoom: 20,
                subdomains: ['mt0', 'mt1', 'mt2', 'mt3']
            }).addTo(panelInternalMap);
        }

        // Har safar bosilganda eski markerlarni tozalash
        panelInternalMarkers.forEach(m => panelInternalMap.removeLayer(m));
        panelInternalMarkers = [];

        // Bazadan faqat tanlangan guruh ma'lumotlarini filtrlash
        hetkScopedTPsOnce().then(async (snapshot) => {
            const allPoints = snapshot.val() || {};
            try{await loadElementWorkZones(false);}catch(_e){}

// MANA SHUNI QO'YING

          let filteredKeys;

if(requestedElementId){
    const requestedPoint=allPoints[requestedElementId];
    filteredKeys=requestedPoint && hetkPointAllowedByUser(requestedPoint)
        ? [requestedElementId]
        : [];
}else{

const useSearchResults =
    searchState.text.trim() !== "" ||
    filterState.balance !== "none" ||
    filterState.responsible !== "none" ||
    filterState.created !== "none" ||
    filterState.updated !== "none" ||
    filterState.comment !== "none" ||
    filterState.dual !== "none" ||
    filterState.power !== "none" ||
    filterState.status !== "none";

if (useSearchResults) {

    const resultAddresses = new Set(
        searchState.results.map(tp =>
            `${tp.lat}|${tp.lng}|${tp.address}`
        )
    );

    filteredKeys = Object.keys(allPoints).filter(key => {
        const point = allPoints[key];
        if(!hetkPointAllowedByUser(point)) return false;
        return resultAddresses.has(
            `${point.lat}|${point.lng}|${point.address}`
        );
    });

} else {
    const keys = Object.keys(allPoints);
    filteredKeys = keys.filter(key => {
        const point=allPoints[key];
        if(!hetkPointAllowedByUser(point)) return false;
        return activeFolderId === "root" ? true : isPointInSelectedFolder(point);
    });
}
}

if(requestedElementId && !filteredKeys.length){
    showToast("Tanlangan elementni xaritada ko‘rsatib bo‘lmadi!");
}
            
            let bounds = [];
            let requestedMarker=null;
            let requestedLatLng=null;

            filteredKeys.forEach(key => {
                const point = allPoints[key];
                const lat = parseFloat(point.lat);
                const lng = parseFloat(point.lng);
                const displayName = point.name || String(point.address || '').split(',')[0] || "Element";

                if (!isNaN(lat) && !isNaN(lng)) {
                    bounds.push([lat, lng]);
                    
                    // Tanlangan papka darajasiga mos tarmoq rangi va ikki manbali animatsiya.
                    const markerPalette=hetkMapMarkerPalette(point,activeFolderId);
                    const folderColor=markerPalette.firstColor;
                    const secondFolderColor=markerPalette.secondColor || folderColor;
                    const dualMarkerClass=markerPalette.isDual ? ' hetk-dual-source-marker' : '';

                    // Marker dizayni (O'z rangi bilan)
                    const pIcon = L.divIcon({
                        className: 'panel-internal-marker',
                        html: `<span class="hetk-map-marker-wrap ${point.deletionPending ? 'hetk-map-marker-pending' : ''}"><i class="fas fa-map-marker-alt${dualMarkerClass}" style="color:${folderColor};--marker-color-1:${folderColor};--marker-color-2:${secondFolderColor};font-size:36px;text-shadow:0 0 4.5px black;"></i>${point.deletionPending ? '<i class="hetk-map-marker-slash"></i>' : ''}</span>`,
                        iconSize: [36, 36],
                        iconAnchor: [18, 36],
                        popupAnchor: [0, -42]
                    });

                    const marker = L.marker([lat, lng], { icon: pIcon }).addTo(panelInternalMap);
                    const popupCard=hetkCreatePanelMapCard(point,key);
                    marker.bindPopup(popupCard,{
                        className:'hetk-panel-map-popup',
                        closeButton:false,
                        autoClose:true,
                        closeOnClick:true,
                        autoPan:true,
                        maxWidth:560,
                        minWidth:280,
                        offset:[0,-8],
                        autoPanPaddingTopLeft:[18,80],
                        autoPanPaddingBottomRight:[18,24]
                    });
                    marker.on('popupopen',()=>{
                        currentTP=Object.assign({},point,{id:key});
                    });
                    panelInternalMarkers.push(marker);
                    if(requestedElementId && key===requestedElementId){
                        requestedMarker=marker;
                        requestedLatLng=[lat,lng];
                    }
                }
            });

            // PS nuqtalari va taxminiy 6/10 kV feeder qatlamlari KTP/GKTP markerlarini o'chirmaydi.
            if(!requestedElementId && window.HETKPSFeederMap){
                const psBounds=window.HETKPSFeederMap.render({
                    map:panelInternalMap, points:allPoints,
                    getFolders:()=>currentFolders,
                    getActiveFolderId:()=>activeFolderId,
                    canSeeFolder:hetkCanSeeFolder,
                    pointAllowed:hetkPointAllowedByUser,
                    pointInSelectedFolder:isPointInSelectedFolder
                });
                for(const pair of psBounds)bounds.push(pair);
            } else if(window.HETKPSFeederMap){
                window.HETKPSFeederMap.clear();
            }
            // Universal o'lchamlarni yangilab, markerlarga markazlashtirish (Yaqinlashtirish)
            setTimeout(() => {
                if (panelInternalMap) {
                    panelInternalMap.invalidateSize();
                    if(requestedMarker && requestedLatLng){
                        panelInternalMap.setView(requestedLatLng,18);
                        requestedMarker.openPopup();
                    }else if (bounds.length > 0) {
                        panelInternalMap.fitBounds(bounds, { padding: [30, 30], maxZoom: 16 });
                    }
                }
            }, 300);
        });
    });
}


// modul 📄

let elementModal = null;
function createElementModal(){
    if(document.getElementById("element-modal-overlay")){
        return;
    }
    document.body.insertAdjacentHTML("beforeend",`

<div id="element-modal-overlay"
style="
display:none;
position:fixed;
inset:0;
background:rgba(0,0,0,.45);
z-index:999999;
">

<div id="element-modal"
style="
position:absolute;
left:50%;
top:50%;
transform:translate(-50%,-50%);
width:850px;
max-width:95%;
height:620px;
background:#0f2235;
border-radius:14px;
overflow:hidden;
">

<div id="element-header"
style="
height:60px;
display:flex;
align-items:center;
justify-content:space-between;
padding:0 18px;
background:#173854;
color:#fff;
">

<div
style="
display:flex;
align-items:center;
gap:18px;
font-size:18px;
">

<span id="detail-short-folder">
📂 Papka
</span>

<span id="detail-title">

<i
id="detail-icon"
class="fas fa-bolt"
style="
margin-right:6px;
color:#1e88e5;
">
</i>

<span id="detail-title-text">
Element
</span>

</span>
</div>
<span
id="close-element-modal"
style="
cursor:pointer;
font-size:24px;
color:white;
">✕</span>
</div>
<div
id="detail-folder-path"
style="
padding:8px 18px;
background:#102b42;
color:#8fb7d8;
font-size:13px;
border-bottom:1px solid rgba(255,255,255,.08);
">
📂 Papka yo'li
</div>

<div id="element-modal-content"
style="
height:calc(100% - 50px);
display:grid;
grid-template-columns:135px 1fr;
background:#0f2235;
color:white;
">

<!-- CHAP TOMON -->

<div style="
border-right:1px solid rgba(255,255,255,.08);
padding:10px;
display:flex;
flex-direction:column;
">

<div id="element-preview"
style="
height:100px;
border-radius:10px;
background:#173854;
display:flex;
align-items:center;
justify-content:center;
font-size:18px;
position:relative;
">

<div id="preview-image"
style="
display:flex;
align-items:center;
justify-content:center;
width:100%;
height:100%;
text-align:center;
line-height:1.3;
font-size:13px;
color:#d8d8d8;
padding:6px;
box-sizing:border-box;
">
📷<br>Rasm mavjud emas
</div>

<div id="preview-zoom"
onclick="openImageGallery()"
style="
position:absolute;
right:8px;
bottom:6px;
top:auto;
width:24px;
height:24px;
border-radius:50%;
background:rgba(0,0,0,.55);
display:flex;
align-items:center;
justify-content:center;
cursor:pointer;
font-size:14px;
">
🔍
</div>
</div>

 <div
id="detail-navigation"
style="
margin-top:12px;
padding:10px 12px;
background:#1a2f45;
color:white;
border:1px solid rgba(255,255,255,.08);
border-radius:8px;
cursor:pointer;
font-weight:600;
display:none;
">
🚗 Navigatsiya
</div>

<div
id="detail-created-block"
style="
margin-top:10px;
padding:10px 12px;
background:#1a2f45;
color:white;
border:1px solid rgba(255,255,255,.08);
border-radius:8px;
display:none;
">
<div style="font-weight:bold;">🕒 Yaratilgan</div>
<div id="detail-created-date"></div>
<div id="detail-created-user"></div>
</div>

<div
id="detail-updated-block"
style="
margin-top:10px;
padding:10px 12px;
background:#1a2f45;
color:white;
border:1px solid rgba(255,255,255,.08);
border-radius:8px;
display:none;
">
<div style="font-weight:bold;">✏️ Oxirgi tahrir</div>
<div id="detail-updated-date"></div>
<div id="detail-updated-user"></div>
</div>

</div>

<!-- O'NG TOMON -->

<div style="
padding:22px;
overflow:auto;
">

<div style="margin-bottom:18px;">

<div
style="
font-size:13px;
color:#88a0b0;
margin-bottom:6px;
">
Texnik holati
</div>

<div
style="
display:flex;
justify-content:space-between;
align-items:center;
">

<div
id="detail-status"
style="
display:none;
font-size:18px;
font-weight:bold;
color:#fff;
">
Holati 🟢
</div>

<div
id="detail-power"
style="
display:none;
font-size:26px;
font-weight:bold;
color:#ffd54f;
">
⚡ 160
</div>

</div>

</div>

<div id="detail-address"
style="margin-bottom:12px;">
📍 Manzil
</div>


<div id="detail-owner"
style="margin-bottom:12px;">
🛠 Biriktirilgan U/J
</div>

<div id="detail-phone"
style="margin-bottom:12px;">
U/J ni bosing — hozirgi master ko‘rinadi
</div>

<div
id="detail-askue-identifiers"
style="
display:none;
margin:14px 0;
padding:12px;
background:#132d43;
border:1px solid rgba(255,255,255,.08);
border-radius:9px;
">
<div style="font-weight:bold;margin-bottom:9px;color:#9fc7ff;">
📟 Hisoblagich va konsentrator
</div>
<div id="detail-balance-meter-serial" style="display:none;margin-bottom:7px;"></div>
<div id="detail-concentrator-serial" style="display:none;"></div>
</div>

<div
id="detail-maintenance-block"
style="
display:none;
margin:14px 0;
padding:12px;
background:rgba(11,70,108,.20);
border:1px solid rgba(33,150,243,.25);
border-radius:9px;
">
<div style="font-weight:bold;margin-bottom:9px;color:#9fd4ff;">🛠 Ekspluatatsiya va ta’mirlash</div>
<div id="detail-commissioned" style="margin-bottom:8px;"></div>
<div id="detail-maintenance-list" style="display:flex;flex-direction:column;gap:7px;"></div>
</div>

<div
id="detail-other-feeders"
style="
display:none;
margin-top:18px;
margin-bottom:18px;
padding-top:14px;
border-top:1px solid rgba(255,255,255,.08);
">
<div
style="
font-weight:bold;
margin-bottom:10px;
">
🔌 Boshqa manbalari
</div>
<div id="detail-other-feeders-list"></div>
</div>

<div
id="detail-private-block"
style="
display:none;
margin-top:18px;
padding-top:18px;
border-top:1px solid rgba(255,255,255,.08);
">

<div
id="detail-firm"
style="margin-bottom:12px;display:none;">
🏢 Korxona
</div>

<div
id="detail-firm-owner"
style="margin-bottom:12px;display:none;">
👤 Vakili
</div>

<div
id="detail-firm-phone"
style="margin-bottom:12px;display:none;">
☎️ Korxona telefoni
</div>

<div
id="detail-meter"
style="display:none;">
🔢 Hisoblagich
</div>

</div>

<section id="detail-comments" class="hetk-element-comments">
  <div class="hetk-element-comments-head">
    <div><i class="far fa-comments"></i><span>Izohlar</span><b id="detail-comments-count">0</b></div>
    <small>Izohlar 6 oy saqlanadi</small>
  </div>
  <div id="detail-legacy-note" class="hetk-element-legacy-note" style="display:none;"></div>
  <div id="detail-comments-list" class="hetk-element-comments-list"></div>
  <div class="hetk-element-comment-form">
    <textarea id="detail-comment-input" maxlength="1000" rows="3" placeholder="Masalan: KTP atrofini tozalash kerak..."></textarea>
    <button type="button" id="detail-comment-submit"><i class="fas fa-paper-plane"></i> Izoh yuborish</button>
  </div>
  <div class="hetk-element-comment-help"><i class="fas fa-info-circle"></i> Izoh element ma’lumotlarini tahrirlamaydi. Mas’ul Masterga bildirishnoma boradi.</div>
</section>

<button id="edit-element-btn"
style="
width:100%;
height:46px;
border:none;
border-radius:8px;
background:#ff9800;
color:white;
font-size:16px;
cursor:pointer;
">

✏️ Tahrirlash

</button>

</div>

</div>
</div>
</div>
`);
    document
        .getElementById("close-element-modal")
        .onclick = closeElementModal;
    document
        .getElementById("detail-comment-submit")
        .onclick = hetkSubmitElementComment;
    document
        .getElementById("detail-comment-input")
        .addEventListener('keydown',function(event){
            if((event.ctrlKey || event.metaKey) && event.key==='Enter') hetkSubmitElementComment();
        });
    document
        .getElementById("edit-element-btn")
        .onclick = function(){
            const tpId=hetkElementCommentId(currentTP);
            if(!tpId || !hetkHasPermission('editElements')) return showToast('Elementni tahrirlash ruxsati yo‘q.');
            closeElementModal();
            openEditElement(tpId);
        };
    document
        .getElementById("element-modal-overlay")
        .onclick=function(e){
        if(e.target.id==="element-modal-overlay"){
            closeElementModal();
        }
    };
}

 // Mahalla panelini ochish
btnOpenMahallaPanel.onclick = async function () {
    mahallaPanel.classList.remove("hidden");
    await loadNearbyMahallas(
        Number(inputLatitude.value),
        Number(inputLongitude.value)
    );
    renderMahallaList();
    renderSelectedMahallas();
};

btnSaveMahallaPanel.onclick = function(){
const primary =
    selectedMahallas.find(x => x.isPrimary);
const currentAddress =
    inputElementAddress.value.trim();
if(
    primary &&
    (
        !currentAddress ||
        currentAddress.toLowerCase().includes("failed") ||
        currentAddress.toLowerCase().includes("unknown") ||
        currentAddress.toLowerCase().includes("not found")
    )
){
    inputElementAddress.value = primary.name;
}
  
    // Mahalla panelini yopish
    mahallaPanel.classList.add("hidden");

};

btnAddManualMahalla.onclick = function(){
    const name =
        manualMahallaInput.value.trim();
    if(!name){
        showToast("Mahalla nomini kiriting!");
        return;
    }
    if(
        selectedMahallas.some(
            x => x.name.toLowerCase() === name.toLowerCase()
        )
    ){
        showToast("Bu mahalla allaqachon qo'shilgan!");
        return;
    }
    selectedMahallas.push({
        name: name,
        isPrimary: selectedMahallas.length === 0
    });
    manualMahallaInput.value = "";
    renderSelectedMahallas();
    renderMahallaList();
};

// X tugmasi
closeMahallaPanel.onclick = function () {
    mahallaPanel.classList.add("hidden");
};

// Bekor qilish
cancelMahallaPanel.onclick = function () {
    mahallaPanel.classList.add("hidden");
};

function hetkEnsurePersonPopup(){
    let overlay=document.getElementById('hetk-person-profile-overlay');
    if(overlay) return overlay;
    document.body.insertAdjacentHTML('beforeend',`
      <div id="hetk-person-profile-overlay" class="hetk-person-profile-overlay" style="display:none;">
        <div class="hetk-person-profile-backdrop"></div>
        <div class="hetk-person-profile-card" role="dialog" aria-modal="true">
          <button type="button" id="hetk-person-profile-close" class="hetk-person-profile-close" aria-label="Yopish"><i class="fas fa-times"></i></button>
          <div id="hetk-person-profile-content" class="hetk-person-profile-content"></div>
        </div>
      </div>`);
    overlay=document.getElementById('hetk-person-profile-overlay');
    const close=()=>hetkClosePersonPopup();
    document.getElementById('hetk-person-profile-close').onclick=close;
    overlay.querySelector('.hetk-person-profile-backdrop').onclick=close;
    return overlay;
}

function hetkClosePersonPopup(){
    const overlay=document.getElementById('hetk-person-profile-overlay');
    if(overlay) overlay.style.display='none';
}

async function hetkShowPersonProfile(uid, fallback){
    const overlay=hetkEnsurePersonPopup();
    const content=document.getElementById('hetk-person-profile-content');
    overlay.style.display='flex';
    content.innerHTML='<div class="hetk-person-profile-loading"><i class="fas fa-spinner fa-spin"></i> Profil yuklanmoqda...</div>';
    let person=null,deleted=false;
    try{
        if(uid){
            let snap=await hetkScopedUsersOnce();
            person=(snap.val()||{})[uid]||null;
            if(!person){
                snap=await database.ref('DeletedUsers/'+uid).once('value');
                person=snap.val();
                deleted=!!person;
            }
        }
    }catch(_e){}
    person=Object.assign({},fallback||{},person||{});
    if(!person.fullName && !person.name){
        content.innerHTML='<div class="hetk-person-profile-loading">Foydalanuvchi profili topilmadi.</div>';
        return;
    }
    const fullName=person.fullName || person.name || 'Nomsiz foydalanuvchi';
    const role=person.role ? hetkAccountRoleLabel(person) : (person.roleLabel || person.fallbackRole || 'Foydalanuvchi');
    const avatar=person.photoData ? `<img src="${hetkEscapeHtml(person.photoData)}" alt="">` : '<i class="fas fa-user"></i>';
    const zone=person.workZoneName || '';
    const status=deleted ? 'O‘chirilgan' : (person.active===false ? 'Nofaol' : 'Faol');
    content.innerHTML=`
      <div class="hetk-person-profile-avatar">${avatar}</div>
      <div class="hetk-person-profile-name">${hetkEscapeHtml(fullName)}</div>
      <div class="hetk-person-profile-role">${hetkEscapeHtml(role)}</div>
      ${zone && !String(role).includes(zone) ? `<div class="hetk-person-profile-zone"><i class="fas fa-hard-hat"></i> ${hetkEscapeHtml(zone)}</div>` : ''}
      <div class="hetk-person-profile-info">
        <div><span>Telefon</span><b>${hetkEscapeHtml(person.phone || 'Kiritilmagan')}</b></div>
        <div><span>Holati</span><b class="${deleted||person.active===false?'off':'on'}">${hetkEscapeHtml(status)}</b></div>
      </div>`;
}

async function hetkShowCurrentMaster(workZoneId, target){
    await loadElementWorkZones(true);
    const zone=elementWorkZonesCache[workZoneId];
    if(!zone){
        if(target) target.innerHTML='<div class="hetk-element-uj-warning">U/J ma’lumoti topilmadi.</div>';
        return;
    }
    if(!zone.currentMasterUid){
        hetkShowPersonProfile('',{fullName:'Master biriktirilmagan',roleLabel:zone.name || 'U/J',active:false});
        return;
    }
    try{
        const snap=await hetkScopedUsersOnce();
        const master=(snap.val()||{})[zone.currentMasterUid]||null;
        if(!master){
            if(target) target.innerHTML='<div class="hetk-element-uj-warning">Master profili topilmadi.</div>';
            return;
        }
        await hetkShowPersonProfile(zone.currentMasterUid,master);
    }catch(e){
        if(target) target.innerHTML='<div class="hetk-element-uj-warning">Master ma’lumotini yuklab bo‘lmadi.</div>';
    }
}

function hetkRenderAuditPerson(tp,prefix,element){
    if(!element) return;
    const fullName=(tp && tp[prefix+'ByName']) || (tp && tp[prefix+'By']) || '-';
    const uid=(tp && tp[prefix+'ByUid']) || '';
    const role=(tp && tp[prefix+'ByRole']) || '';
    const shortName=hetkShortPersonName(fullName);
    if(uid){
        element.innerHTML=`<button type="button" class="hetk-audit-person-link" title="${hetkEscapeHtml(fullName)}" data-audit-uid="${hetkEscapeHtml(uid)}">${hetkEscapeHtml(shortName)}</button>`;
        const btn=element.querySelector('[data-audit-uid]');
        if(btn) btn.onclick=(e)=>{
            e.stopPropagation();
            hetkShowPersonProfile(uid,{fullName:fullName,fallbackRole:role,roleLabel:role});
        };
    }else{
        element.textContent=shortName;
        element.title=fullName;
    }
}

async  function showElementModal(){
    if(!currentTP){
        showToast("Avval elementni tanlang!");
        return;
    }
    createElementModal();
  
  document.getElementById("detail-short-folder").textContent =
    "📂 " + (
        currentFolders[currentTP.primaryFolderId]?.name ||
        currentFolders[currentTP.folderId]?.name ||
        "-"
    );
document.getElementById("detail-icon").setAttribute(
    "style",
    "color:" + (currentTP.isPrivate ? "#ff4444" : "#1e88e5") +
    ";margin-right:6px;"
);

document.getElementById("detail-title-text").textContent =
    currentTP.name || "-";
  
document.getElementById("detail-folder-path").textContent =
    "📂 " + getFolderPath(
        currentTP.primaryFolderId || currentTP.folderId
    );
  
  
// document.getElementById("detail-name").textContent =
 //   currentTP.name || "-";

document.getElementById("detail-power").textContent =
    "⚡ " + (currentTP.power || "-");


// ===== HOLATI =====
const statusElement =
    document.getElementById("detail-status");
statusElement.style.display =
    currentTP.status ? "block" : "none";
if(currentTP.status){
    let statusIcon = "🟢";
    if(currentTP.status === "satisfactory"){
        statusIcon = "🟡";
    }
    if(currentTP.status === "emergency"){
        statusIcon = "🔴";
    }
    statusElement.textContent =
        "Holati " + statusIcon;
}

  
// ===== QUVVAT =====
document.getElementById("detail-power").style.display =
    currentTP.power ? "inline-block" : "none";

if(currentTP.power){
    document.getElementById("detail-power").textContent =
        "⚡ " + currentTP.power;
}

// ===== MANZIL =====
document.getElementById("detail-address").style.display =
    currentTP.address ? "block" : "none";

if(currentTP.address){
    document.getElementById("detail-address").textContent =
        "📍 " + currentTP.address;
}

// ===== BIRIKTIRILGAN U/J VA HOZIRGI MASTER =====
await loadElementWorkZones(true);
const detailOwner = document.getElementById("detail-owner");
const detailMaster = document.getElementById("detail-phone");
const currentWorkZoneIds = hetkGetTPWorkZoneIds(currentTP);
if(currentWorkZoneIds.length){
    detailOwner.style.display="block";
    detailMaster.style.display="block";
    detailOwner.innerHTML = `
      <div class="hetk-detail-uj-title">🛠 Biriktirilgan ustalik joyi</div>
      <div class="hetk-detail-uj-buttons">
        ${currentWorkZoneIds.map(id=>`<button type="button" class="hetk-detail-uj-btn" data-uj-id="${hetkEscapeHtml(id)}">${hetkEscapeHtml(hetkWorkZoneName(id,currentTP))}</button>`).join('')}
      </div>`;
    detailMaster.innerHTML='<div class="hetk-element-uj-help">U/J nomini bosing — shu U/J ning hozirgi masteri ko‘rinadi.</div>';
    detailOwner.querySelectorAll('[data-uj-id]').forEach(btn=>btn.addEventListener('click', async ()=>{
        await hetkShowCurrentMaster(btn.dataset.ujId,detailMaster);
    }));
}else if(currentTP.responsiblePerson || currentTP.responsiblePhone){
    // Eski elementlar uchun vaqtinchalik moslik
    detailOwner.style.display="block";
    detailMaster.style.display="block";
    detailOwner.textContent="👤 " + (currentTP.responsiblePerson || "Eski javobgar");
    detailMaster.textContent="📞 " + (currentTP.responsiblePhone || "-");
}else{
    detailOwner.style.display="none";
    detailMaster.style.display="none";
}

// ===== HISOBLAGICH VA KONSENTRATOR RAQAMLARI =====
const askueIdentifiersBlock=document.getElementById("detail-askue-identifiers");
const detailBalanceMeterSerial=document.getElementById("detail-balance-meter-serial");
const detailConcentratorSerial=document.getElementById("detail-concentrator-serial");
const hasBalanceMeterSerial=!!String(currentTP.balanceMeterSerial || "").trim();
const hasConcentratorSerial=!!String(currentTP.concentratorSerial || "").trim();

askueIdentifiersBlock.style.display=(hasBalanceMeterSerial || hasConcentratorSerial) ? "block" : "none";
detailBalanceMeterSerial.style.display=hasBalanceMeterSerial ? "block" : "none";
detailConcentratorSerial.style.display=hasConcentratorSerial ? "block" : "none";
detailBalanceMeterSerial.textContent=hasBalanceMeterSerial
    ? "⚖️ Balans hisoblagichi: " + currentTP.balanceMeterSerial
    : "";
detailConcentratorSerial.textContent=hasConcentratorSerial
    ? "📡 Konsentrator: " + currentTP.concentratorSerial
    : "";

// ===== ISHGA TUSHIRISH VA TA'MIRLASH TARIXI =====
const detailMaintenanceBlock=document.getElementById('detail-maintenance-block');
const detailCommissioned=document.getElementById('detail-commissioned');
const detailMaintenanceList=document.getElementById('detail-maintenance-list');
const maintenanceHistory=Array.isArray(currentTP.maintenanceHistory)
    ? currentTP.maintenanceHistory.filter(Boolean)
    : Object.values(currentTP.maintenanceHistory || {}).filter(Boolean);
if(currentTP.commissionedDate || maintenanceHistory.length){
    detailMaintenanceBlock.style.display='block';
    detailCommissioned.textContent='📅 Ishga tushirilgan: '+(currentTP.commissionedDate ? hetkPrintSimpleDate(currentTP.commissionedDate) : '—');
    detailMaintenanceList.innerHTML=maintenanceHistory
        .map(hetkNormalizeRepair)
        .sort((a,b)=>String(b.date).localeCompare(String(a.date)))
        .map(row=>`<div style="padding:8px;border-radius:7px;background:rgba(255,255,255,.05);font-size:13px;line-height:1.45;"><b>${row.type==='capital'?'Kapital ta’mir':'Joriy ta’mir'}</b> • ${hetkEscapeHtml(hetkPrintSimpleDate(row.date))}<br>${hetkEscapeHtml(row.work || 'Bajarilgan ish ko‘rsatilmagan')}${row.note?`<br><span style="color:#9fb7c8;">${hetkEscapeHtml(row.note)}</span>`:''}</div>`).join('');
}else{
    detailMaintenanceBlock.style.display='none';
    detailMaintenanceList.innerHTML='';
}

 
// ===== BOSHQA MANBALARI =====
const otherFeedersBlock =
    document.getElementById("detail-other-feeders");
const otherFeedersList =
    document.getElementById("detail-other-feeders-list");
otherFeedersList.innerHTML = "";

  const otherFolders =
    currentTP.folders
        ? Object.keys(currentTP.folders)
              .filter(id => id != currentTP.primaryFolderId)
        : [];


if(otherFolders.length){
    otherFeedersBlock.style.display = "block";
    otherFolders.forEach(folderId=>{
    const folder = currentFolders[folderId];
    if(!folder) return;
    const div = document.createElement("div");
    div.style.marginBottom = "10px";
    div.innerHTML =
        "📂 " + getFolderPath(folderId);
    otherFeedersList.appendChild(div);
});
   
}else{
    otherFeedersBlock.style.display = "none";
}  
  
  // ===== XUSUSIY BLOK =====
const privateBlock =
    document.getElementById("detail-private-block");
if(currentTP.isPrivate){
    privateBlock.style.display = "block";
    document.getElementById("detail-firm").textContent =
        "🏢 " + (currentTP.ownerFirm || "-");
    document.getElementById("detail-firm-owner").textContent =
        "👤 " + (currentTP.ownerName || "-");
    document.getElementById("detail-firm-phone").textContent =
        "☎️ " + (currentTP.ownerPhone || "-");
    document.getElementById("detail-meter").textContent =
        "🔢 " + (currentTP.meterNumber || "-");
}else{
    privateBlock.style.display = "none";
}

// ===== KORXONA NOMI =====
document.getElementById("detail-firm").style.display =
    currentTP.ownerFirm ? "block" : "none";

document.getElementById("detail-firm").textContent =
    "🏢 " + (currentTP.ownerFirm || "");

// ===== KORXONA VAKILI =====
document.getElementById("detail-firm-owner").style.display =
    currentTP.ownerName ? "block" : "none";

document.getElementById("detail-firm-owner").textContent =
    "👤 " + (currentTP.ownerName || "");

// ===== KORXONA TELEFONI =====
document.getElementById("detail-firm-phone").style.display =
    currentTP.ownerPhone ? "block" : "none";

document.getElementById("detail-firm-phone").textContent =
    "☎️ " + (currentTP.ownerPhone || "");

// ===== HISOBLAGICH =====
document.getElementById("detail-meter").style.display =
    currentTP.meterNumber ? "block" : "none";

document.getElementById("detail-meter").textContent =
    "🔢 " + (currentTP.meterNumber || "");  
  
const preview = document.getElementById("preview-image");
if (
    currentTP.images &&
    currentTP.images.length
){
    const imageUrl = await getTelegramFileUrl(
      currentTP.images[0].fileId
    );
    if(imageUrl){
        preview.innerHTML = `
<img
src="${imageUrl}"
style="
width:100%;
height:100%;
object-fit:cover;
object-position:50% 25%;
border-radius:8px;
">
`;
    }else{
        preview.innerHTML="📷<br>Rasm mavjud emas";
    }
}else{ 
    preview.innerHTML="📷<br>Rasm mavjud emas";
}


// tahrirlashlar modulda
  document.getElementById("detail-created-block").style.display =
    currentTP.createdAt ? "block" : "none";

document.getElementById("detail-updated-block").style.display =
    currentTP.updatedAt ? "block" : "none";
  
function formatDate(ts){
    if(!ts) return "-";
    const d = new Date(Number(ts));
    const dd = String(d.getDate()).padStart(2,"0");
    const mm = String(d.getMonth()+1).padStart(2,"0");
    const yy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2,"0");
    const mi = String(d.getMinutes()).padStart(2,"0");
    return {
        date:`${dd}.${mm}.${yy}`,
        time:`${hh}:${mi}`
    };
}
const created = formatDate(currentTP.createdAt);
const updated = formatDate(currentTP.updatedAt);

document.getElementById("detail-created-date").innerHTML =
`${created.date}<br>${created.time}`;

hetkRenderAuditPerson(currentTP,"created",document.getElementById("detail-created-user"));

document.getElementById("detail-updated-date").innerHTML =
`${updated.date}<br>${updated.time}`;

hetkRenderAuditPerson(currentTP,"updated",document.getElementById("detail-updated-user"));
 
 
const nav = document.getElementById("detail-navigation");
if(currentTP.lat && currentTP.lng){
    nav.style.display = "block";
    nav.onclick = function(){
        window.open(
            `https://maps.google.com/?q=${currentTP.lat},${currentTP.lng}`,
            "_blank"
        );
    };
}else{
    nav.style.display = "none";
}

const detailEditButton=document.getElementById('edit-element-btn');
if(detailEditButton){
    detailEditButton.style.display=hetkHasPermission('editElements') && hetkPointAllowedByUser(currentTP) ? 'block' : 'none';
}
hetkRenderElementComments(currentTP).catch(error=>console.warn('Element izohlari ochilmadi:',error));
  
    document
        .getElementById("element-modal-overlay")
        .style.display = "block";
}
function closeElementModal(){
    const modal=document.getElementById("element-modal-overlay");
    if(modal){
        modal.style.display="none";
    }
    hetkClosePersonPopup();
}

let imageGalleryModal = null;
let galleryImages = [];
let galleryIndex = 0;
let galleryTP = null;

function createImageGallery(){
    if(document.getElementById("image-gallery-overlay")){
        return;
    }
    document.body.insertAdjacentHTML("beforeend",`
<div id="image-gallery-overlay"
style="
display:none;
position:fixed;
inset:0;
background:rgba(0,0,0,.88);
z-index:1000000;
">
<div
id="image-gallery-modal"
style="
position:absolute;
left:50%;
top:50%;
transform:translate(-50%,-50%);
width:min(96vw,1600px);
height:min(96vh,950px);
height:min(96dvh,950px);
max-width:calc(100vw - 16px);
max-height:calc(100vh - 16px);
max-height:calc(100dvh - 16px);
box-sizing:border-box;
display:flex;
flex-direction:column;
background:#0f2235;
border-radius:12px;
overflow:hidden;
">

<div
id="gallery-header"
style="
background:#173854;
padding:12px 18px;
color:white;
transition:.3s;
flex:0 0 auto;
box-sizing:border-box;
">

<div
style="
display:flex;
align-items:center;
justify-content:space-between;
">

<div
style="
display:flex;
align-items:center;
gap:20px;
font-size:20px;
font-weight:bold;
">

<span id="gallery-folder-name">
📂 Papka
</span>

<span id="gallery-element-name">
⚡ Element
</span>

</div>

<span
id="close-image-gallery"
style="
font-size:34px;
cursor:pointer;
line-height:1;
">
✕
</span>

</div>

<div
id="gallery-counter"
style="
margin-top:8px;
text-align:right;
font-size:16px;
color:#cfd8dc;
">
1 / 1
</div>

</div>

<div
id="gallery-stage"
style="
flex:1;
min-width:0;
min-height:0;
display:flex;
align-items:center;
justify-content:space-between;
padding:0 15px;
overflow:hidden;
box-sizing:border-box;
">


<div
style="
flex:1;
min-width:0;
min-height:0;
position:relative;
display:flex;
align-items:center;
justify-content:center;
overflow:hidden;
height:100%;
width:100%;
">

<div
id="gallery-prev"
style="
position:absolute;
left:18px;
top:50%;
transform:translateY(-50%);
width:56px;
height:56px;
border-radius:50%;
background:rgba(0,0,0,.45);
color:white;
font-size:34px;
display:flex;
align-items:center;
justify-content:center;
cursor:pointer;
user-select:none;
z-index:5;
transition:.3s;
">
❮
</div>

<div
id="gallery-image-container"
style="
width:100%;
height:100%;
min-width:0;
min-height:0;
display:flex;
align-items:center;
justify-content:center;
padding:12px;
box-sizing:border-box;
flex:1;
overflow:hidden;
">
Rasm yuklanmoqda...
</div>

<div
id="gallery-next"
style="
position:absolute;
right:18px;
top:50%;
transform:translateY(-50%);
width:56px;
height:56px;
border-radius:50%;
background:rgba(0,0,0,.45);
color:white;
font-size:34px;
display:flex;
align-items:center;
justify-content:center;
cursor:pointer;
user-select:none;
z-index:5;
transition:.3s;
">
❯
</div>

</div>

</div>
</div>
</div>
`);
   document
    .getElementById("close-image-gallery")
    .onclick = closeImageGallery;

document.getElementById("gallery-prev").onclick = previousGalleryImage;
document.getElementById("gallery-next").onclick = nextGalleryImage;

document
    .getElementById("image-gallery-overlay")
    .onclick = function(e){

    showGalleryControls();

    if(e.target.id==="image-gallery-overlay"){
        closeImageGallery();
    }

};

// document.addEventListener("mousemove", showGalleryControls);
// document.addEventListener("touchstart", showGalleryControls);

}

function closeImageGallery(){
    document.onmousemove = null;
    document.ontouchstart = null;
    document.onclick = null;
    document
        .getElementById("image-gallery-overlay")
        .style.display = "none";
}

let galleryHideTimer = null;

function showGalleryControls(){
  
    document.getElementById("gallery-header").style.opacity = "1";
    document.getElementById("gallery-prev").style.opacity = "1";
    document.getElementById("gallery-next").style.opacity = "1";
    document.getElementById("gallery-prev").style.pointerEvents = "auto";
    document.getElementById("gallery-next").style.pointerEvents = "auto";
    clearTimeout(galleryHideTimer);
    galleryHideTimer = setTimeout(hideGalleryControls,3000);
}

function hideGalleryControls(){
    document.getElementById("gallery-header").style.opacity = "0";
    document.getElementById("gallery-prev").style.opacity = "0";
    document.getElementById("gallery-next").style.opacity = "0";
    document.getElementById("gallery-prev").style.pointerEvents = "none";
    document.getElementById("gallery-next").style.pointerEvents = "none";
}

async function openImageGallery(){
    createImageGallery();

document.getElementById("gallery-folder-name").textContent =
    "📂 " + (
        currentFolders[currentTP.primaryFolderId]?.name ||
        currentFolders[currentTP.folderId]?.name ||
        "-"
    );
  
document.getElementById("gallery-element-name").innerHTML =
    `<i class="fas fa-bolt"
        style="
            color:${currentTP.isPrivate ? "#ff4444" : "#1e88e5"};
            margin-right:6px;
        ">
     </i>${currentTP.name || "-"}`;

document.getElementById("gallery-counter").textContent =
    `1 / ${currentTP.images.length}`;
  
    const container =
        document.getElementById("gallery-image-container");
    container.innerHTML = "Rasm yuklanmoqda...";
    if(
        !currentTP ||
        !currentTP.images ||
        !currentTP.images.length
    ){
        container.innerHTML = "📷 Rasm mavjud emas";
        document
            .getElementById("image-gallery-overlay")
            .style.display = "block";
        return;
    }
    galleryTP = currentTP; 
galleryImages = currentTP.images;
galleryIndex = 0;

await loadGalleryImage();
  
    document
        .getElementById("image-gallery-overlay")
        .style.display = "block"; 

  showGalleryControls();
  document.onmousemove = showGalleryControls;
  document.ontouchstart = showGalleryControls;
  document.onclick = showGalleryControls;
}

async function loadGalleryImage(){
    const container =
        document.getElementById("gallery-image-container");
    const img = galleryImages[galleryIndex];
    const imageUrl = await getTelegramFileUrl(img.fileId);
    if(!imageUrl){
        container.innerHTML = "❌ Rasm yuklanmadi";
        return;
    }
    container.innerHTML = `
<img
src="${imageUrl}"
style="
display:block;
width:100%;
height:100%;
max-width:none;
max-height:none;
object-fit:contain;
object-position:center center;
border-radius:10px;
">
`;
    document.getElementById("gallery-counter").textContent =
        `${galleryIndex+1} / ${galleryImages.length}`;
}

async function nextGalleryImage(){
    if(galleryIndex >= galleryImages.length - 1){
        return;
    }
    galleryIndex++;
    await loadGalleryImage();
    showGalleryControls(); 
}
async function previousGalleryImage(){
    if(galleryIndex <= 0){
        return;
    }
    galleryIndex--;
    await loadGalleryImage();
    showGalleryControls();
}


function updateSearchLayout() {
    const resultsBox = document.getElementById("search-results");
    const foldersBox = document.getElementById("folders-section");
    if (!resultsBox || !foldersBox) return;
    if (resultsBox.style.display === "none") {
        foldersBox.style.height = "100%";
        return;
    }
    const h = resultsBox.offsetHeight;
    foldersBox.style.height = `calc(100% - ${h}px)`;
}

// Telefon va ilova ichidagi barcha matn maydonlarida katta-kichik harfni
// foydalanuvchining o‘zi erkin tanlashi uchun yagona klaviatura sozlamasi.
// Qiymatning o‘zi o‘zgartirilmaydi: toUpperCase/toLowerCase ishlatilmaydi.
(function installHETKTextEntryKeyboardSupport(){
    const selector = 'input, textarea, [contenteditable="true"]';
    const excludedTypes = new Set([
        'password','number','date','datetime-local','time','month','week',
        'checkbox','radio','file','range','color','button','submit','reset','hidden'
    ]);

    function isSearchField(el){
        const id = String(el.id || '').toLowerCase();
        const name = String(el.name || '').toLowerCase();
        const placeholder = String(el.getAttribute('placeholder') || '').toLowerCase();
        return String(el.type || '').toLowerCase() === 'search' ||
            id.includes('search') || name.includes('search') ||
            placeholder.includes('qidir') || placeholder.includes('izlash');
    }

    function prepare(el){
        if(!el || el.nodeType !== 1) return;
        const tag = String(el.tagName || '').toLowerCase();
        const type = String(el.type || '').toLowerCase();
        if(tag === 'input' && excludedTypes.has(type)) return;

        // Login, e-mail, telefon va qidiruv maydonlari avvalgi tartibda qoladi.
        const technical = isSearchField(el) || type === 'email' || type === 'tel' ||
            /login|email|phone|telefon|code|kod/.test(String(el.id || '') + ' ' + String(el.name || ''));

        el.style.setProperty('text-transform','none','important');
        el.style.setProperty('font-variant','normal','important');
        el.setAttribute('autocapitalize','off');
        if(!technical){
            el.setAttribute('autocorrect','on');
            el.setAttribute('spellcheck','true');
            if(tag === 'input' && (!type || type === 'text')) el.setAttribute('inputmode','text');
        }
        el.dataset.hetkCaseReady = '1';
    }

    function prepareAll(root){
        if(!root) return;
        if(root.matches && root.matches(selector)) prepare(root);
        if(root.querySelectorAll) root.querySelectorAll(selector).forEach(prepare);
    }

    const start = () => {
        prepareAll(document);
        new MutationObserver(list => list.forEach(change =>
            change.addedNodes.forEach(node => prepareAll(node))
        )).observe(document.documentElement,{childList:true,subtree:true});
        document.addEventListener('focusin',event => prepare(event.target),true);
    };
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
    else start();
})();
