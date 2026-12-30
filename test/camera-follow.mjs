import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'

const browser=await chromium.launch({headless:true,executablePath:[process.env.STEEL_BROWSER,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(x=>x&&existsSync(x)),args:['--enable-webgl']})
try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL(resolve('test/diagnostics.html')).href+'#capture')
 await page.waitForFunction(()=>window.pilot!==undefined)

 // 1. Flight camera stays steady with the player's aim yaw while flying sideways/backward
 //    (no violent camera whip!), while the pilot body itself rotates smoothly along pathYaw.
 const flight=await page.evaluate(()=>{
  const p=pilot,camera=p.view.camera
  p.play(false,true);p.setFly(true);p.keys.clear()
  const cases={right:[10,0,0],left:[-10,0,0],backward:[0,0,10]}
  return Object.fromEntries(Object.entries(cases).map(([name,[x,y,z]])=>{
   p.look(0,0);p.pos.set(-120,160,360);p.vel.set(x,y,z)
   for(let i=0;i<60;i++){p.pose(1/60);p.cameraFrame(1/60)}
   const fwd=camera.getWorldDirection(p.pos.clone().set(0,0,0))
   return [name,{camYaw:Math.atan2(-fwd.x,-fwd.z),yaw:p.state().yaw,behindZ:camera.position.z-p.pos.z}]
  }))
 })
 for(const [dir,{camYaw,behindZ}] of Object.entries(flight)){
  assert(Math.abs(camYaw)<.08,`Camera should hold player aim while strafing/reversing (${dir}), got camYaw=${camYaw}`)
  assert(behindZ>.5,`Camera should stay behind look axis (${dir}), got behindZ=${behindZ}`)
 }
 console.log('FLIGHT FREE-CAMERA OK',flight)

 // 2. Genshin-style PC ground movement: full WASD camera-relative motion,
 //    character smoothly rotates to face travel direction, S keeps camera steady,
 //    sustained D gently follows camera behind lateral movement, and zoom works.
 const ground=await page.evaluate(()=>{
  const p=pilot,camera=p.view.camera
  const sim=(steps)=>{
   for(let i=0;i<steps;i++){p.motion(1/60);p.pose(1/60);p.cameraFrame(1/60)}
  }
  const run=(key,steps)=>{
   p.keys.clear()
   if(key)p.keys.add(key)
   sim(steps)
   p.keys.clear()
   return p.state()
  }
  const setup=()=>{
   p.keys.clear();p.pos.set(0,.021,320);p.vel.setScalar(0);p.setFly(false);p.look(0,0)
   sim(30)
   return p.state()
  }

  // Test D: moves camera-right (+X) and suit faces right (-PI/2)
  const sD0=setup()
  const sD=run('KeyD',45)
  const moveDX=sD.position[0]-sD0.position[0]
  const bodyTurnD=sD.bodyYaw
  const camFollowD=sD.yaw

  // Test A: moves camera-left (-X) and suit faces left (+PI/2)
  const sA0=setup()
  const sA=run('KeyA',45)
  const moveAX=sA.position[0]-sA0.position[0]
  const bodyTurnA=sA.bodyYaw

  // Test S: moves toward camera (+Z), suit faces camera (~PI), camera stays put (no whip!)
  const sS0=setup()
  const sS=run('KeyS',36)
  const moveSZ=sS.position[2]-sS0.position[2]
  const bodyBack=Math.abs(sS.bodyYaw)
  const camDriftS=Math.abs(sS.yaw-sS0.yaw)

  // Test aim lock: holding M (pulse) while moving D snaps bodyYaw toward camera yaw
  setup()
  p.keys.add('KeyD');p.keys.add('KeyM')
  sim(24);p.step(1/60)
  const sAim=p.state()
  const pulseHot=document.querySelector('#pulse').classList.contains('hot')
  p.keys.clear()

  // Test beam alias N
  p.keys.add('KeyN');p.step(1/60)
  const beamHot=document.querySelector('#laser').classList.contains('hot')
  p.keys.clear()

  // Test camera zoom
  setup();p.setZoom(0)
  for(let i=0;i<40;i++)p.cameraFrame(1/60)
  const d0=camera.position.distanceTo(p.pos)
  p.setZoom(3.5)
  for(let i=0;i<60;i++)p.cameraFrame(1/60)
  const d1=camera.position.distanceTo(p.pos)

  // Test ArrowLeft camera orbit + W moves along new camera direction
  setup()
  const sArrow=run('ArrowLeft',42)
  const h=sArrow.yaw,beforeW=sArrow.position
  const afterW=run('KeyW',24)
  const wx=afterW.position[0]-beforeW[0],wz=afterW.position[2]-beforeW[2]
  const forwardAlongArrow=-wx*Math.sin(h)-wz*Math.cos(h)

  // Test Story Mode cutscene pauses simulation cleanly
  p.story.start()
  const inCutscene=p.story.inCutscene
  const cutsceneClass=document.body.classList.contains('story-cutscene')
  p.story.stop()
  const afterStop=p.story.active||p.story.inCutscene

  return {
   landed:sD0.landed,
   moveDX,bodyTurnD,camFollowD,
   moveAX,bodyTurnA,
   moveSZ,bodyBack,camDriftS,
   aimDiff:Math.abs(Math.atan2(Math.sin(sAim.bodyYaw-sAim.yaw),Math.cos(sAim.bodyYaw-sAim.yaw))),
   pulseHot,beamHot,d0,d1,arrowYaw:h,forwardAlongArrow,
   inCutscene,cutsceneClass,afterStop
  }
 })

 assert(ground.landed,'Ground test should start on foot')
 assert(ground.moveDX>.5,`D should move right (+X), got ${ground.moveDX}`)
 assert(ground.bodyTurnD<-.5,`Suit should rotate right to face D movement, got ${ground.bodyTurnD}`)
 assert(ground.camFollowD<-.04,`Sustained D should gently follow camera right, got ${ground.camFollowD}`)
 assert(ground.moveAX<-.5,`A should move left (-X), got ${ground.moveAX}`)
 assert(ground.bodyTurnA>.5,`Suit should rotate left to face A movement, got ${ground.bodyTurnA}`)
 assert(ground.moveSZ>.5,`S should move toward camera (+Z), got ${ground.moveSZ}`)
 assert(ground.bodyBack>1.8,`S should turn suit toward camera, got |bodyYaw|=${ground.bodyBack}`)
 assert(ground.camDriftS<.03,`S should keep camera steady so player sees suit front, got drift=${ground.camDriftS}`)
 assert(ground.aimDiff<.18,`Firing should align suit facing to camera yaw, got diff=${ground.aimDiff}`)
 assert(ground.pulseHot,'M should activate palm pulse')
 assert(ground.beamHot,'N should activate twin beams')
 assert(ground.d1>ground.d0+1.2,`Camera zoom should pull camera back (${ground.d0} -> ${ground.d1})`)
 assert(ground.arrowYaw>.5,`ArrowLeft should orbit camera left, got ${ground.arrowYaw}`)
 assert(ground.forwardAlongArrow>.3,`W should move along new camera yaw, got ${ground.forwardAlongArrow}`)
 assert(ground.inCutscene&&ground.cutsceneClass,'Story cutscene should set inCutscene and body class')
 assert(!ground.afterStop,'story.stop() should cleanly reset story mode')
 console.log('GENSHIN PC MOVEMENT, CAMERA, ZOOM & STORY OK',ground)
}finally{await browser.close()}
