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
const bg='#080f19'
const sky=[110,154,214],rose=[246,138,127],gold=[255,188,117]
const palette=Array.from({length:65},(_,k)=>rgb(k<32?mix(sky,rose,k/32):mix(rose,gold,(k-32)/32)))
const vessel=[
 '     i     ',
 '   _[=]__  ',
 ' _|:.:.:|_ ',
 ' \\=======/ '
]
export function harbor(canvas){
 const ctx=canvas.getContext('2d',{alpha:false})
 const home=canvas.closest('section')
 let W,H,dx,dy,n,m,horizon,sx,mobile,cells,clouds,seaStart,radius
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
  radius=Math.min(6.7*dy,.057*W)
  canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.font='bold '+(dy*1.05)+'px "Courier New",monospace'
  ctx.textBaseline='middle';ctx.textAlign='center'
  cells=Array(n*m);clouds=Array(n*horizon);seaStart=new Int32Array(n).fill(horizon)
  let material
  const R=rng(3)
  const ink=(x,y,ch,color,opacity=1)=>{
   if(x<0||x>=n||y<0||y>=m)return
   cells[x+n*y]={ch,color,opacity:clamp(opacity),material}
   if(material==='city'||material==='land'||material==='stone')seaStart[x]=Math.min(seaStart[x],y)
  }
  // Keep the noise field stationary as sunlight moves through it.
  for(let y=0;y<horizon;y++)for(let x=0;x<n;x++){
   const u=x/n,v=y/m,a=horizon-y
   const mask=mobile?wave(44,18,a):Math.max(wave(.43,.69,u),wave(13,0,a),.08)
   const noise=fbm(x*.022,y*.157+1.7,5,27),wisp=fbm(x*.014+6,y*.36,4,8)
   const cloud=wave(.41,.77,noise*.75+wisp*.25)*wave(58,14,a)
   const r=R()
   const star=r>.994&&v>.095&&(!mobile||v>.4||u>.83)&&!(u<.52&&v>.21&&v<.59)
   clouds[x+y*n]={cloud,mask,r,star:star?r>.9991?'+':r>.998?'*':'.':null}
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
      const r=R(),lit=r>.83&&(k+i)%2===0
      ink(x+i,horizon-k,k>height?'|':lit?pick('+*=:o',R()):pick('|#X%M@',r),lit?('#ffbd82'):(layer?'#456288':'#747da2'),lit?.95:(i===0?.94:.3+r*.5))
     }
    }
    x+=w+Math.round(R()*2)
   }
  }
  let tower=Math.round(n*(mobile?.874:.884))
  for(let y=1;y<=34;y++){
   let w=y>26?0:y>24?2:Math.round(5-y/12)
   for(let i=-w;i<=w;i++)ink(tower+i,horizon-y,w===0?'|':i===-w?'/':i===w?'|':pick('||X##=',R()),i===-w||y===34?('#ffb179'):'#728cba',i===-w?.93:.46+R()*.5)
  }
  for(let x=0;x<n;x++){
   let lit=R()>.63
   ink(x,horizon,lit?'=':'-',lit?rgb(gold):rgb(sky),.72+R()*.28)
  }
  // The island and stepped granite fort.
  material="land"
  for(let i=-47;i<=47;i++){
   const b=Math.abs(i),height=Math.round((1-b/48)*(6+R()*2))
   for(let j=-height;j<3;j++){
    let r=R()
    ink(sx+i,horizon+j,j===2?'=':pick(':.+*#@%',r),j===-height&&r>.53?rgb(gold):'#6387a3',j===2?.67:r*.74+.16)
   }
  }
  // Engraved copper highlights, with a separate flame and crown.
  material="copper"
  statue.forEach((line,j)=>{
   for(let i=0;i<line.length;i++){
    let ch=line[i],x=sx+i-17,y=horizon-statue.length+j-3
    if(ch===' '){if(j>=15&&i>line.search(/\S/)&&i<line.trimEnd().length)ink(x,y,' ',bg,1);continue}
    let fire=j<4,stone=j>=38,r=R(),edge=i===line.length-1||line[i+1]===' ',shade=clamp((i-10)/16)
    let color=stone?mix([65,92,126],[245,172,113],shade*.94):mix([47,112,140],[151,247,210],shade+.1)
    let high=edge||ch==='='||ch==='/'||j<17
    let bright=high?.99:(ch==='@'?.88:ch==='%'?.66:.4)+r*.15
    material=fire?'fire':stone?'stone':'copper'
    ink(x,y,ch,fire?('#ffcb74'):rgb(color),bright)
   }
  })
  release()
 }
 function frame(time){
  changed=false
  const t=time/1000,waterY=horizon*dy
  const [sunX,sunY]=pointer||[W*(mobile?.69:.795),waterY-dy*12]
  const altitude=waterY-sunY
  const daylight=wave(-H*.16,H*.13,altitude)
  const warmth=wave(.48*H,0,Math.abs(altitude))
  const air=wave(-H*.2,0,altitude)
  const spread=Math.max(radius*3.6,W*.095)
  const disk2=radius*radius
  const sunCol=Math.min(n-1,Math.max(0,Math.floor(sunX/dx)))
  const transmission=.35+.65*wave(-radius,radius,seaStart[sunCol]*dy-sunY)
  const ship=Math.round(n-across(t,n*.019,.65,n,35))
  const keel=horizon+Math.max(7,Math.round((m-horizon)*.38))
  ctx.globalAlpha=1;ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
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
  // Each location resolves to one glyph. Foreground geometry eclipses the sun.
  for(let y=0;y<m;y++){
   const py=(y+.5)*dy,a=horizon-y,distY=py-sunY
   const airBand=wave(29,0,a),hue=wave(35,9,a),dawn=wave(16,0,a)
   const fade=wave(.96,.12,-a/(m-horizon))
   for(let x=0;x<n;x++){
    const px=(x+.5)*dx,i=x+n*y,distX=px-sunX
    const d2=distX*distX+distY*distY
    const halo=exp(-d2/(spread*spread))
    const cell=cells[i]
    if(cell){
     const side=distX>0?-1:1
     const edge=cells[i+side]?.material!==cell.material
     const lit=cell.material==='fire'||cell.color==='#ffbd82'
     const rim=edge&&cell.material!=='fire'&&Math.abs(distX)<W*.38
     const tilt=clamp(.5-distX/W)
     let value=lit?cell.opacity:cell.opacity*(.62+.3*daylight+.24*tilt+.45*halo)
     const color=rim&&halo>.12?'#ffcc94':cell.color
     draw(px,py,cell.ch,color,value+(rim?.26*air:0))
     continue
    }
    if(y<horizon){
     if(birds.has(i)){draw(px,py,birds.get(i),halo>.7?'#744734':'#ffe0ac',.94);continue}
     const {mask,cloud,r,star}=clouds[i]
     if(d2<disk2){
      draw(px,py,pick('%%#@M',r),warmth>.6?'#ffe2a1':'#ffefc6',.98)
      continue
     }
     // The direct light, diffuse cloud highlights and horizon have different falloffs.
     const diffuse=air*exp(-d2/(spread*spread*4))
     const energy=mask*(cloud*(.27+.34*daylight)+airBand*(.31+.44*air)+wave(52,22,a)*.06)
       +halo*.48+diffuse*(.17+cloud*.72)+.35*exp(-d2/(disk2*2.6))
     const val=energy+.25*(r-.5)
     if(val>.105&&(mask>.09||diffuse>.13||halo>.03)){
      const k=clamp(.45*hue*air+.18*cloud+.48*dawn*warmth+.48*diffuse+.25*halo)
      draw(px,py,pick('..::--=++**x#%@@',val*.79),palette[Math.floor(k*64)],energy+.09)
     }else if(star)draw(px,py,star,'#aac4ed',.55+.28*Math.sin(t*1.4+x))
     continue
    }
    const u=x-ship,v=y-keel
    if(v>=-3&&v<=0&&u>=0&&u<11){
     const ch=vessel[v+3][u]
     if(ch&&ch!==' '){
      const c=v===0?'#84a7bd':ch===':'?'#ffcc93':'#b3c8d6'
      draw(px,py,ch,c,.66+.21*daylight+.18*halo)
      continue
     }
    }
    if(fade<.01)continue
    const q=noise2(x*.15+t*.43,y*4,7),rip=noise2(x*.35-t*.52,y*5,19)
    const trail=u>7&&u<43?wave(43,7,u)*exp(-((v-.06*(u-7))**2)/1.4):0
    const reflection=v>0&&v<5&&u>0&&u<11?wave(5,0,v):0
    const waveX=distX/dx+8*(q-.5)
    const path=exp(-(waveX*waveX)/(44-a*9+Math.max(0,altitude)/dy*1.6))*transmission*air
    const shade=1-.74*exp(-((x-sx)**2)/(400-a*16))
    const water=(.66*q+.34*rip)*fade*shade*(.65+.32*daylight)
    const k=water+(.43+.57*rip)*(path*.58*fade+halo*.35+reflection*.28+trail*.52)
    if(k<.19)continue
    const color=trail>.24?'#95b9d2':path>.28||halo>.45||reflection>.5?path>.76?'#ffe0ac':'#ffac72':q>.74&&a>-7&&air>.5?'#eba579':'#699ad0'
    draw(px,py,pick(' ..:--=~++#%@',k),color,k*1.17)
   }
  }
  ctx.globalAlpha=1
 }
 return {build,frame,get changed(){return changed}}
}
