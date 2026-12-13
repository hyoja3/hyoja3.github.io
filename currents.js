import {noise2,clamp,smooth,lerp} from './art/lib/kit.js'

const waterMarks=' ..:--=~++#%@'
const ramp='~-=+:.#%*:/~'
const progress=(x,start,end)=>smooth(clamp((x-start)/(end-start)))
const rect=el=>el.getBoundingClientRect()
const collect=selector=>Array.from(document.querySelectorAll(selector))

// A fixed pair of transparent canvases keeps the drawing cost viewport-sized.
// The HTML underneath keeps its original fonts, line wrapping and semantics.
export function currents(){
 const river=document.getElementById('river'),letters=document.getElementById('letters')
 const sea=river.getContext('2d'),ink=letters.getContext('2d')
 const groups=collect('#about .profile, #about p, #research>h2, #research article, #projects>div:first-child, .work details, footer')
 const reveals=new Map(),finished=new Set()
 let width=0,height=0,scale=1,lastScroll=-Infinity,active=false,dirty=true
 let water,theme='',fold=null,paused=false
 const work=document.querySelector('.work')
 const filters=collect('.filters button'),items=collect('.work details')
 const inView=b=>b.top<height&&b.bottom>0&&b.width>0
 function unmask(el){el.style.removeProperty('mask-image');el.style.removeProperty('-webkit-mask-image')}
 function finish(el){
  if(reveals.delete(el))unmask(el)
  finished.add(el)
 }
 function resize(){
  width=river.clientWidth;height=river.clientHeight;scale=Math.min(2,devicePixelRatio||1)
  for(const g of [sea,ink]){
   g.canvas.width=Math.ceil(width*scale);g.canvas.height=Math.ceil(height*scale)
   g.setTransform(scale,0,0,scale,0,0)
   g.textAlign='center';g.textBaseline='middle'
  }
  for(const el of reveals.keys())finish(el)
  if(fold)settle()
  dirty=true
 }
 function setWater(w){
  if(!w)return
  water=w
  const key=[w.deep,w.surface,w.H].join('/')
  if(key===theme)return
  theme=key
  const style=document.body.style
  style.setProperty('--deep',w.deep)
  style.setProperty('--bg',w.deep)
  style.setProperty('--surface',w.surface)
  style.setProperty('--tint',w.tint)
  style.setProperty('--shore',w.H+'px')
  dirty=true
 }
 // Sample the same noise field as the harbor, continuing its grid below Home.
 function stream(t,activity){
  const {dx,dy,n,m,H,day,light,above,column,glint,transmission,altitude,horizon,sx,waterColors}=water
  const first=Math.max(m,Math.floor(scrollY/dy)),end=Math.ceil((scrollY+height)/dy)
  if(first>=end)return
  sea.font='bold '+dy*1.05+'px "Courier New",monospace'
  const extra=Math.min(height*.15,155)
  for(let row=first;row<end;row++){
   const y=(row+.5)*dy-scrollY
   const depth=(row+.5)*dy-H
   const near=1-progress(depth,0,extra)
   const swell=activity*progress(y,.18*height,.91*height)
   const amount=Math.max(near,swell)
   if(amount<.03)continue
   for(let x=0;x<n;x++){
    const q=noise2(x*.15+t*.43,row*4,7),rip=noise2(x*.35-t*.52,row*5,19)
    const shift=x+.5-column+8*(q-.5),v=row-horizon
    const reflection=transmission*above*Math.exp(-shift*shift/(44+v*9+Math.max(0,altitude)/dy*1.6))
    const shade=1-.74*Math.exp(-((x-sx)**2)/(400+v*16))
    const k=.61*((.66*q+.34*rip)*shade*(.51+.48*light)+.22*day+(.43+.57*rip)*reflection*.58)
    if(k<.19)continue
    const color=day>.6&&q>.57?'#bbf1ff':waterColors[Math.round(clamp(light*.6+day*.3+q*.12)*32)]
    sea.fillStyle=reflection>.28?glint:color
    sea.globalAlpha=amount*clamp(k*1.17)*(.8+.2*near)
    sea.fillText(waterMarks[Math.floor(clamp(k)*.99999*waterMarks.length)],(x+.5)*dx,y)
   }
  }
  sea.globalAlpha=1
 }
 // Measure real glyph positions just once at the start of each transition.
 function measure(el){
  const b=rect(el),points=[]
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  const range=document.createRange()
  let text
  while((text=walker.nextNode())){
   if(!text.data.trim()||text.parentElement.closest('[hidden]'))continue
   const parent=text.parentElement,box=rect(parent)
   if(!box.height||box.bottom< -height||box.top>height*2)continue
   const font=Math.round(parseFloat(getComputedStyle(parent).fontSize))
   for(let i=0;i<text.length;i++){
    if(/\s/.test(text.data[i]))continue
    range.setStart(text,i);range.setEnd(text,i+1)
    const r=range.getBoundingClientRect()
    if(!r.width||r.bottom< -height||r.top>height*2)continue
    const x=r.left+r.width/2-b.left,y=r.top+r.height/2-b.top
    const seed=((points.length+11)*137.508)%100/100
    points.push({x,y,font,seed})
   }
  }
  return {el,points}
 }
 // The mask exposes the original text as each wave of symbols reaches its line.
 function morph(record,b,p,clock,collapse=false){
  const {points,el}=record
  if(p>=1){unmask(el);return}
  const edge=progress(p,.26,1)*1.14-.07
  const mask='linear-gradient(90deg,black '+((edge-.07)*100)+'%,transparent '+((edge+.07)*100)+'%)'
  el.style.maskImage=mask
  const join=progress(p,0,.52),appear=collapse?.45+.55*progress(p,0,.28):progress(p,0,.21)
  if(appear<=0)return
  const center=Math.max(0,b.top)+Math.min(height-Math.max(0,b.top),b.bottom-Math.max(0,b.top))*.5
  let size=0
  for(const {x,y,font,seed} of points){
   const fraction=x/b.width
   if(fraction<edge-.08)continue
   const aimX=x+b.left,aimY=y+b.top
   if(aimY< -60||aimY>height+60)continue
   const wave=Math.sin(seed*21+clock*.004)
   if(collapse&&join<.1&&seed>.42)continue
   const ox=collapse?b.left+b.width*.5+(x-b.width*.5)*.63:aimX+wave*36
   const oy=collapse?center+wave*6:aimY+18+seed*33
   const px=lerp(ox,aimX,join),py=lerp(oy,aimY,join)
   const fs=Math.round(lerp(10,Math.min(font*.9,36),join))
   if(fs!==size){ink.font='bold '+fs+'px "Courier New",monospace';size=fs}
   ink.globalAlpha=appear*(.54+.44*seed)*progress(fraction,edge-.07,edge+.075)
   ink.fillStyle=seed>.87?water.glint:seed>.45?water.tint:'#82b5db'
   ink.fillText(ramp[(Math.floor(clock/75)+Math.floor(seed*151))%ramp.length],px,py)
  }
  ink.globalAlpha=1
 }
 function scan(now){
  for(const el of groups){
   if(el.hidden)continue
   const b=rect(el)
   if(b.top>=height){
    if(b.top>height+16){finish(el);finished.delete(el)}
    continue
   }
   if(fold&&work.contains(el))continue
   if(paused||b.bottom<=0||el.contains(document.activeElement)){
    finish(el);continue
   }
   if(!finished.has(el)&&!reveals.has(el)){
    const record=measure(el)
    record.start=now+Math.min(220,Math.max(0,b.top/height)*230)
    reveals.set(el,record)
   }
  }
  dirty=false
 }
 function settle(){
  if(!fold)return
  const {el,swap,swapped}=fold
  if(!swapped)swap()
  unmask(el)
  fold=null;dirty=true
  for(const item of items)if(inView(rect(item)))finish(item)
 }
 function change(el,swap){
  if(fold)settle()
  if(paused||!water||!inView(rect(el))){swap();dirty=true;return}
  for(const item of items)if(el===work||el===item)finish(item)
  fold={el,swap,swapped:false,start:performance.now(),out:measure(el)}
  active=true
 }
 function animateFold(now){
  const f=fold
  if(!f)return
  const age=now-f.start
  if(paused||age>=740){settle();return}
  if(age<300){
   morph(f.out,rect(f.el),1-age/300,now,true)
  }else{
   if(!f.swapped){
    f.el.style.maskImage='linear-gradient(transparent,transparent)'
    f.swap();f.swapped=true
    f.incoming=measure(f.el)
    dirty=true
   }
   morph(f.incoming,rect(f.el),(age-300)/440,now,true)
  }
 }
 for(const item of items){
  const summary=item.querySelector('summary')
  summary.addEventListener('click',event=>{
   event.preventDefault()
   change(item,()=>{item.open=!item.open})
  })
 }
 for(const button of filters)button.addEventListener('click',()=>{
  if(button.getAttribute('aria-pressed')==='true')return
  for(const b of filters)b.setAttribute('aria-pressed',String(b===button))
  const group=button.dataset.group
  change(work,()=>{
   for(const item of items)item.hidden=group!=='all'&&item.dataset.group!==group
   const projects=document.getElementById('projects')
   if(rect(projects).top<0)projects.scrollIntoView({block:'start'})
  })
 })
 function frame(now,time){
  if(!water)return
  if(!dirty&&!active&&(scrollY+height<=water.H||scrollY>=water.H+height*.25))return
  if(dirty)scan(now)
  ink.clearRect(0,0,width,height)
  sea.clearRect(0,0,width,height)
  const activity=paused?0:1-progress(now-lastScroll,180,920)
  let forming=0
  for(const [el,r] of reveals){
   const b=rect(el)
   const p=clamp((now-r.start)/900)
   if(p>=1||paused||!inView(b)){finish(el);continue}
   forming=Math.max(forming,1-progress(p,.1,.85))
   morph(r,b,p,now)
  }
  animateFold(now)
  const intensity=Math.max(forming,activity)
  active=!!(fold||reveals.size||intensity>.001)
  if(scrollY+height>water.H&&(active||scrollY<water.H+height*.25))stream(time/1000,intensity)
 }
 addEventListener('scroll',()=>{lastScroll=performance.now();dirty=true},{passive:true})
 addEventListener('resize',resize)
 document.addEventListener('focusin',()=>{dirty=true})
 resize()
 return {frame,setWater,setPaused(value){paused=value;dirty=true},
  get changed(){return active||dirty}}
}
