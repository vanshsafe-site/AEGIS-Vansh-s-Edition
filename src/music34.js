// Background theme. The track is embedded at build time (see scripts/build.mjs)
// so the single-file build still works offline. Browsers block audio until the
// first tap or key press, so playback starts on the first gesture.
const source=typeof __MUSIC34__==='string'?__MUSIC34__:''
export function music34(){
 let audio=null,started=false
 const level={master:1,music:.5,muted:false}
 function volume(){return level.muted?0:Math.min(1,Math.max(0,level.master*level.music*.7))}
 function apply(){
   if(!audio)return
   audio.volume=volume()
   audio.muted=level.muted||audio.volume===0
 }
 function play(){
   if(!audio||document.hidden||level.muted||volume()===0)return
   audio.play().catch(()=>{})
 }
 function start(){
   if(started||!source)return
   started=true
   audio=new Audio(source)
   audio.loop=true
   audio.preload='auto'
   apply();play()
 }
 function set(changes){
   Object.assign(level,changes)
   apply()
   if(audio){if(level.muted||volume()===0)audio.pause();else play()}
 }
 for(const type of ['pointerdown','keydown','touchend'])
   addEventListener(type,start,{once:true,capture:true})
 document.addEventListener('visibilitychange',()=>{
   if(!audio)return
   if(document.hidden)audio.pause();else play()
 })
 return {start,set}
}
