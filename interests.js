import {statue,vessel,moonFace,moonInk} from './harbor.js?v=47'

const size=432,half=size/2
const {sin,cos,PI}=Math
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const random=i=>{const n=sin(i*17.41+1.34)*43758.5453;return n-Math.floor(n)}
const glyph=(g,ch,x,y,ink,a=1)=>{
 g.fillStyle=ink;g.globalAlpha=a;g.fillText(ch,x,y)
}

const car=[
 '   ____   ',
 ' _/|__\\__ ',
 '/_o____o_>'
]
function tracking(g,t,dark){
 const ink=dark?'#ffbb85':'#a64a19',line=dark?'#91b1d1':'#356887'
 const track=dark?'#69dfd0':'#007768',predict=dark?'#ffae68':'#a54b08'
 const speed=66,period=(size+144)/speed
 const time=(t+144/speed)%period
 const x=-72+time*speed
 const left=half-80,right=half+80,threshold=29
 const lostAt=(left+threshold+72)/speed
 const hidden=time>=lostAt&&time<=(right-threshold+72)/speed
 // Extrapolate from the last visible position at constant velocity.
 const estimate=hidden?left+threshold+(time-lostAt)*speed:x
 const box=hidden?predict:track
 g.font='bold 22px "Courier New",monospace'
 for(let i=0;i<32;i++){
  glyph(g,'_',7+i*13.5,254,line,.76)
  if(i%5<3)glyph(g,'-',7+i*13.5,318,line,.58)
 }
 // The pillar covers the car but never the tracking overlay.
 g.save()
 g.beginPath();g.rect(0,0,left,size);g.rect(right,0,size-right,size);g.clip()
 g.font='bold 21px "Courier New",monospace'
 car.forEach((row,i)=>glyph(g,row,x,210+i*21,ink))
 g.restore()
 g.font='bold 22px "Courier New",monospace'
 for(let j=0;j<12;j++){
  const y=66+j*20
  const row=j===0||j===11?'+============+':j===1||j===10?' +----------+ ':' | //    // | '
  glyph(g,row,half,y,line,j===0||j===11?.93:.56)
 }
 g.globalAlpha=1
 g.save()
 g.strokeStyle=box;g.lineWidth=4
 if(hidden)g.setLineDash([11,7])
 g.strokeRect(estimate-69,193,138,73)
 g.fillStyle=box;g.fillRect(estimate-71,161,102,32)
 g.font='bold 23px "Courier New",monospace'
 glyph(g,'CAR 01',estimate-20,178,dark?'#08131d':'#ffffff')
 g.restore()
 g.font='bold 25px "Courier New",monospace'
 glyph(g,hidden?'Predicting':x>right-threshold?'Reacquired':'Tracking',half,379,box,ease((half+63-Math.abs(x-half))/74))
}

// Sparse points, local loss, then a mesh. The same corner stays attached
// to the rotating object through the three stages.
function geometry(g,t,dark){
 const a=-.86+2*PI*(t%16)/16,tilt=.43
 const ca=cos(a),sa=sin(a),ct=cos(tilt),st=sin(tilt)
 const ink=dark?'#7ed7d2':'#00777e',highlight=dark?'#c1fffa':'#00485f'
 const accent=dark?'#ffb383':'#a64a19'
 const phase=t%8
 const loss=ease((phase-1.3)/.7)*ease((6.65-phase)/.85)
 const mesh=ease((phase-3.45)/1.05)*ease((8-phase)/.95)
 const corner=t%16<8?1:-1
 const N=8,scale=92
 g.font='bold 22px "Courier New",monospace'
 const faces=[
  {normal:st,coords:(u,v)=>[u,-1,v]},
  {normal:Math.abs(ca)*ct,coords:(u,v)=>[u,v,Math.sign(ca)]},
  {normal:Math.abs(sa)*ct,coords:(u,v)=>[Math.sign(sa),v,u]}
 ]
 for(const [face,{normal,coords}] of faces.entries()){
  if(normal<.001)continue
  const facing=ease(normal/.4)
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
   if(face&&j===0)continue
   const [x,y,z]=coords(i*2/N-1,j*2/N-1)
   const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*ct+Z*st
   const sx=half+scale*X,sy=181+scale*Y
   const edge=!i||i===N||!j||j===N
   const vertex=(!i||i===N)&&(!j||j===N)
   const dist=Math.hypot(x-corner,y+.02,z-corner)
   const missing=1-ease((dist-.91*loss+.21)/.21)
   const visible=edge?1:facing
   const point=(edge?1:.48)*(1-missing)*(1-mesh)
   if(point>.01)glyph(g,vertex?'@':edge?'+':'.',sx,sy,edge?highlight:ink,visible*point)
  }
  if(!mesh)continue
  // Use strokes made of oriented ASCII marks along each triangle side.
  function segment(u,v,U,V,outline){
   const [x,y,z]=coords(u,v),[X,Y,Z]=coords(U,V)
   const project=(x,y,z)=>[half+scale*(x*ca-z*sa),181+scale*(y*ct+(x*sa+z*ca)*st)]
   const [ax,ay]=project(x,y,z),[bx,by]=project(X,Y,Z)
   const dx=bx-ax,dy=by-ay
   const length=Math.hypot(dx,dy)
   const steps=Math.max(2,Math.round(length/13))
   const alpha=mesh*(outline?1:.66*facing)
   const symbol=Math.abs(dx)<.001?'|':'-'
   g.save()
   g.translate(ax,ay)
   if(symbol==='-')g.rotate(Math.atan2(dy,dx))
   for(let h=1;h<steps;h++){
    const f=h/steps
    const d=Math.hypot(x+f*(X-x)-corner,y+f*(Y-y),z+f*(Z-z)-corner)
    const missing=1-ease((d-.91*loss+.21)/.21)
    const a=symbol==='-'?f*length:0,b=symbol==='-'?0:f*dy
    glyph(g,symbol,a,b,outline?highlight:ink,alpha)
    if(missing)glyph(g,symbol,a,b,accent,alpha*missing)
   }
   g.restore()
   glyph(g,outline?'@':'+',ax,ay,ink,alpha)
   glyph(g,outline?'@':'+',bx,by,ink,alpha)
  }
  for(const u of [-1,0,1]){
   segment(u,-1,u,1,u!==0)
   segment(-1,u,1,u,u!==0)
  }
  segment(-1,-1,1,1,false)
  segment(1,-1,-1,1,false)
 }
 g.font='bold 25px "Courier New",monospace'
 glyph(g,mesh>.38?'Rebuilt mesh':loss>.4?'Missing points':'Point cloud',half,379,mesh<.38&&loss>.4?accent:ink)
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

// A still view of the hero: no time, noise pass or animation loop.
function harborStill(g,dark){
 g.font='bold 7px "Courier New",monospace'
 harborCells(dark).forEach(({ch,color,a},i)=>{
  glyph(g,ch,(i%cols+.5)*size/cols,(Math.floor(i/cols)+.5)*size/rows,color,a)
 })
 g.font='bold 14px "Courier New",monospace'
 vessel.forEach((line,j)=>glyph(g,line,174,360+j*12,j===0?'#ff5447':dark?'#ffefd2':'#123e65'))
}
const lastFrame=new WeakMap()
export function sketch(c,k,t,dark,still=false){
 if(c.width!==size||c.height!==size)c.width=c.height=size
 const clock=k===2?0:still?(k===0?.18:4.65):t
 const prev=lastFrame.get(c)
 if(prev&&prev.clock===clock&&prev.dark===dark&&prev.k===k)return
 lastFrame.set(c,{clock,dark,k})
 const g=c.getContext('2d')
 g.clearRect(0,0,size,size)
 g.textAlign='center';g.textBaseline='middle'
 if(k===0)tracking(g,clock,dark)
 else if(k===1)geometry(g,clock,dark)
 else harborStill(g,dark)
 g.globalAlpha=1
}
