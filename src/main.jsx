import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import * as THREE from 'three';
import './style.css';

function App(){
 const host=useRef(null), [hud,setHud]=useState({speed:0,health:100,wanted:0,money:250,mission:'Find the blue marker'});
 useEffect(()=>{
  const el=host.current;
  const scene=new THREE.Scene(); scene.background=new THREE.Color(0x79aeca); scene.fog=new THREE.FogExp2(0x91bdd0,.00075);
  const camera=new THREE.PerspectiveCamera(54,el.clientWidth/el.clientHeight,.1,1800);
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); renderer.setSize(el.clientWidth,el.clientHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMappingExposure=1.08; el.appendChild(renderer.domElement);
  const hemi=new THREE.HemisphereLight(0xe6f4ff,0x41543a,2.35);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffe2ae,4.1);sun.position.set(-180,260,120);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.camera.left=-260;sun.shadow.camera.right=260;sun.shadow.camera.top=260;sun.shadow.camera.bottom=-260;scene.add(sun);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),new THREE.MeshStandardMaterial({color:0x64745a,roughness:.94}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const roadMat=new THREE.MeshStandardMaterial({color:0x24292d,roughness:.68,metalness:.08});
  const buildings=[],cars=[],peds=[],police=[],bullets=[],dust=[];
  function box(w,h,d,x,y,z,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
  // road grid
  for(let i=-600;i<=600;i+=100){box(38,.05,1400,i,.01,0,roadMat);box(1400,.052,38,0,.012,i,roadMat)}
  // road surface patches and tire sheen
  const patchMat=new THREE.MeshStandardMaterial({color:0x1f2427,roughness:.58,metalness:.12,transparent:true,opacity:.55});
  for(let i=-560;i<=560;i+=67){for(let j=-560;j<=560;j+=83){if(Math.random()<.72){const patch=new THREE.Mesh(new THREE.CircleGeometry(2+Math.random()*5,10),patchMat);patch.rotation.x=-Math.PI/2;patch.position.set(i+(Math.random()*15-7),.027,j+(Math.random()*15-7));scene.add(patch)}}}
  // lane markings
  const dashMat=new THREE.MeshBasicMaterial({color:0xe9dfb7});
  for(let i=-590;i<=590;i+=40){for(let n=-600;n<=600;n+=100){box(.45,.02,18,n,.025,i,dashMat);box(18,.02,.45,i,.025,n,dashMat)}}
  for(let i=-550;i<=550;i+=100){for(const z of [-18,18])for(let k=-10;k<=10;k+=5)box(2.6,.028,7,i+k,.028,z+z*.35,dashMat);for(const x of [-18,18])for(let k=-10;k<=10;k+=5)box(7,.028,2.6,x+x*.35,.028,i+k,dashMat)}
  // curb and sidewalk blocks
  for(let i=-550;i<=550;i+=100){for(let j=-550;j<=550;j+=100){const s=new THREE.Mesh(new THREE.BoxGeometry(62,.18,62),new THREE.MeshStandardMaterial({color:0xb6b1a1,roughness:.95}));s.position.set(i,.09,j);s.receiveShadow=true;scene.add(s)}}
  // city blocks
  const palette=[0xe4cdb1,0xd3a68c,0x9ab0a8,0xb9a88e,0x718b99,0xcfc1ab];
  for(let gx=-500;gx<=500;gx+=100){for(let gz=-500;gz<=500;gz+=100){if(Math.abs(gx)<55&&Math.abs(gz)<55)continue;let seed=Math.sin(gx*12.989+gz*78.233)*43758.5453;seed=seed-Math.floor(seed);if(seed>.22){let w=38+seed*16,h=25+(seed*seed)*110,d=38+(1-seed)*16;let mat=new THREE.MeshStandardMaterial({color:palette[Math.floor(seed*palette.length)%palette.length],roughness:.72});let b=box(w,h,d,gx+(seed-.5)*8,h/2+.18,gz+(1-seed)*6,mat);buildings.push(b);if(h>65){for(let y=12;y<h-5;y+=12){for(let x=-w/2+6;x<w/2;x+=10){box(3.7,5,.3,gx+x,y,gz+d/2+0.08,new THREE.MeshStandardMaterial({color:0x8fc0d1,roughness:.18,metalness:.15,emissive:0x203744,emissiveIntensity:.15}))}}}}}}
  // detailed palms
  function palm(x,z){
   const trunkMat=new THREE.MeshStandardMaterial({color:0x72543a,roughness:.82});
   const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.55,1.15,11,9),trunkMat);trunk.position.set(x,5.5,z);trunk.castShadow=true;trunk.receiveShadow=true;scene.add(trunk);
   for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9;
    const leaf=new THREE.Mesh(new THREE.CapsuleGeometry(.42,5.4,3,7),new THREE.MeshStandardMaterial({color:i%2?0x2e7040:0x3b8250,side:THREE.DoubleSide,roughness:.76}));
    leaf.position.set(x+Math.cos(a)*3.3,10.8,z+Math.sin(a)*3.3);leaf.rotation.z=-Math.PI*.38+Math.cos(a)*.12;leaf.rotation.y=a;leaf.rotation.x=Math.sin(a)*.22;leaf.castShadow=true;scene.add(leaf);
   }
  }
  for(let i=-400;i<=400;i+=100){palm(i,-48+(i%200===0?0:7));palm(i,52+(i%200===0?5:-4))}
  // articulated character — tailored proportions and detailed clothing
  const player=new THREE.Group();
  const skin=new THREE.MeshPhysicalMaterial({color:0xb97850,roughness:.55,clearcoat:.08});
  const shirt=new THREE.MeshStandardMaterial({color:0x168d9c,roughness:.55});
  const shirtDark=new THREE.MeshStandardMaterial({color:0x11727e,roughness:.52});
  const pants=new THREE.MeshStandardMaterial({color:0x1e2b38,roughness:.82});
  const shoe=new THREE.MeshStandardMaterial({color:0xe5e1d5,roughness:.48});
  const sole=new THREE.MeshStandardMaterial({color:0x17191b,roughness:.7});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.82,2.05,10,16),shirt);torso.position.y=5.18;torso.scale.set(.88,1,.62);torso.castShadow=true;player.add(torso);
  const waist=new THREE.Mesh(new THREE.CylinderGeometry(.68,.78,.5,16),pants);waist.position.y=3.72;waist.castShadow=true;player.add(waist);
  const collar=new THREE.Mesh(new THREE.TorusGeometry(.43,.09,6,16),shirtDark);collar.position.set(0,6.45,0);collar.rotation.x=Math.PI/2;collar.scale.z=.62;player.add(collar);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.32,.38,.62,12),skin);neck.position.y=7.02;neck.castShadow=true;player.add(neck);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.68,24,18),skin);head.position.y=7.82;head.scale.set(.78,1.05,.76);head.castShadow=true;player.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.72,24,10,0,Math.PI*2,0,Math.PI*.48),new THREE.MeshStandardMaterial({color:0x17120f,roughness:.9}));hair.position.y=8.17;hair.scale.set(.82,1,.78);hair.castShadow=true;player.add(hair);
  const earMat=skin.clone();earMat.side=THREE.DoubleSide;
  for(const x of [-.57,.57]){const ear=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),earMat);ear.position.set(x,7.84,.01);ear.scale.set(.55,1,.35);player.add(ear)}
  const playerLimbs=[];
  function limb(x,y,z,r,len,mat,segments=8){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,5,segments),mat);m.position.y=-len*.5-r;m.castShadow=true;g.add(m);g.position.set(x,y,z);player.add(g);return g}
  const leftArm=limb(-1.08,6.15,0,.22,1.72,skin),rightArm=limb(1.08,6.15,0,.22,1.72,skin);
  leftArm.rotation.z=.08;rightArm.rotation.z=-.08;
  const leftLeg=limb(-.48,3.55,0,.32,2.25,pants),rightLeg=limb(.48,3.55,0,.32,2.25,pants);
  playerLimbs.push(leftArm,rightArm,leftLeg,rightLeg);
  for(const leg of [leftLeg,rightLeg]){const foot=new THREE.Mesh(new THREE.BoxGeometry(.66,.42,1.08),shoe);foot.position.set(0,-2.72,.28);foot.castShadow=true;leg.add(foot);const bottom=new THREE.Mesh(new THREE.BoxGeometry(.68,.12,1.12),sole);bottom.position.set(0,-2.94,.29);leg.add(bottom)}
  player.userData.limbs={leftArm,rightArm,leftLeg,rightLeg};player.scale.set(.92,.92,.92);player.position.set(0,0,20);scene.add(player);
  // car
  const car=new THREE.Group(); const cMat=new THREE.MeshPhysicalMaterial({color:0xd52f35,metalness:.65,roughness:.22,clearcoat:1,clearcoatRoughness:.12});
  const lower=box(6.8,1.7,13,0,2.1,0,cMat);car.remove(lower);car.add(lower);lower.position.set(0,2.1,0);
  const hood=new THREE.Mesh(new THREE.BoxGeometry(6.5,.48,4.2),cMat);hood.position.set(0,3.15,-4.25);hood.rotation.x=-.08;hood.castShadow=true;car.add(hood);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(5.7,2,6.5),new THREE.MeshPhysicalMaterial({color:0x18232b,metalness:.9,roughness:.12,clearcoat:1,clearcoatRoughness:.08,transparent:true,opacity:.92}));cabin.position.set(0,4.2,-.5);cabin.castShadow=true;car.add(cabin);
  const spoiler=new THREE.Mesh(new THREE.BoxGeometry(6.4,.16,.9),new THREE.MeshStandardMaterial({color:0x17191c,metalness:.7,roughness:.28}));spoiler.position.set(0,3.5,5.8);car.add(spoiler);
  const wheelMat=new THREE.MeshStandardMaterial({color:0x090909,roughness:.65});const wheels=[];for(const x of [-3.55,3.55])for(const z of [-4,4]){const w=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,.9,16),wheelMat);w.rotation.z=Math.PI/2;w.position.set(x,1.25,z);w.castShadow=true;car.add(w);wheels.push(w)}
  car.position.set(0,0,32);scene.add(car);let inCar=false;
  // traffic
  function spawnTraffic(){for(let i=0;i<18;i++){let g=new THREE.Group();let color=new THREE.Color().setHSL(Math.random(),.65,.45);let m=new THREE.Mesh(new THREE.BoxGeometry(5,2,9),new THREE.MeshStandardMaterial({color,metalness:.35,roughness:.25}));m.position.y=1.8;m.castShadow=true;g.add(m);let isNS=Math.random()<.5;if(isNS){g.position.set((Math.floor(Math.random()*13)-6)*100,0,(Math.random()-0.5)*1100);g.rotation.y=0}else{g.position.set((Math.random()-0.5)*1100,0,(Math.floor(Math.random()*13)-6)*100);g.rotation.y=Math.PI/2}g.userData={axis:isNS?'z':'x',speed:8+Math.random()*13};scene.add(g);cars.push(g)}}spawnTraffic();
  // pedestrians
  for(let i=0;i<26;i++){let g=new THREE.Group();let shirt=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1.5,4,6),new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(Math.random(),.55,.55)}));shirt.position.y=1.8;shirt.castShadow=true;g.add(shirt);let head=new THREE.Mesh(new THREE.SphereGeometry(.48,8,6),new THREE.MeshStandardMaterial({color:0xad7357}));head.position.y=3.3;g.add(head);g.position.set((Math.floor(Math.random()*12)-6)*100+(Math.random()*10-5),0,(Math.floor(Math.random()*12)-6)*100+(Math.random()*10-5));g.userData.dir=Math.random()*Math.PI*2;scene.add(g);peds.push(g)}
  // mission marker
  const marker=new THREE.Mesh(new THREE.CylinderGeometry(5,5,.3,32,1,true),new THREE.MeshBasicMaterial({color:0x40bfff,transparent:true,opacity:.55,depthWrite:false}));marker.position.set(100,2,-200);scene.add(marker);
  // lights
  const lampMat=new THREE.MeshStandardMaterial({color:0xeef5d1,emissive:0xfff1aa,emissiveIntensity:2});for(let i=-500;i<=500;i+=100){for(const z of [-55,55]){let pole=box(.35,14,.35,i,7,z,new THREE.MeshStandardMaterial({color:0x2b2b28,metalness:.7,roughness:.35}));let bulb=new THREE.Mesh(new THREE.SphereGeometry(.8,8,6),lampMat);bulb.position.set(i,14,z);scene.add(bulb)}}
  const keys={};let pointer=false,px=0,py=0, speed=0, angle=0, wanted=0, health=100, money=250, mission='Find the blue marker';
  const keyDown=e=>{keys[e.key.toLowerCase()]=true;if(e.key==='e'||e.key==='E')inCar=!inCar;if(e.key===' '){e.preventDefault();shoot()}};const keyUp=e=>{keys[e.key.toLowerCase()] = false};
  window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);renderer.domElement.addEventListener('mousedown',e=>{pointer=true;px=e.clientX;py=e.clientY});window.addEventListener('mouseup',()=>pointer=false);window.addEventListener('mousemove',e=>{if(pointer){angle-= (e.clientX-px)*.002;px=e.clientX;py=e.clientY}});
  // mobile
  const touchMove=dir=>{keys[dir]=true};const touchStop=dir=>{keys[dir]=false};
  window.__touchMove=touchMove;window.__touchStop=touchStop;
  function shoot(){if(!inCar){let origin=player.position.clone().add(new THREE.Vector3(0,5,0));let dir=new THREE.Vector3(-Math.sin(angle),-.03,-Math.cos(angle));let b=new THREE.Mesh(new THREE.SphereGeometry(.18,6,4),new THREE.MeshBasicMaterial({color:0xffdd55}));b.position.copy(origin);b.userData.vel=dir.multiplyScalar(55);scene.add(b);bullets.push(b)}}
  let last=performance.now(), clock=0;
  function animate(now){requestAnimationFrame(animate);let dt=Math.min((now-last)/1000,.04);last=now;clock+=dt;
   if(keys.w||keys.arrowup)speed+=22*dt;if(keys.s||keys.arrowdown)speed-=28*dt;if(!keys.w&&!keys.s&&!keys.arrowup&&!keys.arrowdown)speed*=Math.pow(.96,dt*60);speed=THREE.MathUtils.clamp(speed,-14,32);if(keys.a||keys.arrowleft)angle+=dt*(inCar?1.7:.9)*(speed>=0?1:-1);if(keys.d||keys.arrowright)angle-=dt*(inCar?1.7:.9)*(speed>=0?1:-1);
   const dx=-Math.sin(angle)*speed*dt,dz=-Math.cos(angle)*speed*dt;
   if(inCar){car.rotation.y=angle;car.position.x+=dx;car.position.z+=dz;car.position.x=THREE.MathUtils.clamp(car.position.x,-680,680);car.position.z=THREE.MathUtils.clamp(car.position.z,-680,680);for(const w of wheels)w.rotation.x-=speed*dt*1.2}else{player.rotation.y=angle;player.position.x+=dx;player.position.z+=dz;player.position.x=THREE.MathUtils.clamp(player.position.x,-680,680);player.position.z=THREE.MathUtils.clamp(player.position.z,-680,680);const gait=clock*Math.abs(speed)*.38;const moving=Math.abs(speed)>.8;player.position.y=Math.abs(Math.sin(gait))* (moving?.14:0);const limbs=player.userData.limbs;if(limbs){limbs.leftLeg.rotation.x=moving?Math.sin(gait)*.55:0;limbs.rightLeg.rotation.x=moving?Math.sin(gait+Math.PI)*.55:0;limbs.leftArm.rotation.x=moving?Math.sin(gait+Math.PI)*.38:0;limbs.rightArm.rotation.x=moving?Math.sin(gait)*.38:0}}
   const actor=inCar?car:player;
   marker.rotation.y+=dt;marker.position.y=2+Math.sin(clock*2)*.5;
   if(actor.position.distanceTo(marker.position)<12){money+=500;mission='Mission complete — $500';marker.position.set((Math.random()-.5)*900,2,(Math.random()-.5)*900);wanted=Math.max(wanted,1)}
   for(const c of cars){c.position[c.userData.axis]+=c.userData.speed*dt;if(c.position[c.userData.axis]>620)c.position[c.userData.axis]=-620;if(c.position[c.userData.axis]<-620)c.position[c.userData.axis]=620;if(c.position.distanceTo(actor.position)<8){health=Math.max(0,health-10*dt);wanted=Math.max(wanted,1)}}
   for(const p of peds){p.position.x+=Math.cos(p.userData.dir)*2*dt;p.position.z+=Math.sin(p.userData.dir)*2*dt;p.rotation.y=-p.userData.dir+Math.PI/2;if(Math.random()<.002)p.userData.dir=Math.random()*Math.PI*2}
   for(let i=bullets.length-1;i>=0;i--){let b=bullets[i];b.position.addScaledVector(b.userData.vel,dt);if(b.position.length()>900||b.position.y<0){scene.remove(b);bullets.splice(i,1)}}
   wanted*=Math.pow(.995,dt*60);if(wanted<.05)wanted=0;
   // chase camera
   const back=inCar?16:10.5, h=inCar?8.5:6.8;
   const target=actor.position.clone();camera.position.lerp(new THREE.Vector3(target.x+Math.sin(angle)*back,target.y+h,target.z+Math.cos(angle)*back),1-Math.pow(.001,dt));camera.lookAt(target.x,target.y+(inCar?3:5),target.z);
   // day/night subtle cycle
   const daylight=.78+.22*Math.sin(clock*.015);renderer.toneMappingExposure=.72+daylight*.28;
   renderer.render(scene,camera);
   if(Math.floor(now/120)!==Math.floor((now-dt*1000)/120))setHud({speed:Math.round(Math.abs(speed)*7),health:Math.ceil(health),wanted:Math.ceil(wanted),money,mission});
  }requestAnimationFrame(animate);
  const resize=()=>{camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight)};window.addEventListener('resize',resize);
  return ()=>{window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.removeEventListener('resize',resize);renderer.dispose();el.removeChild(renderer.domElement)}} ,[]);
 const stars='★'.repeat(hud.wanted);
 return <><div ref={host} className="game"/><div className="hud"><div className="brand"><b>VICE</b><span>HORIZON</span></div><div className="stats"><div>${hud.money.toLocaleString()}</div><div>{stars||'☆'} <small>WANTED</small></div></div><div className="mission"><small>MISSION</small><b>{hud.mission}</b></div><div className="speed"><b>{hud.speed}</b><small>KM/H</small></div><div className="health"><div style={{width:hud.health+'%'}}/></div></div><div className="help">WASD / ARROWS · Drive & Move &nbsp; E · Exit/Enter &nbsp; MOUSE · Aim &nbsp; SPACE · Fire</div><div className="mobile"><button onPointerDown={()=>window.__touchMove('w')} onPointerUp={()=>window.__touchStop('w')}>▲</button><div><button onPointerDown={()=>window.__touchMove('a')} onPointerUp={()=>window.__touchStop('a')}>◀</button><button onPointerDown={()=>window.__touchMove('s')} onPointerUp={()=>window.__touchStop('s')}>▼</button><button onPointerDown={()=>window.__touchMove('d')} onPointerUp={()=>window.__touchStop('d')}>▶</button></div></div></>
}
createRoot(document.getElementById('root')).render(<App/>);
