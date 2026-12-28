import {statue,vessel,moonFace,moonInk} from './harbor.js?v=47'

const size=432,half=size/2
const {sin,cos,PI}=Math
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const random=i=>{const n=sin(i*17.41+1.34)*43758.5453;return n-Math.floor(n)}
const glyph=(g,ch,x,y,ink,a=1)=>{
 g.fillStyle=ink;g.globalAlpha=a;g.fillText(ch,x,y)
}

// A fixed roadside camera. Only the glyphs for the car and its tracking
// window move. The road and the bridge share a stationary character grid.
const car=[
 '     ________',
 '   /##%%%%%%%%\\',
 '  /++|++\\++++++\\',
 ' /+++|+++\\======\\__',
 '|##########%%%%%%%%|',
 '|/O\\####/O\\@======@|',
 ' \\_/----\\_/--=====-'
]
const pier=[
 '===========================',
 '###xxxxxxxxxxxxxxxxxxxxx###',
 '---------------------------',
 '    \\##x+++++++++++++xx/',
 '     \\##x===========xx/',
 '      \\##x:::::::::xx/',
 '       |##x:......::x|',
 '       |##x:......::x|',
 '       |##x:......::x|',
 '       |##x:......::x|',
 '       |##x:......::x|',
 '       |##x:......::x|',
 '       |##x:......::x|',
 '       |##x:......::x|',
 '       |##x:......::x|',
 '       |##x:......::x|',
 '       |##x:......::x|',
 '       |##x:......::x|',
 '      /##xx++++++++xxx\\',
 '     [=================]'
]
function tracking(g,t,dark){
 const edge=dark?'#89b1d4':'#296185',shadow=dark?'#466787':'#6292ab'
 const amber=dark?'#ffcc66':'#b25c08',glass=dark?'#a2dcff':'#276599'
 const center=194,dx=9.2,dy=15,top=48
 const min=center-4*dx,max=center+6*dx
 const speed=75,pass=(t+1.98)%(616/speed)
 const x=speed*pass-81
 const roadY=u=>144+.33*u
 const y=roadY(x),scale=.8+x/1300
 const w=131*scale,h=86*scale
 g.font='bold 14px "Courier New",monospace'
 for(let i=0;i<48;i++){
  const u=4.5+i*9,r=roadY(u),d=51+.10*u
  if(u>center-60&&u<center+77)continue
  glyph(g,'-',u,r-d,edge,.8)
  glyph(g,'=',u,r+d,edge,.77)
  if(i%7<4)glyph(g,'-',u,r+d*.68,edge,.75)
  if(i%5===0)glyph(g,'|',u,r-d-10,edge,.82)
  if(i%2===0)glyph(g,'.',u,r-d-20,edge,.73)
  if(i%3===0)glyph(g,':',u,r+d+12,shadow,.6)
 }
 const font=s=>'bold '+s+'px "Courier New",monospace'
 const occluded=(u,v)=>{
  const row=Math.round((v-top)/dy)
  if(row<0||row>=pier.length)return false
  const line=pier[row]
  return u>center+(line.search(/\S/)-13.5)*dx&&u<center+(line.length-13.5)*dx
 }
 g.font=font(11.6*scale)
 car.forEach((row,j)=>[...row].forEach((ch,i)=>{
  if(ch===' ')return
  const u=x+(i-9.5)*6.9*scale,v=y+((j-3)*11+Math.min(i-5,6)*1.65)*scale
  if(occluded(u,v))return
  const color=ch==='@'?(dark?'#fff9d9':'#9a3412'):
   ch==='O'?glass:ch==='+'?edge:ch==='%'||ch==='='?amber:ch==='#'?(dark?'#fa974b':'#bb4400'):glass
  glyph(g,ch,u,v,color)
 }))
 g.font=font(15)
 for(let i=-21;i<=26;i++)if(Math.abs(i)>13){
  glyph(g,'=',center+i*dx,top,edge,.74)
  glyph(g,i%2?'x':'+',center+i*dx,top+dy,shadow,.77)
  glyph(g,'-',center+i*dx,top+dy*2,shadow)
 }
 pier.forEach((row,j)=>[...row].forEach((ch,i)=>{
  if(ch===' ')return
  const u=center+(i-13)*dx
  glyph(g,ch,u,top+j*dy,ch==='#'||ch==='|'||ch==='='?edge:shadow,ch==='.'?.72:.94)
 }))
 // Estimate the hidden position from the last tracked centre and velocity.
 const lost=(min+81)/speed
 const hidden=pass>=lost&&pass<=(max+81)/speed
 const tx=hidden?min+speed*(pass-lost):x,ty=roadY(tx)
 const ink=hidden?(dark?'#ff9c4e':'#b14c00'):(dark?'#69ffce':'#007663')
 const bw=w+13,bh=h+9
 const nx=Math.ceil(bw/10),ny=Math.ceil(bh/15)
 g.font=font(19)
 for(const s of [-1,1]){
  for(let i=0;i<=nx;i++){
   if(hidden&&i%2&&i!==nx)continue
   glyph(g,i===0||i===nx?'+':'-',tx+bw*(i/nx-.5),ty+s*bh/2,ink)
  }
  for(let j=1;j<ny;j++)if(!hidden||j%2===0)glyph(g,'|',tx+s*bw/2,ty+bh*(j/ny-.5),ink)
 }
}

const faces=[
 (u,v)=>[u,-1,v],(u,v)=>[u,1,v],
 (u,v)=>[u,v,1],(u,v)=>[u,v,-1],
 (u,v)=>[1,v,u],(u,v)=>[-1,v,u]
]
const samples=[]
for(const [face,at] of faces.entries()){
 for(let i=0;i<13;i++)for(let j=0;j<13;j++){
  const id=(face*13+i)*13+j
  const jitter=k=>(random(k)-.5)*.93
  const p=at((i+.5+jitter(id+1))/6.5-1,(j+.5+jitter(id+2081))/6.5-1)
  samples.push({p,face,r:random(id+27)})
 }
}
// Sample a rotating cube at text-cell centres. The nearest face supplies
// the character and its tone. No solid faces or drawn grid lines.
function geometry(g,t,dark){
 const angle=2*PI*(t%16)/16-.62,tilt=.42+.09*cos(angle*2)
 const ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt)
 const phase=t%8,corner=t%16<8?1:-1
 const loss=ease((phase-1.35)/.9)*ease((5.95-phase)/1.15)
 const front=ease((phase-2.75)/1.85)*ease((8-phase)/1.65)
 const missing=(x,y,z)=>ease((.94*loss-Math.hypot(x-corner,y+.12,z-corner))/.14)
 const fill=y=>ease((front*1.3-(1-y)*.5)/.3)
 const scale=112
 const ax=sa*ct,ay=-st,az=ca*ct
 const normal=[-ay,ay,az,-az,ax,-ax]
 const ink=dark?'#7cdcd6':'#007274',lit=dark?'#b1fff6':'#004661'
 const dim=dark?'#468e9f':'#43869c',repair=dark?'#ffb383':'#a34816'
 g.font='bold 15px "Courier New",monospace'
 if(front<1)for(const {p:[x,y,z],face,r} of samples){
  const f=normal[face]
  const a=(1-missing(x,y,z))*(1-fill(y))
  if(a<.02)continue
  const u=x*ca-z*sa,v=x*sa+z*ca
  const d=v*ct-y*st
  const ch=r>.88?'+':r>.78?'o':'.'
  glyph(g,ch,half+scale*u,half+scale*(y*ct+v*st),d>.91?lit:ink,a*(f>0?.48+.40*f+.12*r:.045))
 }
 if(!front)return
 g.font='bold 16px "Courier New",monospace'
 for(let row=-13;row<=13;row++)for(let col=-20;col<=20;col++){
  const u=col*9.5/scale,v=row*14/scale
  const bx=ca*u+sa*st*v,by=ct*v,bz=-sa*u+ca*st*v
  const depth=Math.min(Math.abs(ax)<1e-6?Infinity:(Math.sign(ax)-bx)/ax,(-1-by)/ay,
   Math.abs(az)<1e-6?Infinity:(Math.sign(az)-bz)/az)
  const x=bx+depth*ax,y=by+depth*ay,z=bz+depth*az
  if(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>1.00001)continue
  const opacity=fill(y)
  if(!opacity)continue
  const top=y<-.99999,side=Math.abs(x)>.99999
  const s=(side?z:x)+1,q=(top?z:y)+1
  const a=s*1.5,b=q*1.5,da=a%1,db=b%1
  const diagonal=(Math.floor(a)+Math.floor(b))%2?da+db-1:da-db
  const edge=Math.min(s,q,2-s,2-q)<.055
  const seam=Math.min(da,db,1-da,1-db)<.065||Math.abs(diagonal)<.075
  const shade=top?1:side?.51-.32*ca*Math.sign(x):.51+.32*sa*Math.sign(z)
  const bright=shade>.9,medium=shade>.49
  const ch=edge?'@':seam?'+':bright?(diagonal>0?'#':'%'):medium?(diagonal>0?'%':'x'):(diagonal>0?'x':':')
  const patch=missing(x,y,z)
  const px=half+col*9.5,py=half+row*14
  glyph(g,ch,px,py,edge||bright?lit:medium?ink:dim,opacity*(edge||bright?1:medium?.9:.78))
  if(patch>0)glyph(g,ch,px,py,repair,opacity*patch)
 }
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
