// Phones and tablets only: play in landscape and in fullscreen.
// Desktop browsers are never touched by this module.
const PLAY='#start,#patrol,#invasion,#course,#pier,#meridian,#restart,#retry,#practice'
export function mobile34({mode,pause}){
 const phone=matchMedia('(hover:none) and (pointer:coarse)')
 if(!phone.matches)return {active:false}
 const root=document.documentElement
 const canFullscreen=!!(root.requestFullscreen||root.webkitRequestFullscreen)
 const inFullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
 const gate=document.createElement('div')
 gate.id='gate34';gate.hidden=true;gate.setAttribute('role','alertdialog')
 gate.innerHTML='<div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm4 17h2"/></svg>'+
   '<h2></h2><p></p><button type="button"></button></div>'
 document.body.append(gate)
 const [title,text,button]=['h2','p','button'].map(t=>gate.querySelector(t))
 document.body.classList.add('mobile34')

 let entering=false
 async function enter(){
   entering=true
   try{
     if(canFullscreen&&!inFullscreen()){
       const go=root.requestFullscreen||root.webkitRequestFullscreen
       await go.call(root,{navigationUI:'hide'})
     }
   }catch{}
   try{await screen.orientation?.lock?.('landscape')}catch{}
   // Give the browser a moment to finish resizing before judging fullscreen.
   setTimeout(()=>{entering=false;check()},900)
 }
 // Every button that starts play is a user gesture, so ask for fullscreen there.
 document.addEventListener('click',e=>{
   if(e.isTrusted&&e.target.closest?.(PLAY))enter()
 },true)
 button.addEventListener('click',async()=>{await enter();check()})

 let shown=''
 function show(kind){
   if(kind===shown)return
   shown=kind
   gate.hidden=!kind
   if(kind==='rotate'){
     title.textContent='Rotate your device'
     text.textContent='Aegis plays in landscape. Turn your phone sideways to continue.'
     button.hidden=true
   }else if(kind==='fullscreen'){
     title.textContent='Fullscreen required'
     text.textContent='Tap to return to fullscreen and landscape. The game is paused.'
     button.textContent='Resume in fullscreen';button.hidden=false
   }
 }
 let resume=false
 function check(){
   const portrait=innerHeight>innerWidth
   const playing=mode()==='play'
   const lostFullscreen=canFullscreen&&!entering&&!inFullscreen()&&(playing||resume)
   if(portrait){
     if(playing){pause();resume=true}
     show('rotate')
   }else if(lostFullscreen){
     if(playing)pause()
     resume=true
     show('fullscreen')
   }else{
     if(!entering&&(inFullscreen()||!canFullscreen))resume=false
     show('')
   }
 }
 for(const type of ['resize','orientationchange','fullscreenchange','webkitfullscreenchange'])addEventListener(type,check)
 document.addEventListener('fullscreenchange',check)
 setInterval(check,500)
 check()
 return {active:true,enter}
}
