import {harbor} from './harbor.js?v=43'
const $=s=>document.querySelector(s)
const header=$('header'),menu=$('#menu'),themeButton=$('#theme')
const sections=[...document.querySelectorAll('main>section')]
const links=[...document.querySelectorAll('nav a')]
const root=document.documentElement
let dark=root.dataset.theme==='dark'
let wheelAngle=dark?0:180
const wheel=themeButton.querySelector('.wheel')
const scene=harbor($('#harbor'),dark)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let elapsed=0,last=0,prev=0,paused=motion.matches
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
  g.fillStyle=dark?(k===1?'#7ed7d2':'#ffb383'):(k===1?'#00777e':'#12649d')
  g.fillText(depth>.38?'#':depth>0?'+':'.',180+X*141,184+Y*141)
 }
}
function render(force=false){
 if(force||scrollY<$('#home').offsetHeight)scene.frame(elapsed,motion.matches)
 miniatures.forEach((c,k)=>{let r=c.getBoundingClientRect();if(force||r.bottom>0&&r.top<innerHeight)sketch(c,k,elapsed*.00028+.55)})
}
function draw(t){
 if(!paused)elapsed+=Math.min(t-last,90)
 const moved=scene.changed&&scrollY<$('#home').offsetHeight
 if(moved||(!paused&&t-prev>38)){
  render();prev=t
 }
 last=t
 requestAnimationFrame(draw)
}
function setMotion(){
 document.body.classList.toggle('paused',paused)
 if(paused){
  scene.release()
  finishTransitions()
 }
 updateReveals(true)
 icon($('#motion'),paused?'play':'pause',paused?'Play animation':'Pause animation')
}
$('#motion').onclick=()=>{paused=!paused;setMotion();render(true)}
function syncTheme(){
 root.dataset.theme=dark?'dark':'light'
 const label=dark?'Switch to light mode':'Switch to dark mode'
 themeButton.title=label
 themeButton.setAttribute('aria-label',label)
 $('meta[name="theme-color"]').content=dark?'#080f19':'#e9f6ff'
}
themeButton.addEventListener('click',event=>{
 dark=!dark
 // Keep turning clockwise on both switches, including rapid repeat clicks.
 wheelAngle+=180
 wheel.style.transform='rotate('+wheelAngle+'deg)'
 const visible=scrollY<$('#home').offsetHeight
 scene.setNight(dark,event,visible&&!motion.matches)
 syncTheme()
 try{localStorage.setItem('jp-theme',root.dataset.theme)}catch{}
 render(true)
})
syncTheme()
function refresh(){
 scene.build();render(true);scrollState()
}

new ResizeObserver(refresh).observe($('#home'))

// Let content enter in reading order. Scrolling stops never leave text half shown.
const projects=$('#projects'),work=$('.work')
const filters=[...document.querySelectorAll('.filters button')]
const items=[...work.querySelectorAll('details')]
const entering=new Map(),folding=new Map()
const canAnimate=()=>!paused&&!motion.matches&&typeof work.animate==='function'
const ease='cubic-bezier(.2,.72,.24,1)'
let leaving=null
function enter(el,delay=0){
 entering.get(el)?.cancel()
 if(!canAnimate()||el.contains(document.activeElement))return
 const animation=el.animate([
  {opacity:0,transform:'translateY(18px)'},
  {opacity:1,transform:'translateY(0)'}
 ],{duration:480,delay,easing:ease,fill:'backwards'})
 entering.set(el,animation)
 animation.onfinish=animation.oncancel=()=>{
  if(entering.get(el)===animation)entering.delete(el)
 }
}
// Wait for the scroll to settle and leave a margin below incoming content.
// Keep the layout occupied, so navigation and scroll targets never move.
const reveals=[...document.querySelectorAll('#about .profile,#about p,#research>h2,#research article,#projects>div:first-child,.work details')]
let settleTimer,followingLink=false
function updateReveals(settled){
 const active=canAnimate()
 const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-3
 const ready=[]
 for(const el of reveals){
  if(el.hidden)continue
  if(!active||el.contains(document.activeElement)){
   el.classList.remove('await-entry')
   continue
  }
  const {top,bottom:edge}=el.getBoundingClientRect()
  if(top>=innerHeight){
   if(!entering.has(el))el.classList.add('await-entry')
   continue
  }
  if(!el.classList.contains('await-entry'))continue
  if(edge<=0){el.classList.remove('await-entry');continue}
  // On a continuous manual scroll, keep text readable by mid-screen.
  const trigger=settled?0.78:0.5
  if((settled||!followingLink)&&(top<=innerHeight*trigger||bottom))ready.push(el)
 }
 ready.forEach((el,i)=>{
  el.classList.remove('await-entry')
  enter(el,Math.min(i,3)*65)
 })
}
function afterScroll(){
 clearTimeout(settleTimer)
 settleTimer=setTimeout(()=>{
  followingLink=false
  updateReveals(true)
 },90)
}
document.addEventListener('click',e=>{
 if(e.target.closest('a[href^="#"]')){
  followingLink=true
  afterScroll()
 }
})
addEventListener('scroll',()=>{
 updateReveals(false)
 afterScroll()
},{passive:true})
addEventListener('resize',afterScroll)
addEventListener('pageshow',afterScroll)
document.addEventListener('focusin',e=>{
 e.target.closest('.await-entry')?.classList.remove('await-entry')
 for(const [el,anim] of entering)if(el.contains(e.target))anim.cancel()
})

function showGroup(group){
 for(const item of items){
  entering.get(item)?.cancel()
  folding.get(item)?.finish()
  item.hidden=group!=='all'&&item.dataset.group!==group
 }
 if(projects.getBoundingClientRect().top<0)projects.scrollIntoView({block:'start',behavior:canAnimate()?'smooth':'instant'})
 let index=0
 for(const item of items){
  if(!item.hidden&&item.getBoundingClientRect().top<innerHeight){
   item.classList.remove('await-entry')
   enter(item,Math.min(index++,3)*60)
  }
 }
 updateReveals(true)
 scrollState()
}
for(const button of filters)button.addEventListener('click',()=>{
 if(button.getAttribute('aria-pressed')==='true')return
 for(const b of filters)b.setAttribute('aria-pressed',String(b===button))
 // A second click during the outgoing transition updates its destination.
 if(leaving)return
 if(!canAnimate())return showGroup(button.dataset.group)
 leaving=work.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-9px)'}],
  {duration:155,easing:'ease-in',fill:'forwards'})
 leaving.onfinish=()=>{
  leaving.cancel()
  leaving=null
  showGroup(filters.find(b=>b.getAttribute('aria-pressed')==='true').dataset.group)
 }
})

// Keep native details semantics. Measure the current height so a second click
// reverses the transition without jumping to an endpoint.
for(const item of items){
 const content=item.querySelector('div')
 item.querySelector('summary').addEventListener('click',event=>{
  if(!canAnimate())return
  event.preventDefault()
  const prev=folding.get(item)
  if(prev){prev.reverse();return}
  const opening=!item.open
  item.open=true
  const full=content.offsetHeight
  const animation=content.animate([
   {height:'0px',marginTop:'0px',opacity:0,transform:'translateY(-6px)',overflow:'hidden'},
   {height:full+'px',marginTop:getComputedStyle(content).marginTop,opacity:1,transform:'translateY(0)',overflow:'hidden'}
  ],{duration:330,easing:ease,fill:'both'})
  if(!opening){animation.currentTime=330;animation.reverse()}
  folding.set(item,animation)
  animation.onfinish=()=>{
   item.open=animation.playbackRate>0
   animation.cancel()
   folding.delete(item)
   updateReveals(true)
   scrollState()
  }
 })
}
function finishTransitions(){
 for(const anim of entering.values())anim.cancel()
 for(const anim of folding.values())anim.finish()
 leaving?.finish()
}
motion.addEventListener('change',()=>{paused=motion.matches;setMotion();render(true)})
setMotion();refresh();requestAnimationFrame(draw)
