import {statue,vessel,moonFace,moonInk} from './harbor.js?v=47'

const size=432,half=size/2
const {sin,cos,PI}=Math
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const random=i=>{const n=sin(i*17.41+1.34)*43758.5453;return n-Math.floor(n)}
const glyph=(g,ch,x,y,ink,a=1)=>{
 g.fillStyle=ink;g.globalAlpha=a;g.fillText(ch,x,y)
}

// Two orthographic views share one moving point and one foreground column.
function tracking(g,t,dark){
 const ink=dark?'#ffb383':'#a64a19',line=dark?'#86accf':'#356887'
 const focus=dark?'#86fff0':'#006972',hot=dark?'#fff1b2':'#8d3400'
 const phase=(t%7)/7
 const worldX=-155*cos(phase*2*PI)
 const bounce=(phase*6)%1
 const height=28+59*4*bounce*(1-bounce)
 const columnZ=197
 function view(row,yaw){
  const base=half*row+153
  const ca=cos(yaw),sa=sin(yaw)
  const project=(x,z)=>[half+x*ca+z*sa,base+.21*(z*ca-x*sa)]
  const [x,ground]=project(worldX,0),y=ground-height
  const [post,foot]=project(0,columnZ)
  const left=post-36,right=post+36
  g.font='bold 23px "Courier New",monospace'
  glyph(g,'CAM '+(row+1),54,base-128,line,.94)
  for(const u of [15,417])for(const v of [base-105,base+43]){
   glyph(g,'+',u,v,line,.7)
  }
  g.font='bold 14px "Courier New",monospace'
  for(let i=-188;i<=188;i+=9){
   const [u,v]=project(i,0)
   glyph(g,'-',u,v+4,line,.48)
  }
  for(let i=-2;i<=2;i++){
   const u=x+i*8
   if(u<left||u>right)glyph(g,'=',u,ground+1,ink,.56-.0035*height)
  }
  // The path is drawn from earlier world positions, not extrapolated in screen space.
  for(let i=1;i<=9;i++){
   const prev=phase-i*.006
   const b=prev*6-Math.floor(prev*6)
   const [u,v]=project(-155*cos(prev*2*PI),0)
   if(u<left||u>right)glyph(g,'.',u,v-28-236*b*(1-b),focus,1-i*.09)
  }
  // Clip each mark against the column before drawing the visible surface.
  g.font='bold 12px "Courier New",monospace'
  for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++){
   const u=x+i*6,v=y+j*7
   if(u>=left&&u<=right)continue
   const r=(i*6)**2+(j*7)**2
   if(r>24**2)continue
   const lit=(.7*Math.sqrt(576-r)-3*i-4*j)/24
   glyph(g,lit>.7?'@':lit>.35?'#':lit>.1?'x':'+',u,v,lit>.78?hot:ink,.74+.26*lit)
  }
  g.font='bold 15px "Courier New",monospace'
  for(let i=0;i<8;i++)for(let j=0;j<13;j++){
   const border=i===0||i===7
   glyph(g,j===0||j===12?'=':border?'|':i<3?'#':':',post-31.5+i*9,foot-j*13,line,border?.96:i<3?.7:.44)
  }
  if(x<left||x>right){
   g.font='bold 28px "Courier New",monospace'
   for(const d of [-1,1]){
    const u=x+d*33
    if(u<left||u>right)glyph(g,d<0?'[':']',u,y,focus)
   }
  }
 }
 view(0,0);view(1,1.0)
}

// A single lattice rotates continuously. Losing a local cluster of samples
// leaves the surrounding planes, edges and corners available to the mesh.
function geometry(g,t,dark){
 const angle=-.36+2*PI*(t%12)/12,tilt=.43+.055*sin(angle*2)
 const ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt)
 const ink=dark?'#7ed7d2':'#00777e',highlight=dark?'#cefffa':'#00485f'
 const N=20,scale=108
 const phase=t%6
 const loss=ease((phase-.35)/.95)*ease((4.4-phase)/.9)
 const mesh=ease((phase-1.84)/1.12)*ease((6-phase)/1.1)
 const corner=t%12<6?1:-1
 const faces=[
  {normal:st,coords:(u,v)=>[u,-1,v]},
  {normal:Math.abs(ca)*ct,coords:(u,v)=>[u,v,Math.sign(ca)]},
  {normal:Math.abs(sa)*ct,coords:(u,v)=>[Math.sign(sa),v,u]}
 ]
 g.font='bold 13px "Courier New",monospace'
 for(const [face,{normal,coords}] of faces.entries()){
  if(normal<.001)continue
  const edgeOn=ease(normal/.33)
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
   const [x,y,z]=coords(i*2/N-1,j*2/N-1)
   if(face&&j===0)continue
   const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*ct+Z*st
   const sx=half+scale*X,sy=half+scale*Y
   const edge=!i||i===N||!j||j===N
   const vertex=(!i||i===N)&&(!j||j===N)
   const grid=i%5===0||j%5===0
   const diagonal=(i+j)%5===0
   const sample=i%2===0&&j%2===0
   const dist=Math.hypot(x-corner,y+.23,z-corner)
   const intact=ease((dist-.87*loss+.19)/.19)
   const depth=(Z*ct-y*st+1.8)/3.6
   const point=(sample?(edge?1:.34+.57*depth):0)*intact
   const wire=edge?1:grid?.93:diagonal?.72:0
   const weight=point*(1-mesh)+wire*mesh*(.75+.25*intact)
   if(weight<.01)continue
   const ch=vertex?'@':edge?'#':mesh>.5?(grid?'+':'x'):(sample?'+':'.')
   glyph(g,ch,sx,sy,vertex||edge?highlight:ink,weight*(edge?1:edgeOn))
   // The missing patch is inferred, not another measured sample.
   if(intact<1&&mesh>0&&wire)glyph(g,ch,sx,sy,dark?'#ffba80':'#a64a19',wire*(1-intact)*mesh*edgeOn)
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
// Once denoised, reuse the static ASCII layer while the moving glyphs advance.
const backdrop=new Map()
function denoise(g,p,dark){
 if(p===1){
  if(!backdrop.has(dark)){
   const layer=document.createElement('canvas')
   layer.width=layer.height=size
   const ctx=layer.getContext('2d')
   ctx.textAlign='center';ctx.textBaseline='middle'
   paintCells(ctx,1,dark)
   backdrop.set(dark,layer)
  }
  g.drawImage(backdrop.get(dark),0,0)
 }else paintCells(g,p,dark)
}
function paintCells(g,p,dark){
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
// The city stays in the same cells as the ferry and birds travel through it.
function movement(g,t,p,dark){
 const visible=ease((p-.52)/.42)
 if(!visible)return
 const x=half+159*cos(PI*Math.max(0,Math.min(1,(t-2)/6))),y=378+3*sin(PI*t)
 const ink=dark?'#ffefd2':'#123e65'
 g.font='bold 14px "Courier New",monospace'
 vessel.forEach((line,j)=>[...line].forEach((ch,i)=>{
  if(ch!==' ')glyph(g,ch,x+(i-5)*8,y+(j-1.5)*12,j===0?'#ff5447':ink,visible)
 }))
 for(let i=0;i<12;i++){
  const u=x+42+7*i
  if(u<size-5)glyph(g,i%3?'~':'-',u,y+19+2*sin(i+t*6),ink,visible*(1-i/12)*.85)
 }
 for(let i=0;i<3;i++){
  const u=20+t*21-23*i,v=69+Math.sin(t+i)*9+i*12
  if(u>8)glyph(g,sin(t*7+i)>.2?'\\/':'--',u,v,dark?'#d2e9fc':'#254c68',visible)
 }
}
const lastFrame=new WeakMap()
export function sketch(c,k,t,dark,still=false){
 if(c.width!==size||c.height!==size)c.width=c.height=size
 const clock=still?[1.75,2.8,5][k]:t
 const prev=lastFrame.get(c)
 if(prev&&prev.clock===clock&&prev.dark===dark&&prev.k===k)return
 lastFrame.set(c,{clock,dark,k})
 const g=c.getContext('2d')
 g.clearRect(0,0,size,size)
 g.textAlign='center';g.textBaseline='middle'
 if(k===0)tracking(g,clock,dark)
 else if(k===1)geometry(g,clock,dark)
 else{
  const phase=clock%10
  const p=ease((Math.min(phase,10-phase)-.18)/2.85)
  denoise(g,p,dark)
  movement(g,phase,p,dark)
 }
 g.globalAlpha=1
}
