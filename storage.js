let photoDB,photoRows=[],pendingPhotos=Promise.resolve()
const readLocal=(key,fallback={})=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
async function initPhotos(){
 const old=loadBodyScans()
 try{
 const db=await new Promise((resolve,reject)=>{
 const req=indexedDB.open('cindy-v43',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('media')
 req.onerror=req.onblocked=reject;req.onsuccess=()=>resolve(req.result)})
 const saved=await new Promise((resolve,reject)=>{const r=db.transaction('media').objectStore('media').get('photos');r.onsuccess=()=>resolve(r.result);r.onerror=reject})
 photoDB=db;photoRows=saved??old
 if(saved==null && old.length){if(await storePhotos(old))localStorage.removeItem(BODY_SCANS_KEY);else photoDB=null}
 }catch{photoDB=null}
}
function storePhotos(list){
 return pendingPhotos=pendingPhotos.then(()=>new Promise((resolve,reject)=>{
 const tx=photoDB.transaction('media','readwrite')
 tx.oncomplete=()=>{photoRows=list;resolve(true)}
 tx.onabort=reject;tx.objectStore('media').put(list,'photos')
 })).catch(()=>{toast('Photo storage unavailable.');return false})
}
const validKey=k=>k.startsWith('cindy_')&&![GEMINI_KEY_STORE,GEMINI_MODEL_CACHE,ANAT_CACHE_KEY,'cindy_resume'].includes(k)
function snapshot(){
 const data=Object.fromEntries(Object.keys(localStorage).filter(validKey).map(k=>[k,localStorage[k]]))
 data[BODY_SCANS_KEY]=JSON.stringify(loadBodyScans())
 return {app:'cindy-timer',version:43,savedOn:localISO(),data}
}
function exportFullBackupJSON(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));a.download='cindy_'+localISO()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function importFullBackupJSON(ev){
 const f=ev.target.files[0];ev.target.value='';if(!f)return
 try{await restore(JSON.parse(await f.text()))}catch{toast('Invalid backup or insufficient storage.')}
}
async function restore(d){
 if(!d.data){
 const map={config:CFG_KEY,history:HIST_KEY,dietLogs:DIET_LOGS_KEY,dietGoal:DIET_GOAL_KEY,customFoods:DIET_CUSTOM_KEY,customCombos:CUSTOM_COMBOS_KEY,habits:HABITS_KEY,bodyMetrics:BODY_METRICS_KEY,customRoutines:CUSTOM_ROUTINES_KEY,bodyScans:BODY_SCANS_KEY}
 d={app:'cindy-timer',data:Object.fromEntries(Object.entries(map).filter(([k])=>d[k]!=null).map(([k,v])=>[v,JSON.stringify(d[k])]))}
 }
 if(d.app!=='cindy-timer'||!Object.keys(d.data).length)throw Error()
 const records=Object.entries(d.data), old=new Map()
 let photos
 for(const [k,v] of records){
 if(!validKey(k)||typeof v!=='string')throw Error()
 if([BODY_SCANS_KEY,HIST_KEY,BODY_METRICS_KEY,DIET_CUSTOM_KEY].includes(k)){
 const a=JSON.parse(v);if(!Array.isArray(a)||a.some(x=>!x||typeof x!=='object'))throw Error()
 if(k===BODY_SCANS_KEY){photos=a;if(a.some(x=>!/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(x.img)))throw Error()}
 }
 if([CHAT_KEY,CFG_KEY,DIET_LOGS_KEY,DIET_GOAL_KEY,HABITS_KEY].includes(k)){
 const obj=JSON.parse(v);if(!obj||Array.isArray(obj)||typeof obj!=='object'||k===DIET_LOGS_KEY&&Object.values(obj).some(a=>!Array.isArray(a)))throw Error()
 }
 old.set(k,localStorage.getItem(k))
 }
 if(!confirm('Restore only your own trusted Cindy backup. Overwrite '+records.length+' saved categories including '+(photos?.length??'no replacement')+' photos? Other categories stay unchanged.'))return
 try{
 for(const [k,v] of records)if(k!==BODY_SCANS_KEY||!photoDB)localStorage.setItem(k,v)
 if(photos&&photoDB&&!await storePhotos(photos))throw Error()
 }catch(e){for(const k of old.keys())localStorage.removeItem(k);for(const [k,v] of old)if(v!=null)localStorage.setItem(k,v);throw e}
 location.reload()
}
async function syncDevice(upload){
 if(!confirm(upload?'Upload a private backup including photos and chat to this site’s /api/cindy server, replacing its copy?':'Read the backup from this site’s private server?'))return
 try{
 const token=$('cloudToken').value;if(!token)throw Error()
 const r=await fetch('./api/cindy',{method:upload?'PUT':'GET',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+token},body:upload?JSON.stringify(snapshot()):undefined})
 if(!r.ok)throw Error()
 if(upload)toast('Remote backup saved.');else await restore(await r.json())
 }catch{toast('Check the private server, access token and backup.')}
}
$('cloud').innerHTML='<details><summary>Private device backup</summary><p>Optional · requires a configured server. Transfers your entire backup including photos.</p><input type="password" class="inp" placeholder="Server token" id="cloudToken"><button class="btn" onclick="syncDevice(true)">Upload</button> <button class="btn" onclick="syncDevice(false)">Restore</button></details>'
