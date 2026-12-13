import {clamp,smooth,lerp} from './art/lib/kit.js'
import {currentAt} from './harbor.js?v=20'

const waterMarks=' ..:--=~++#%@'
const ramp='~-=+:.#%*:/~'
const progress=(x,start,end)=>smooth(clamp((x-start)/(end-start)))
const rect=el=>el.getBoundingClientRect()
const collect=selector=>Array.from(document.querySelectorAll(selector))

export function currents(){
 const river=document.getElementById('river'),letters=document.getElementById('letters')
 const sea=river.getContext('2d'),ink=letters.getContext('2d')
 const mask=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
 const groups=collect('#about .profile, #about p, #research>h2, #research article, #projects>div:first-child, .work details, footer')
 const clearings=[]
 const clouds=new Map(),forming=new Map(),sources=new Map()
 let width=0,height=0,scale=1,dirty=true
 let water,theme='',fold=null,paused=false
 const work=document.querySelector('.work')
 const filters=collect('.filters button'),items=collect('.work details')
 const inView=b=>b.top<height&&b.bottom>0&&b.width>0
 function unmask(el){el.style.removeProperty('mask-image');el.style.removeProperty('-webkit-mask-image')}
 function finish(el){
  forming.delete(el)
  el.style.removeProperty('opacity')
 }
 function resize(){
  width=river.clientWidth;height=river.clientHeight;scale=Math.min(2,devicePixelRatio||1)
  for(const g of [sea,ink]){
   g.canvas.width=Math.ceil(width*scale);g.canvas.height=Math.ceil(height*scale)
   g.setTransform(scale,0,0,scale,0,0)
   g.textAlign='center';g.textBaseline='middle'
  }
  clouds.clear()
  if(fold)settle()
  dirty=true
 }
 function setWater(w){
  if(!w)return
  water=w
  const key=[w.deep,w.surface,w.H,w.dx,w.n].join('/')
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
 // Sample the actual outlines of the laid-out letters. Every stroke is made
 // of small ASCII marks before the original, selectable text takes its place.
 function letterCloud(el,b){
  const cached=clouds.get(el)
  if(cached&&cached.w===b.width&&cached.h===b.height)return cached.points
  const {points:chars}=measure(el)
  const points=[]
  const grids=new Map()
  for(const c of chars){
   const step=c.font>=32?5:c.font>=22?3.4:2.55
   if(!grids.has(step))grids.set(step,[])
   grids.get(step).push(c)
  }
  for(const [step,chunk] of grids){
   const sx=step*.72,sy=step
   mask.canvas.width=Math.ceil(b.width)
   mask.canvas.height=Math.ceil(b.height)
   mask.textBaseline='middle';mask.textAlign='center'
   mask.fillStyle='#fff'
   for(const c of chunk){
    mask.font=c.face
    mask.fillText(c.char,c.x,c.y)
   }
   const w=mask.canvas.width,h=mask.canvas.height
   const pixels=mask.getImageData(0,0,w,h).data
   for(let y=sy/2;y<h;y+=sy)for(let x=sx/2;x<w;x+=sx){
    const idx=(Math.floor(y)*w+Math.floor(x))*4+3
    const alpha=pixels[idx]/255
    if(alpha<.18)continue
    const u=(points.length*0.754877666+0.3)%1
    const v=(points.length*0.569840291+0.6)%1
    points.push({x,y,alpha,step,ox:(u-.5)*Math.min(240,width*.32),
     oy:(v-.5)*Math.min(140,height*.17),seed:(17*u+31*v)%1})
   }
  }
  clouds.set(el,{points,w:b.width,h:b.height})
  return points
 }
 // The scroll offset is the playhead in both directions. Short pages and the
 // last lines finish before the scroll limit, including after a filter change.
 function scan(){
  const remaining=Math.max(0,document.documentElement.scrollHeight-height-scrollY)
  const span=Math.min(360,height*.39)
  clearings.length=0
  for(const el of groups){
   const b=rect(el)
   if(!inView(b)){finish(el);continue}
   if(paused||(el.contains(document.activeElement)&&document.activeElement.matches(':focus-visible'))||
     (fold&&(fold.el===work||fold.el===el)&&work.contains(el))){
    clearings.push({b,strength:1});finish(el);continue
   }
   const travel=height-b.top
   const p=clamp(travel/Math.max(1,Math.min(span,travel+Math.max(0,remaining-24))))
   // Release the ripples around readable lines, even for long project entries.
   if(p>.47)clearings.push({b,strength:progress(p,.47,.97)})
   if(p>=1){finish(el);continue}
   const opacity=progress(p,.71,.97)
   el.style.opacity=String(opacity)
   forming.set(el,{b,p,opacity,points:letterCloud(el,b)})
  }
  gather()
  dirty=false
 }
 // Assign the strokes to real cells in the river's document-space grid.
 // A cell stays in its row until it splits into the strokes that need it.
 function gather(){
  const {dx,dy,n,firstRow}=water
  sources.clear()
  for(const {b,p,opacity,points} of forming.values()){
   if(p<.035||opacity===1)continue
   for(const dot of points){
    const x=b.left+dot.x,y=b.top+dot.y
    if(y>height+85||y< -85)continue
    const col=clamp(Math.floor((x+dot.ox)/dx),0,n-1)
    const row=Math.max(firstRow,Math.floor((y+dot.oy+scrollY)/dy))
    const key=row*n+col
    let cell=sources.get(key)
    if(!cell){cell={col,row,dots:[]};sources.set(key,cell)}
    dot.tx=x;dot.ty=y
    dot.join=progress(p,.035+dot.seed*.14,.52+dot.seed*.12)
    dot.fade=1-opacity
    cell.dots.push(dot)
   }
  }
 }
 function stream(t){
  const {dx,dy,n,H,day,light,horizon,sx,firstRow,tint}=water
  const start=Math.max(firstRow,Math.floor(scrollY/dy))
  const end=Math.ceil((scrollY+height)/dy)
  const font='bold '+dy*1.05+'px "Courier New",monospace'
  const remaining=Math.max(0,document.documentElement.scrollHeight-scrollY-height)
  const nearBottom=progress(remaining,24,height*.40)
  const span=Math.min(360,height*.39)
  const density=y=>{
   const distance=y+scrollY-H
   const shore=1-progress(distance,0,Math.min(145,height*.16))
   const field=nearBottom*(1-progress(height-y,span*.17,span*.95))
   return shore+(1-shore)*field
  }
  sea.font=font
  const sample=(x,row)=>currentAt(x,row,t,sx,horizon,light,day,.67)
  const mark=k=>waterMarks[Math.floor(clamp(k)*.99999*waterMarks.length)]
  for(let row=start;row<end;row++){
   const y=(row+.5)*dy-scrollY
   const amount=density(y)
   if(amount<.01)continue
   const nearby=clearings.filter(({b})=>y>b.top-36&&y<b.bottom+36)
   for(let x=0;x<n;x++){
    if(sources.has(row*n+x))continue
    const {k,color}=sample(x,row)
    if(k<.19)continue
    let opacity=amount
    const px=(x+.5)*dx
    for(const {b,strength} of nearby){
     const distance=Math.max(b.left-px,px-b.right,b.top-y,y-b.bottom)
     opacity*=1-strength*(1-progress(distance,-3,36))
    }
    if(opacity<.01)continue
    sea.fillStyle=color
    sea.globalAlpha=opacity*Math.round(clamp(k*1.17)*31)/31
    sea.fillText(mark(k),(x+.5)*dx,y)
   }
  }
  // At rest the particles are the same glyphs with the same velocity and
  // colors as the surrounding waves. They shrink as they trace the letters.
  let lastSize=0
  for(const {row,col,dots} of sources.values()){
   const {k,color}=sample(col,row)
   const x=(col+.5)*dx,y=(row+.5)*dy-scrollY
   const base=k<.19?0:density(y)*clamp(k*1.17)
   if(dots.every(d=>d.join===0)){
    if(base){sea.font=font;lastSize=0;sea.globalAlpha=base;sea.fillStyle=color;sea.fillText(mark(k),x,y)}
    continue
   }
   for(const d of dots){
    const a=d.join
    const px=lerp(x,d.tx,a)+Math.sin(d.seed*27+t*1.2)*a*(1-a)*dy*2
    const py=lerp(y,d.ty,a)+Math.sin(col*.12+row+t)*a*(1-a)*dy
    if(py>height+dy||py< -dy)continue
    const size=Math.round(lerp(dy*1.05,d.step*1.4,a)*2)/2
    if(lastSize!==size){sea.font='bold '+size+'px "Courier New",monospace';lastSize=size}
    sea.globalAlpha=d.fade*lerp(base/dots.length,(.59+.41*d.alpha),a)
    sea.fillStyle=a<.55?color:tint
    const glyph=a<.28?mark(k):a<.82?ramp[(Math.floor(d.seed*231)+Math.floor(t*8))%ramp.length]:d.alpha>.86?'#':d.alpha>.52?'+':':'
    sea.fillText(glyph,px,py)
   }
  }
  sea.globalAlpha=1
 }
 // Measure real glyph positions just once at the start of each transition.
 function measure(el,visibleOnly=false){
  const b=rect(el),points=[]
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  const range=document.createRange()
  let text
  while((text=walker.nextNode())){
   if(!text.data.trim()||text.parentElement.closest('[hidden]'))continue
   const parent=text.parentElement,box=rect(parent)
   if(!box.height||visibleOnly&&(box.bottom< -height||box.top>height*2))continue
   const style=getComputedStyle(parent),font=Math.round(parseFloat(style.fontSize))
   const face=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
   for(let i=0;i<text.length;i++){
    if(/\s/.test(text.data[i]))continue
    range.setStart(text,i);range.setEnd(text,i+1)
    const r=range.getBoundingClientRect()
    if(!r.width||visibleOnly&&(r.bottom< -height||r.top>height*2))continue
    const x=r.left+r.width/2-b.left,y=r.top+r.height/2-b.top
    const seed=((points.length+11)*137.508)%100/100
    points.push({x,y,font,seed,face,char:text.data[i]})
   }
  }
  return {el,points}
 }
 // The mask exposes the original text as each wave of symbols reaches its line.
 function morph(record,b,p,clock){
  const {points,el}=record
  if(p>=1){unmask(el);return}
  const edge=progress(p,.26,1)*1.14-.07
  const mask='linear-gradient(90deg,black '+((edge-.07)*100)+'%,transparent '+((edge+.07)*100)+'%)'
  el.style.maskImage=mask
  const join=progress(p,0,.52),appear=.45+.55*progress(p,0,.28)
  if(appear<=0)return
  const center=Math.max(0,b.top)+Math.min(height-Math.max(0,b.top),b.bottom-Math.max(0,b.top))*.5
  let size=0
  for(const {x,y,font,seed} of points){
   const fraction=x/b.width
   if(fraction<edge-.08)continue
   const aimX=x+b.left,aimY=y+b.top
   if(aimY< -60||aimY>height+60)continue
   const wave=Math.sin(seed*21+clock*.004)
   if(join<.1&&seed>.42)continue
   const ox=b.left+b.width*.5+(x-b.width*.5)*.63
   const oy=center+wave*6
   const px=lerp(ox,aimX,join),py=lerp(oy,aimY,join)
   const fs=Math.round(lerp(10,Math.min(font*.9,36),join))
   if(fs!==size){ink.font='bold '+fs+'px "Courier New",monospace';size=fs}
   ink.globalAlpha=appear*(.54+.44*seed)*progress(fraction,edge-.07,edge+.075)
   ink.fillStyle=seed>.87?'#ffb383':seed>.45?water.tint:'#82b5db'
   ink.fillText(ramp[(Math.floor(clock/75)+Math.floor(seed*151))%ramp.length],px,py)
  }
  ink.globalAlpha=1
 }
 function settle(){
  if(!fold)return
  const {el,swap,swapped}=fold
  if(!swapped)swap()
  clouds.delete(el)
  unmask(el)
  fold=null;dirty=true
  for(const item of items)if(inView(rect(item)))finish(item)
 }
 function change(el,swap){
  if(fold)settle()
  if(paused||!water||!inView(rect(el))){swap();dirty=true;return}
  for(const item of items)if(el===work||el===item)finish(item)
  fold={el,swap,swapped:false,start:performance.now(),out:measure(el,true)}
  dirty=true
 }
 function animateFold(now){
  const f=fold
  if(!f)return
  const age=now-f.start
  if(paused||age>=740){settle();return}
  if(age<300){
   morph(f.out,rect(f.el),1-age/300,now)
  }else{
   if(!f.swapped){
    f.el.style.maskImage='linear-gradient(transparent,transparent)'
    f.swap();f.swapped=true
    f.incoming=measure(f.el,true)
    dirty=true
   }
   morph(f.incoming,rect(f.el),(age-300)/440,now)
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
 function frame(now,time,drawHarbor){
  if(!water)return
  if(dirty)scan()
  ink.clearRect(0,0,width,height)
  if(!drawHarbor)sea.clearRect(0,0,width,height)
  if(scrollY+height>=water.firstRow*water.dy){
   stream(time/1000)
  }
  animateFold(now)
 }
 addEventListener('scroll',()=>{dirty=true},{passive:true})
 addEventListener('resize',resize)
 document.addEventListener('focusin',()=>{dirty=true})
 document.addEventListener('focusout',()=>{dirty=true})
 resize()
 return {frame,setWater,setPaused(value){paused=value;dirty=true},
  get changed(){return !!fold||dirty}}
}
