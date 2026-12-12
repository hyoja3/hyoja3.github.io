import {harbor} from './harbor.js?v=3'
import create,{meta} from './art/pieces/liberty-harbor-dawn.js'
const $=s=>document.querySelector(s)
const header=$('header'),menu=$('#menu'),dialog=$('dialog')
const sections=[...document.querySelectorAll('main>section')]
const links=[...document.querySelectorAll('nav a')]
const scene=harbor($('#harbor'))
const art=$('#original'),ctx=art.getContext('2d')
art.width=meta.cols*10;art.height=meta.rows*10
let original,elapsed=0,last=0,prev=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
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
function paintOriginal(){
 original??=create()
 const {text,color}=original(elapsed/1000)
 ctx.fillStyle='#060a12';ctx.fillRect(0,0,art.width,art.height)
 for(let y=0;y<meta.rows;y++)for(let x=0;x<meta.cols;x++){
  let i=y*(meta.cols+1)+x,c=meta.palette[color[i]]
  if(!c)continue
  const l=parseInt(c.substring(1,3),16)*.3+parseInt(c.substring(3,5),16)*.6+parseInt(c.substring(5,7),16)*.1
  ctx.fillStyle=c;ctx.beginPath();ctx.arc(x*10+5,y*10+5,Math.max(.1,(l-76)/31),0,Math.PI*2);ctx.fill()
 }
}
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
 if(dialog.open)return paintOriginal()
 if(force||scrollY<$('#home').offsetHeight)scene.frame(elapsed)
 miniatures.forEach((c,k)=>{let r=c.getBoundingClientRect();if(force||r.bottom>0&&r.top<innerHeight)sketch(c,k,elapsed*.00028+.55)})
}
function draw(t){
 if(!paused)elapsed+=Math.min(t-last,90)
 if(!dialog.open&&scene.changed&&scrollY<$('#home').offsetHeight||!paused&&t-prev>(dialog.open?65:38)){
  render();prev=t
 }
 last=t
 requestAnimationFrame(draw)
}
function setMotion(){
 document.body.classList.toggle('paused',paused)
 for(let b of [$('#motion'),$('#galleryMotion')])icon(b,paused?'play':'pause',paused?'Play animation':'Pause animation')
}
$('#motion').onclick=$('#galleryMotion').onclick=()=>{paused=!paused;setMotion();render(true)}
$('#view').onclick=()=>{dialog.showModal();paintOriginal()}
$('#exit').onclick=()=>dialog.close()
dialog.onclose=()=>render(true)
function refresh(){
 scene.build();render(true);scrollState()
}

new ResizeObserver(refresh).observe($('#home'))
setMotion();refresh();requestAnimationFrame(draw)

const filters=document.querySelectorAll('.filters button')
filters.forEach(button=>button.addEventListener('click',()=>{
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 document.querySelectorAll('.work details').forEach(item=>{
  item.hidden=button.dataset.group!=='all'&&item.dataset.group!==button.dataset.group
 })
 const projects=$('#projects')
 if(projects.getBoundingClientRect().top<0)projects.scrollIntoView({block:'start'})
 scrollState()
}))
