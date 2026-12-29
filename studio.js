const preferences=()=>readLocal('cindy_profile'),todayCheck=()=>readLocal('cindy_check')[localISO()]||{}
const safe=escapeHtml
function sheet(title,body,save,label='Save'){
 const root=$('sheet')
 root.innerHTML='<form><h2>'+safe(title)+'</h2>'+body+'<div class="row2"><button type="button" class="btn" onclick="this.closest(\'dialog\').close()">Cancel</button><button class="btn btn-accent">'+safe(label)+'</button></div></form>'
 root.firstChild.onsubmit=e=>{e.preventDefault();if(save()!==false)root.close()}
 if(!root.open)root.showModal()
}
function field(id,label,value='',type='text',attrs=''){
 return '<label>'+safe(label)+'<input class="inp" id="'+id+'" type="'+type+'" value="'+safe(String(value??''))+'" '+attrs+'></label>'
}
function choices(id,label,items,sel){
 return '<label>'+label+'<select class="inp" id="'+id+'">'+items.map((x,i)=>'<option value="'+i+'" '+(x===sel?'selected':'')+'>'+safe(x)+'</option>').join('')+'</select></label>'
}
function editProfile(){
 const v=preferences()
 sheet('Training profile',field('myName','First name',v.name)+field('myGoal','Training goal',v.goal)+field('myMins','Time available, minutes',v.limit,'number','min="5" max="90"')+field('myAvoid','Moves to avoid, comma separated',v.avoid)+'<label><input id="noBar" type="checkbox" '+(v.noBar?'checked':'')+'> No pull-up bar</label>',()=>{
 put('cindy_profile',{...preferences(),name:$('myName').value,goal:$('myGoal').value,limit:+$('myMins').value,avoid:$('myAvoid').value,noBar:$('noBar').checked});renderActivityTab()})
}
$('profile').innerHTML='<button class="btn btn-block" onclick="editProfile()">Training profile & equipment</button>'
function checkIn(){
 const v=todayCheck(),levels=['Normal','Low','High']
 sheet('Daily check-in',field('sleep','Hours slept',v.sleep||'','number','step=".5" min="0" max="24"')+choices('energy','Energy',levels,v.energy)+field('walk','Steps today',v.steps,'number','min="0" max="150000"')+'<p>Sore areas</p>'+GROUPS.map((g,i)=>'<label><input type="checkbox" id="sore'+i+'" '+(soreGroups().includes(g)?'checked':'')+'> '+g+'</label>').join(''),()=>{
 const checks=readLocal('cindy_check');checks[localISO()]={sleep:+$('sleep').value,steps:+$('walk').value,energy:levels[$('energy').value]};put('cindy_check',checks)
 GROUPS.forEach((g,i)=>setSore([g],$('sore'+i).checked));renderActivityTab()})
}
function dashboard(){
 const t=localISO(),d=dayFood(t),rec=morningRecovery(),days=new Set(loadHistory().map(x=>x.isoDate)),v=preferences()
 let streak=0,i=days.has(t)?0:1
 while(days.has(isoPlus(t,-i++)))streak++
 const ready=Math.round(GROUPS.reduce((s,g)=>s+rec[g],0)/GROUPS.length)
 const ring=(title,value,max,u)=>'<div><div class="dial" style="--pct:'+Math.min(100,value/max*100)+'%"><strong>'+fmt(value)+u+'</strong></div>'+title+'</div>'
 return '<section class="pulse"><div class="headline"><strong>'+safe(v.name?'Hi, '+v.name:'Daily overview')+'</strong><button class="pill" onclick="checkIn()">Check in</button></div><div class="rings">'+ring('Recovery*',ready,100,'%')+ring('Calories',d.kcal,d.g.kcal,'')+ring('Protein',d.p,d.g.prot,'g')+ring('Water',loadHabits()[t]?.water||0,8,'/8')+'</div><small>* Estimated · '+streak+' day streak · '+fmt(todayCheck().steps||0)+' steps</small></section>'+(localStorage.cindy_resume?'<div class="row2"><button class="btn btn-accent" onclick="resumeWorkout()">Resume workout</button><button class="pill" onclick="localStorage.removeItem(\'cindy_resume\');renderActivityTab()">Discard</button></div>':'')
}
const baseToday=renderActivityTab
renderActivityTab=function(){baseToday();if(getSelectedDayISO()===localISO())$('todayBody').insertAdjacentHTML('afterbegin',dashboard())}
function reviewMeal(items,iso,lead=''){
 const portions=()=>items.map((x,i)=>portion(x,+$('qty'+i).value,$('mode'+i)?.value==='g')).filter(x=>x.kcal)
 sheet('Review meal · '+niceDate(iso),items.map((x,i)=>'<p>'+safe(x.name)+' · '+safe(x.unit)+' · '+x.kcal+' kcal</p><div class="portion">'+field('qty'+i,'Quantity',1,'number','min="0" step="any" required')+(x.grams?'<select class="inp" aria-label="Unit" id="mode'+i+'"><option value="s">Servings</option><option value="g">Grams</option></select>':'servings')+'</div><small id="subtotal'+i+'"></small>').join('')+'<strong id="mealTotal"></strong><small>Estimates only. Enter 0 to skip an item.</small>',()=>{
 const list=portions()
 if(!list.length)return
 if($('tab-coach').classList.contains('active'))return addFoods(list,iso,lead)
 const logs=loadDietLogs();logs[iso]=[...(logs[iso]||[]),...list.map((x,i)=>({...x,entryId:Date.now()+i+Math.random()}))]
 if(put(DIET_LOGS_KEY,logs)){renderNutritionTab();toast('Diary updated.')}
 },'Log meal')
 const refresh=()=>{
 items.forEach((x,i)=>$('subtotal'+i).textContent=portion(x,+$('qty'+i).value,$('mode'+i)?.value==='g').kcal+' kcal')
 const rows=portions();$('mealTotal').textContent=fmt(sum(rows,'kcal'))+' kcal · '+fmt(sum(rows,'p'))+' g protein'
 }
 items.forEach((x,i)=>{
 $('qty'+i).oninput=refresh
 if(x.grams)$('mode'+i).onchange=()=>{const el=$('qty'+i);el.value=+(el.value*($('mode'+i).value==='g'?x.grams:1/x.grams)).toFixed(4);refresh()}
 })
 $('sheet').scrollTop=0;refresh()
}
function recipe(){
 sheet('Homemade dish',field('dish','Name','','text','required maxlength="55"')+field('unit','Serving','1 bowl','text','required')+['kcal','p','c','f'].map((k,i)=>field(k+'Dish',['Calories','Protein g','Carbs g','Fat g'][i],'','number','min="0" step=".1" required')).join(''),()=>{
 const x={name:$('dish').value,unit:$('unit').value,id:'custom'+Date.now(),cat:'Home'}
 for(const k of ['kcal','p','c','f'])x[k]=+$(k+'Dish').value
 put(DIET_CUSTOM_KEY,[x,...loadCustomFoods()]);foodPicker();return false})
}
function repeatFood(){
 const items=dayFood(isoPlus(dietState.isoDate,-1)).e
 if(!items.length)return toast('No meals logged the previous day.')
 reviewMeal(items,dietState.isoDate)
}
const baseDiary=renderNutritionTab
renderNutritionTab=function(){baseDiary();$('diaryBody').firstElementChild.insertAdjacentHTML('afterend','<div class="row2 tools"><button class="btn btn-accent" onclick="foodPicker()">+ Food library</button><button class="btn" onclick="repeatFood()">Repeat yesterday</button></div>')}
function measurements(){
 const log=readLocal('cindy_tape'),keys=['Chest','Arm','Thigh']
 sheet('Measurements · cm',keys.map(k=>field(k,k,log[localISO()]?.[k],'number','min="1" max="300" step=".1" required')).join(''),()=>{
 log[localISO()]=Object.fromEntries(keys.map(k=>[k,+$(k).value]));put('cindy_tape',log);renderBodyTab()})
}
function trends(n){
 const days=Array.from({length:n},(_,i)=>isoPlus(localISO(),1+i-n)),data=days.map(dayFood),logged=data.filter(d=>d.e.length),max=Math.max(1,...data.map(d=>d.kcal)),hist=loadHistory().filter(h=>days.includes(h.isoDate))
 const tapes=Object.entries(readLocal('cindy_tape')).filter(([k])=>days.includes(k)).sort().reverse()
 $('trend').innerHTML='<div class="headline"><b>'+n+' day report</b><select class="pill" onchange="trends(+this.value)"><option value="7">Week</option><option value="30" '+(n===30?'selected':'')+'>Month</option></select></div><p>'+hist.length+' sessions · '+Math.round(sum(hist,'sec')/60)+' min · '+logged.length+' food days</p><div class="columns">'+data.map((d,i)=>'<button aria-label="'+days[i]+'" style="height:'+Math.max(6,d.kcal/max*100)+'%" onclick="openDiary(\''+days[i]+'\')"></button>').join('')+'</div><small>Daily kcal · tap a bar to open Diary</small><p>'+(logged.length?fmt(sum(logged,'kcal')/logged.length)+' kcal · '+fmt(sum(logged,'p')/logged.length)+' g protein per logged day':'No meals recorded')+'</p><button class="pill" onclick="measurements()">+ Measurements</button>'+tapes.map(([k,o])=>'<p>'+niceDate(k)+' · '+Object.entries(o).map(([name,v])=>safe(name)+' '+Number(v)).join(' / ')+' cm</p>').join('')
}
const baseProgress=renderBodyTab
renderBodyTab=function(){
 baseProgress();$('bodyBody').insertAdjacentHTML('afterbegin','<div class="card" id="trend"></div>');trends(7)
 const pair=document.querySelectorAll('.shots img')
 if(pair.length===2){
 const wrap=document.createElement('details');wrap.innerHTML='<summary>Slide to compare</summary><div class="compare"></div><input aria-label="Photo comparison" style="width:100%" type="range" oninput="this.previousElementSibling.lastChild.style.clipPath=\'inset(0 0 0 \'+this.value+\'%)\'">'
 pair.forEach(x=>wrap.children[1].append(x.cloneNode()));pair[0].closest('.shots').after(wrap)
 }}
function swapMove(){
 const moves=[...moveLibrary().values()].filter(m=>m.name&&m.cues)
 if(state.running)togglePlayerTimer()
 sheet('Replace this interval',choices('subMove','Exercise',moves.map(x=>x.name)),()=>{
 const steps=ROUTINES[state.routineKey].steps;steps[state.stepIdx]={...moves[$('subMove').value],dur:state.stepDur};state.mountedSlug=null;refreshPlayerExercise();checkpoint()})
}
let finished=false,originalRoutine
const launchG=launchGuidedRoutine,launchC=launchCindyPlayer,baseClose=closePlayer,complete=showComplete,clock=updatePlayerClock
launchGuidedRoutine=function(k){finished=false;if(!state.playerOpen)originalRoutine=ROUTINES[k];ROUTINES[k]=structuredClone(originalRoutine);launchG(k);updateCindyPaceBanner()}
launchCindyPlayer=function(){finished=false;launchC()}
function checkpoint(){
 if(!state.playerOpen||finished||!(state.activeElapsedSec||state.rounds.length))return
 const keys='playerMode routineKey timeLeft stepDur stepIdx inRest restLeft activeElapsedSec rounds draftRound cindyMove'.split(' ')
 put('cindy_resume',{snapshot:Object.fromEntries(keys.map(k=>[k,state[k]])),routine:state.playerMode==='guided'?ROUTINES[state.routineKey]:null,splits:cindySplitTimes})
}
function resumeWorkout(){
 const {snapshot:s,routine,splits}=readLocal('cindy_resume')
 if(!s)return
 if(routine){ROUTINES[s.routineKey]??=routine;launchGuidedRoutine(s.routineKey);ROUTINES[s.routineKey]=routine}
 else launchCindyPlayer()
 Object.assign(state,s,{mountedSlug:null,running:false});cindySplitTimes.splice(0,Infinity,...splits);cindyRdStartSec=splits.reduce((a,b)=>a+b,0);refreshPlayerExercise();updatePlayerClock();updateCindyPaceBanner()
}
closePlayer=function(){useClips=true;checkpoint();if(originalRoutine){ROUTINES[state.routineKey]=originalRoutine;originalRoutine=null}baseClose()}
showComplete=function(...args){
 $('splitSummary')?.remove()
 if(state.playerMode==='cindy'){
 const past=loadHistory().filter(h=>h.type==='cindy').slice(1)
 const prev=past[0]?.rounds, best=Math.max(0,...past.map(h=>h.rounds||0))
 const note=document.createElement('div');note.id='splitSummary'
 note.textContent=(state.rounds.length>best?'Personal best! ':'')+(prev!=null?'Previous '+prev+' rounds. ':'')+'Pull '+sum(state.rounds,'pull')+' · Push '+sum(state.rounds,'push')+' · Squat '+sum(state.rounds,'squat')+(cindySplitTimes.length?' · Round times (s) '+cindySplitTimes.join(' / '):'')
 $('cmTitle').after(note)
 }
 finished=true;localStorage.removeItem('cindy_resume');if(camAiActive)toggleCameraRepCounter();complete(...args)
 if(state.playerMode==='cindy')$('cmTitle').textContent+=' · '+state.rounds.reduce((n,r)=>n+r.pull+r.push+r.squat,0)+' reps'
}
updatePlayerClock=function(){
 clock();$('plClock').style.setProperty('--pct',100*(state.inRest?state.restLeft/Math.max(state.config.rest,state.restLeft,1):state.timeLeft/state.stepDur)+'%')
 if(state.activeElapsedSec%5===0)checkpoint()
 if($('forecast')){
 const next=ROUTINES[state.routineKey]?.steps?.[state.stepIdx+1]
 $('forecast').textContent=state.playerMode==='guided'?(next?'Next · '+next.name:'Final interval'):(state.rounds.length&&state.activeElapsedSec?'Projected '+Math.floor(state.rounds.length*state.stepDur/state.activeElapsedSec)+' rounds':'Best · '+Math.max(0,...loadHistory().filter(h=>h.type==='cindy').map(h=>h.rounds||0))+' rounds')
 }}
window.addEventListener('pagehide',checkpoint)
// Retain the key if upgrading in an open v44 tab.
try {
 const previous=sessionStorage.getItem(GEMINI_KEY_STORE)
 if(previous&&!localStorage.getItem(GEMINI_KEY_STORE))localStorage.setItem(GEMINI_KEY_STORE,previous)
 sessionStorage.removeItem(GEMINI_KEY_STORE)
} catch {toast('Browser storage unavailable. Check your Gemini settings.')}
document.documentElement.dataset.mode='obsidian'
switchNav('activity')
initPhotos().then(()=>{if($('tab-body').classList.contains('active'))renderBodyTab()})
function moveIcon(slug){
 const kind=movement(slug)
 const [x,y,lines]=kind==='pull'?[40,23,'M16 7H64M25 8L30 30H50L55 8M40 30V49L30 57M40 49L50 57']:kind==='push'||kind==='plank'?[62,24,'M8 49L52 30L56 49M48 32L40 49']:kind==='squat'||kind==='lunge'?[40,15,'M37 24L29 39L49 40L45 55M35 27L60 24']:slug.includes('bridge')?[65,44,'M9 49L24 25L54 47H60M42 39L30 48']:slug.includes('twist')?[39,17,'M40 26L34 48L53 37L67 49M22 30L41 31L52 24']:slug.includes('child')?[52,38,'M12 50L32 37L24 25L45 34L68 47']: [40,13,'M40 23V39L26 54M40 39L54 54M18 19L40 28L62 19']
 return '<svg width="70" height="60" viewBox="0 0 80 64" aria-hidden="true"><path stroke="#507366" d="M6 58H74"/><circle fill="#ceff99" cx="'+x+'" cy="'+y+'" r="6"/><path d="'+lines+'" stroke="#aeed82" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
}
function lighterPlan(){
 const checks=readLocal('cindy_check')
 checks[localISO()]={...todayCheck(),easy:true}
 put('cindy_check',checks);switchNav('activity')
}
const baseCoach=renderCoachTab
renderCoachTab=function(){
 baseCoach()
 $('coachChips').insertAdjacentHTML('beforeend','<button class="pill" onclick="switchNav(\'activity\');startSelectedDayMain()">Start plan</button><button class="pill" onclick="lighterPlan()">Make it easier</button><button class="pill" onclick="switchNav(\'activity\');openWorkoutsDrawer()">Change workout</button>')
}
function pushType(){
 const variations=['Standard','Incline','Knee']
 sheet('Push-up style',choices('pushChoice','Variation',variations,preferences().push),()=>{
 const push=variations[$('pushChoice').value];put('cindy_profile',{...preferences(),push});state.mountedSlug=null;refreshPlayerExercise()
 })
}
const defaultMove=getCindyMoveInfo
getCindyMoveInfo=function(){
 const move=defaultMove(),style=preferences().push
 if(move.key==='push'&&['Knee','Incline'].includes(style)){
 move.name=style+' push-ups';move.slug=style.toLowerCase()+'-pushup'
 move.cues=[style==='Knee'?'Support your knees on a mat. Keep hips and shoulders in line.':'Use a stable raised surface for both hands. Keep a straight line from head to heels.','Lower with control. Log reps manually.']
 }
 return move
}
const refreshBase=refreshPlayerExercise
refreshPlayerExercise=function(){
 refreshBase()
 if(state.playerMode==='cindy'&&state.cindyMove===1&&!$('variation')&&!state.inRest)$('studioTools').insertAdjacentHTML('beforeend','<button class="pill" id="variation" onclick="pushType()">Push-up style</button>')
}
