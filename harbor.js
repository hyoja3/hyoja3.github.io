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
export function harbor(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),still=document.createElement('canvas'),pen=still.getContext('2d')
 let W,H,dpr,dx,dy,n,m,horizon,sx,sunX,light,bg,cells,stars,mobile,trail=[]
 const pos=e=>{const rect=canvas.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top,time:performance.now()}}
 canvas.addEventListener('pointermove',e=>{trail.push(pos(e));if(trail.length>18)trail.shift()})
 canvas.addEventListener('pointerdown',e=>trail.push({...pos(e),tap:true}))
 function build(){
  W=canvas.clientWidth;H=canvas.clientHeight;mobile=W<=700
  dpr=Math.min(2,devicePixelRatio||1)
  light=document.documentElement.classList.contains('light')
  bg=light?'#f6f5f1':'#080f19'
  const tall=W/H<1.23
  const size=mobile?Math.min(W*.83,H*.363):Math.min(H*.54,W*.405,660)
  dy=size/statue.length;dx=dy*.606
  n=Math.ceil(W/dx);m=Math.ceil(H/dy)
  horizon=Math.round((mobile?.803:tall?.746:.722)*m)
  sx=Math.round(n*(mobile?.46:.667))
  sunX=Math.floor(n*(mobile?.69:.795))
  const sunY=horizon-(mobile?11:12),radius=Math.min((sunX-sx)*.34,6.7)
  for(let c of [ctx,pen]){
   c.canvas.width=Math.ceil(W*dpr);c.canvas.height=Math.ceil(H*dpr)
   c.setTransform(dpr,0,0,dpr,0,0)
   c.font='bold '+(dy*1.05)+'px "Courier New",monospace'
   c.textBaseline='middle';c.textAlign='center'
  }
  pen.fillStyle=bg;pen.fillRect(0,0,W,H)
  cells=Array(n*m);stars=[]
  const R=rng(3)
  const ink=(x,y,ch,color,opacity=1)=>{if(x>=0&&x<n&&y>=0&&y<m)cells[x+n*y]=ch?{ch,color,opacity:clamp(opacity)}:null}
  const sky=light?[68,105,143]:[105,154,212],rose=light?[180,78,67]:[245,142,129],gold=light?[203,91,29]:[255,191,120]
  // Layered dawn clouds. Thin out the field around the lettering.
  for(let y=0;y<horizon;y++)for(let x=0;x<n;x++){
   let u=x/n,v=y/m,a=horizon-y,dist=Math.hypot((x-sunX)*dx/dy,y-sunY)
   let mask=mobile?wave(44,18,a):Math.max(wave(.43,.69,u),wave(13,0,a),.08)
   let noise=fbm(x*.022,y*.157+1.7,5,27),wisp=fbm(x*.014+6,y*.36,4,8)
   let cloud=wave(.41,.77,noise*.75+wisp*.25)*wave(58,14,a)
   let glow=exp(-dist*dist/620)
   let bright=mask*(.55*cloud+wave(29,0,a)*.88+glow*.39+wave(52,22,a)*.07)
   let r=R(),val=bright+.25*(r-.5)
   let color=mix(mix(sky,rose,wave(35,9,a)+cloud*.4),gold,wave(16,0,a)+glow*.69)
   if(dist<radius){
    ink(x,y,pick('%%#@M',r),light?'#d76c28':'#ffe2a1',.99)
   }else if(val>.105&&mask>.09){
    ink(x,y,pick('..::--=++**x#%@@',val*.79),rgb(color),clamp(.1+bright*1.04)*(light?.86:1))
   }else if(r>.994&&v>.095&&(!mobile||v>.4||u>.83)&&!(u<.52&&v>.21&&v<.59)){
    let ch=r>.9991?'+':r>.998?'*':'.'
    ink(x,y,ch,light?'#264c70':'#aac4ed',R()*.52+.22)
    stars.push([x,y,ch])
   }
  }
  // Two layers of towers, with a tapered One World Trade Center.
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
      ink(x+i,horizon-k,k>height?'|':lit?pick('+*=:o',R()):pick('|#X%M@',r),lit?(light?'#c77544':'#ffbd82'):(light?'#304464':layer?'#456288':'#747da2'),lit?.95:(i===0?.94:.3+r*.5))
     }
    }
    x+=w+Math.round(R()*2)
   }
  }
  let tower=Math.round(n*(mobile?.874:.884))
  for(let y=1;y<=34;y++){
   let w=y>26?0:y>24?2:Math.round(5-y/12)
   for(let i=-w;i<=w;i++)ink(tower+i,horizon-y,w===0?'|':i===-w?'/':i===w?'|':pick('||X##=',R()),i===-w||y===34?(light?'#be5420':'#ffb179'):light?'#264867':'#728cba',i===-w?.93:.46+R()*.5)
  }
  for(let x=0;x<n;x++){
   let lit=R()>.63
   ink(x,horizon,lit?'=':'-',lit?rgb(gold):rgb(sky),.72+R()*.28)
  }
  // The island and stepped granite fort.
  for(let i=-47;i<=47;i++){
   const b=Math.abs(i),height=Math.round((1-b/48)*(6+R()*2))
   for(let j=-height;j<3;j++){
    let r=R()
    ink(sx+i,horizon+j,j===2?'=':pick(':.+*#@%',r),j===-height&&r>.53?rgb(gold):light?'#21405c':'#6387a3',j===2?.67:r*.74+.16)
   }
  }
  // Engraved copper highlights, with a separate flame and crown.
  statue.forEach((line,j)=>{
   for(let i=0;i<line.length;i++){
    let ch=line[i],x=sx+i-17,y=horizon-statue.length+j-3
    if(ch===' ')continue
    let fire=j<4,stone=j>=38,r=R(),edge=i===line.length-1||line[i+1]===' ',shade=clamp((i-10)/16)
    let color=stone?mix([65,92,126],[245,172,113],shade*.94):mix([47,112,140],[151,247,210],shade+.1)
    if(light)color=stone?mix([42,55,85],[139,78,58],shade):mix([15,52,73],[17,117,117],shade)
    let high=edge||ch==='='||ch==='/'||j<17
    let bright=high?.99:(ch==='@'?.88:ch==='%'?.66:.4)+r*.15
    ink(x,y,ch,fire?(light?'#cf4b16':'#ffcb74'):rgb(color),bright)
   }
  })
  cells.forEach(({ch,color,opacity},i)=>{pen.globalAlpha=opacity;pen.fillStyle=color;pen.fillText(ch,(i%n+.5)*dx,(Math.floor(i/n)+.5)*dy)})
  pen.globalAlpha=1
 }
 function frame(time,animate){
  ctx.drawImage(still,0,0,W,H)
  const put=(x,y,ch,c,alpha=1)=>{ctx.globalAlpha=clamp(alpha);ctx.fillStyle=c;ctx.fillText(ch,(x+.5)*dx,(y+.5)*dy)}
  const sea=light?'#385e80':'#699ad0',warm=light?'#bd5326':'#ffad72',white=light?'#194261':'#ffe0ac'
  const t=time/1000
  for(let [x,y,ch] of stars)put(x,y,ch,white,.35*Math.sin(t*1.4+x))
  let boat=n-across(t,n*.023,.65,n,35),by=horizon+Math.max(7,Math.round((m-horizon)*.39))
  for(let y=horizon+1;y<m;y++){
   const a=y-horizon,v=a/(m-horizon),fade=wave(.95,.12,v)
   if(fade<.02)continue
   for(let x=0;x<n;x++){
    if(cells[x+n*y])continue
    let q=noise2(x*.15+t*.43,y*4,7),rip=noise2(x*.35-t*.52,y*5,19)
    let path=exp(-((x-sunX+8*(q-.5))**2)/(62+a*8))
    let shadow=exp(-((x-sx)**2)/(400+a*16))
    let b=(.66*q+.34*rip)*fade*(1-.74*shadow)
    let k=b*(1+path*.58)
    if(k<.2)continue
    put(x,y,pick(' ..:--=~++#%@',k),path>.3?path>.8?white:warm:q>.74&&a<7?warm:sea,k*1.17)
   }
  }
  for(let k=0;k<25;k++)put(boat+9+k,by+Math.round(k*.055),'~',sea,(1-k/25)*.8)
  const ferry=['      |','    _[#]__','  _|=o=o=o|__',' /===========/','  \\#########/']
  ferry.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(s[i]!==' ')put(boat+i-4,by+j-4,s[i],j===1||j===4?warm:white,.93)})
  for(let i=0;i<4;i++){
   let bx=((t*2.6+n*.521+i*5)%(n+65))-1, yy=horizon-31+i*1.7+Math.sin(t*.6+i)*1.6
   if(mobile)yy+=5
   if(!mobile&&bx<n*.51)yy-=m*.25
   const wing=Math.sin(t*3+i)>.1
   put(bx,yy,wing?'\\':'~',white,.94);put(bx+1,yy,'_',white,.94);put(bx+2,yy,wing?'/':'~',white,.94)
  }
  // Local repulsion leaves the rest of the raster untouched.
  let now=performance.now()
  trail=trail.filter(p=>now-p.time<680)
  if(animate&&trail.length){
   const seen=new Set()
   for(const point of trail.slice().reverse()){
    let r=point.tap?100:64,life=(1-(now-point.time)/680)**2
    for(let j=Math.floor((point.y-r)/dy);j<(point.y+r)/dy;j++)for(let i=Math.floor((point.x-r)/dx);i<(point.x+r)/dx;i++){
     let index=j*n+i
     if(seen.has(index))continue
     let xx=(i+.5)*dx-point.x,yy=(j+.5)*dy-point.y,d=Math.hypot(xx,yy)+.1
     if(d>=r)continue
     seen.add(index)
     const cell=cells[index],power=life*(1-d/r),shift=power*r*.56
     if(!cell&&index%5!==0)continue
     if(cell){ctx.globalAlpha=clamp(power*4);ctx.fillStyle=bg;ctx.fillRect(i*dx,j*dy,dx+.4,dy+.4)}
     put(i+xx/d*shift/dx,j+yy/d*shift/dy,cell?.ch||'+',power>.4?white:warm,Math.min(1,power*3))
    }
   }
  }
  ctx.globalAlpha=1
 }
 return {build,frame}
}
