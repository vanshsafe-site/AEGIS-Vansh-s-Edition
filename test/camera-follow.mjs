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
}finally{await browser.close()}
