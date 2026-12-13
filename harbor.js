// Responsive ASCII adaptation of ASCII Magic's liberty-harbor-dawn (MIT, art/LICENSE.txt).
import {fbm,noise2,rng,clamp,lerp,smooth} from './art/lib/kit.js'
import {across} from './art/lib/scene.js'
const statue=String.raw`      )
     ((
    (%%)
    %@@*
   \####/
    [==]
     |#
     |@,
     |@@
     \@@:
      #@#       |
      #@%    \  |  /
      *@@  \  \ | /  /
       #@+  '-#####-'
       %@@-=*%@@@@@@*=-
       |@@\  @%:##@#
       @@@@| #@*:@@#
       \@#@# |%%#%@@
        @#@@\_/##%@#\
        \@@###%#%@@%#=.
         #@@@@#%#@#%@#@\     /
         \%@#@##@@%#@#@%  /##/
          #%@#%@@#%%#@@@/#@@/
          #@#%@@#%@#@%@#@@#/
          \#@@#%@@#@@#%@@@#
           %@#@@##@#%@#@@@/
           /%@#%@@#%@#\@#/
          |#%@@#%%@@#@@#
          /@@##@%#@#%@@#\
         /#@#@@#%@@#@#@@|
         #@%@@#%@@#@%@@@|
         /#@@##@@#@##@@#\
        :%@#%@@#%@@|#@#%#
        /@@#@@#@@#@|%@@#@\
       /@#%@@#@@#%@|#@@%@#
       #@@#@@#@@#@#|@@#@@#\
      /##@@#%@@#@##|@##@#@@:
     /#@@%@##@%#@#@|@@%@#@##\
     ========================
     [##%#%#%#%#%#%#%#%#%###]
      |%#%%%#%%#%#%%%#%#%%#|
       |#%#|#|#|#|#|#|#|##|
       |%%%#%#%#%#%#%#%###|
      [====================]
       |%#%%%#%%###%%##%%#|
       |#%##%#%##%#%###%%%|
      /#%%###%##%#%#%#%#%#%\
      |#%##%%#%###%#%%#%%#%|
     /##%####%#%######%#%#%#\
    [========================]
   /###%#######%#####%###%####\
  [============================]`.split('\n')
const mix=(a,b,t)=>a.map((n,i)=>Math.round(lerp(n,b[i],clamp(t))))
const rgb=a=>'rgb('+a.join(',')+')'
const wave=(a,b,t)=>smooth(clamp((t-a)/(b-a)))
const pick=(s,n)=>s[Math.floor(clamp(n)*(.99999*s.length))]
const exp=Math.exp
// ASCII foreground palettes for sunlight, reflections and individual windows.
const copper=Array.from({length:32},(_,j)=>rgb(mix([37,86,104],[160,252,216],j/31)))
const stone=Array.from({length:32},(_,j)=>rgb(mix([51,68,98],[204,215,222],j/31)))
const tones=(a,b,count=32)=>Array.from({length:count+1},(_,i)=>rgb(mix(a,b,i/count)))
const windowPalette=['#ffd37c','#fff3be','#ffba56','#fff7d9','#b6e1ff','#ffcf98']
const waterColors=tones([68,99,145],[128,204,253])
const bronze=tones([104,138,165],[255,188,121])
const seaGlint=tones([169,223,255],[255,177,99])
const dawnColors=tones([110,154,214],[246,138,127])
 .concat(tones([246,138,127],[255,188,117]).slice(1))
const vessel=[
 '     i     ',
 '   _[=]__  ',
 ' _|:.:.:|_ ',
 ' \\=======/ '
]
// The harbor and the text use the same rows, clock and water material.
export function currentAt(x,row,t,sx,horizon,light,day,fade){
 const q=noise2(x*.15+t*.43,row*4,7),rip=noise2(x*.35-t*.52,row*5,19)
 const shade=1-.74*wave(36,10,row-horizon)*exp(-((x-sx)**2)/(400+(row-horizon)*16))
 const k=((.66*q+.34*rip)*shade*(.51+.48*light)+.22*day)*fade
 const color=day>.6&&q>.57?'#bbf1ff':waterColors[Math.round(clamp(light*.6+day*.3+q*.12)*32)]
 return {q,rip,k,color}
}
export function harbor(canvas,pin,screen=canvas){
 const ctx=screen.getContext('2d')
 const home=canvas.closest('section')
 const gallery=!home
 let W,H,dx,dy,n,m,horizon,sx,mobile,cells,stars,skyGrain,clouds,skyline,seaStart,radius,windows,waterLights,glyphs,inks,levels,glows,dpr
 let water,platformReference
 let pointer=null,displayed=null,returning=null,changed=false
 function track(event){
  if(pin.point)return
  if(gallery?!canvas.closest('dialog').open:document.querySelector('dialog[open]'))return
  const box=canvas.getBoundingClientRect()
  if(event.clientY<box.top||event.clientY>=box.bottom||
     event.clientX<box.left||event.clientX>=box.right)return release()
  pointer=[event.clientX-box.left,event.clientY-box.top]
  returning=null
  changed=true
 }
 function release(){
  // Start once per gesture, even during a long stream of scroll events.
  if(pin.point||!pointer)return
  pointer=null
  if(displayed)returning={from:displayed,start:performance.now()}
  changed=true
 }
 function sunPosition(waterY,paused){
  if(pin.point)return [pin.point[0]*W,pin.point[1]*H]
  if(pointer)return pointer
  const x=W*(mobile?.69:.795),y=waterY-dy*12
  if(returning&&!paused){
   const progress=(performance.now()-returning.start)/450
   if(progress<1){
    const [fromX,fromY]=returning.from,ease=smooth(progress)
    return [lerp(fromX,x,ease),lerp(fromY,y,ease)]
   }
  }
  returning=null
  return [x,y]
 }
 function toggle(event){
  const {left,top,width,height}=canvas.getBoundingClientRect()
  if(!width||!height)return
  const position=event.detail>0?[event.clientX-left,event.clientY-top]
   :displayed||sunPosition(horizon*dy,true)
  const unlock=!!pin.point
  pin.set(unlock?null:[clamp(position[0]/width),clamp(position[1]/height)])
  if(unlock)pointer=position
  changed=true
 }
 function reset(){
  pointer=displayed=returning=null
  changed=true
 }
 canvas.addEventListener('click',event=>{if(event.button===0)toggle(event)})
 canvas.addEventListener('keydown',event=>{
  if(event.key===' '||event.key==='Enter'){
   event.preventDefault()
   if(!event.repeat)toggle(event)
  }
 })
 window.addEventListener('pointermove',track,{passive:true})
 canvas.addEventListener('pointerdown',track,{passive:true})
 document.documentElement.addEventListener('pointerleave',release)
 window.addEventListener('blur',release)
 window.addEventListener('scroll',release,{passive:true})
 function build(){
  W=canvas.clientWidth;H=canvas.clientHeight;mobile=W<=700
  dpr=Math.min(2,devicePixelRatio||1)
  const tall=W/H<1.23
  const size=mobile?Math.min(W*.83,H*.345):Math.min(H*.54,W*.405,660)
  dy=size/statue.length;dx=dy*.63
  n=Math.ceil(W/dx);m=Math.ceil(H/dy)
  horizon=Math.round((mobile?.81:tall?.746:.722)*m)
  sx=Math.round(n*(mobile?.46:.667))
  radius=Math.min(6.7*dy,.057*W)
  if(screen===canvas){
   canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr)
  }
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.font='bold '+(dy*1.05)+'px "Courier New",monospace'
  ctx.textBaseline='middle';ctx.textAlign='center'
  glyphs=new Uint8Array(n*m)
  inks=new Array(n*m)
  levels=new Uint8Array(n*m)
  glows=new Uint8Array(n*m)
  cells=Array(n*m);stars=[];skyGrain=new Float32Array(n*horizon);clouds=new Float32Array(n*horizon);seaStart=new Int32Array(n).fill(horizon)
  let material
  const R=rng(3)
  const ink=(x,y,ch,color,opacity=1)=>{
   if(x<0||x>=n||y<0||y>=m)return
   cells[x+n*y]={ch,color,opacity:clamp(opacity),material}
   if(material==='city'||material==='land'||material==='stone')seaStart[x]=Math.min(seaStart[x],y)
  }
  for(let y=0;y<horizon;y++)for(let x=0;x<n;x++){
   const seed=R()
   const index=x+y*n
   skyGrain[index]=seed
   const noise=fbm(x*.022,y*.157+1.7,5,27)
   const wisp=fbm(x*.014+6,y*.36,4,8)
   clouds[index]=wave(.41,.77,noise*.75+wisp*.25)*wave(58,14,horizon-y)
   if(seed>.996)stars.push({x:(x+.5)*dx,y:(y+.5)*dy,seed,col:x})
  }
  // Two layers of towers, with a tapered One World Trade Center.
  material="city"
  for(let layer=0;layer<2;layer++){
   for(let x=-2;x<n;){
    const u=x/n,near=wave(mobile?.72:.806,mobile?.91:.91,u),left=wave(.39,0,u)
    let w=Math.floor(2+R()*6),height=Math.round((1+R()*(3+near*18+left*5))*(layer?.72:1))
    if(u<.48&&!mobile)height=Math.min(height,Math.ceil(1+left*6*R()))
    let spire=R()<.26?Math.floor(1+R()*4):0
    if(u>.84&&u<.89&&layer===0)height=Math.min(height,11)
    if(u>.44||mobile||R()>.2){
     for(let i=0;i<w;i++)for(let k=1;k<=height+spire;k++){
      if(k>height&&i!==Math.floor(w/2))continue
      const r=R()
      const facade=k<=height
      const grille=facade&&i%2===0&&k%4!==0
      ink(x+i,horizon-k,!facade?'|':grille?':':pick('|#X%M@',r),layer?'#456288':'#747da2',i===0?.94:.3+r*.5)
      if(grille&&x+i>=0&&x+i<n)cells[x+i+(horizon-k)*n].pane=true
     }
    }
    x+=w+Math.round(R()*2)
   }
  }
  let tower=Math.round(n*(mobile?.874:.884))
  for(let y=1;y<=34;y++){
   let w=y>26?0:y>24?2:Math.round(5-y/12)
   for(let i=-w;i<=w;i++){
    ink(tower+i,horizon-y,w===0?'|':i===-w?'/':i===w?'|':pick('||X##=',R()),i===-w||y===34?'#99b6d9':'#728cba',i===-w?.93:.46+R()*.5)
    const cell=cells[tower+i+n*(horizon-y)]
    if(cell&&Math.abs(i)<w&&i%2===0&&y%5!==0)cell.pane=true
    if(cell&&y===34)cell.beacon=true
   }
  }
  for(let x=0;x<n;x++){
   let lit=R()>.63
   ink(x,horizon,lit?'=':'-',lit?'#8ba8c5':'#627eab',.72+R()*.28)
  }
  // The island and stepped granite fort.
  material="land"
  for(let i=-47;i<=47;i++){
   const b=Math.abs(i),height=Math.round((1-b/48)*(6+R()*2))
   for(let j=-height;j<3;j++){
    let r=R()
    ink(sx+i,horizon+j,j===2?'=':pick(':.+*#@%',r),j===-height&&r>.53?'#94b6c7':'#6387a3',j===2?.67:r*.74+.16)
   }
  }
  // Measure coverage by the stepped foundation directly below the resting sun.
  // On very wide screens, keep the calibration disk over the right-hand steps.
  const center=Math.min(W*(mobile?.69:.795),(sx+47)*dx-radius)
  const slices=512
  const profile=Array.from({length:slices},(_,i)=>{
   const u=(i+.5)*2/slices-1
   const col=Math.floor((center+radius*u)/dx)
   let row=horizon
   while(row>0&&cells[(row-1)*n+col]?.material==='land')row--
   return [(horizon-row)*dy,radius*Math.sqrt(1-u*u)]
  })
  let low=0,high=12*dy
  for(let step=0;step<18;step++){
   const alt=(low+high)/2
   let area=0
   for(const [top,half] of profile)area+=clamp(top-alt+half,0,2*half)
   if(area*2/(slices*Math.PI*radius)>.20)low=alt
   else high=alt
  }
  platformReference=(low+high)/2
  // Engraved copper highlights, with a separate flame and crown.
  material="copper"
  statue.forEach((line,j)=>{
   for(let i=0;i<line.length;i++){
    let ch=line[i],x=sx+i-17,y=horizon-statue.length+j-3
    if(ch===' ')continue
    let fire=j<4,base=j>=38,r=R(),edge=i===line.length-1||line[i+1]===' '
    let high=edge||ch==='='||ch==='/'||j<17
    let bright=high?.99:(ch==='@'?.88:ch==='%'?.66:.4)+r*.15
    material=fire?'fire':base?'stone':'copper'
    ink(x,y,ch,fire?'#ffcb74':'',bright)
    cells[x+n*y].normal=clamp((i-16)/11,-1,1)
   }
  })
  // Assign each office a stable switching time, intensity and lamp color.
  const lamps=rng(96)
  windows=[];waterLights=new Float32Array(n)
  cells.forEach((cell,index)=>{
   if(!cell.pane)return
   // Select roughly half the windows, with staggered switch-on times.
   if(lamps()>.52)return
   const col=index%n
   cell.ch=pick('+*o:%#',lamps())
   cell.lamp={on:.02+lamps()*.65,tint:windowPalette[Math.floor(lamps()*windowPalette.length)],power:.79+lamps()*.21}
   windows.push({col,lamp:cell.lamp})
  })
  // Combine adjacent foreground cells into silhouette spans.
  skyline=[]
  for(let y=0;y<m;y++){
   let start=-1
   for(let x=0;x<=n;x++){
    if(x<n&&cells[y*n+x]){
     if(start<0)start=x
    }else if(start>=0){
     skyline.push([start*dx,y*dy,(x-start)*dx,dy+.2])
     start=-1
    }
   }
  }
  reset()
 }
 // Layer the colors by solar height, with the deepest reds near the horizon.
 // The five sky samples run from the zenith down to the waterline.
 const skies=[
  [0,    [[2,4,10],[3,6,13],[4,7,15],[6,9,19],[7,11,22],[14,26,46],[8,15,25]]],
  [.042, [[5,9,20],[9,13,28],[18,19,39],[44,29,52],[102,45,54],[25,29,49],[8,15,25]]],
  [.083, [[34,24,55],[88,36,67],[158,50,65],[211,70,56],[236,128,69],[70,47,65],[12,18,34]]],
  [.125, [[84,39,76],[146,51,78],[203,74,70],[232,116,67],[246,174,99],[92,63,79],[14,26,45]]],
  [.21,  [[65,75,138],[140,99,147],[218,123,124],[242,160,102],[249,206,143],[89,93,126],[14,32,55]]],
  [.33,  [[43,125,201],[90,157,217],[161,189,224],[246,203,177],[255,230,177],[61,121,164],[12,37,62]]],
  [.49,  [[36,143,223],[61,160,229],[86,176,234],[139,204,242],[173,222,247],[36,122,173],[12,37,62]]]
 ]
 function paintAtmosphere(t,waterY,day,altitude,light,firstRow){
  const waterline=waterY/H
  // Match the reference sky without moving the sun or changing the ASCII scene.
  const rest=12*dy
  const reference=platformReference
  const presetTone=reference<=rest?.125*reference/rest:.125+.365*(reference-rest)/(.49*H-rest)
  const nominal=.125+.365*(altitude-rest)/(.49*H-rest)
  const height=altitude<=rest
   ? presetTone*altitude/rest
   : nominal-(.125-presetTone)*wave(.33,.125,nominal)
  const skyAltitude=altitude<=0?altitude:height<=.125?rest*height/.125:rest+(.49*H-rest)*(height-.125)/.365
  const skyDusk=1-wave(-.075,.113,skyAltitude/H)
  let k=1
  while(k<skies.length-1&&height>skies[k][0])k++
  const [low,a]=skies[k-1],[high,b]=skies[k]
  const phase=clamp((height-low)/(high-low))
  const blend=lerp(phase,smooth(phase),.45)
  const stops=[0,.25*waterline,.5*waterline,.8*waterline,waterline,Math.min(1,waterline+.01),1]
  const atmosphere=ctx.createLinearGradient(0,0,0,H)
  const palette=a.map((color,i)=>mix(color,b[i],blend))
  palette.forEach((color,i)=>atmosphere.addColorStop(stops[i],rgb(color)))
  if(!gallery){
   const surface=palette[5],deep=palette[6]
   const tint=rgb(mix(surface,[232,245,255],.78))
   water={surface:rgb(surface),deep:rgb(deep),tint,dx,dy,n,horizon,H,firstRow,day,light,sx}
  }
  ctx.globalAlpha=1
  ctx.fillStyle=atmosphere
  ctx.fillRect(0,0,W,H)

  const starlight=wave(.100,0,height)*(.36+.64*skyDusk)
  if(starlight>.01){
   ctx.fillStyle='#c2d8ff'
   for(const star of stars){
    ctx.globalAlpha=starlight*(.38+.2*Math.sin(t*1.3+star.col))
    ctx.beginPath()
    ctx.arc(star.x,star.y,star.seed>.999?.95:.55,0,Math.PI*2)
    ctx.fill()
   }
   ctx.globalAlpha=1
  }

  ctx.fillStyle=rgb(mix([8,14,25],[14,43,65],day))
  for(const span of skyline)ctx.fillRect(...span)
 }
 function frame(time,paused=false){
  changed=false
  const offset=screen===canvas?0:Math.max(0,window.scrollY)
  ctx.setTransform(dpr,0,0,dpr,0,-offset*dpr)
  ctx.font='bold '+(dy*1.05)+'px "Courier New",monospace'
  ctx.clearRect(0,offset,W,screen.height/dpr)
  const firstRow=gallery?m:Math.ceil(horizon+(m-horizon)*.82)
  const t=time/1000,waterY=horizon*dy
  displayed=sunPosition(waterY,paused)
  const [sunX,sunY]=displayed
  const altitude=waterY-sunY
  const elevation=altitude/H
  const day=wave(.105,.49,elevation)
  const light=wave(-.16,.32,elevation)
  const above=wave(-.1,.02,elevation)
  const warmth=wave(.38,.095,Math.abs(elevation))*wave(-.15,-.01,elevation)
  const dusk=1-wave(-.075,.113,elevation)
  const windowDusk=1-wave(-.055,.19,elevation)
  const sunColor=warmth>.6?'#ffe2a1':'#ffefc6'
  const glint=seaGlint[Math.round(warmth*32)]
  const spread=Math.max(radius*3.6,W*.095)
  const diskSquared=radius*radius
  const spreadSquared=spread*spread
  const lightReachSquared=6.25*spreadSquared
  const sunCol=Math.min(n-1,Math.max(0,Math.floor(sunX/dx)))
  const transmission=.35+.65*wave(-radius,radius,seaStart[sunCol]*dy-sunY)
  const ship=Math.round(n-across(t,n*.019,.65,n,35))
  const keel=horizon+Math.max(7,Math.round((m-horizon)*.38))
  glyphs.fill(32)
  glows.fill(0)
  waterLights.fill(0)
  if(windowDusk>0){
   for(const {col,lamp} of windows){
    const strength=lamp.power*wave(lamp.on,lamp.on+.23,windowDusk)
    waterLights[col]+=.28*strength
   }
  }
  // Resolve the harbor characters before compositing them over the animated sky.
  let index=0
  const write=(ch,color,alpha,glow=0)=>{
   glyphs[index]=ch.charCodeAt(0)
   inks[index]=color
   levels[index]=Math.round(31*clamp(alpha))
   glows[index]=glow
  }
  const birds=new Map()
  for(let i=0;i<4;i++){
   let bx=Math.floor((t*2.6+n*.521+i*5)%(n+65))-1,by=Math.round(horizon-31+i*1.7+Math.sin(t*.6+i)*1.6)
   if(mobile)by+=5
   if(!mobile&&bx<n*.51)by-=Math.floor(m*.25)
   const wing=Math.sin(t*3+i)>.1
   if(bx>=0&&bx+2<n)for(let k=0;k<3;k++)birds.set(by*n+bx+k,wing?'\\_/'[k]:'~_~'[k])
  }
  // The sunset is centered on the light, independent of the statue and skyline.
  const horiz=new Float32Array(n)
  for(let x=0;x<n;x++){
   const distance=((x+.5)*dx-sunX)/Math.max(W*.125,radius*2.7)
   horiz[x]=warmth*exp(-distance*distance)
  }
  // Each location resolves to one glyph. Foreground geometry eclipses the sun.
  for(let y=Math.max(0,Math.floor(offset/dy)-1);y<firstRow;y++){
   const py=(y+.5)*dy,a=horizon-y,distY=py-sunY
   const band=wave(30,0,a)
   const skyHue=wave(35,9,a),horizonWarmth=wave(16,0,a)
   const ripple=.94+.06*Math.sin(y*.76+t*1.65)
   const depth=-a/(m-horizon)
   const fade=gallery?wave(.96,.12,depth):1-.33*wave(.14,.80,depth)
   const glimmer=gallery?1:1-wave(.35,.78,depth)
   for(let x=0;x<n;x++){
    const i=x+n*y,cell=cells[i]
    const distX=(x+.5)*dx-sunX
    index=i
    const d2=distX*distX+distY*distY
    if(y<horizon&&!cell){
     const bird=birds.get(i)
     if(bird){
      const color=day>.48||d2<diskSquared?'#173651':'#d5e7f5'
      write(bird,color,.65+.28*light)
     }else if(above>.01&&d2<lightReachSquared){
      const grain=skyGrain[i]
      if(d2<diskSquared){
       write(pick('%%#@M',grain),sunColor,.98)
      }else{
       // The first pointer-controlled sun used the same glyphs for clouds and sunlight.
       const halo=above*exp(-d2/spreadSquared)
       const diffuse=above*exp(-d2/(4*spreadSquared))
       const cloud=clouds[i]
       const falloff=wave(lightReachSquared,spreadSquared*.7,d2)
       const energy=falloff*(halo*(.48+.31*band)+diffuse*(.17+.72*cloud)
        +.35*above*exp(-d2/(diskSquared*2.6)))*ripple
       const density=energy+.25*(grain-.5)
       if(density>.105&&energy>.035){
        const hue=clamp(.45*skyHue*above+.18*cloud+.48*horizonWarmth*warmth+.48*diffuse+.25*halo)
        const color=day>.52?glint:dawnColors[Math.floor(hue*64)]
        write(pick('..::--=++**x#%@@',density*.79),color,energy+.09)
       }
      }
     }
     continue
    }
    const halo=above*exp(-d2/spreadSquared)
    if(cell){
     if(cell.ch===' ')continue
     const side=distX>0?-1:1
     const edge=cells[i+side]?.material!==cell.material
     const rim=edge?halo*.55:0
     const local=horiz[x]*band
     let value=cell.opacity*(.56+.33*light+.17*halo)+rim
     let color=cell.color,ch=cell.ch
     if(cell.material==='fire'){
      write(ch,color,.91+.09*Math.sin(7*t+y),3)
      continue
     }
     if(cell.beacon&&dusk>.4){
      write('*','#ff705b',.75+.22*Math.cos(t*2),2)
      continue
     }
     if(cell.lamp){
      const lamp=cell.lamp
      const amount=wave(lamp.on,lamp.on+.23,windowDusk)
      if(amount>.04){
       write(cell.ch,lamp.tint,amount*lamp.power,Math.round(amount*4))
       continue
      }
     }
     if(cell.material==='copper'||cell.material==='stone'){
      const incidence=.5-.5*cell.normal*distX/Math.sqrt(d2+dy*dy)
      const shade=clamp(.22+.43*incidence+.19*cell.opacity+.1*light+rim)
      const granite=cell.material==='stone'
      color=(granite?stone:copper)[Math.round(31*shade)]
      value=clamp(cell.opacity*(.5+.24*light+.49*incidence)+rim)
      if('#%@'.includes(ch))ch=pick(':+x%#@',value)
     }else if(!cell.pane&&'#XM@%'.includes(ch)){
      ch=pick(':;oxX#M',value)
     }
     const sunlight=clamp(local*.46+halo*warmth*.54)
     if(edge&&sunlight>.13)color=bronze[Math.round(sunlight*32)]
     else if(edge&&halo>.4)color='#c7edff'
     write(ch,color,value)
     continue
    }
    const u=x-ship,v=y-keel
    if(v>=-3&&v<=0&&u>=0&&u<11){
     const ch=vessel[v+3][u]
     if(ch&&ch!==' '){
      const c=day>.55?'#ffebb6':v===0?'#84a7bd':ch===':'?glint:'#b3c8d6'
      write(ch,c,.58+.31*light+.18*halo)
      continue
     }
    }
    if(fade<.01)continue
    const {q,rip,k:water,color:sea}=currentAt(x,y,t,sx,horizon,light,day,fade)
    const trail=u>7&&u<43?wave(43,7,u)*exp(-((v-.06*(u-7))**2)/1.4):0
    const reflection=v>0&&v<5&&u>0&&u<11?wave(5,0,v):0
    const waveX=distX/dx+8*(q-.5)
    const path=exp(-(waveX*waveX)/(44-a*9+Math.max(0,altitude)/dy*1.6))*transmission*above*glimmer
    const col=Math.round(x+2.8*(rip-.5))
    const lamps=(waterLights[col]||0)*exp(a*.12)*Math.max(0,q*1.8-.65)*windowDusk*glimmer
    const k=water+lamps*.6+(.43+.57*rip)*(path*.58*fade+halo*.35*glimmer+reflection*.28+trail*.52)
    if(k<.19)continue
    const color=trail>.24?'#95b9d2':lamps>.1?'#ffc573':path>.28||halo*glimmer>.45||reflection>.5?path>.76?sunColor:glint:q>.74&&a>-7&&horiz[x]>.36?glint:sea
    write(pick(' ..:--=~++#%@',k),color,k*1.17)
   }
  }
  paintAtmosphere(t,waterY,day,altitude,light,firstRow)
  paintText()
  ctx.setTransform(dpr,0,0,dpr,0,0)
 }
 function paintText(){
  for(let i=0;i<glyphs.length;i++){
   if(glyphs[i]===32||!levels[i])continue
   ctx.fillStyle=inks[i]
   ctx.globalAlpha=levels[i]/31
   if(glows[i]){
    ctx.shadowColor=inks[i]
    ctx.shadowBlur=glows[i]*dpr*dy*.18
   }
   ctx.fillText(String.fromCharCode(glyphs[i]),(i%n+.5)*dx,(Math.floor(i/n)+.5)*dy)
   if(glows[i]){ctx.shadowBlur=0;ctx.shadowColor='transparent'}
  }
  ctx.globalAlpha=1
 }
 return {build,frame,reset,get water(){return water},get changed(){return changed||!!returning}}
}
