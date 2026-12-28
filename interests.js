import {statue,vessel,moonFace,moonInk} from './harbor.js?v=47'

const size=432,half=size/2
const {sin,cos,PI}=Math
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const random=i=>{const n=sin(i*17.41+1.34)*43758.5453;return n-Math.floor(n)}
const glyph=(g,ch,x,y,ink,a=1)=>{
 g.fillStyle=ink;g.globalAlpha=a;g.fillText(ch,x,y)
}

// Project the same three cube faces for both directions of the pipeline.
function cube(g,graphics,p,dark){
 const angle=.47+p*.61,tilt=.43+.095*sin(PI*p)
 const ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt)
 const ink=graphics?(dark?'#7ed7d2':'#00777e'):(dark?'#ffb383':'#ac4914')
 const bright=graphics?(dark?'#bafff6':'#005e6e'):(dark?'#ffe4bd':'#8b3614')
 const N=18,scale=106
 const ramp='.:+x%#@'
 const light=[.96,.71,.46]
 g.font='bold 13px "Courier New",monospace'
 for(let face=0;face<3;face++){
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
   // Shared edges need only one character.
   if(face!==0&&j===0||face===2&&i===N)continue
   const u=2*i/N-1,v=2*j/N-1
   const x=face===2?1:u,y=face===0?-1:v,z=face===0?v:face===1?1:u
   const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*ct+Z*st
   const sx=half+scale*X,sy=half+scale*Y
   const edge=i===0||i===N||j===0||j===N
   const vertex=(i===0||i===N)&&(j===0||j===N)
   const grid=i%6===0||j%6===0
   const sample=i%2===0&&j%2===0
   const depth=(Z*ct-y*st+1.8)/3.6
   const shade=light[face]+.12*depth-.08*(v+1)+.06*sin(3*u+p*4)
   const solid=ramp[Math.max(0,Math.min(6,Math.floor(shade*7)))]
   // The advancing front consists only of characters on the surface.
   const progress=ease((p*1.45-sy/size+.02)/.46)
   const fill=graphics?progress:1-progress
   const front=4*progress*(1-progress)
   const data=graphics?grid:sample
   if(!data&&fill<=.01)continue
   const alpha=data?(edge?.95:.38+.55*depth):0
   const opacity=alpha+(Math.min(1,.21+.8*shade)-alpha)*fill
   const mark=graphics?(i%6===0&&j%6===0?'+':edge?'#':':'):(vertex?'@':grid?'+':'.')
   const ch=vertex?'@':front>.9?'+':fill>.5?solid:mark
   glyph(g,ch,sx,sy,vertex||front>.85?bright:ink,Math.min(1,opacity+.36*front))
  }
 }
}

// Recompose the hero on a square grid, sharing its original copper, moon and ferry art.
const cols=114,rows=74,water=57
const scenes=new Map()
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
 vessel.forEach((line,j)=>[...line].forEach((ch,i)=>put(42+i,62+j,ch,j===0?'#ff564a':dark?'#ffedd0':'#134766')))
 const cells=[]
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const i=y*cols+x,target=grid[i],seed=random(i+11)
  if(!target&&seed<.72)continue
  const detail=target?.color===copper||target?.color===gold
  cells.push({target,x:(x+.5)*size/cols,y:(y+.5)*size/rows,
   end:.09+.82*random(i+387)+(detail?-.07:0),seed,i})
 }
 return cells
}
function denoise(g,p,dark){
 if(!scenes.has(dark))scenes.set(dark,harborCells(dark))
 const alphabet='.:+-=*%@'
 g.font='bold 7px "Courier New",monospace'
 for(const {target,x,y,seed,end,i} of scenes.get(dark)){
  const mix=ease((p-end+.15)/.21)
  if(mix<1){
   const phase=Math.floor(p*16+seed)
   const ch=alphabet[Math.floor(random(i+phase*607)*alphabet.length)]
   const ink=dark?(seed>.84?'#ffb383':'#89b5d8'):(seed>.84?'#a84414':'#22628c')
   glyph(g,ch,x,y,ink,(1-mix)*(.18+.61*seed))
  }
  if(target&&mix>0)glyph(g,target.ch,x,y,target.color,mix*target.a)
 }
}
const lastFrame=new WeakMap()
export function sketch(c,k,t,dark,still=false){
 if(c.width!==size||c.height!==size)c.width=c.height=size
 // Both halves retrace exactly the same glyphs, including the noise sequence.
 const phase=Math.round((t%9)*1000)
 const p=still?(k===2?1:.5):ease((Math.min(phase,9000-phase)-360)/3650)
 const prev=lastFrame.get(c)
 if(prev&&prev.p===p&&prev.dark===dark&&prev.k===k)return
 lastFrame.set(c,{p,dark,k})
 const g=c.getContext('2d')
 g.clearRect(0,0,size,size)
 g.textAlign='center';g.textBaseline='middle'
 if(k===2)denoise(g,p,dark)
 else cube(g,k===1,p,dark)
 g.globalAlpha=1
}
