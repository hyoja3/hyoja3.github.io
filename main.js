import {harbor} from './harbor.js?v=20'
import {currents} from './currents.js?v=20'
const $=s=>document.querySelector(s)
const header=$('header'),menu=$('#menu'),dialog=$('dialog')
const sections=[...document.querySelectorAll('main>section')]
const links=[...document.querySelectorAll('nav a')]
const flow=currents()
const pin={
 point:null,
 set(point){
  pin.point=point
  document.body.classList.toggle('pinned',!!point)
  for(const canvas of [$('#harbor'),$('#expanded')]){
   canvas.setAttribute('aria-pressed',String(!!point))
   canvas.setAttribute('aria-label',point?'Release sun over Liberty Harbor':'Pin sun over Liberty Harbor')
  }
  scene.reset()
  expanded.reset()
 }
}
const scene=harbor($('#harbor'),pin,$('#river'))
const art=$('#expanded')
const expanded=harbor(art,pin)
let elapsed=0,last=0,prev=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function icon(el,id,label){
 el.querySelector('use').setAttribute('href','#'+id)
 el.title=label;el.setAttribute('aria-label',label)
}
function toggleMenu(active){
 header.classList.toggle('open',active)
 menu.setAttribute('aria-expanded',active)
}
menu.onclick=()=>toggleMenu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)})
function scrollState(){
 header.classList.toggle('solid',scrollY>35)
 let current=sections.findLastIndex(s=>s.getBoundingClientRect().top<=innerHeight*.34)
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)current=3
 links.forEach((link,i)=>i===current?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'))
}
addEventListener('scroll',scrollState,{passive:true})
const miniatures=[...document.querySelectorAll('article canvas')]
function sketch(c,k,t){
 const g=c.getContext('2d')
 if(c.width!==360)c.width=c.height=360
 g.clearRect(0,0,360,360)
 g.font='bold 17px monospace';g.textAlign='center'
 const cos=Math.cos,sin=Math.sin
 for(let i=0;i<36;i++)for(let j=0;j<18;j++){
  let a=i*Math.PI/18,b=j*Math.PI/9,x,y,z
  if(!k){x=cos(a)*sin(b);y=sin(a)*sin(b);z=cos(b)}
  if(k===1){x=cos(a)*(.73+.35*cos(b));z=sin(a)*(.73+.35*cos(b));y=.35*sin(b)}
  if(k===2){x=i/18-1;z=j/9-1;y=.35*sin(4*x+t)*cos(2*z+t)+.25*cos(4*z+t)}
  let X=x*cos(t)-z*sin(t),Z=z*cos(t)+x*sin(t),Y=y*cos(.55)+Z*sin(.55)
  let depth=Z*cos(.55)-y*sin(.55)
  g.globalAlpha=Math.min(1,.57+depth*.44)
  g.fillStyle=k===1?('#7ed7d2'):('#ffb383')
  g.fillText(depth>.38?'#':depth>0?'+':'.',180+X*141,184+Y*141)
 }
}
function render(force=false){
 if(dialog.open)return expanded.frame(elapsed,paused)
 const drawHarbor=force||scrollY<$('#home').offsetHeight||scene.changed
 if(drawHarbor){
  scene.frame(elapsed,paused)
  flow.setWater(scene.water)
 }
 flow.frame(performance.now(),elapsed,drawHarbor)
 miniatures.forEach((c,k)=>{let r=c.getBoundingClientRect();if(force||r.bottom>0&&r.top<innerHeight)sketch(c,k,elapsed*.00028+.55)})
}
function draw(t){
 if(!paused)elapsed+=Math.min(t-last,90)
 const moved=dialog.open?expanded.changed:scene.changed||flow.changed
 if(moved||(!paused&&t-prev>38)){
  render();prev=t
 }
 last=t
 requestAnimationFrame(draw)
}
function setMotion(){
 flow.setPaused(paused)
 document.body.classList.toggle('paused',paused)
 for(let b of [$('#motion'),$('#galleryMotion')])icon(b,paused?'play':'pause',paused?'Play animation':'Pause animation')
}
$('#motion').onclick=$('#galleryMotion').onclick=()=>{paused=!paused;setMotion();render(true)}
$('#view').onclick=()=>{dialog.showModal();expanded.build();expanded.frame(elapsed,paused)}
$('#exit').onclick=()=>dialog.close()
dialog.onclose=()=>{scene.reset();render(true)}
function refresh(){
 scene.build();render(true);scrollState()
}

new ResizeObserver(()=>{if(dialog.open){expanded.build();expanded.frame(elapsed,paused)}}).observe(art)
new ResizeObserver(refresh).observe($('#home'))
setMotion();refresh();requestAnimationFrame(draw)
