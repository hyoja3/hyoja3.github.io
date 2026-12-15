// Responsive ASCII adaptation of ASCII Magic's liberty-harbor-dawn (MIT, art/LICENSE.txt).
import {fbm,noise2,rng,clamp,lerp,smooth} from './art/lib/kit.js'
import {across,hex} from './art/lib/scene.js'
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
 '+++++++++++++++++++++',
 '+++++++..++++++++++++',
 '++++++.+.++++++++++++',
 '++++.####.++..+++++++',
 '+++.####.++.##.++#.++',
 '++.##...+++.##..+.+++',
 '++.##+++++++.###.++++',
 '+++.##.+++++++++.#+++',
 '++++++.##.+++++++.+++',
 '++++++.#.++++++++++++',
 '+++++++++++++++++++++',
 '+++++++++++++++++++++',
 '+++++++++++++++++++++'
]
const moonInk={
 '.':['@','#ffdf72',4],
 '#':['%','#d49a36',2],
 '+':['M','#fff5b3',4]
}
// Start the display from the ferry's position. Pausing the scene also stops
// the trails and falling sparks, with no timers to restart on tab changes.
const fireworks=[
 {delay:0,    desktop:[.539,.313],phone:[.205,.555],scale:.85,colors:['#ffad70','#ffda83','#fff4c8']},
 {delay:.83,  desktop:[.407,.188],phone:[.252,.468],scale:.74,colors:['#5ed6d6','#91edee','#e6ffff']},
 {delay:1.56, desktop:[.504,.220],phone:[.144,.493],scale:1,colors:['#ff7786','#ffad85','#fff0ac']}
].map((burst,i)=>{
 const random=rng(174+i)
 const count=i===2?38:28
 const rays=Array.from({length:count},(_,j)=>{
  const angle=(j+random()*.55)*2*Math.PI/count
  const reach=(j%3===0?.63:1)*(.76+random()*.33)
  return {vx:reach*Math.cos(angle),vy:reach*Math.sin(angle),life:1.12+random()*.58,seed:random()}
 })
 return {...burst,rays}
})
export function harbor(canvas,night=true){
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
  canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr)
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
 const midnight=[[3,7,19],[5,13,31],[9,21,47],[16,34,65],[29,49,78],[14,31,56],[8,15,25]]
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
 function showFireworks(age,sunX,sunY){
  // Use the same grid as the harbor, behind the birds, moon and skyline.
  const spark=(x,y,ch,color,alpha,glow)=>{
   const col=Math.floor(x/dx),row=Math.floor(y/dy),i=col+n*row
   if(col<0||col>=n||row<0||row>=horizon||cells[i])return
   if((x-sunX)**2+(y-sunY)**2<(radius+dy)**2)return
   if(glyphs[i]!==32&&levels[i]>alpha*31)return
   glyphs[i]=ch.charCodeAt(0);inks[i]=color
   levels[i]=Math.round(31*clamp(alpha));glows[i]=glow
  }
  for(const {delay,desktop,phone,scale,colors,rays} of fireworks){
   const t=age-delay-.72
   if(t<-.72||t>1.7)continue
   const [cx,cy]=mobile?phone:desktop
   const size=scale*Math.min(W*(mobile?.139:.073),H*.115,dy*11)
   const x=W*cx,y=H*cy
   if(t<0){
    // A tapering trail bends toward the center of each bloom.
    const rise=Math.min(H*(mobile?.23:cx<.45?.089:.27),horizon*dy-y-dy*2)
    const startX=mobile||cx<.45?x+size*.33:Math.max(x+size*.33,W*.565)
    for(let k=0;k<7;k++){
     const p=1+t/.72-k*dy/(rise*1.15)
     if(p<0)break
     spark(lerp(startX,x,p*p),y+rise*(1-p)*(.93-.39*p),
       k===0?'*':k<3?'|':'.',colors[k?0:2],(1-k/7)*wave(0,.15,p),k?1:4)
    }
    continue
   }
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
 }
 function frame(time,reduceMotion=false){
  changed=false
  const t=time/1000,waterY=horizon*dy
  displayed=position(waterY,reduceMotion)
  const [sunX,sunY]=displayed
  const altitude=waterY-sunY
  // Normalize the sky above the water and the last half-disc below it separately.
  const elevation=altitude>=0 ? .50*altitude/(waterY-noonY()) : Math.max(-.1,.1*altitude/radius)
  document.documentElement.classList?.toggle('afterglow',nightMix>.45||elevation<.26)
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
  const transmission=.35+.65*wave(-radius,radius,seaStart[sunCol]*dy-sunY)
  const speed=n*.019
  const launchX=sx-Math.max(15,n*.074)
  // Start five seconds before the first pass. The mast is five cells from the bow.
  const phase=(n+35+5-launchX-speed*5)/(n+70)
  const bow=n-across(t,speed,phase,n,35)
  const ship=Math.round(bow)
  const displayAge=(launchX-(bow+5))/speed
  const keel=horizon+Math.max(7,Math.round((m-horizon)*.38))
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
  // The reflected flame follows the flicker at the base of the torch.
  const flicker=row=>.91+.09*Math.sin(7*t+row)
  const torchPower=flicker(horizon-statue.length)*(.64+.37*windowDusk-.61*day)
  // Each location resolves to one glyph. Foreground geometry eclipses the sun.
  for(let y=0;y<m;y++){
   const py=(y+.5)*dy,a=horizon-y,distY=py-sunY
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
     if(bird){
      const color=day>.48||d2<diskSquared?'#173651':'#d5e7f5'
      write(bird,color,.65+.28*light)
     }else if(above>.01&&d2<lightReachSquared){
      const grain=skyGrain[i]
      if(d2<diskSquared){
       if(moon){
        const row=Math.round(6*(1+distY/radius))
        const col=Math.round(10*(1+distX/radius))
        const [ch,ink,glow]=moonInk[moonFace[row][col]]
        write(ch,ink,1,glow)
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
        const opacity=moon?Math.min(.59,energy*.56+.065):energy+.09
        write(pick('..::--=++**x#%@@',density*.79),color,opacity)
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
      write(ch,c,.58+.31*light+.18*halo)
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
    const width=moon?43-a*4.7+Math.max(0,altitude)/dy*.55:44-a*9+Math.max(0,altitude)/dy*1.6
    const path=exp(-(waveX*waveX)/width)*transmission*above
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
    const k=water+torch+lantern+lamps*.6+(.43+.57*rip)*(path*(.58+.64*nightMix)*fade+halo*.35+reflection*.28+trail*.52)
    if(k<.19)continue
    const seaIndex=Math.round(clamp(light*.6+day*.3+q*.12)*32)
    const sea=day>.6&&q>.57?'#bbf1ff':waterColors[seaIndex]
    let color=torch>.14&&path<.28&&(moon||trail<.2)?(torch>.4?'#ffda91':'#ffac56')
     :lamps>.1?'#ffc573':path>.28||halo>.45||(!moon&&reflection>.5)?path>.76?sunColor:glint:q>.74&&a>-7&&horiz[x]>.36?glint:sea
    if(!moon&&lantern>.12)color='#ff4545'
    if(!moon&&trail>.24)color='#95b9d2'
    if(moon&&wake>0){
     // Broken water also catches light just to either side of a window reflection.
     const nearby=(waterLights[col-1]||0)+(waterLights[col+1]||0)
     const city=lamps+.15*nearby*exp(a*.12)*windowDusk
     const tint=wakeColor(.23+.19*foam,path*fade+.26*halo,city,torch,lantern)
     color=rgb(wake===1?tint:mix(color===sea?waterInk[seaIndex]:hex(color),tint,wake))
    }
    write(pick(' ..:--=~++#%@',k),color,k*1.17)
   }
  }
  if(!reduceMotion&&nightMix===1&&displayAge>=0&&displayAge<4)
   showFireworks(displayAge,sunX,sunY)
  paintAtmosphere(t,waterY,day,elevation)
  paintText()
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
 return {build,frame,release,setNight,get changed(){return changed||!!returning||!!crossing}}
}
