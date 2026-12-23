import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'

const browser=await chromium.launch({headless:true,executablePath:[process.env.STEEL_BROWSER,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(x=>x&&existsSync(x)),args:['--enable-webgl','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL(resolve('test/diagnostics.html')).href+'#capture')
 await page.waitForFunction(()=>window.pilot!==undefined)
 const alignment=await page.evaluate(()=>{
  const p=pilot,camera=p.view.camera
  p.play(false,true);p.setFly(true);p.look(0,0)
  const cases={right:[10,0,0],left:[-10,0,0],backward:[0,0,10]}
  return Object.fromEntries(Object.entries(cases).map(([name,[x,y,z]])=>{
   p.pos.set(-120,160,360);p.vel.set(x,y,z)
   for(let i=0;i<120;i++){p.pose(1/60);p.cameraFrame(1/60)}
   const forward=camera.getWorldDirection(p.pos.clone().set(0,0,0))
   const facing=(forward.x*x+forward.z*z)/(Math.hypot(forward.x,forward.z)*Math.hypot(x,z))
   const behind=(camera.position.x-p.pos.x)*x+(camera.position.z-p.pos.z)*z
   return [name,{facing,behind}]
  }))
 })
 for(const [direction,{facing,behind}] of Object.entries(alignment)){
  assert(facing>.96,`Camera did not face ${direction} travel: ${facing}`)
  assert(behind<-.5,`Camera was not behind the player while traveling ${direction}: ${behind}`)
 }
 console.log('CAMERA FOLLOW OK',alignment)
 const controls=await page.evaluate(()=>{
  const p=pilot,camera=p.view.camera
  p.keys.clear();p.pos.set(0,.021,320);p.vel.setScalar(0);p.setFly(false);p.look(0,0)
  for(let i=0;i<30;i++)p.step(1/60)
  const start=p.state().position
  p.keys.add('KeyA')
  for(let i=0;i<48;i++)p.step(1/60)
  const turned=p.state(),moved=Math.hypot(turned.position[0]-start[0],turned.position[2]-start[2])
  p.keys.delete('KeyA')
  const heading=turned.yaw,beforeW=turned.position
  p.keys.add('KeyW')
  for(let i=0;i<24;i++)p.step(1/60)
  p.keys.delete('KeyW')
  const afterW=p.state(),dx=afterW.position[0]-beforeW[0],dz=afterW.position[2]-beforeW[2]
  const forward=dx*Math.sin(heading)-dz*Math.cos(heading)
  const behind=(camera.position.x-afterW.position[0])*Math.sin(heading)-
    (camera.position.z-afterW.position[2])*Math.cos(heading)
  p.keys.add('KeyM');p.step(1/60)
  const pulse=document.querySelector('#pulse').classList.contains('hot')
  p.keys.delete('KeyM');p.keys.add('KeyN');p.step(1/60)
  const beam=document.querySelector('#laser').classList.contains('hot')
  p.keys.clear()
  return {landed:turned.landed,moved,yaw:heading,forward,behind,pulse,beam}
 })
 assert(controls.landed,'Keyboard turn test should start on foot')
 assert(controls.moved>.1,'A should move the pilot while turning left on foot')
 assert(controls.yaw>.5,'A should leave the pilot facing left')
 assert(controls.forward>.1,'W should continue in the new facing direction')
 assert(controls.behind<0,'The camera should remain behind the new heading')
 assert(controls.pulse,'M should activate the palm pulse')
 assert(controls.beam,'N should activate the twin beams')
 console.log('KEYBOARD TURNING AND ATTACK ALIASES OK',controls)
}finally{await browser.close()}
