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
// All visible light is ink from printable ASCII characters, on a transparent canvas.
const copper=Array.from({length:32},(_,j)=>rgb(mix([37,86,104],[160,252,216],j/31)))
const stone=Array.from({length:32},(_,j)=>rgb(mix([51,68,98],[204,215,222],j/31)))
// Precompute cool daylight, blue hour and sunset colors for the glyph field.
const tones=(a,b,count=32)=>Array.from({length:count+1},(_,i)=>rgb(mix(a,b,i/count)))
const sunsetInk=tones([152,77,90],[255,162,69])
const skyBlue=tones([59,175,255],[192,238,255])
const noonInk=tones([115,217,255],[255,254,194])
const windowPalette=['#ffd37c','#fff3be','#ffba56','#fff7d9','#b6e1ff','#ffcf98']
const waterColors=tones([68,99,145],[128,204,253])
const bronze=tones([104,138,165],[255,188,121])
const seaGlint=tones([169,223,255],[255,177,99])
const sunColors=tones([255,255,216],[255,207,86])
const vessel=[
 '     i     ',
 '   _[=]__  ',
 ' _|:.:.:|_ ',
 ' \\=======/ '
]
export function harbor(canvas){
 const ctx=canvas.getContext('2d')
 const home=canvas.closest('section')
 const gallery=!home
 let W,H,dx,dy,n,m,horizon,sx,mobile,cells,skyCells,seaStart,radius,windows,waterLights,glyphs,inks,levels,glows,dpr
 let pointer=null,changed=false
 function track(event){
  if(gallery?!canvas.closest('dialog').open:document.querySelector('dialog[open]'))return
  const box=canvas.getBoundingClientRect()
  if(event.clientY<box.top||event.clientY>box.bottom)return
  pointer=[event.clientX-box.left,event.clientY-box.top]
  changed=true
 }
 function release(){pointer=null;changed=true}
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
  radius=Math.min(6.9*dy,.063*W)
  canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.font='bold '+(dy*1.05)+'px "Courier New",monospace'
  ctx.textBaseline='middle';ctx.textAlign='center'
  glyphs=new Uint8Array(n*m)
  inks=new Array(n*m)
  levels=new Uint8Array(n*m)
  glows=new Uint8Array(n*m)
  cells=Array(n*m);skyCells=Array(n*horizon);seaStart=new Int32Array(n).fill(horizon)
  let material
  const R=rng(3)
  const ink=(x,y,ch,color,opacity=1)=>{
   if(x<0||x>=n||y<0||y>=m)return
   cells[x+n*y]={ch,color,opacity:clamp(opacity),material}
   if(material==='city'||material==='land'||material==='stone')seaStart[x]=Math.min(seaStart[x],y)
  }
  // Fade the sky characters continuously through the masthead and actual text area.
  const intro=home?.querySelector?.('.intro')?.getBoundingClientRect()
  const textEnd=intro?(intro.bottom-canvas.getBoundingClientRect().top)/H:(mobile?.38:.54)
  for(let y=0;y<horizon;y++)for(let x=0;x<n;x++){
   const r=R(),u=x/n,v=y/m
   const side=mobile?1:wave(.73,.41,u)
   const behindName=side*wave(textEnd+.19,textEnd-.025,v)
   const behindMenu=wave(.275,.075,v)
   const legible=gallery?1:(1-.83*behindName)*(1-.85*behindMenu)
   skyCells[x+y*n]={r,legible,star:r>.995?(r>.9992?'+':r>.998?'*':'.'):null}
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
  statue.forEach((line,j)=>{
   for(let i=0;i<line.length;i++){
    let ch=line[i],x=sx+i-17,y=horizon-statue.length+j-3
    if(ch===' '){if(j>=15&&i>line.search(/\S/)&&i<line.trimEnd().length)ink(x,y,' ','',0);continue}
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
   // Keep most offices dark throughout the night. Each occupied window lights its own glyph.
   if(lamps()>.29)return
   const col=index%n
   cell.ch=pick('+*o:%#',lamps())
   cell.lamp={on:.02+lamps()*.72,tint:windowPalette[Math.floor(lamps()*windowPalette.length)],power:.74+lamps()*.26}
   windows.push({col,lamp:cell.lamp})
  })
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
  const spread=radius*3.4
  const disk2=radius*radius
  const sunCol=Math.min(n-1,Math.max(0,Math.floor(sunX/dx)))
  const transmission=.35+.65*wave(-radius,radius,seaStart[sunCol]*dy-sunY)
  const ship=Math.round(n-across(t,n*.019,.65,n,35))
  const keel=horizon+Math.max(7,Math.round((m-horizon)*.38))
  glyphs.fill(32)
  glows.fill(0)
  waterLights.fill(0)
  if(dusk>0){
   for(const {col,lamp} of windows){
    const strength=lamp.power*wave(lamp.on,lamp.on+.23,dusk)
    waterLights[col]+=.28*strength
   }
  }
  // Resolve the entire frame before painting it. No cell has a background or a second glyph.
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
  for(let y=0;y<m;y++){
   const py=(y+.5)*dy,a=horizon-y,distY=py-sunY
   const band=wave(30,0,a)
   const skyTone=skyBlue[Math.round(32*clamp(y/horizon))]
   const pulse=Math.sin(t*.55+y*.28)
   const fade=wave(.96,.12,-a/(m-horizon))
   for(let x=0;x<n;x++){
    const px=(x+.5)*dx,i=x+n*y,distX=px-sunX
    index=i
    const d2=distX*distX+distY*distY
    const halo=above*exp(-d2/(spread*spread))
    const cell=cells[i]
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
      const amount=wave(lamp.on,lamp.on+.23,dusk)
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
    if(y<horizon){
     const {r,star,legible}=skyCells[i]
     const ring=d2/disk2
     if(birds.has(i)){
      write(birds.get(i),ring<1?'#913d17':'#fff4cf',.8+.2*light)
     }else if(ring<1){
      // Dense, sharply bounded core. There is no painted disk underneath the letters.
      const flicker=.08*Math.sin(t*1.8+y*.74+x*.4)
      write(pick('W#%M@@',r+flicker),ring>.83?'#ffb434':sunColor,1,ring>.42?2:0)
     }else if(ring<1.29){
      if(r<.18)write('.',glint,.35)
     }else{
      const scatter=above*wave(1.25,2.6,ring)*wave(17,1.4,ring)
      const sunset=warmth*scatter*(.45+.55*legible)
      // Expose the sky by changing ink and character density across the grid.
      const arc=clamp(1-Math.abs(distX)/W)
      const sky=day*(.74+.22*arc+.04*pulse)*legible
      if(sunset>.06&&r<sunset*.9){
       write(pick('..:--=++*',sunset*.75+r*.28),sunsetInk[Math.round(32*sunset)],.42+.47*sunset)
      }else if(sky>.04){
       const haze=legible*scatter
       const heat=clamp(.67*sky+.22*haze+.23*r)
       const ink=haze>.16?noonInk[Math.round(haze*32)]:skyTone
       write(pick('  ..::-=+xX#%MW@',heat),ink,clamp(sky+.1*haze+.12))
      }else if(scatter>.12&&r<scatter){
       write(pick('..:+=',r),glint,scatter*.73)
      }else if(star&&day<.4){
       write(star,'#bcd6ff',(.44+.22*dusk+.24*Math.sin(t*1.4+x))*wave(.4,0,day))
      }
     }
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
    const q=noise2(x*.15+t*.43,y*4,7),rip=noise2(x*.35-t*.52,y*5,19)
    const trail=u>7&&u<43?wave(43,7,u)*exp(-((v-.06*(u-7))**2)/1.4):0
    const reflection=v>0&&v<5&&u>0&&u<11?wave(5,0,v):0
    const waveX=distX/dx+8*(q-.5)
    const path=exp(-(waveX*waveX)/(44-a*9+Math.max(0,altitude)/dy*1.6))*transmission*above
    const shade=1-.74*exp(-((x-sx)**2)/(400-a*16))
    const water=(.66*q+.34*rip)*fade*shade*(.51+.48*light)+.22*day*fade
    const col=Math.round(x+2.8*(rip-.5))
    const lamps=(waterLights[col]||0)*exp(a*.12)*Math.max(0,q*1.8-.65)*dusk
    const k=water+lamps*.6+(.43+.57*rip)*(path*.58*fade+halo*.35+reflection*.28+trail*.52)
    if(k<.19)continue
    const sea=day>.6&&q>.57?'#bbf1ff':waterColors[Math.round(clamp(light*.6+day*.3+q*.12)*32)]
    const color=trail>.24?'#95b9d2':lamps>.1?'#ffc573':path>.28||halo>.45||reflection>.5?path>.76?sunColor:glint:q>.74&&a>-7&&horiz[x]>.36?glint:sea
    write(pick(' ..:--=~++#%@',k),color,k*1.17)
   }
  }
  paintText()
 }
 function paintText(){
  ctx.clearRect(0,0,W,H)
  // The only drawing operation in either view is fillText.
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
 return {build,frame,get changed(){return changed}}
}
