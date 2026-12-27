let poseEpoch=0,viewAngle=.6,demoSlug='',useClips=true,poseLoading
function elapsedTimer(tick){
 let stamp=Date.now()
 return setInterval(()=>{
 const now=Date.now()
 if(now<stamp)stamp=now
 let n=Math.floor((now-stamp)/1000)
 if(n>7200){togglePlayerTimer();toast('Long interruption. Timer paused.');return}
 stamp+=n*1000
 while(n-->0&&state.running)tick()
 },200)
}
function activeMove(){return state.playerMode==='cindy'?getCindyMoveInfo():ROUTINES[state.routineKey]?.steps[state.stepIdx]}
function movement(slug){
 if(/^(chinup|pullup|chin-up|pull-up)$/.test(slug))return 'pull'
 if(/^(pushup|push-up|push-ups)$/.test(slug))return 'push'
 if(/^(air-squat|squat|squats)$/.test(slug))return 'squat'
 if(/^(dumbbell-reverse-lunge|reverse-lunge|lunge|lunges|reverse-lunges)$/.test(slug))return 'lunge'
 if(/^(plank|forearm-plank|high-plank)$/.test(slug))return 'plank'
 return ''
}
function joint(a,b,c){
 const u=Math.atan2(a.y-b.y,a.x-b.x),v=Math.atan2(c.y-b.y,c.x-b.x)
 return Math.acos(Math.cos(u-v))*180/Math.PI
}
function phaseChange(phase,angle,kind){
 if(angle>153)return phase==='bent'?'count':'ready'
 if(phase==='ready'&&angle<(kind==='pull'?83:105))return 'bent'
 return phase
}
async function startTracking(video){
 const id=++poseEpoch,cue=$('camAiCuePill'),out=$('camAiRepsPill'),canvas=$('camAiCanvas'),ctx=canvas.getContext('2d')
 cue.textContent='Loading pose model…';out.textContent='Side view'
 await video.play()
 if(!window.Pose){
 poseLoading??=new Promise((ok,no)=>{const s=document.createElement('script');s.onload=ok;s.onerror=no;s.src='pose/pose.js';document.head.append(s)})
 await poseLoading
 }
 if(id!==poseEpoch)return
 if(!camPoseDetector){
 camPoseDetector=new Pose({locateFile:f=>'pose/'+f})
 camPoseDetector.setOptions({modelComplexity:1,smoothLandmarks:true,minDetectionConfidence:.65,minTrackingConfidence:.65})
 }
 let phase='',last='',lost=0
 camPoseDetector.onResults(r=>{
 if(id!==poseEpoch)return
 const slug=activeMove()?.slug||'',key=[slug,state.stepIdx,state.cindyMove,state.rounds.length].join(),kind=movement(slug)
 if(key!==last){last=key;phase='';camRepCount=0;out.textContent='0 reps'}
 canvas.width=video.videoWidth;canvas.height=video.videoHeight
 if(!kind||state.inRest){cue.textContent=state.inRest?'Rest':'Manual reps only';phase='';return}
 const pts=r.poseLandmarks?.map(p=>({x:p.x*canvas.width,y:p.y*canvas.height,v:p.visibility??0}))
 const indices=kind==='squat'||kind==='lunge'?[23,25,27]:kind==='plank'?[11,23,27]:[11,13,15]
 const sides=[0,1].map(i=>indices.map(j=>pts?.[j+i]))
 const score=s=>Math.min(...s.map(p=>p?.v||0))
 const side=score(sides[0])>=score(sides[1])?0:1,s=sides[side]
 if(score(s)<.65){cue.textContent='Step back · show full body';if(++lost>4)phase='';return}
 lost=0
 for(const [a,b] of [[11,12],[11,23],[12,24],[23,24],[11,13],[13,15],[12,14],[14,16],[23,25],[25,27],[24,26],[26,28]]){
 if(Math.min(pts[a].v,pts[b].v)<.6)continue
 ctx.beginPath();ctx.moveTo(pts[a].x,pts[a].y);ctx.lineTo(pts[b].x,pts[b].y);ctx.strokeStyle='#b5ff62';ctx.lineWidth=4;ctx.stroke()
 }
 const angle=joint(...s)
 cue.textContent=Math.round(angle)+'° · '+Math.round(score(s)*100)+'% visible'
 if(kind==='plank'){out.textContent=angle>158?'Aligned':'Check hips';return}
 if(!state.running){out.textContent='Start timer';phase='';return}
 if(kind==='push'&&pts[23+side].v>.65&&pts[27+side].v>.65&&joint(pts[11+side],pts[23+side],pts[27+side])<145){out.textContent='Check hips';phase='';return}
 phase=phaseChange(phase,angle,kind)
 if(phase==='count'){
 phase='ready'
 if(performance.now()-camLastRepMs>650){camLastRepMs=performance.now();camRepCount++;beep(820,.07);if(camRepCount%5===0)speak(String(camRepCount))}
 }
 out.textContent=camRepCount+' reps · '+(phase==='bent'?'return':'estimate')
 })
 async function frame(){
 if(id!==poseEpoch)return
 try{await camPoseDetector.send({image:video});if(id===poseEpoch)camRaf=requestAnimationFrame(frame)}
 catch{if(id===poseEpoch){toggleCameraRepCounter();toast('Pose tracking unavailable. Use manual reps.');camPoseDetector=null}}
 }
 frame()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&camAiActive)toggleCameraRepCounter()})
function switchDemo(){useClips=!useClips;state.mountedSlug=null;refreshPlayerExercise()}
function showDemo(slug,title,mount){
 if(demoSlug!==slug)useClips=true;demoSlug=slug
 const kind=movement(slug)
 $('studioTools').innerHTML='<div class="chips">'+(kind?'<button class="pill" onclick="switchDemo()">'+(useClips?'3D model':'Clips')+'</button>':'')+(state.playerMode==='guided'?'<button class="pill" onclick="swapMove()">Swap exercise</button>':'')+'<span id="forecast"></span></div>'
 if(!kind||useClips)return false
 mount.dataset.media="model";stopFreeExAnim("player")
 $('plVideoStrip').innerHTML=['Front','Side','Back','¾ view'].map((x,i)=>'<button class="pill" onclick="viewAngle='+[0,1.57,3.14,.65][i]+'">'+x+'</button>').join('')
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-label',title+' 3D movement guide');mount.replaceChildren(canvas)
 import('./model.js').then(m=>m.animate(canvas,kind,()=>({angle:viewAngle,slow:state.slowMo,live:state.playerOpen&&!state.inRest&&canvas.isConnected}))).catch(()=>{if(canvas.isConnected&&state.playerOpen){useClips=true;state.mountedSlug=null;refreshPlayerExercise()}})
 return true
}
