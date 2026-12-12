// Responsive ASCII adaptation of ASCII Magic's liberty-harbor-dawn (MIT, art/LICENSE.txt).
import {noise2,rng,clamp,lerp,smooth} from './art/lib/kit.js'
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
const bg='#080f19'
// Precompute cool daylight, blue hour and sunset colors for the glyph field.
const tones=(a,b,count=32)=>Array.from({length:count+1},(_,i)=>rgb(mix(a,b,i/count)))
const sunsetInk=tones([235,94,53],[255,172,94])
const windowPalette=['#ffd37c','#fff3be','#ffba56','#fff7d9','#b6e1ff','#ffcf98']
const waterColors=tones([68,99,145],[128,204,253])
const bronze=tones([104,138,165],[255,188,121])
const seaGlint=tones([169,223,255],[255,177,99])
const sunColors=tones([255,255,249],[255,250,194])
const vessel=[
 '     i     ',
 '   _[=]__  ',
 ' _|:.:.:|_ ',
 ' \\=======/ '
]
export function harbor(canvas){
 const ctx=canvas.getContext('2d',{alpha:false})
 const home=canvas.closest('section')
 let W,H,dx,dy,n,m,horizon,sx,mobile,cells,skyCells,seaStart,radius,silhouette,windows,waterLights
 let pointer=null,changed=false
 function track(event){
  const box=canvas.getBoundingClientRect()
  if(event.clientY<box.top||event.clientY>box.bottom)return
  pointer=[event.clientX-box.left,event.clientY-box.top]
  changed=true
 }
 function release(){pointer=null;changed=true}
 window.addEventListener('pointermove',track,{passive:true})
 home.addEventListener('pointerdown',track,{passive:true})
 document.documentElement.addEventListener('pointerleave',release)
 window.addEventListener('blur',release)
 window.addEventListener('scroll',release,{passive:true})
 function build(){
  W=canvas.clientWidth;H=canvas.clientHeight;mobile=W<=700
  const dpr=Math.min(2,devicePixelRatio||1)
  const tall=W/H<1.23
  const size=mobile?Math.min(W*.83,H*.345):Math.min(H*.54,W*.405,660)
  dy=size/statue.length;dx=dy*.606
  n=Math.ceil(W/dx);m=Math.ceil(H/dy)
  horizon=Math.round((mobile?.81:tall?.746:.722)*m)
  sx=Math.round(n*(mobile?.46:.667))
  radius=Math.min(6.9*dy,.063*W)
  canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.font='bold '+(dy*1.05)+'px "Courier New",monospace'
  ctx.textBaseline='middle';ctx.textAlign='center'
  cells=Array(n*m);skyCells=Array(n*horizon);seaStart=new Int32Array(n).fill(horizon)
  let material
  const R=rng(3)
  const ink=(x,y,ch,color,opacity=1)=>{
   if(x<0||x>=n||y<0||y>=m)return
   cells[x+n*y]={ch,color,opacity:clamp(opacity),material}
   if(material==='city'||material==='land'||material==='stone')seaStart[x]=Math.min(seaStart[x],y)
  }
  // Clear sky has no fixed clouds or horizontal light bands.
  for(let y=0;y<horizon;y++)for(let x=0;x<n;x++){
   const r=R()
   skyCells[x+y*n]={r,star:r>.995?(r>.9992?'+':r>.998?'*':'.'):null}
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
      if(grille&&x+i>=0&&x+i<n&&r<.82)cells[x+i+(horizon-k)*n].pane=true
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
  statue.forEach((line,j)=>{
   for(let i=0;i<line.length;i++){
    let ch=line[i],x=sx+i-17,y=horizon-statue.length+j-3
    if(ch===' '){if(j>=15&&i>line.search(/\S/)&&i<line.trimEnd().length)ink(x,y,' ',bg,1);continue}
    let fire=j<4,stone=j>=38,r=R(),edge=i===line.length-1||line[i+1]===' ',shade=clamp((i-10)/16)
    let color=stone?mix([70,95,122],[143,166,185],shade*.74):mix([47,112,140],[151,247,210],shade+.1)
    let high=edge||ch==='='||ch==='/'||j<17
    let bright=high?.99:(ch==='@'?.88:ch==='%'?.66:.4)+r*.15
    material=fire?'fire':stone?'stone':'copper'
    ink(x,y,ch,fire?('#ffcb74'):rgb(color),bright)
   }
  })
  // Assign each office a stable switching time, intensity and lamp color.
  const lamps=rng(96)
  windows=[];waterLights=new Float32Array(n)
  cells.forEach((cell,index)=>{
   if(!cell.pane)return
   const col=index%n
   cell.lamp={on:.02+lamps()*.72,tint:windowPalette[Math.floor(lamps()*windowPalette.length)],power:.74+lamps()*.26}
   windows.push({col,lamp:cell.lamp})
  })
  // Group foreground runs so a blue sky never shows through the solid skyline.
  silhouette=[]
  for(let y=0;y<m;y++){
   let start=-1
   for(let x=0;x<=n;x++){
    if(x<n&&cells[y*n+x]){if(start<0)start=x}
    else if(start>=0){silhouette.push([start*dx,y*dy,(x-start)*dx,dy+.2]);start=-1}
   }
  }
  release()
 }
 function frame(time){
  changed=false
  const t=time/1000,waterY=horizon*dy
  const [sunX,sunY]=pointer||[W*(mobile?.69:.795),waterY-dy*12]
  const altitude=waterY-sunY
  const elevation=altitude/H
  const day=wave(.105,.49,elevation)
  const light=wave(-.16,.32,elevation)
  const above=wave(-.1,.02,elevation)
  const warmth=wave(.38,.095,Math.abs(elevation))*wave(-.15,-.01,elevation)
  const dusk=1-wave(-.075,.113,elevation)
  const sunColor=sunColors[Math.round(warmth*32)]
  const glint=seaGlint[Math.round(warmth*32)]
  const skyBase=mix([8,15,25],[49,162,241],day)
  const horizonColor=mix([14,24,42],[202,239,255],day)
  const skyEnd=waterY/H
  const atmosphere=ctx.createLinearGradient(0,0,0,H)
  atmosphere.addColorStop(0,rgb(skyBase))
  atmosphere.addColorStop(skyEnd*.56,rgb(mix([9,17,32],[121,206,255],day)))
  atmosphere.addColorStop(skyEnd-.001,rgb(horizonColor))
  atmosphere.addColorStop(skyEnd,rgb(mix([12,26,45],[39,150,203],day)))
  atmosphere.addColorStop(skyEnd+(1-skyEnd)*.54,rgb(mix([8,17,30],[21,102,155],day)))
  atmosphere.addColorStop(1,rgb(mix([8,15,25],[11,44,74],day)))
  const noon=day>.51
  if(home.classList.contains('noon')!==noon) home.classList.toggle('noon',noon)
  const spread=radius*3.9
  const disk2=radius*radius
  const sunCol=Math.min(n-1,Math.max(0,Math.floor(sunX/dx)))
  const transmission=.35+.65*wave(-radius,radius,seaStart[sunCol]*dy-sunY)
  const ship=Math.round(n-across(t,n*.019,.65,n,35))
  const keel=horizon+Math.max(7,Math.round((m-horizon)*.38))
  ctx.globalAlpha=1;ctx.fillStyle=atmosphere;ctx.fillRect(0,0,W,H)
  // Clip to the horizon. The glowing atmosphere and solid disk have separate contrast ranges.
  if(sunY-radius<waterY||above>0){
   ctx.save()
   ctx.beginPath();ctx.rect(0,0,W,waterY);ctx.clip()
   const glow=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,spread)
   const tint=mix([255,255,235],[255,106,39],warmth).join(',')
   for(const [p,a] of [[0,.54],[.26,.38],[.5,.13],[1,0]])glow.addColorStop(p,'rgba('+tint+','+a*above+')')
   ctx.fillStyle=glow;ctx.fillRect(sunX-spread,sunY-spread,spread*2,spread*2)
   const solar=ctx.createLinearGradient(0,sunY-radius,0,sunY+radius)
   solar.addColorStop(0,rgb(mix([255,255,215],[255,225,119],warmth)))
   solar.addColorStop(1,rgb(mix([255,225,107],[255,134,42],warmth)))
   ctx.fillStyle=solar;ctx.beginPath();ctx.arc(sunX,sunY,radius,0,Math.PI*2);ctx.fill()
   ctx.restore()
  }
  // Mask both sky and sun with opaque copper, granite and building silhouettes.
  ctx.fillStyle=rgb(mix([7,14,26],[14,42,62],day))
  for(const [x,y,w,h] of silhouette)ctx.fillRect(x,y,w,h)
  waterLights.fill(0)
  if(dusk>0){
   for(const {col,lamp} of windows){
    const strength=lamp.power*wave(lamp.on,lamp.on+.23,dusk)
    waterLights[col]+=.13*strength
   }
  }
  const draw=(x,y,ch,c,a)=>{
   ctx.globalAlpha=clamp(a);ctx.fillStyle=c;ctx.fillText(ch,x,y)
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
  for(let y=0;y<m;y++){
   const py=(y+.5)*dy,a=horizon-y,distY=py-sunY
   const band=wave(30,0,a)
   const fade=wave(.96,.12,-a/(m-horizon))
   for(let x=0;x<n;x++){
    const px=(x+.5)*dx,i=x+n*y,distX=px-sunX
    const d2=distX*distX+distY*distY
    const halo=above*exp(-d2/(spread*spread))
    const cell=cells[i]
    if(cell){
     const side=distX>0?-1:1
     const edge=cells[i+side]?.material!==cell.material
     const flame=cell.material==='fire'
     const rim=edge?halo*.63:0
     const local=horiz[x]*band
     let value=cell.opacity*(.48+.43*light+.27*halo)+rim
     let color=cell.color
     if(flame)value=.98
     else if(cell.beacon&&dusk>.4){
      draw(px,py,'*','#ff705b',.85+.15*Math.cos(t*2));continue
     }else if(cell.lamp){
      const lamp=cell.lamp
      const amount=wave(lamp.on,lamp.on+.23,dusk)
      if(amount>.04){
       const w=dx*.64,h=dy*.52
       ctx.fillStyle=lamp.tint
       ctx.globalAlpha=amount*.18
       ctx.fillRect(px-dx*.76,py-dy*.48,dx*1.52,dy*.96)
       ctx.globalAlpha=amount*lamp.power
       ctx.fillRect(px-w/2,py-h/2,w,h)
       draw(px,py,':',lamp.tint,amount*.83)
       continue
      }
     }else if(edge||cell.material==='stone'||cell.material==='land'){
      const sunlight=clamp(local*.68+halo*warmth*.6)
      if(sunlight>.06)color=bronze[Math.round(sunlight*32)]
      else if(edge&&halo>.25)color='#c7edff'
      value+=.16*local
     }
     draw(px,py,cell.ch,color,value)
     continue
    }
    if(y<horizon){
     if(birds.has(i)){draw(px,py,birds.get(i),day>.43||halo>.7?'#183553':'#d5e7f5',.58+.36*light);continue}
     const {r,star}=skyCells[i]
     if(d2<disk2){
      draw(px,py,pick('%%#@M',r),sunColor,.98)
      continue
     }
     // The only illuminated characters in the sky travel with the sun.
     const ring=d2/disk2
     if(ring<16&&above>0){
      const falloff=wave(1,1.62,ring)*wave(16,1,ring)
      const intensity=above*falloff
      if(r<.9*intensity){
       const ink=warmth>.2?sunsetInk[Math.round(32*intensity)]: '#fff9cd'
       draw(px,py,pick('..:-=+',intensity*(.4+.59*r)),ink,intensity*(.27+.47*warmth))
      }
     }else if(star&&day<.4){
      draw(px,py,star,'#bcd6ff',(.44+.22*dusk+.24*Math.sin(t*1.4+x))*wave(.4,0,day))
     }
     continue
    }
    const u=x-ship,v=y-keel
    if(v>=-3&&v<=0&&u>=0&&u<11){
     const ch=vessel[v+3][u]
     if(ch&&ch!==' '){
      const c=day>.55?'#093653':v===0?'#84a7bd':ch===':'?glint:'#b3c8d6'
      draw(px,py,ch,c,.58+.31*light+.18*halo)
      continue
     }
    }
    if(fade<.01)continue
    const q=noise2(x*.15+t*.43,y*4,7),rip=noise2(x*.35-t*.52,y*5,19)
    const trail=u>7&&u<43?wave(43,7,u)*exp(-((v-.06*(u-7))**2)/1.4):0
    const reflection=v>0&&v<5&&u>0&&u<11?wave(5,0,v):0
    const waveX=distX/dx+8*(q-.5)
    const path=exp(-(waveX*waveX)/(44-a*9+Math.max(0,altitude)/dy*1.6))*transmission*above
    const shade=1-.74*exp(-((x-sx)**2)/(400-a*16))
    const water=(.66*q+.34*rip)*fade*shade*(.51+.48*light)
    const col=Math.round(x+2.8*(rip-.5))
    const lamps=(waterLights[col]||0)*exp(a*.12)*Math.max(0,q*1.8-.65)*dusk
    const k=water+lamps*.6+(.43+.57*rip)*(path*.58*fade+halo*.35+reflection*.28+trail*.52)
    if(k<.19)continue
    const sea=day>.6&&q>.57?'#bbf1ff':waterColors[Math.round(clamp(light*.6+day*.3+q*.12)*32)]
    const color=trail>.24?'#95b9d2':lamps>.1?'#ffc573':path>.28||halo>.45||reflection>.5?path>.76?sunColor:glint:q>.74&&a>-7&&horiz[x]>.36?glint:sea
    draw(px,py,pick(' ..:--=~++#%@',k),color,k*1.17)
   }
  }
  ctx.globalAlpha=1
 }
 return {build,frame,get changed(){return changed}}
}
