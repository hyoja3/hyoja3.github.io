import {statue,vessel,moonFace,moonInk} from './harbor.js?v=47'

const size=432,half=size/2
const {sin,cos,PI}=Math
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const random=i=>{const n=sin(i*17.41+1.34)*43758.5453;return n-Math.floor(n)}
const glyph=(g,ch,x,y,ink,a=1)=>{
 g.fillStyle=ink;g.globalAlpha=a;g.fillText(ch,x,y)
}

function polygon(g,pts,color,stroke,width=1){
 g.beginPath()
 for(const p of pts)g.lineTo(...p)
 g.closePath()
 if(color){g.fillStyle=color;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}

// Road coordinates in metres. The camera looks diagonally across the lane.
function road(x,y,z){
 const k=450/(16+.8*x-.6*z)
 return [216+k*(.6*x+.8*z),38+k*(6.8-y)]
}
function tracking(g,t,dark){
 const mark=dark?'#94b2cd':'#35648b'
 const track=dark?'#61f5cf':'#007259',predict=dark?'#ffb064':'#c45b12'
 const speed=3.5,travel=32
 const z=(t*speed+10)%travel-20
 // A gentle pan keeps the car in view when it emerges.
 const pan=62*(ease((z-.6)/6.3)+1-ease((z+20)/9))
 g.save()
 g.translate(-pan,0)
 const quad=(pts,color,stroke,width)=>polygon(g,pts.map(p=>road(...p)),color,stroke,width)
 const strip=(x,w,a,b,col)=>quad([[x,0,a],[x+w,0,a],[x+w,0,b],[x,0,b]],col)
 strip(-3.25,6.5,-24,11,dark?'#162438':'#cddfeb')
 for(const x of [-3.25,3.17]){
  strip(x,.08,-24,11,mark)
  for(let i=-24;i<=10;i+=2)strip(x,.14,i,i+.96,dark?'#e5ebf6':'#5283a9')
 }
 for(let i=-24;i<11;i+=2.75)strip(-2,.105,i,i+1.4,dark?'#acbed4':'#fff')
 for(let i=-22;i<11;i+=2){
  const [u,v]=road(3.65,0,i)
  const [a,b]=road(3.65,.75,i)
  g.strokeStyle=mark;g.lineWidth=3
  g.beginPath();g.moveTo(u,v);g.lineTo(a,b);g.stroke()
 }
 quad([[3.65,.52,-24],[3.65,.62,-24],[3.65,.62,11],[3.65,.52,11]],mark)
 // Model the body, cabin and wheels in the same frame as the road.
 const P=(x,y,d)=>road(x,y,z+d)
 const body=(pts,color,stroke,width)=>polygon(g,pts.map(p=>P(...p)),color,stroke,width)
 const glass='#17384c',rim='#ffe0ae',paint='#ff9954'
 body([[-1.04,.01,-2.1],[1,.01,-2.1],[1,.01,2.25],[-1.04,.01,2.25]],'#030c1b88')
 function wheel(x,d){
  const disk=(r,color)=>{
   const pts=[]
   for(let j=0;j<20;j++){
    const a=j*PI/10
    pts.push([x,.365+r*sin(a),d+r*cos(a)])
   }
   body(pts,color)
  }
  disk(.385,'#081221');disk(.235,'#bccddb');disk(.14,'#405064')
  const angle=z/.365
  body([[x,.365,d],[x,.365+.215*sin(angle),d+.215*cos(angle)],[x,.365+.21*sin(angle+.7),d+.21*cos(angle+.7)]],'#f8faf7')
 }
 wheel(.81,1.36)
 body([[-.93,.31,-2.1],[-.93,.92,-2.1],[-.93,1.03,-1.58],[-.93,.92,1.08],[-.93,.79,2.1],[-.93,.29,2.1]],'#cd5d2c')
 body([[-.93,.34,-2.05],[-.93,.44,-2.05],[-.93,.46,2.1],[-.93,.35,2.1]],'#953c20')
 body([[-.93,.94,-1.7],[-.79,1.59,-1.16],[-.79,1.59,.33],[-.93,.92,1.08]],glass,paint,3)
 body([[-.93,.94,-.54],[-.79,1.59,-.54],[-.79,1.59,-.41],[-.93,.94,-.41]],paint)
 body([[-.79,1.59,.33],[.79,1.59,.33],[.93,.92,1.08],[-.93,.92,1.08]],'#34657b',rim,2)
 body([[-.43,1.56,.36],[-.16,1.56,.36],[.18,.96,1.04],[-.1,.96,1.04]],'#a4dfef77')
 body([[-.79,1.59,-1.16],[.79,1.59,-1.16],[.79,1.59,.33],[-.79,1.59,.33]],'#ffc187',rim,1.4)
 body([[-.93,.92,1.08],[.93,.92,1.08],[.93,.79,2.1],[-.93,.79,2.1]],paint,rim,1.5)
 body([[-.93,.79,2.1],[.93,.79,2.1],[.93,.29,2.1],[-.93,.29,2.1]],'#db7135')
 body([[-.46,.67,2.1],[.46,.67,2.1],[.32,.36,2.1],[-.32,.36,2.1]],glass)
 for(const x of [-.87,.49])body([[x,.75,2.1],[x+.38,.75,2.1],[x+.38,.54,2.1],[x,.54,2.1]],'#fffac5')
 wheel(-.96,-1.37);wheel(-.96,1.36)

 // The near pier occludes the vehicle, but not the estimated screen box.
 g.save();g.translate(111,0);g.scale(139/153,1);g.translate(-127,0)
 const light=dark?'#3d566d':'#8eafc7',side=dark?'#203247':'#61869e'
 polygon(g,[[127,61],[243,76],[243,350],[127,319]],side,mark,2)
 polygon(g,[[243,76],[280,63],[280,325],[243,350]],light,mark,2)
 polygon(g,[[127,61],[163,48],[280,63],[243,76]],light,mark,2)
 g.save()
 g.transform(1,.19,0,1,185,88)
 g.font='bold 18px "Courier New",monospace'
 for(let j=0;j<13;j++)glyph(g,j===11?'/////////':'| : : : |',0,j*19,mark,j===11?.92:.48)
 g.restore()
 g.restore()
 const entry=-4.2,exit=.95
 const hidden=z>=entry&&z<=exit
 // Continue the last velocity in world space, then project the prediction.
 const elapsedHidden=(z-entry)/speed
 const estimate=hidden?entry+speed*elapsedHidden:z
 const bounds=[]
 for(const x of [-.96,.96])for(const [h,d] of [[0,-2.1],[0,2.1],[1.6,-1.16],[1.6,.33]])bounds.push(road(x,h,estimate+d))
 const xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1])
 const x0=Math.min(...xs)-6,y0=Math.min(...ys)-6
 g.save()
 g.strokeStyle=hidden?predict:track;g.lineWidth=4
 if(hidden)g.setLineDash([12,7])
 g.strokeRect(x0,y0,Math.max(...xs)+6-x0,Math.max(...ys)+6-y0)
 g.restore()
 g.restore()
}
// One surface, two representations. The point samples are fixed to the
// rotating object, including on its back. Opaque facets hide the far side.
const faces=[
 (u,v)=>[u,-1,v],(u,v)=>[u,1,v],
 (u,v)=>[u,v,1],(u,v)=>[u,v,-1],
 (u,v)=>[1,v,u],(u,v)=>[-1,v,u]
]
const samples=[]
for(const [face,at] of faces.entries()){
 for(let i=0;i<17;i++)for(let j=0;j<17;j++){
  const id=(face*17+i)*17+j
  const jitter=k=>(random(k)-.5)*.93
  const p=at((i+.5+jitter(id+1))/8.5-1,(j+.5+jitter(id+2081))/8.5-1)
  samples.push({p,face,r:random(id+27)})
 }
}
const facets=[]
for(const [face,at] of faces.entries()){
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const a=at(i*2/3-1,j*2/3-1),b=at((i+1)*2/3-1,j*2/3-1)
  const c=at((i+1)*2/3-1,(j+1)*2/3-1),d=at(i*2/3-1,(j+1)*2/3-1)
  const pair=(i+j)%2?[[a,b,d],[b,c,d]]:[[a,b,c],[a,c,d]]
  for(const pts of pair){
   const center=[0,1,2].map(k=>pts.reduce((s,v)=>s+v[k],0)/3)
   facets.push({pts,center,face,variation:random(facets.length+30)})
  }
 }
}
function geometry(g,t,dark){
 const angle=2*PI*(t%16)/16-.62,tilt=.42+.09*cos(angle*2)
 const ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt)
 const phase=t%8,corner=t%16<8?1:-1
 const loss=ease((phase-1.35)/.9)*ease((5.8-phase)/1.05)
 const front=ease((phase-2.75)/1.85)*ease((8-phase)/1.65)
 const project=([x,y,z])=>{
  const u=x*ca-z*sa,v=x*sa+z*ca
  const depth=v*ct-y*st,k=103/(1-depth*.065)
  return [half+k*u,half+k*(y*ct+v*st),depth]
 }
 const normal=[st,-st,ca*ct,-ca*ct,sa*ct,-sa*ct]
 const missing=([x,y,z])=>ease((.94*loss-Math.hypot(x-corner,y+.12,z-corner))/.14)
 const fill=p=>ease((front*1.3-(1-p[1])*.5)/.3)
 const ink=dark?'#91f5ea':'#006175'
 // Empty space between individual returns makes the point cloud transparent.
 for(const {p,face,r} of samples){
  const [x,y,d]=project(p)
  const a=(1-missing(p))*(1-fill(p))
  if(a<.01)continue
  const near=normal[face]>0
  const power=near?.62+.24*normal[face]+.14*r:.11
  g.fillStyle=near&&d>.95?(dark?'#e2fffa':'#003d54'):ink
  g.globalAlpha=a*power
  g.beginPath();g.arc(x,y,(near?1.8:1.1)+r*.85+.25*d,0,2*PI);g.fill()
 }
 g.globalAlpha=1
 if(!front)return
 for(const {pts,center,face,variation} of facets){
  if(normal[face]<=0)continue
  const mesh=fill(center)
  if(!mesh)continue
  const highlight=missing(center)
  const side=[0,0,-sa,sa,ca,-ca][face]
  const light=(face===0?71:43-14*side+5*normal[face])+variation*6-(dark?0:9)
  const color=highlight>.4?'#f5a467':'hsl(174,49%,'+light+'%)'
  g.globalAlpha=mesh
  polygon(g,pts.map(project),color,color,1.5)
 }
 for(const {pts,center,face} of facets){
  if(normal[face]<=0||fill(center)===0)continue
  const xy=pts.map(project)
  g.globalAlpha=fill(center)
  polygon(g,xy,null,dark?'#0b343eaa':'#06445fa8',1.5)
  g.fillStyle=dark?'#ddfff8':'#cafff9'
  for(const [x,y] of xy){
   g.beginPath();g.arc(x,y,2.6,0,2*PI);g.fill()
  }
 }
 g.globalAlpha=1
}

// Recompose the hero on a square grid, sharing its original copper, moon and ferry art.
const cols=114,rows=74,water=57

function harborCells(dark){
 const grid=Array(cols*rows)
 const put=(x,y,ch,color,a=1)=>{
  if(ch!==' '&&x>=0&&x<cols&&y>=0&&y<rows)grid[x+cols*y]={ch,color,a}
 }
 const gold=dark?'#ffcb78':'#c94c17',blue=dark?'#7daed9':'#246a9d'
 const copper=dark?'#8be6ce':'#006e69'
 const sky=dark?'#709bbc':'#287cba'
 const mx=29,my=dark?26:18
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const r=random(1+y*cols+x),d=Math.hypot((x-mx)*rows/cols,y-my)
  if(y<water){
   if(d<=8.5){
    const mark=moonFace[Math.round(6+(y-my)*6/8.5)][Math.round(10+(x-mx)*rows/cols*10/8.5)]
    const [ch,color]=moonInk[mark]
    put(x,y,dark?ch:'@',dark?color:'#e06a16')
   }else if(d<20&&r>(d-8)/14){
    put(x,y,d<11?'+':r>.84?'=':'-',gold,.8*(20-d)/12)
   }else if(r>.989)put(x,y,'+',sky,.6)
  }else{
   const dy=y-water,reflection=Math.abs(x-mx+sin(y*2)*4)<(14-.5*dy)*r
   if(reflection||r>.44)put(x,y,reflection?'=#%+'[x%4]:r>.8?'=':'-',reflection?gold:blue,(reflection?1:.7)*(.98-dy*.04))
  }
 }
 for(let x=0;x<cols;){
  const w=3+Math.floor(random(x)*6)
  const h=3+Math.floor(random(x+15)*(x>81?16:7))
  for(let i=0;i<w;i++)for(let j=1;j<=h;j++){
   const lamp=dark&&random(x+i+j*127)>.71
   put(x+i,water-j,lamp?'+':i%2?'|':'#',lamp?gold:blue,lamp?1:.78)
  }
  x+=w+1
 }
 for(let j=1;j<=31;j++){
  const w=j>23?0:Math.round(5-j*.14)
  for(let x=-w;x<=w;x++){
   const lamp=dark&&w>1&&random(j*61+x)>.66
   put(99+x,water-j,lamp?'*':x===-w&&w?'/':'|',lamp?gold:blue,.95)
  }
 }
 for(let x=40;x<=94;x++){
  const h=Math.round(3-3*Math.abs(x-67)/27)
  for(let j=-h;j<=1;j++)put(x,water+j,j===1?'=':'#',blue,.78)
 }
 statue.forEach((line,j)=>[...line].forEach((ch,i)=>{
  const base=j>=38
  put(50+i,water-statue.length-2+j,ch,j<4?gold:base?blue:copper,ch==='#'?.63:1)
 }))


 for(const [x,y] of [[16,12],[24,9],[29,11]]){
  put(x,y,'\\',sky)
  put(x+1,y,'_',sky)
  put(x+2,y,'/',sky)
 }
 return grid
}

// Restore large forms first, then detail. Each noisy glyph converges on
// a fixed cell of the original still, or disappears where the sky is empty.
const cache=new Map()
function generation(g,t,dark){
 if(!cache.has(dark)){
  const grid=harborCells(dark)
  const cells=[]
  for(let i=0;i<cols*rows;i++){
   const target=grid[i],seed=random(i+730)
   if(!target&&seed<.67)continue
   const x=i%cols,y=Math.floor(i/cols)
   const region=random(Math.floor(x/6)+Math.floor(y/4)*23)
   const delay=.43*random(i+9)+.19*region+(target?.a>.8?0:.1)
   cells.push({target,seed,delay,i,x:(x+.5)*size/cols,y:(y+.5)*size/rows})
  }
  cache.set(dark,cells)
 }
 const p=ease((Math.min(t,12-t)-.25)/3.65)
 const palette=dark?['#98dbce','#ffca82','#97b6d7','#8097b2']:['#007367','#a44718','#225f89','#41678c']
 const chars='.:+*#%=@'
 g.font='bold 7px "Courier New",monospace'
 for(const {target,seed,delay,i,x,y} of cache.get(dark)){
  const done=ease((p-delay)/.28)
  if(done<1){
   const n=random(i+Math.floor(p*20+seed)*3571)
   const ink=target&&p>delay*.72?target.color:palette[Math.floor(random(i+197)*4)]
   glyph(g,chars[Math.floor(n*8)],x,y,ink,(1-done)*(.33+.65*n))
  }
  if(target&&done>0)glyph(g,target.ch,x,y,target.color,done*target.a)
 }
 g.font='bold 14px "Courier New",monospace'
 vessel.forEach((line,j)=>glyph(g,line,174,360+j*12,j===0?'#ff5447':dark?'#ffefd2':'#123e65',ease((p-.64)/.31)))
}
const lastFrame=new WeakMap()
export function sketch(c,k,t,dark,still=false){
 if(c.width!==size||c.height!==size)c.width=c.height=size
 const clock=still?[.1,4.01,6][k]:k===2?t%12:t
 const key=k===2&&clock>=3.9&&clock<=8.1?6:clock
 const prev=lastFrame.get(c)
 if(prev&&prev.key===key&&prev.dark===dark&&prev.k===k)return
 lastFrame.set(c,{key,dark,k})
 const g=c.getContext('2d')
 g.clearRect(0,0,size,size)
 g.textAlign='center';g.textBaseline='middle'
 if(k===0)tracking(g,clock,dark)
 else if(k===1)geometry(g,clock,dark)
 else generation(g,clock,dark)
 g.globalAlpha=1
}
