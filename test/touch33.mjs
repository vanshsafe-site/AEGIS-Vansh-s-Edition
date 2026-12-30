// Verify Genshin-style mobile touch controls at the Chromium input boundary
// (landscape phone viewport where mobile34 allows play without rotate gate).
import {chromium} from 'playwright-core'
import {newGamePage} from './game-page.mjs'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'

const file=resolve(process.argv[2]||'test/diagnostics.html')
const exe=[process.env.STEEL_BROWSER,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&existsSync(p))
const browser=await chromium.launch({executablePath:exe,headless:true,args:['--enable-webgl']})
try{
 const page=await newGamePage(browser,{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 await page.addInitScript(()=>{
  Object.defineProperty(document,'fullscreenElement',{get:()=>document.documentElement,configurable:true})
 })
 const errors=[]
 page.on('pageerror',e=>errors.push(e.stack||String(e)))
 page.on('console',m=>{
  if(m.type()!=='error')return
  const text=m.text()
  if(/ERR_FILE_NOT_FOUND/.test(text)&&file.endsWith('diagnostics.html'))return
  errors.push(text)
 })
 const cdp=await page.context().newCDPSession(page)
 const finger=(id,x,y)=>({id,x:Math.round(x),y:Math.round(y),radiusX:4,radiusY:4})
 const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 const waitFrame=()=>page.evaluate(()=>new Promise(requestAnimationFrame))
 const tick=(n=1)=>page.evaluate(n=>{for(let i=0;i<n;i++){pilot.motion(1/60);pilot.pose(1/60);pilot.cameraFrame(1/60)}},n)
 const step=(n=1)=>page.evaluate(n=>{for(let i=0;i<n;i++)pilot.step(1/30)},n)
 const state=()=>page.evaluate(()=>{
  const s=pilot.state()
  return {mode:s.mode,yaw:s.yaw,bodyYaw:s.bodyYaw,pitch:s.pitch,camZoom:s.camZoom,flying:s.flying,landed:s.landed,launchAssist:s.launchAssist,forward:pilot.touch.forward,side:pilot.touch.side,enabled:pilot.touch.enabled,keys:[...pilot.keys],pos:s.position}
 })
 const control=action=>'#touch33 [data-touch="'+action+'"]:visible'
 const box=async action=>{
  const b=await page.locator(control(action)).boundingBox()
  assert(b,action+' missing')
  return b
 }

 await page.goto(pathToFileURL(file).href+'#capture',{timeout:90000})
 await page.waitForFunction(()=>window.pilot!==undefined,null,{timeout:90000})
 assert(await page.evaluate(()=>pilot.touch.enabled),'touch33 should enable on coarse touch device')

 // Start game via pilot so mobile34 fullscreen isn't required in headless Chromium
 await page.evaluate(()=>pilot.play())
 await waitFrame()
 await step(1)

 // Floating stick should be visible in landscape play
 const stickVisible=await page.locator('#stick33:not([hidden])').count()
 assert.equal(stickVisible,1,'Floating #stick33 should be visible in landscape play')

 // No button overlaps in landscape flight
 const layoutCheck=await page.evaluate(()=>{
  const buttons=[...document.querySelectorAll('#touch33 button')].filter(el=>el.offsetWidth&&el.offsetHeight)
  const failed=[]
  for(const b of buttons){
   const r=b.getBoundingClientRect()
   const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
   if(!b.contains(hit)||r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)
    failed.push(b.dataset.touch)
  }
  return failed
 })
 assert.deepEqual(layoutCheck,[],'Landscape touch buttons should not overlap or clip')

 // 1. Push floating stick straight up past ring -> boosts & launches from tower
 const s0=await state()
 assert(s0.launchAssist,'Should start on tower launch deck')
 const origin=finger(1,160,260),pushUp=finger(1,160,130)
 await send('touchStart',origin);await send('touchMove',pushUp);await waitFrame()
 const sBoost=await state()
 assert(sBoost.forward>.95,'Stick up should yield forward > 0.95, got '+sBoost.forward)
 assert(sBoost.keys.includes('ShiftLeft'),'Pushing stick past top ring should hold boost')
 assert(await page.locator('#stick33.boost').count()===1,'Stick should highlight gold in boost ring')
 await step(18)
 assert((await state()).flying,'Stick push up should launch from the tower')

 // 2. Multi-touch: hold stick + right-side drag camera orbit + Fire button
 const eyeStart=finger(2,500,150),eyeEnd=finger(2,580,190)
 const fb=await box('Fire'),firePt=finger(3,fb.x+fb.width/2,fb.y+fb.height/2)
 await send('touchStart',pushUp,eyeStart);await send('touchMove',pushUp,eyeEnd);await waitFrame()
 await send('touchStart',pushUp,eyeEnd,firePt);await waitFrame();await step(1)
 const sMulti=await state()
 assert(Math.abs(sMulti.yaw-sBoost.yaw)>.04,'Right-side drag should orbit camera yaw')
 assert(Math.abs(sMulti.pitch-sBoost.pitch)>.02,'Right-side drag should orbit camera pitch')
 assert(await page.locator('#pulse.hot').count()===1,'Fire button should activate pulse while moving and orbiting')
 await send('touchCancel');await waitFrame();await step(1)
 const sNeutral=await state()
 assert.deepEqual(sNeutral.keys,[],'touchcancel should release all keys')
 assert.equal(Math.abs(sNeutral.forward)+Math.abs(sNeutral.side),0,'touchcancel should reset analog stick')

 // 3. Left stick right strafe on ground rotates suit to face right (Genshin style)
 await page.evaluate(()=>{pilot.keys.clear();pilot.pos.set(0,.021,320);pilot.vel.setScalar(0);pilot.setFly(false);pilot.look(0,0)})
 await tick(20)
 const g0=await state()
 await send('touchStart',finger(1,160,260))
 await send('touchMove',finger(1,245,260))
 await waitFrame();await tick(40)
 const gR=await state()
 assert(gR.side>.9,'Stick right should yield side > 0.9, got '+gR.side)
 assert(gR.pos[0]-g0.pos[0]>.5,'Stick right should move pilot right on ground')
 assert(gR.bodyYaw<-.5,'Stick right should rotate suit right on ground, got '+gR.bodyYaw)
 await send('touchEnd');await waitFrame()

 // 4. Two-finger pinch zoom on right side
 const z0=(await state()).camZoom
 await send('touchStart',finger(1,500,180),finger(2,620,180))
 await send('touchMove',finger(1,450,180),finger(2,670,180))
 await waitFrame()
 const zIn=(await state()).camZoom
 await send('touchMove',finger(1,540,180),finger(2,580,180))
 await waitFrame()
 const zOut=(await state()).camZoom
 await send('touchEnd');await waitFrame()
 assert(zIn<z0,'Pinch out should zoom camera closer')
 assert(zOut>zIn,'Pinch in should zoom camera farther')

 // 5. Drag on Laser button aims while firing
 const lb=await box('Laser'),ly=lb.y+lb.height/2,lx=lb.x+lb.width/2
 const yBefore=(await state()).yaw
 await send('touchStart',finger(1,lx,ly))
 await send('touchMove',finger(1,lx-50,ly-25))
 await waitFrame();await step(1)
 assert(await page.locator('#laser.hot').count()===1,'Laser button should fire beam')
 assert(Math.abs((await state()).yaw-yBefore)>.02,'Dragging on Laser button should aim camera')
 await send('touchEnd');await waitFrame();await step(1)
 assert(await page.locator('#laser.hot').count()===0,'Releasing Laser should stop beam')

 assert.deepEqual(errors,[],'Expected zero page/console errors')
 console.log('GENSHIN MOBILE TOUCH OK',{launch:sBoost.forward,multiYawDelta:+(sMulti.yaw-sBoost.yaw).toFixed(3),strafeX:+(gR.pos[0]-g0.pos[0]).toFixed(2),bodyYawR:+gR.bodyYaw.toFixed(2),pinch:{z0:+z0.toFixed(2),zIn:+zIn.toFixed(2),zOut:+zOut.toFixed(2)}})
}finally{await browser.close()}
