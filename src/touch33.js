// Touch uses the normal game actions. Movement uses a Genshin-style floating
// analog joystick (push past the top ring to boost/launch), right-side drag
// orbits the camera freely, and two fingers on the right pinch to zoom.
const glyphs={
 Pause:'M8 5v14M16 5v14',Lift:'M5 11l7-7 7 7M5 19l7-7 7 7',
 Lower:'M5 5l7 7 7-7M5 13l7 7 7-7',Boost:'M3 19 12 3l9 16-9-5zm9-16v11',
 Strike:'M4 13V7l4-1 1-3 4 1 4 2 3 3-3 6-4 5H7l-4-7 4-2 5 1M9 5l-1 5m5-6-1 6m5-4-1 5',
 Flip:'M6 17c-4-8 9-16 13-9 4 8-11 13-14 3M5 6v5h5',
 Loop:'M4 20c19-2 17-17 8-17-10 0-9 14 8 17m-3-5 3 5-5 1',
 Dash:'M7 5l7 7-7 7m7-14 7 7-7 7M2 12h5',Dive:'M5 4l7 16 7-16-7 4z',
 Drift:'M4 8q2-5 6-3l11 6-11 5q-5 3-6 0M3 12h11M3 20h8',
 Reverse:'M6 20v-9a6 6 0 0 1 12 0v5m-4-4 4 4 4-4',
 Dodge:'M7 7 3 12l4 5m10 0 4-5-4-5M3 12h18',
 Grab:'M5 11V5m4 5V3m4 7V4m4 7V6M5 9v5q1 7 7 7t9-10l-4 3',
 Pier:'M3 15h18M6 20l6-9 6 9M12 3a7 7 0 1 1-.01 0M12 3v7l6 3M6 13l6-3'
}
function button([action,label,icon=label,id='']){
 const graphic=glyphs[icon]?'<path d="'+glyphs[icon]+'"/>':'<use href="#i-'+icon+'"/>'
 return '<button type="button" aria-label="'+label+'" data-touch="'+action+'" data-meter="'+id+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+graphic+'</svg><span>'+label+'</span></button>'
}
const back=['@main','Back','x']
const banks={
 main:[
  ['ShiftLeft','Boost'],['KeyC','Lower'],['Space','Lift'],
  ['@moves','Moves','run'],['KeyJ','Strike'],['Laser','Beam','lasers'],
  ['@skills','Skills','all'],['KeyK','Guard','badge'],['Fire','Pulse','pulse']
 ],
 skills:[
  ['Digit1','Core','core','coreSkill'],['Digit2','Salvo','swarm','swarmSkill'],['Digit3','Flame','fire','burnSkill'],
  ['Digit4','Sweep','sweep','sweepSkill'],['Digit5','Shield','field','fieldSkill'],['Digit6','Tether','tether','tetherSkill'],
  back,['KeyQ','Shock','shock','burst'],['KeyX','Rift','fracture','rift']
 ],
 moves:[
  ['KeyU','Loop'],['KeyV','Flip'],['KeyZ','Reverse'],
  back,['KeyB','Dash'],['KeyE','Dive'],
  ['@tactics','Tactics','gate'],['AltLeft','Drift'],['KeyF','Flight','flight']
 ],
 tactics:[
  ['KeyI','Tower','home'],['KeyG','Pier'],['KeyT','Grab'],
  ['Tab','Focus','pulse'],['KeyL','Dodge'],['KeyJ','Strike'],
  back,['KeyK','Guard','badge'],['KeyE','Dive']
 ]
}
function interface33(){
 const panel=document.createElement('section')
 panel.id='touch33'
 panel.setAttribute('aria-label','Touch controls')
 panel.innerHTML='<div id="stick33" role="img" aria-label="Movement stick" hidden><i></i><span>Move</span></div>'+button(['Pause','Pause'])+
   Object.entries(banks).map(([name,list])=>'<div data-bank="'+name+'">'+list.map(button).join('')+'</div>').join('')
 document.body.append(panel)
 return panel
}

function touchHelp(enabled){
 const dialog=document.createElement('dialog')
 dialog.id='touchHelp33'
 dialog.setAttribute('aria-labelledby','touchTitle33')
 dialog.innerHTML='<form method="dialog"><button aria-label="Close" value="close"><svg><use href="#i-x"/></svg></button>'+
   '<h2 id="touchTitle33">Touch controls</h2>'+
   '<p><b>Move</b> Drag anywhere on the left for 360° camera-relative movement. Push straight up past the ring and hold to boost or launch from the tower.</p>'+
   '<p><b>Camera</b> Swipe anywhere on the right to orbit freely, or drag directly on an attack button while firing. Pinch with two fingers on the right to zoom.</p>'+
   '<p><b>Skills</b> Tap for eight powers. Keep Flame or Tether pressed. Back returns to your primary attacks.</p>'+
   '<p><b>Moves</b> Steer sideways and tap Flip for a barrel roll. Tap Loop with enough altitude. Open Tactics for focus, dodges, grabs and travel.</p>'+
   '<p><b>Meridian</b> Open Pause and tap Meridian to visit the skyport. Defend the flight deck or fly back to the city.</p>'+
   '<p><b>Invasion</b> Destroy six relays. At 50% the core restores its shield. Break three new relays, then finish the core.</p>'+
   '<p><b>Hangar &amp; pier</b> Drag to rotate your suit. Tap a suit in the hangar to select it. At a ride entrance, tap the prompt to board or leave.</p>'+
   '<button value="manual">Flight manual &amp; practice <svg><use href="#i-chev"/></svg></button></form>'
 document.body.append(dialog)
 const help=document.getElementById('help')
 // Keep the existing practice menu available even in touch layout.
 help.addEventListener('click',e=>{
   if(!enabled()||!e.isTrusted)return
   e.stopImmediatePropagation()
   dialog.returnValue=''
   dialog.showModal()
 },true)
 dialog.addEventListener('close',()=>{if(dialog.returnValue==='manual')help.click()})
}

export function touch33({canvas,mode,aim,zoom=()=>{},shoot,pause,riding,dead,options}){
 const body=document.body, panel=interface33(), stick=panel.querySelector('#stick33')
 const knob=stick.firstElementChild, label=stick.lastElementChild
 const pointers=new Map(),held=new Map(),hardware=new Set(),camPointers=[]
 const landscape=matchMedia('(orientation: landscape)')
 let side=0,forward=0,enabled=false,clearing=false,stickPointer=null,pinchDist=0
 function syncConsole(){
   const consoleMode=enabled&&landscape.matches
   body.classList.toggle('console33',consoleMode)
   const visible=consoleMode&&mode()==='play'&&!riding()&&!dead()
   if(!visible&&(pointers.size||stickPointer)&&!clearing){clear();return}
   if(!stickPointer){
     stick.hidden=!visible
     stick.classList.remove('active','boost')
     stick.style.removeProperty('left');stick.style.removeProperty('top')
     knob.style.removeProperty('transform')
     if(label.textContent!=='Move')label.textContent='Move'
   }
 }
 function enable(value){
   if(enabled===value)return
   enabled=value
   body.classList.toggle('touch33',value)
   if(!value)clear()
   syncConsole()
 }
 // On-screen controls are for phones and tablets only. Laptops and desktops
 // with a touchscreen keep the keyboard and mouse layout.
 const phone=()=>matchMedia('(hover:none) and (pointer:coarse)').matches
 enable(phone())
 touchHelp(()=>enabled)
 const controls=[...panel.querySelectorAll('[data-meter]:not([data-meter=""])')].map(b=>[b,document.getElementById(b.dataset.meter)])
 const meters=new MutationObserver(refresh)
 function refresh(){
   for(const [b,src] of controls){
     const val=src.lastElementChild.textContent
     const caption=val.includes('.')?val:b.getAttribute('aria-label')
     if(b.lastElementChild.textContent!==caption)b.lastElementChild.textContent=caption
     b.classList.toggle('charged',src.classList.contains('hot'))
   }
 }
 function bank(name){
   meters.disconnect()
   for(const el of panel.querySelectorAll('[data-bank]'))el.hidden=el.dataset.bank!==name
   if(name==='skills'){
     for(const [,src] of controls)meters.observe(src,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})
     refresh()
   }
 }
 bank('main')
 function send(code,on,cancel=false){
   if(code==='Fire'||code==='Laser')shoot(code==='Fire'?0:2,on,cancel)
   else if(!hardware.has(code))window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
 }
 function key(p,code,on,cancel=false){
   if(p.codes.has(code)===on)return
   const count=held.get(code)||0
   if(on){
     p.codes.add(code);held.set(code,count+1)
     if(!count)send(code,true)
   }else{
     p.codes.delete(code)
     if(count>1)held.set(code,count-1)
     else{held.delete(code);send(code,false,cancel)}
   }
 }
 function moveStick(p,dx,dy){
   const d=Math.hypot(dx,dy),r=p.radius||54
   const reach=Math.min(1,d/r),deadzone=.12
   const mag=reach<=deadzone?0:(reach-deadzone)/(1-deadzone)
   side=d>.001?(dx/d)*mag:0
   forward=d>.001?(-dy/d)*mag:0
   const k=d>.001?Math.min(d,r)/d:0
   knob.style.transform='translate('+(dx*k).toFixed(1)+'px,'+(dy*k).toFixed(1)+'px)'
   for(const [code,value] of [['KeyA',-side],['KeyD',side],['KeyW',forward],['KeyS',-forward]]){
     key(p,code,value>(p.codes.has(code)?.15:.28))
   }
   const boost=forward>.65&&d>r*(p.codes.has('ShiftLeft')?1:1.27)
   stick.classList.toggle('boost',boost)
   const text=boost?'Boost':'Move'
   if(label.textContent!==text)label.textContent=text
   key(p,'ShiftLeft',boost)
 }
 function removeCamPointer(p){
   const i=camPointers.indexOf(p)
   if(i>=0)camPointers.splice(i,1)
   if(camPointers.length<2)pinchDist=0
 }
 function release(id,cancel=false){
   const p=pointers.get(id)
   if(!p)return
   pointers.delete(id)
   removeCamPointer(p)
   if(p===stickPointer){
     stickPointer=null;side=forward=0
     stick.classList.remove('active','boost')
     stick.style.removeProperty('left');stick.style.removeProperty('top')
     knob.style.removeProperty('transform')
     if(label.textContent!=='Move')label.textContent='Move'
   }
   for(const code of p.codes)key(p,code,false,cancel)
   if(p.button&&![...pointers.values()].some(other=>other.button===p.button))p.button.classList.remove('held')
   syncConsole()
 }
 function clear(){
   if(clearing)return
   clearing=true
   for(const id of [...pointers.keys()])release(id,true)
   camPointers.length=0;pinchDist=0
   bank('main')
   clearing=false
   syncConsole()
 }
 function down(e){
   if(e.pointerType==='mouse'){
     if(e.isTrusted&&!pointers.size)enable(false)
     return
   }
   if(e.pointerType!=='touch'&&e.pointerType!=='pen')return
   if(!phone())return
   enable(true)
   if(mode()!=='play'||dead())return
   if(body.classList.contains('story-cutscene'))return
   const target=e.target
   const button=target.closest('#touch33 button')
   const ride=target.closest('#ride')
   if(!button&&!ride&&target!==canvas)return
   e.preventDefault()
   const action=button?.dataset.touch
   const node=button||ride||canvas
   if(action==='Pause'){pause();return}
   if(action?.startsWith('@')){bank(action.slice(1));return}
   if(ride){
     const code=target.closest('#rideChoice')?'KeyY':'Enter'
     send(code,true);send(code,false)
     return
   }
   const p={x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,button,codes:new Set()}
   pointers.set(e.pointerId,p)
   try{node.setPointerCapture(e.pointerId)}catch{}
   if(action){
     button.classList.add('held')
     key(p,action,true)
   }else if(!riding()&&p.x<innerWidth*.5&&!stickPointer){
     stickPointer=p
     stick.hidden=false
     stick.classList.add('active')
     const r=Math.max(44,stick.offsetWidth*.5||56)
     const rect=panel.getBoundingClientRect()
     const cx=Math.min(Math.max(p.x-rect.left,r+8),Math.max(r+8,rect.width*.5-r*.35))
     const cy=Math.min(Math.max(p.y-rect.top,r+48),Math.max(r+48,rect.height-r-8))
     stick.style.left=cx+'px';stick.style.top=cy+'px'
     p.ox=rect.left+cx;p.oy=rect.top+cy;p.radius=r
     moveStick(p,p.x-p.ox,p.y-p.oy)
   }else{
     camPointers.push(p)
     if(camPointers.length===2){
       pinchDist=Math.hypot(camPointers[0].x-camPointers[1].x,camPointers[0].y-camPointers[1].y)
     }
   }
 }
 function move(e){
   const p=pointers.get(e.pointerId)
   if(!p)return
   if(mode()!=='play'||dead()){clear();return}
   if(p===stickPointer){
     p.x=e.clientX;p.y=e.clientY
     moveStick(p,p.x-p.ox,p.y-p.oy)
     return
   }
   const dx=e.clientX-p.x,dy=e.clientY-p.y
   p.x=e.clientX;p.y=e.clientY
   if(camPointers.length===2&&camPointers.includes(p)){
     const d=Math.hypot(camPointers[0].x-camPointers[1].x,camPointers[0].y-camPointers[1].y)
     if(pinchDist>10)zoom((pinchDist-d)*.018)
     pinchDist=d
     return
   }
   const opts=options(),scale=Math.min(3.9,2200/innerWidth)*(opts.sensitivity||1)
   aim(dx*scale,dy*scale*(opts.invertY?-1:1))
 }
 window.addEventListener('pointerdown',down,{capture:true,passive:false})
 window.addEventListener('pointermove',move,true)
 for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,e=>release(e.pointerId,name!=='pointerup'),true)
 window.addEventListener('keydown',e=>{if(e.isTrusted)hardware.add(e.code)},true)
 window.addEventListener('keyup',e=>{if(e.isTrusted)hardware.delete(e.code)},true)
 window.addEventListener('resize',()=>{clear();syncConsole()})
 window.addEventListener('orientationchange',()=>{clear();syncConsole()})
 landscape.addEventListener('change',()=>{clear();syncConsole()})
 new MutationObserver(syncConsole).observe(body,{attributes:true,attributeFilter:['class','data-mode']})
 window.addEventListener('blur',()=>{hardware.clear();clear()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){hardware.clear();clear()}})
 // Prevent touch-generated mouse fallback from firing a second shot or turning the view.
 for(const type of ['mousemove','mousedown','mouseup']){
   window.addEventListener(type,e=>{if(enabled&&e.sourceCapabilities?.firesTouchEvents&&mode()==='play')e.stopImmediatePropagation()},true)
 }
 return {get side(){return side},get forward(){return forward},get enabled(){return enabled},down:code=>held.has(code),clear}
}
