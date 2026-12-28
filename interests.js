import {harbor,statue,vessel,moonFace,moonInk} from './harbor.js?v=56'

const size=432,half=size/2
const {sin,cos,PI}=Math
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const random=i=>{const n=sin(i*17.41+1.34)*43758.5453;return n-Math.floor(n)}
const glyph=(g,ch,x,y,ink,a=1,weight=0)=>{
 g.fillStyle=ink;g.globalAlpha=a
 if(weight){
  g.lineWidth=weight;g.strokeStyle=ink
  g.strokeText(ch,x,y)
 }
 g.fillText(ch,x,y)
}

// Each half orbit advances one pier, alternating between opposite sides of the road.
const orbitSeconds=14,pierGap=27,pierX=4.25,pierHalfWidth=2.2
const W=76,H=50,dx=size/W,dy=size/H
function camera(turn){
 const sa=cos(turn),ca=sin(turn)
 const lift=.425+.065*cos(2*turn+.6)
 const up=sin(lift),forward=cos(lift)
 const offset=.91*sin(2*turn)
 function project(x,y,z){
  const along=x*sa-z*ca,h=y-.88
  const depth=12.7+along*forward-h*up
  const k=508/Math.max(1,depth)
  return [(half+k*(x*ca+z*sa+offset))/dx-.5,(half-k*(along*up+h*forward))/dy-.5,k]
 }
 return project
}
function raster(project){
 const depth=new Float32Array(W*H),ink=new Array(W*H)
 function triangle(a,b,c,tone){
  const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])))
  const x1=Math.min(W-1,Math.floor(Math.max(a[0],b[0],c[0])))
  const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])))
  const y1=Math.min(H-1,Math.floor(Math.max(a[1],b[1],c[1])))
  const X=b[0]-a[0],Y=b[1]-a[1],U=c[0]-a[0],V=c[1]-a[1],det=X*V-Y*U
  if(Math.abs(det)<.0001)return
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const u=((x-a[0])*V-(y-a[1])*U)/det,v=((y-a[1])*X-(x-a[0])*Y)/det
   if(u<-.0001||v<-.0001||u+v>1.0001)continue
   const d=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]),i=x+y*W
   if(d>=depth[i]-.0001){depth[i]=d;ink[i]=tone}
  }
 }
 function face(tone,...pts){
  const p=pts.map(q=>project(...q))
  if(p.every(q=>q[2]>180))return
  for(let i=2;i<p.length;i++)triangle(p[0],p[i-1],p[i],tone)
 }
 function block(x,X,y,Y,z,Z,top,side,front){
  face(top,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z])
  face(side,[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z])
  face(front,[x,y,z],[x,Y,z],[X,Y,z],[X,y,z])
  face(side,[x,y,z],[x,Y,z],[x,Y,Z],[x,y,Z])
  face(front,[x,y,Z],[x,Y,Z],[X,Y,Z],[X,y,Z])
 }
 return {depth,ink,face,block}
}
function bridge(dark,project,travel){
 const grid=raster(project),{block,face}=grid
 const blue=dark?'#91b8df':'#123d5d',slate=dark?'#577594':'#325b7b'
 const white=dark?'#d1e6f5':'#06233f'
 const road=['. : ',slate,.56],curb=['-=',blue,.9],stripe=['==',white,.94]
 const deck=['@#',white,.82],side=[dark?'+:':'x+',blue,dark?.65:.92],front=['#x',slate,dark?.86:1]
 const offset=travel%pierGap
 for(let j=-6;j<=7;j++){
  const z=4.5*j-offset%4.5
  block(-3.1,3.1,0,.01,z,z+4.5,road,road,road)
  for(const sign of [-1,1]){
   const x=sign*3.1
   block(x-.1,x+.1,.02,.2,z,z+4.5,curb,side,side)
   const m=sign*1.86
   block(m-.07,m+.07,.02,.04,z,z+2.32,stripe,stripe,stripe)
   const r=sign*3.32
   block(r-.055,r+.055,.04,.8,z,z+.12,curb,['|',blue,.9],side)
   block(r-.06,r+.06,.7,.81,z,z+4.5,curb,curb,side)
  }
 }
 const passed=Math.floor(travel/pierGap)
 for(let j=0;j<=1;j++){
  const x=(passed+j)%2?pierX:-pierX
  const z=j*pierGap-offset
  const w=pierHalfWidth,base=w+.35,flare=w+.6,cap=w+.7
  block(x-1.05,x+1.05,0,.27,z-base,z+base,deck,side,front)
  block(x-.8,x+.8,.27,4.05,z-w,z+w,deck,side,front)
  for(const dir of [-1,1]){
   for(const d of [-1.5,-.75,0,.75,1.5]){
    const u=x+dir*.81
    block(u-.025,u+.025,.3,4,z+d-.055,z+d+.055,curb,['|',blue,.86],front)
   }
   face(front,[x-.8,4.05,z+dir*w],[x+.8,4.05,z+dir*w],[x+1.02,4.8,z+dir*flare],[x-1.02,4.8,z+dir*flare])
   face(side,[x+dir*.8,4.05,z-w],[x+dir*.8,4.05,z+w],[x+dir*1.02,4.8,z+flare],[x+dir*1.02,4.8,z-flare])
  }
  block(x-1.11,x+1.11,4.8,5,z-cap,z+cap,deck,curb,front)
 }
 return grid
}
function vehicle(project,dark){
 const z=0
 const grid=raster(project),{block,face}=grid
 const roof=['@#',dark?'#ffebbc':'#fc8d17',1],paint=['%#',dark?'#ffb14f':'#e24b00',1]
 const side=['x%',dark?'#ff8e44':'#b52b00',1],glass=[dark?'+=':'#=',dark?'#89cee7':'#07304c',1]
 const tire=['#',dark?'#627998':'#041a33',.84],rim=['@',dark?'#e3f4ff':'#c6efff',1]
 const lamp=['@',dark?'#fffbcc':'#fff8cc',1]
 block(-1.05,1.05,.05,.06,z-2.15,z+2.12,[':',dark?'#233c55':'#91b9d2',.54],side,side)
 block(-.95,.95,.32,.91,z-2.1,z+2.1,paint,side,paint)
 block(-.96,.96,.36,.48,z-2.08,z+2.12,side,side,tire)
 // Cabin, angled windshield, pillars and hood.
 face(roof,[-.8,1.67,z-1.24],[.8,1.67,z-1.24],[.8,1.67,z+.24],[-.8,1.67,z+.24])
 face(glass,[-.8,1.67,z+.24],[.8,1.67,z+.24],[.94,.91,z+1.13],[-.94,.91,z+1.13])
 face(glass,[-.8,1.67,z-1.24],[.8,1.67,z-1.24],[.94,.91,z-1.82],[-.94,.91,z-1.82])
 for(const sign of [-1,1]){
 const left=.95*sign,upper=.8*sign
 face(glass,[left,.91,z-1.82],[upper,1.67,z-1.24],[upper,1.67,z+.24],[left,.91,z+1.13])
 for(const [a,b] of [[-1.82,-1.24],[-.54,-.54],[1.04,.18]]){
  face(paint,[left*1.012,.91,z+a],[upper*1.012,1.68,z+b],[upper*1.012,1.68,z+b+.13],[left*1.012,.91,z+a+.13])
 }
 }
 const red=['@','#ff5353',1]
 for(const s of [-1,1]){
  block(s*.64-.21,s*.64+.21,.58,.89,z-2.15,z-2.1,red,red,red)
  block(s*.67-.2,s*.67+.2,.57,.88,z+2.1,z+2.14,lamp,lamp,lamp)
  for(const axle of [-1.36,1.36]){
   for(const [r,offset,color] of [[.39,1,tire],[.2,1.02,rim]]){
    const pts=[]
    for(let i=0;i<16;i++)pts.push([s*offset,.39+r*sin(i*PI/8),z+axle+r*cos(i*PI/8)])
    face(color,...pts)
    if(r>.3)block(Math.min(s*.78,s*.98),Math.max(s*.78,s*.98),0,.33,axle-.27,axle+.27,tire,tire,tire)
   }
  }
 }
 block(-.37,.37,.48,.75,z+2.1,z+2.16,tire,tire,['=',dark?'#84a1ba':'#255778',1])
 return grid
}
function tracking(g,t,dark){
 const phase=((t%orbitSeconds)/orbitSeconds+13/16)%1
 const turn=phase*2*PI
 const project=camera(turn)
 // Compensate for the camera sweeping with the car on one side and against it on the other.
 const travel=2*pierGap*phase-(pierX-.45)*sin(turn)
 const scene=bridge(dark,project,travel),car=vehicle(project,dark)
 let total=0,visible=0
 g.font='bold 9px "Courier New",monospace'
 for(let i=0;i<W*H;i++){
  const near=car.depth[i]>scene.depth[i]
  if(car.depth[i]){total++;if(near)visible++}
  const cell=near?car.ink[i]:scene.ink[i]
  if(!cell)continue
  const [chars,color,alpha]=cell
  const ch=chars[(i*37+Math.floor(i/W)*13)%chars.length]
  const visibility=near?1:ease((scene.depth[i]-14)/8)
  if(visibility&&ch!==' ')glyph(g,ch,(i%W+.5)*dx,(Math.floor(i/W)+.5)*dy,color,alpha*visibility,dark?0:near?1.25:.54)
 }
 const hidden=total>0&&visible/total<.53
 const ink=hidden?(dark?'#ffaf59':'#bd3200'):(dark?'#68ffcf':'#005f46')
 // Project the predicted 3D envelope even while its samples are occluded.
 const box=[]
 for(const x of [-1,1])for(const [h,d] of [[0,-2.1],[0,2.1],[1.67,-1.24],[1.67,.24]])box.push(project(x,h,d))
 const xs=box.map(p=>(p[0]+.5)*dx),ys=box.map(p=>(p[1]+.5)*dy)
 const left=Math.min(...xs)-6,top=Math.min(...ys)-6
 const width=Math.max(...xs)+6-left,height=Math.max(...ys)+6-top
 const nx=Math.ceil(width/8),ny=Math.ceil(height/12)
 g.font=(dark?'bold 15px':'bold 17px')+' "Courier New",monospace'
 const edge=(ch,x,y)=>{
  if(!dark)glyph(g,ch,x,y,'#f6fcff',1,3.8)
  glyph(g,ch,x,y,ink,1,dark?0:1.45)
 }
 for(const side of [0,1]){
  for(let i=0;i<=nx;i++)if(!hidden||i%2===0||i===nx)
   edge(i===0||i===nx?'+':'-',left+width*i/nx,top+side*height)
  for(let j=1;j<ny;j++)if(!hidden||j%2===0)
   edge('|',left+side*width,top+height*j/ny)
 }
}

const faces=[
 (u,v)=>[u,-1,v],(u,v)=>[u,1,v],
 (u,v)=>[u,v,1],(u,v)=>[u,v,-1],
 (u,v)=>[1,v,u],(u,v)=>[-1,v,u]
]
// Every point has one permanent address on a face. It slides into its mesh
// location and goes through a sequence of ASCII glyphs without switching grids.
const samples=[]
const N=16
for(const [face,at] of faces.entries()){
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const id=(face*N+i)*N+j
  const u=(2*i+1)/N-1,v=(2*j+1)/N-1
  const target=at(u,v)
  const point=at(u+(random(id+37)-.5)*1.92/N,v+(random(id+2090)-.5)*1.92/N)
  const seam=i%5===0||j%5===0
  const diagonal=(i+j)%5===0
  samples.push({point,target,face,i,j,seam,diagonal,seed:random(id+102)})
 }
}
function geometry(g,t,dark){
 const turn=2*PI*(t%16)/16-.62,tilt=.46+.065*cos(turn*2)
 const ca=cos(turn),sa=sin(turn),st=sin(tilt),ct=cos(tilt)
 const phase=t%8,corner=t%16<8?1:-1
 const loss=ease((phase-1.05)/.98)*ease((6.08-phase)/1.25)
 const surface=ease((phase-2.1)/2.65)*ease((8-phase)/1.98)
 const normals=[st,-st,ca*ct,-ca*ct,sa*ct,-sa*ct]
 const ink=dark?'#79d6d2':'#005367',lit=dark?'#b1fff6':'#00857e'
 const dim=dark?'#5597a8':'#052647',repair=dark?'#ffb383':'#d44a05'
 // Keep material and glyph identity stable while each face turns.
 const colors=[lit,dim,ink,ink,dim,dim]
 const scale=110
 g.font='bold 16px "Courier New",monospace'
 for(const {point,target,face,i,j,seam,diagonal,seed} of samples){
  const [X,Y,Z]=target,n=normals[face]
  const local=ease((surface-.24*(1-Y)-.12*seed)/.40)
  const f=ease((n+.03)/.34)
  const missing=ease((loss*.92-Math.hypot(X-corner,Y+.12,Z-corner))/.21)
  const x=point[0]+(X-point[0])*local
  const y=point[1]+(Y-point[1])*local
  const z=point[2]+(Z-point[2])*local
  const depth=x*sa+z*ca
  const px=half+scale*(x*ca-z*sa),py=half+scale*(y*ct+depth*st)
  // Fade alternate rows as they turn edge-on to avoid overprinting.
  const spacing=face<2 ? ((i+j)%2 ? .13 : 1) : (i%2 ? ease((n-.22)/.55) : 1)
  const shade=face===0?1:.53+.32*(face<4?sa*Z:-ca*X)
  const pointAlpha=(dark?(.055+.83*f)*(.72+.28*seed):(.045+.955*f)*(.91+.09*seed))*(1-missing)
  const meshAlpha=f*spacing*(dark?.68+.32*shade:.88+.12*shade)
  const opacity=pointAlpha*(1-local)+meshAlpha*local
  if(opacity<.01)continue
  const ramp=(seed>.88?'+':seed>.79?'o':'.')+':+x'+(seam?'@':diagonal?'#':face===0?'%':face<4?'x':dark?'+':'%')
  const step=local*4,index=Math.floor(step),blend=ease(step-index)
  const color=colors[face]
  const mark=(ch,alpha)=>{
   if(alpha<.006)return
   const tint=missing*local
   const weight=dark?0:1.8-1.15*local
   glyph(g,ch,px,py,color,alpha*(1-tint),weight)
   if(tint)glyph(g,ch,px,py,repair,alpha*tint,weight)
  }
  mark(ramp[index],opacity*(1-blend))
  if(blend)mark(ramp[index+1],opacity*blend)
 }
}

// Recompose the hero on a square grid, sharing its original copper, moon and ferry art.
const cols=114,rows=74,water=57

function nightCells(){
 const grid=Array(cols*rows)
 const put=(x,y,ch,color,a=1)=>{
  if(ch!==' '&&x>=0&&x<cols&&y>=0&&y<rows)grid[x+cols*y]={ch,color,a}
 }
 const gold='#ffcb78',blue='#7daed9'
 const copper='#8be6ce'
 const sky='#709bbc'
 const mx=29,my=26
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const r=random(1+y*cols+x),d=Math.hypot((x-mx)*rows/cols,y-my)
  if(y<water){
   if(d<=8.5){
    const mark=moonFace[Math.round(6+(y-my)*6/8.5)][Math.round(10+(x-mx)*rows/cols*10/8.5)]
    const [ch,color]=moonInk[mark]
    put(x,y,ch,color)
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
   const lamp=random(x+i+j*127)>.71
   put(x+i,water-j,lamp?'+':i%2?'|':'#',lamp?gold:blue,lamp?1:.78)
  }
  x+=w+1
 }
 for(let j=1;j<=31;j++){
  const w=j>23?0:Math.round(5-j*.14)
  for(let x=-w;x<=w;x++){
   const lamp=w>1&&random(j*61+x)>.66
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
let nightNoise
function generation(g,t,dark){
 const p=ease((Math.min(t,12-t)-.25)/3.65)
 if(!dark)return daylight(g,p)
 if(!nightNoise){
  const grid=nightCells()
  const cells=[]
  for(let i=0;i<cols*rows;i++){
   const target=grid[i],seed=random(i+730)
   if(!target&&seed<.67)continue
   const x=i%cols,y=Math.floor(i/cols)
   const region=random(Math.floor(x/6)+Math.floor(y/4)*23)
   const delay=.43*random(i+9)+.19*region+(target?.a>.8?0:.1)
   cells.push({target,seed,delay,i,x:(x+.5)*size/cols,y:(y+.5)*size/rows})
  }
  // Give every ferry glyph its own denoising threshold, including the light.
  // Keep the larger spacing of the original boat without a group fade.
  g.font='bold 14px "Courier New",monospace'
  const advance=g.measureText('M').width
  vessel.forEach((line,j)=>[...line].forEach((ch,k)=>{
   if(ch===' ')return
   const i=cols*rows+j*32+k,seed=random(i+730)
   const color=j===0?'#ff5447':'#ffefd2'
   cells.push({target:{ch,color,a:1},seed,delay:.08+.56*random(i+9),
    i,x:174+(k-(line.length-1)/2)*advance,y:360+j*12})
  }))
  nightNoise=cells
 }
 const palette=['#98dbce','#ffca82','#97b6d7','#8097b2']
 const chars='.:+*#%=@'
 g.font='bold 7px "Courier New",monospace'
 for(const {target,seed,delay,i,x,y} of nightNoise){
  const done=ease((p-delay)/.28)
  if(i>=cols*rows){
   const phase=14*p+seed,base=Math.floor(phase),mix=ease(phase-base)
   const ink=palette[Math.floor(random(i+197)*4)]
   g.font='bold '+(7+7*done)+'px "Courier New",monospace'
   if(done<1)for(const b of [0,1]){
    const n=random(i+(base+b)*3571)
    glyph(g,chars[Math.floor(n*8)],x,y,ink,(1-done)*(.33+.65*n)*(b?mix:1-mix))
   }
  }else if(done<1){
   const n=random(i+Math.floor(p*20+seed)*3571)
   const ink=target&&p>delay*.72?target.color:palette[Math.floor(random(i+197)*4)]
   glyph(g,chars[Math.floor(n*8)],x,y,ink,(1-done)*(.33+.65*n))
  }
  if(target&&done>0)glyph(g,target.ch,x,y,target.color,done*target.a)
 }
}
// Freeze the daylight hero once. One opacity sample per actual character cell
// keeps the mast, waves and birds on the same reversible noise schedule.
let noon
function buildNoon(){
 const frame=document.createElement('canvas')
 frame.width=frame.height=size
 const scene=harbor(frame,false,true)
 scene.build()
 scene.frame(0,true)
 const {n,m,dx,dy}=scene.grid
 const mask=document.createElement('canvas')
 mask.width=n;mask.height=m
 const context=mask.getContext('2d'),alpha=context.createImageData(n,m)
 const delay=new Float32Array(n*m),specks=[]
 for(let i=0;i<n*m;i++){
  const x=i%n,y=Math.floor(i/n)
  const group=random(Math.floor(x/9)+Math.floor(y/6)*37)
  delay[i]=.37*random(i+9)+.24*group+.06
  const seed=random(i+730)
  if(seed>.68)specks.push({i,seed,x:(x+.5)*dx,y:(y+.5)*dy})
 }
 return {frame,mask,context,alpha,delay,specks,width:n*dx,height:m*dy}
}
function daylight(g,p){
 if(!noon)noon=buildNoon()
 const {frame,mask,context,alpha,delay,specks,width,height}=noon
 g.globalAlpha=1
 g.drawImage(frame,0,0)
 if(p===1)return
 for(let i=0;i<delay.length;i++)alpha.data[4*i+3]=Math.round(255*ease((p-delay[i])/.33))
 context.putImageData(alpha,0,0)
 g.save()
 g.globalCompositeOperation='destination-in'
 g.imageSmoothingEnabled=false
 g.drawImage(mask,0,0,width,height)
 g.restore()
 const palette=['#004561','#086d89','#17375d','#126c74','#c05a16']
 g.font='bold 7px "Courier New",monospace'
 for(const {i,seed,x,y} of specks){
  const amount=1-alpha.data[4*i+3]/255
  if(amount<=0)continue
  const r=random(i+Math.floor(p*19+seed)*3571)
  glyph(g,'.:+*#%=@'[Math.floor(r*8)],x,y,palette[Math.floor(seed*281)%5],amount*(.45+.55*r))
 }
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
