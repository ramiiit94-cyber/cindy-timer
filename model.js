import * as T from './three.module.js'
export function animate(canvas,kind,options){
 if(!options().live)return
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(canvas.parentElement.clientWidth||300,244)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,canvas.width/canvas.height,.05,40)
 const light=new T.DirectionalLight(0xffffff,2.4);light.position.set(2,5,3)
 scene.add(light,new T.HemisphereLight(0xffffff,0x495269,2))
 const grid=new T.GridHelper(5,18,0x55726c,0x253839);scene.add(grid)
 const geo=new T.SphereGeometry(1,20,16),mats=[0xc6d5de,0xbaff62,0x425969,0xf5b58b].map(color=>new T.MeshStandardMaterial({color,roughness:.55}))
 const parts=[],axis=new T.Vector3(0,1,0),V=(...a)=>new T.Vector3(...a)
 let index=0,t=0,last=0
 function part(a,b,w,c,z=w){
 let m=parts[index++];if(!m){m=new T.Mesh(geo,mats[c]);parts.push(m);scene.add(m)}
 m.position.copy(a).lerp(b,.5);m.scale.set(w,a.distanceTo(b)/2+w*.45,z);m.quaternion.setFromUnitVectors(axis,b.clone().sub(a).normalize())
 }
 function elbow(a,b,len,dir){
 const d=b.clone().sub(a),norm=V(0,-d.z,d.y).normalize()
 return a.clone().lerp(b,.5).addScaledVector(norm,dir*Math.sqrt(Math.max(0,len*len-d.lengthSq()/4)))
 }
 function draw(now){
 const o=options()
 if(!o.live){geo.dispose();mats.forEach(m=>m.dispose());renderer.dispose();return}
 index=0;t+=Math.min(50,now-last)*(o.slow?.00085:.0017);last=now
 const p=(1-Math.cos(t))/2,pull=kind==='pull',floor=['push','plank'].includes(kind),lunge=kind==='lunge',s=pull?0:p
 let hip=V(0,.94-.41*s,-.36*s),sh=V(0,1.52-.51*s,-.04*s),head=V(0,1.74-.55*s,.06)
 if(pull){hip=V(0,.73+.46*p,0);sh=V(0,1.31+.46*p,0);head=V(0,1.54+.46*p,.02);part(V(-.67,1.91,.1),V(.67,1.91,.1),.027,0)}
 if(floor){const y=kind==='plank'?.32:.66-.40*p;sh=V(0,y,.57);hip=V(0,.04+y*.62,.02);head=V(0,y+.015,.81)}
 if(lunge){hip.z=sh.z=head.z=0}
 part(hip,sh,.19,floor?1:2,.14);part(sh.clone().lerp(hip,.45),sh,.229,pull||floor?1:0,.145)
 part(head.clone().add(V(0,-.085,0)),head.clone().add(V(0,.085,0)),.108,3,.121)
 for(const i of [-1,1]){
 const a=sh.clone().add(V(.21*i,0,0)),h=hip.clone().add(V(.115*i,0,0))
 let foot=V(.16*i,.08,lunge?i*.43:0),wrist=V(.2*i,1.08+.32*p,.26+.34*p)
 if(pull){foot=V(.13*i,.22+.44*p,-.49);wrist=V(.31*i,1.91,.1)}
 if(floor){foot=V(.12*i,.08,-.84);wrist=V(.26*i,.045,.56)}
 const knee=floor?h.clone().lerp(foot,.5):elbow(h,foot,.445,-1)
 const e=kind==='plank'?V(.21*i,.06,.57):elbow(a,wrist,.315,pull?-1:1)
 if(kind==='plank')wrist.z=.86
 part(h,knee,.109,!floor&&!pull?1:2);part(knee,foot,.078,0);part(foot,foot.clone().add(V(0,-.03,.145)),.063,2)
 part(a,e,.077,pull||floor?1:0);part(e,wrist,.055,3);part(wrist,wrist.clone().add(V(0,0,.05)),.054,3)
 }
 const dist=Math.max(3.8,3.1/camera.aspect)
 camera.position.set(Math.sin(o.angle)*dist,floor?1.48:1.42,Math.cos(o.angle)*dist);camera.lookAt(0,floor?.37:.97,0)
 renderer.render(scene,camera);requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
