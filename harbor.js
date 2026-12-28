// Responsive ASCII adaptation of ASCII Magic's liberty-harbor-dawn (MIT, art/LICENSE.txt).
import {fbm,noise2,rng,clamp,lerp,smooth} from './art/lib/kit.js'
import {hex} from './art/lib/scene.js'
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
const waterInk=Array.from({length:33},(_,i)=>mix([68,99,145],[128,204,253],i/32))
const waterColors=waterInk.map(rgb)
const bronze=tones([104,138,165],[255,188,121])
const seaGlint=tones([169,223,255],[255,177,99])
const dawnColors=tones([110,154,214],[246,138,127])
 .concat(tones([246,138,127],[255,188,117]).slice(1))
// Blend illuminated foam in linear light so overlapping reflections stay luminous.
function wakeColor(foam,lunar,city,flame,lantern){
 const moonWeight=1.8*lunar,cityWeight=3.2*city,fireWeight=2.4*flame
 const redWeight=7*lantern,total=foam+moonWeight+cityWeight+fireWeight+redWeight
 const channel=(cool,silver,amber,orange,red)=>Math.round(Math.sqrt(
  (foam*cool*cool+moonWeight*silver*silver+cityWeight*amber*amber+fireWeight*orange*orange+redWeight*red*red)/total))
 return [channel(149,255,255,255,255),channel(185,230,197,172,34),channel(210,114,115,78,38)]
}
const vessel=[
 '     i     ',
 '   _[=]__  ',
 ' _|:.:.:|_ ',
 ' \\=======/ '
]
const corona=tones([92,126,180],[246,183,77],20)
 .concat(tones([246,183,77],[255,239,135],12).slice(1))
// Broad patches on the harbor grid. Each mark occupies one normal sky cell.
// Bright highlands dominate the south. Broken maria form a crescent in the
// northwest and a smaller chain across the eastern half of the disc.
const moonFace=[
 '........+++++........',
 '....++++..++++.......',
 '...+++...+++++++.....',
 '..++..###.++..++++...',
 '..+.####..+.##.++#.++',
 '..###...+++.###..++++',
 '.+.##.+++.++.###.++++',
 '.+.##..++++++...##.++',
 '..+...###.+++.++..+++',
 '..++++.#+++++.++++++.',
 '...+++++++.+++++++...',
 '....+++.++++++.+.....',
 '.......+++++.........'
]
const moonBrightness=.8
const moonInk={
 '.':['@','#ffdc7b',3],
 '#':['%','#d4a84f',2],
 '+':['M','#fff1a5',3]
}
// One shared clock keeps the six launches evenly spaced across the crossing.
// Traverse 1.9% of the grid per second, independent of the burst animation.
const crossingTime=1/.019,ascent=1.16
const cadence=crossingTime*.75/5
const mastAt=seconds=>.875-seconds/crossingTime
const fireworks=[
 {desktop:[.849,.304],phone:[.798,.495],scale:.95,colors:['#ffa331','#ffce55','#fff3bc']},
 {desktop:[.767,.236],phone:[.665,.474],scale:.88,colors:['#ff3646','#ff5960','#ffd2ac']},
 {desktop:[.545,.302],phone:[.677,.555],scale:.84,colors:['#43aefb','#78d6ff','#d5fbff']},
 {desktop:[.423,.194],phone:[.257,.478],scale:1,colors:['#32d884','#66f29c','#dcffbc']},
 {desktop:[.309,.178],phone:[.218,.556],scale:.78,colors:['#af64fc','#d391ff','#f9dcff']},
 {desktop:[.206,.163],phone:[.176,.476],scale:1.07,colors:['#cfddf3','#f7faff','#ffffff']}
].map((burst,i)=>{
 const random=rng(174+i)
 const count=burst.scale>=1?52:42
 const rays=Array.from({length:count},(_,j)=>{
  const angle=(j+random()*.55)*2*Math.PI/count
  const reach=(j%3===0?.62:1)*(.78+random()*.3)
  return {vx:reach*Math.cos(angle),vy:reach*Math.sin(angle),life:1.23+random()*.62,seed:random()}
 })
 return {...burst,at:i*cadence,rays,light:hex(burst.colors[1])}
})
const inkRGB=ink=>ink[0]==='#'?hex(ink):ink.slice(4,-1).split(',').map(Number)
function illuminate(ink,tint,strength){
 return rgb(mix(inkRGB(ink),tint,strength))
}
export function harbor(canvas,night=true,miniature=false){
 const ctx=canvas.getContext('2d')
 let W,H,dx,dy,n,m,horizon,sx,mobile,cells,stars,skyGrain,clouds,skyline,seaStart,radius,windows,waterLights,glyphs,inks,levels,glows,dpr
 let torchX,crossing=null,nightMix=Number(night)
 let pointer=null,displayed=null,returning=null,changed=false
 function track(event){
  if(event.target?.closest?.('#motion'))return release()
  if(event.target?.closest?.('header')&&!crossing)return
  if(event.pointerType==='touch'&&event.target?.closest?.('header'))return
  const box=canvas.getBoundingClientRect()
  if(event.clientY<box.top||event.clientY>=box.bottom||
     event.clientX<box.left||event.clientX>=box.right)return release()
  pointer=[event.clientX-box.left,event.clientY-box.top]
  returning=null
  changed=true
 }
 function release(){
  // Start once per gesture, even during a long stream of scroll events.
  if(!pointer)return
  pointer=null
  if(displayed&&!crossing)returning={from:displayed,start:performance.now()}
  changed=true
 }
 const noonY=()=>H*(mobile?.435:.24)
 function preset(waterY){
  if(night)return [W*(mobile?.69:.795),waterY-dy*12]
  return [W*(mobile?.78:.79),noonY()]
 }
 function setNight(next,event,animate){
  // A mouse can move during the crossing. Taps and keyboard toggles use the preset.
  const box=canvas.getBoundingClientRect()
  const mouse=event.detail>0&&event.pointerType!=='touch'&&event.clientY>=box.top&&event.clientY<box.bottom
  pointer=mouse?[event.clientX-box.left,event.clientY-box.top]:null
  const start=displayed||preset(horizon*dy)
  crossing=animate?{start,from:nightMix,at:performance.now()}:null
  night=next
  returning=null
  changed=true
 }
 function position(waterY,reduceMotion){
  const [x,y]=preset(waterY)
  const sink=waterY+radius
  const goal=pointer?[pointer[0],night?pointer[1]:Math.min(pointer[1],sink)]:[x,y]
  if(crossing&&!reduceMotion){
   const {start,from,at}=crossing
   const p=clamp((performance.now()-at)/1460)
   // Exchange the two discs only once both are behind the horizon.
   nightMix=lerp(from,Number(night),wave(.30,.54,p))
   if(p<.42){
    // Set along a quarter ellipse, starting sideways and steepening at the horizon.
    const angle=wave(0,.42,p)*Math.PI/2
    const drop=Math.max(0,sink-start[1])
    return [lerp(start[0],W,Math.sin(angle)),start[1]+drop*(1-Math.cos(angle))]
   }
   if(p<1){
    // A single quadratic arc from the opposite shore to the live pointer.
    const u=(p-.42)/.58,a=u*(1.68-.68*u)
    const riseX=W*.14
    const controlY=Math.min(goal[1],.11*waterY)-.34*Math.max(0,goal[1]-.24*waterY)
    return [lerp(riseX,goal[0],a),lerp(lerp(sink,controlY,a),lerp(controlY,goal[1],a),a)]
   }
  }
  crossing=null
  nightMix=Number(night)
  if(pointer)return goal
  if(returning&&!reduceMotion){
   const progress=(performance.now()-returning.start)/450
   if(progress<1){
    const [fromX,fromY]=returning.from,ease=smooth(progress)
    return [lerp(fromX,x,ease),lerp(fromY,y,ease)]
   }
  }
  returning=null
  return [x,y]
 }
 if(!miniature){
  window.addEventListener('pointermove',track,{passive:true})
  canvas.addEventListener('pointerdown',track,{passive:true})
  document.documentElement.addEventListener('pointerleave',release)
  window.addEventListener('blur',release)
  window.addEventListener('scroll',release,{passive:true})
 }
 function build(){
  W=miniature?canvas.width:canvas.clientWidth
  H=miniature?canvas.height:canvas.clientHeight
  mobile=!miniature&&W<=700
  dpr=miniature?1:Math.min(2,devicePixelRatio||1)
  const tall=W/H<1.23
  const size=miniature?H*.56:mobile?Math.min(W*.83,H*.345):Math.min(H*.54,W*.405,660)
  dy=size/statue.length;dx=dy*.63
  n=Math.ceil(W/dx);m=Math.ceil(H/dy)
  horizon=Math.round((mobile?.81:tall?.746:.722)*m)
  sx=Math.round(n*(miniature?.5:mobile?.46:.667))
  radius=miniature?dy*8.5:Math.min(6.7*dy,.057*W)
  canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.font='bold '+(dy*1.05)+'px "Courier New",monospace'
  ctx.textBaseline='middle';ctx.textAlign='center'
  glyphs=new Uint8Array(n*m)
  inks=new Array(n*m)
  levels=new Float32Array(n*m)
  glows=new Uint8Array(n*m)
  cells=Array(n*m);stars=[];skyGrain=new Float32Array(n*horizon);clouds=new Float32Array(n*horizon);seaStart=new Int32Array(n).fill(horizon)
  let material
  const R=rng(3)
  const ink=(x,y,ch,color,opacity=1)=>{
   if(x<0||x>=n||y<0||y>=m)return
   cells[x+n*y]={ch,color,opacity:clamp(opacity),material}
   if(material==='city'||material==='land'||material==='stone')seaStart[x]=Math.min(seaStart[x],y)
  }
  const cloudField=(x,y)=>fbm(x*.022,y*.157+1.7,5,27)*.75+fbm(x*.014+6,y*.36,4,8)*.25
  for(let y=0;y<horizon;y++)for(let x=0;x<n;x++){
   const seed=R()
   const index=x+y*n
   skyGrain[index]=seed
   const vapor=cloudField(x,y)
   clouds[index]=wave(.41,.77,vapor)*wave(58,14,horizon-y)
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
  // Engraved copper highlights, with a separate flame and crown.
  material="copper"
  let flameColumns=0,flameCount=0
  statue.forEach((line,j)=>{
   for(let i=0;i<line.length;i++){
    let ch=line[i],x=sx+i-17,y=horizon-statue.length+j-3
    if(ch===' ')continue
    let fire=j<4,base=j>=38,r=R(),edge=i===line.length-1||line[i+1]===' '
    let high=edge||ch==='='||ch==='/'||j<17
    let bright=high?.99:(ch==='@'?.88:ch==='%'?.66:.4)+r*.15
    if(fire){flameColumns+=x;flameCount++}
    material=fire?'fire':base?'stone':'copper'
    ink(x,y,ch,fire?'#ffcb74':'',bright)
    cells[x+n*y].normal=clamp((i-16)/11,-1,1)
   }
  })
  torchX=flameColumns/flameCount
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
  pointer=displayed=returning=crossing=null
  changed=true
 }
 // Layer the colors by solar height, with the deepest reds near the horizon.
 // The five sky samples run from the zenith down to the waterline.
 const midnight=[[2,5,9],[3,9,15],[5,15,24],[9,25,38],[16,37,54],[14,31,56],[8,15,25]]
 const skies=[
  [-.10,[[68,15,42],[115,18,40],[171,23,33],[210,35,21],[246,62,23],[115,33,48],[34,33,55]]],
  [0,   [[87,24,61],[147,30,51],[197,35,37],[239,47,26],[255,98,37],[139,48,54],[40,40,64]]],
  [.11, [[100,48,96],[163,48,81],[222,50,48],[253,77,34],[255,153,60],[157,66,74],[47,53,79]]],
  [.23, [[100,80,142],[176,81,121],[235,82,76],[255,110,53],[255,182,89],[154,88,96],[51,67,101]]],
  [.35, [[69,126,195],[138,156,207],[227,154,152],[255,159,106],[255,214,147],[133,117,143],[39,94,134]]],
  [.48, [[50,151,229],[103,189,251],[148,213,255],[184,230,255],[216,244,255],[50,151,211],[30,107,161]]]
 ]
 function paintAtmosphere(t,waterY,day,height){
  const waterline=waterY/H
  let k=1
  while(k<skies.length-1&&height>skies[k][0])k++
  const [low,a]=skies[k-1],[high,b]=skies[k]
  const blend=wave(low,high,height)
  const stops=[0,.25*waterline,.5*waterline,.8*waterline,waterline,Math.min(1,waterline+.01),1]
  const atmosphere=ctx.createLinearGradient(0,0,0,H)
  for(let i=0;i<stops.length;i++)atmosphere.addColorStop(stops[i],rgb(mix(mix(a[i],b[i],blend),midnight[i],nightMix)))
  ctx.globalAlpha=1
  ctx.fillStyle=atmosphere
  ctx.fillRect(0,0,W,H)

  const starlight=nightMix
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
 function ferryShow(elapsed,keel){
  const active=[]
  for(const burst of fireworks){
   const age=elapsed-burst.at
   if(age<0||age>=cadence)continue
   const origin=mastAt(burst.at)*n
   const [cx,cy]=mobile?burst.phone:burst.desktop
   const x=cx*W,y=cy*H
   const startX=(Math.round(origin)+.5)*dx,startY=(keel-3.5)*dy
   const size=burst.scale*Math.min(W*(mobile?.17:.097),H*.151,dy*14)
   // Keep the ascent and initial bloom unchanged. Slow only the drifting
   // embers and their reflected light after the first third of a second.
   const seconds=age-ascent
   const t=seconds<=.33?seconds:.33+(seconds-.33)*.50
   if(t>=1.85)continue
   const power=wave(-.025,.07,t)*wave(1.62,.14,t)*(.78+.22*exp(-6*Math.max(0,t)))
   active.push({...burst,t,x,y,startX,startY,size,power})
  }
  return active
 }
 // Integrate the disc against the same solid spans used to draw the skyline.
 // Fractional chords preserve narrow gaps around the crown, arms and torch.
 function visibleMoon(cx,cy){
  const bottom=horizon*dy
  if(cy-radius>=bottom)return 0
  const r2=radius*radius
  const h=clamp((bottom-cy)/radius,-1,1)
  let visible=r2*(Math.acos(-h)+h*Math.sqrt(1-h*h))
  for(const [x,y,width] of skyline){
   if(y>=bottom||y>=cy+radius||y+dy<=cy-radius||x>=cx+radius||x+width<=cx-radius)continue
   const top=Math.max(y-cy,-radius),step=(Math.min(y+dy-cy,radius)-top)/4
   for(let j=0;j<4;j++){
    const v=top+(j+.5)*step
    const half=Math.sqrt(Math.max(0,r2-v*v))
    visible-=step*Math.max(0,Math.min(x+width,cx+half)-Math.max(x,cx-half))
   }
  }
  return clamp(visible/(Math.PI*r2))
 }
 function collectSparks(active){
  const sparks=new Map()
  const spark=(x,y,ch,color,alpha,glow,ascending=false)=>{
   const col=Math.floor(x/dx),row=Math.floor(y/dy),i=col+n*row
   if(col<0||col>=n||row<0||row>=m)return
   if(!ascending&&(row>=horizon||cells[i]))return
   if(alpha>.01&&alpha>(sparks.get(i)?.alpha??0))sparks.set(i,{ch,color,alpha,glow})
  }
  for(const {t,x,y,startX,startY,size,colors,rays} of active){
   if(t<.19){
    // The first mark is directly above the ferry light. Sample the rising
    // curve backwards in single-cell steps so it starts without a gap.
    for(let k=14;k>=0;k--){
     const u=(1+t/ascent)-k*dy/((startY-y)*1.4)
     if(u<0||u>1)continue
     const px=lerp(startX,x,u*u*u)
     const py=lerp(startY,y,u*(1.38-.38*u))
     spark(px,py,k===0?'*':k<4?'|':k<8?':':'.',colors[k?0:2],
      (1-k/15)*wave(.19,0,t),k?2:5,true)
    }
   }
   if(t<0)continue
   if(t<.31)spark(x,y,'*',colors[2],wave(.31,.11,t),5)
   for(const {vx,vy,life,seed} of rays){
    if(t>=life)continue
    const alpha=wave(life,.45,t)*(.87+.13*Math.cos(17*t+seed*37))
    for(let k=0;k<6;k++){
     const dt=t-k*.05
     if(dt<0)break
     const r=size*(1-exp(-3.25*dt))
     const px=x+r*vx+size*.045*dt*dt
     const py=y+r*vy+size*.33*dt*dt
     const head=k===0
     const ch=head?(t<.29?'*':t<.77?(seed>.48?'+':'*'):seed>.56?':':'.'):k===1?'+':'.'
     spark(px,py,ch,colors[head?(t<.2||seed>.84?2:1):0],alpha*(1-k*.17),head?4:1)
    }
   }
  }
  // Suppress the glyph behind each bright spark, restoring it as the ember fades.
  for(const [i,{alpha}] of sparks)levels[i]*=1-.85*alpha
  return sparks
 }
 function showFireworks(sparks){
  for(const [i,{ch,color,alpha,glow}] of sparks){
   ctx.globalAlpha=alpha
   ctx.fillStyle=ctx.shadowColor=color
   ctx.shadowBlur=glow*dpr*dy*.18
   ctx.fillText(ch,(i%n+.5)*dx,(Math.floor(i/n)+.5)*dy)
  }
  ctx.shadowBlur=0;ctx.shadowColor='transparent';ctx.globalAlpha=1
 }
 function frame(time,reduceMotion=false){
  changed=false
  const t=time/1000,waterY=horizon*dy
  displayed=position(waterY,reduceMotion)
  const [sunX,sunY]=displayed
  const altitude=waterY-sunY
  // Normalize the sky above the water and the last half-disc below it separately.
  const elevation=altitude>=0 ? .50*altitude/(waterY-noonY()) : Math.max(-.1,.1*altitude/radius)
  if(!miniature)document.documentElement.classList?.toggle('afterglow',nightMix>.45||elevation<.26)
  const moon=nightMix>=.5
  const day=(1-nightMix)*wave(.10,.46,elevation)
  const light=lerp(.27+.73*wave(-.05,.47,elevation),.115,nightMix)
  const above=wave(-radius,radius*.22,altitude)
  const warmth=(1-nightMix)*wave(.47,.13,elevation)
  const dusk=nightMix
  const windowDusk=lerp(.57*wave(.23,-.10,elevation),1,nightMix)
  const sunColor=moon?'#ffec81':warmth>.6?'#ffedaf':'#fff9d6'
  const glint=moon?'#ffd661':seaGlint[Math.round(warmth*32)]
  const spread=Math.max(radius*3.6,W*.095)*(moon?.7:1)
  const diskSquared=radius*radius
  const spreadSquared=spread*spread
  const lightReachSquared=6.25*spreadSquared
  const sunCol=Math.min(n-1,Math.max(0,Math.floor(sunX/dx)))
  const reflected=moon?moonBrightness*visibleMoon(sunX,sunY)
   :above*(.35+.65*wave(-radius,radius,seaStart[sunCol]*dy-sunY))
  // The mast travels from just outside the right edge to just past the left.
  // Start the first visible crossing 1.6 seconds before the first launch.
  const leadIn=crossingTime*.1875
  const passage=(t+leadIn-1.6)%(crossingTime*1.125)-leadIn
  const ship=Math.round((miniature?.29:mastAt(passage))*n)-5
  const keel=horizon+Math.max(7,Math.round((m-horizon)*.38))
  const active=reduceMotion||nightMix<1?[]:ferryShow(passage,keel)
  const flashes=active.filter(f=>f.power>.001)
  glyphs.fill(32)
  glows.fill(0)
  waterLights.fill(0)
  if(windowDusk>0){
   for(const {col,lamp} of windows){
    const strength=lamp.power*wave(lamp.on,lamp.on+.23,windowDusk)
    waterLights[col]+=(.28+.07*nightMix)*strength
   }
  }
  // Resolve the harbor characters before compositing them over the animated sky.
  let index=0
  const write=(ch,color,alpha,glow=0)=>{
   glyphs[index]=ch.charCodeAt(0)
   inks[index]=color
   levels[index]=clamp(alpha)
   glows[index]=glow
  }
  const birds=new Map(),backlit=[]
  for(let i=0;i<4;i++){
   let bx=Math.floor((t*2.6+n*.521+i*5)%(n+65))-1,by=Math.round(horizon-31+i*1.7+Math.sin(t*.6+i)*1.6)
   if(miniature)bx=Math.round(n*.13)+i*6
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
  // The reflected flame follows the flicker at the base of the torch.
  const flicker=row=>.91+.09*Math.sin(7*t+row)
  const torchPower=flicker(horizon-statue.length)*(.64+.37*windowDusk-.61*day)
  // Each location resolves to one glyph. Foreground geometry eclipses the sun.
  for(let y=0;y<m;y++){
   const py=(y+.5)*dy,a=horizon-y,distY=py-sunY
   const width=moon?43-a*4.7+Math.max(0,altitude)/dy*.55:44-a*9+Math.max(0,altitude)/dy*1.6
   const band=wave(30,0,a)
   const skyHue=wave(35,9,a),horizonWarmth=wave(16,0,a)
   // Use the same row motion for both lights, quieter and slower at night.
   const ripple=moon?1+.029*Math.sin(y*.76+t*1.05):.94+.06*Math.sin(y*.76+t*1.65)
   const fade=wave(.96,.12,-a/(m-horizon))
   const torchRow=a<=-3?torchPower*wave(12,3,-a)*fade:0
   const wakeTorch=a<=-3?torchPower*wave(keel-horizon+6,3,-a)*fade:0
   for(let x=0;x<n;x++){
    const i=x+n*y,cell=cells[i]
    const distX=(x+.5)*dx-sunX
    index=i
    const d2=distX*distX+distY*distY
    if(y<horizon&&!cell){
     const bird=birds.get(i)
     const litBird=bird&&moon&&above>.01&&d2<lightReachSquared
     if(litBird)backlit.push({i,bird,d2})
     if(bird&&!litBird){
      const color=day>.48||d2<diskSquared?'#173651':'#d5e7f5'
      write(bird,color,.65+.28*light)
     }else if(above>.01&&d2<lightReachSquared){
      const grain=skyGrain[i]
      if(d2<diskSquared){
       if(moon){
        const row=Math.round(6*(1+distY/radius))
        const col=Math.round(10*(1+distX/radius))
        const [ch,ink,glow]=moonInk[moonFace[row][col]]
        write(ch,ink,moonBrightness,glow)
       }else write(pick('%%#@M',grain),sunColor,.98)
      }else{
       // The light falls off through the same ASCII field as the sky.
       const halo=above*exp(-d2/spreadSquared)
       const diffuse=above*exp(-d2/(4*spreadSquared))
       const cloud=clouds[i]
       const falloff=wave(lightReachSquared,spreadSquared*.7,d2)
       // Both lights reveal the same cloud banks with the same glyph ramp.
       const energy=falloff*(halo*(.48+.31*band)+diffuse*(.17+.72*cloud)
        +.35*above*exp(-d2/(diskSquared*2.6)))*ripple
       const density=energy+.25*(grain-.5)
       if(density>.105&&energy>.035){
        const hue=clamp(.45*skyHue*above+.18*cloud+.48*horizonWarmth*warmth+.48*diffuse+.25*halo)
        const color=moon?corona[Math.round(32*clamp(energy*1.08))]:day>.52?glint:dawnColors[Math.floor(hue*64)]
        const opacity=moon?moonBrightness*Math.min(.59,energy*.56+.065):energy+.09
        write(pick('..::--=++**x#%@@',density*.79),color,opacity)
       }
      }
     }
     continue
    }
    const halo=(moon?(cell?above*moonBrightness:reflected):above)*exp(-d2/spreadSquared)
    if(cell){
     if(cell.ch===' ')continue
     const side=distX>0?-1:1
     const edge=cells[i+side]?.material!==cell.material
     const rim=edge?halo*.55:0
     const local=horiz[x]*band
     let value=cell.opacity*(.56+.33*light+.17*halo)+rim
     let color=cell.color,ch=cell.ch
     if(cell.material==='fire'){
      write(ch,moon&&y%2?'#ffe9a8':color,clamp(flicker(y)+.09*nightMix),3+Math.round(3*nightMix))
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
       write(cell.ch,lamp.tint,amount*lamp.power*(1+.14*nightMix),Math.round(amount*(4+nightMix)))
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
     if(moon&&edge&&halo>.11){color=glint;value=clamp(value+.24*halo)}
     else if(edge&&sunlight>.13)color=bronze[Math.round(sunlight*32)]
     else if(edge&&halo>.4)color='#c7edff'
     // Tint existing facade glyphs. Copper only catches a nearby flash on
     // the side facing the burst. Lamps and the torch keep their own light.
     for(const f of flashes){
      const dxLight=f.x-(x+.5)*dx,dyLight=f.y-py
      const statue=cell.material==='copper'||cell.material==='stone'
      const reach=statue?f.size*2.45:Math.max(f.size*3.1,H*.36)
      const range=(dxLight*dxLight+dyLight*dyLight)/(reach*reach)
      if(range>3.4)continue
      const facing=statue?clamp(.54+.5*cell.normal*Math.sign(dxLight)):1
      const rimLight=cells[i+Math.sign(dxLight)]?.material!==cell.material
      const intensity=f.power*exp(-range)*facing*(rimLight?1:.77)
      if(intensity<.016)continue
      color=illuminate(color,f.light,Math.min(.92,intensity*1.32))
      value=clamp(value+intensity*.85)
     }
     write(ch,color,value)
     continue
    }
    const u=x-ship,v=y-keel
    if(v>=-3&&v<=0&&u>=0&&u<11){
     const ch=vessel[v+3][u]
     if(ch&&ch!==' '){
      if(ch==='i'){
       write('*','#ff3338',1,Math.round(3+3*windowDusk))
       continue
      }
      const c=day>.55?'#ffebb6':v===0?'#84a7bd':ch===':'?glint:'#b3c8d6'
      // The ferry catches the broad pool of light without flickering with
      // each individual ripple. Keep the red mast lamp independent.
      const lit=moon?reflected*exp(-((distX/dx)**2)/(1.6*width)):0
      const boatInk=lit>.002?illuminate(c,[255,243,185],lit):c
      write(ch,boatInk,.58+.31*light+.18*halo+.48*lit,Math.round(4*lit))
      continue
     }
    }
    if(fade<.01)continue
    const q=noise2(x*.15+t*.43,y*4,7),rip=noise2(x*.35-t*.52,y*5,19)
    const trail=u>7&&u<43?wave(43,7,u)*exp(-((v-.06*(u-7))**2)/1.4):0
    const reflection=v>0&&v<5&&u>0&&u<11?wave(5,0,v):0
    // A short, rippled reflection follows the single mast lamp.
    const lantern=reflection>0?windowDusk*reflection*(.4+.33*rip)*exp(-((u-5+1.6*(q-.5))**2)/1.7):0
    const foam=clamp(trail+reflection*.52)
    const wake=nightMix*wave(.015,.32,foam)
    const waveX=distX/dx+8*(q-.5)
    const path=exp(-(waveX*waveX)/width)*reflected
    const shade=1-.74*exp(-((x-sx)**2)/(400-a*16))
    const water=(.66*q+.34*rip)*fade*shade*(.51+.48*light)+.22*day*fade
    const col=Math.round(x+2.8*(rip-.5))
    const lamps=(waterLights[col]||0)*exp(a*.12)*Math.max(0,q*1.8-.65)*windowDusk
    // Bend a short, broken glint through the existing wave cells below the island.
    let torch=0
    if((torchRow>0||wake>0)&&Math.abs(x-torchX)<8){
     const offset=x-torchX+4*(q-.5)+1.6*(rip-.5)
     const strength=lerp(torchRow*(1-clamp(path+trail)),Math.max(torchRow,wakeTorch),wake)
     torch=strength*exp(-offset*offset/(3.6-a*.32))*(.38+.72*rip)
    }
    // Broken vertical reflections follow the same ripples as the moon and
    // the wake. The widening bands disappear as each burst fades.
    let flash=0,tintLight
    for(const f of flashes){
     const depth=-a/(m-horizon)
     const spreadX=f.size*(.39+depth*.66)*(.7+.45*wave(0,.6,f.t))
     const offset=(x+.5)*dx-f.x+(q-.5)*spreadX*.92
     if(Math.abs(offset)>2.6*spreadX)continue
     const strength=f.power*exp(-(offset**2)/(spreadX**2))*fade*(.16+1.22*wave(.29,.82,.65*rip+.35*q))
     if(strength<.012)continue
     tintLight=flash?mix(tintLight,f.light,strength/(flash+strength)):f.light
     flash+=strength
    }
    const k=flash*.84+water+torch+lantern+lamps*.6+(.43+.57*rip)*(path*(.58+.64*nightMix)*fade+halo*.35+reflection*.28+trail*.52)
    if(k<.19)continue
    const seaIndex=Math.round(clamp(light*.6+day*.3+q*.12)*32)
    const sea=day>.6&&q>.57?'#bbf1ff':waterColors[seaIndex]
    let color=sea
    if(moon){
     // Ramp from local reflections to moonlight without switching colors
     // across the whole river at a single visibility threshold.
     if(torch>.14)color=torch>.4?'#ffda91':'#ffac56'
     else if(lamps>.1)color='#ffc573'
     const strength=Math.max(path,halo*.58)
     if(strength>.03){
      const gold=mix(hex(glint),hex(sunColor),wave(.45,.80,path))
      color=illuminate(color,gold,wave(.03,.49,strength))
     }
    }else{
     color=torch>.14&&path<.28&&trail<.2?(torch>.4?'#ffda91':'#ffac56')
      :lamps>.1?'#ffc573':path>.28||halo>.45||reflection>.5?path>.76?sunColor:glint:q>.74&&a>-7&&horiz[x]>.36?glint:sea
     if(lantern>.12)color='#ff4545'
     if(trail>.24)color='#95b9d2'
    }
    if(moon&&wake>0){
     // Broken water also catches light just to either side of a window reflection.
     const nearby=(waterLights[col-1]||0)+(waterLights[col+1]||0)
     const city=lamps+.15*nearby*exp(a*.12)*windowDusk
     const tint=wakeColor(.23+.19*foam,path*fade+.26*halo,city,torch,lantern)
     color=rgb(wake===1?tint:mix(color===sea?waterInk[seaIndex]:inkRGB(color),tint,wake))
    }
    if(flash)color=illuminate(color,tintLight,Math.min(.96,flash*1.7/(1+.62*path+.4*lamps+.6*torch)))
    write(pick(' ..:--=~++#%@',k),color,k*1.17)
   }
  }
  paintAtmosphere(t,waterY,day,elevation)
  const sparks=active.length?collectSparks(active):null
  paintText()
  if(sparks)showFireworks(sparks)
  // Preserve the surface glyph and its glow under translucent wings. The
  // silhouette warms near the rim and returns to cool silver away from it.
  for(const {i,bird,d2} of backlit){
   const light=above*exp(-d2/spreadSquared)
   const silhouette=wave(1.32,.79,d2/diskSquared)
   const feather=mix([201,223,248],[255,232,157],light)
   ctx.fillStyle=rgb(mix(feather,[99,71,40],silhouette))
   ctx.globalAlpha=.68+.22*light-.24*silhouette
   ctx.fillText(bird,(i%n+.5)*dx,(Math.floor(i/n)+.5)*dy)
  }
  ctx.globalAlpha=1
 }
 function paintText(){
  for(let i=0;i<glyphs.length;i++){
   if(glyphs[i]===32||!levels[i])continue
   ctx.fillStyle=inks[i]
   ctx.globalAlpha=levels[i]
   if(glows[i]){
    ctx.shadowColor=inks[i]
    ctx.shadowBlur=glows[i]*dpr*dy*.18
   }
   ctx.fillText(String.fromCharCode(glyphs[i]),(i%n+.5)*dx,(Math.floor(i/n)+.5)*dy)
   if(glows[i]){ctx.shadowBlur=0;ctx.shadowColor='transparent'}
  }
  ctx.globalAlpha=1
 }
 return {build,frame,release,setNight,get grid(){return {n,m,dx,dy}},get changed(){return changed||!!returning||!!crossing}}
}

// Shared glyph patterns for the research miniature.
export {statue,vessel,moonFace,moonInk}
