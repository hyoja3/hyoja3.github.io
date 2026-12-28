// Two views of the same cup. Each ring is projected into the camera's image plane.
const tau=Math.PI*2, {sin,cos}=Math
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const noise=i=>{const v=sin(i*17.41+1.34)*43758.5453;return v-Math.floor(v)}
function gradient(g,x,y,X,Y,colors){
 const fill=g.createLinearGradient(x,y,X,Y)
 colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c))
 return fill
}
function oval(g,x,y,a,b,fill,stroke,w=1){
 g.beginPath();g.ellipse(x,y,a,b,0,0,tau)
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
}
function cup(g,graphics,t,dark,scan){
 const ink=graphics?(dark?'#80e5df':'#006578'):(dark?'#ffb583':'#aa4512')
 const bg=dark?'#080f19':'#e9f6ff'
 const tilt=.34+.085*sin(t),turn=.64*sin(t+.6),cx=148
 const top=99,bottom=267-12*sin(t),height=bottom-top
 const radius=u=>105-6*u-14*u**9
 const ring=(u,v)=>[cx+radius(u)*cos(v),top+height*u+tilt*radius(u)*sin(v)]
 const handle=(u,v)=>{
  const a=(u-.5)*Math.PI, r=64+14*cos(v)
  const x=91+r*cos(a),z=14*sin(v)
  return [cx+x*cos(turn)-z*sin(turn),top+height*.48+r*.86*sin(a)+tilt*(x*sin(turn)+z*cos(turn))]
 }
 function curve(fn,a,b,n,stroke,w){
  g.beginPath()
  for(let i=0;i<=n;i++)g.lineTo(...fn(a+(b-a)*i/n))
  g.strokeStyle=stroke;g.lineWidth=w;g.stroke()
 }
 function glazed(){
  const paint=graphics?['#367982','#8ae9e2','#68d1cd','#45b1b6','#318e9b','#1f6278','#14435b','#3a8292']:
   ['#b9522b','#ffbf84','#ffa467','#ef8148','#d96634','#b44926','#823321','#c26039']
  const rim=graphics?'#c3fff9':'#ffdfac'
  g.lineCap='round'
  const loop=u=>handle(u,Math.PI/2)
  curve(loop,0,1,50,gradient(g,245,top,280,bottom,[paint[5],paint[1],paint[4],paint[6],paint[3]]),28)
  curve(loop,.08,.88,40,gradient(g,255,top,289,bottom,[rim,'#ffffff50','#ffffff00']),4)
  g.beginPath()
  for(let i=0;i<=40;i++)g.lineTo(...ring(i/40,Math.PI))
  for(let i=0;i<=64;i++)g.lineTo(...ring(1,Math.PI*(1-i/64)))
  for(let i=40;i>=0;i--)g.lineTo(...ring(i/40,0))
  g.closePath()
  g.fillStyle=gradient(g,43,0,253,0,paint);g.fill()
  g.save();g.clip()
  g.fillStyle=gradient(g,0,top,0,bottom+tilt*85,['#fff8ce30','#fff7ce00','#17092500','#14092215','#13061a99'])
  g.fillRect(30,top,240,240)
  const shine=79+14*sin(t+1)
  g.fillStyle=gradient(g,shine-12,0,shine+12,0,['#fff0','#fff6','#fff0'])
  g.fillRect(shine-12,top,24,110)
  curve(u=>ring(u,2.5+.15*sin(t)),.12,.51,18,'#fffa',4)
  curve(v=>ring(.935,v),0,Math.PI,70,'#fff5',3)
  curve(v=>ring(.96,v),0,Math.PI,70,'#120a212f',4)
  g.restore()
  oval(g,cx,top,105,105*tilt,gradient(g,43,0,253,0,[paint[5],rim,paint[2]]),rim,3)
  oval(g,cx,top,96,96*tilt,gradient(g,48,0,246,0,['#722e17','#431814','#be642c']))
  g.save();g.translate(cx,top+3);g.scale(1,tilt);g.rotate(turn)
  oval(g,0,0,93,85,gradient(g,0,-85,0,85,['#562312','#b76129','#e9a65c']),'#efb574',3)
  for(let i=0;i<3;i++){
   const r=1-i*.24
   g.save();g.translate(0,-i*9);g.scale(r,r);g.beginPath()
   g.moveTo(0,66);g.bezierCurveTo(-126,-10,-48,-79,0,-33)
   g.bezierCurveTo(48,-79,126,-10,0,66)
   g.fillStyle=i===1?'#d78b4a':'#fff0c8';g.fill();g.restore()
  }
  g.restore()
 }
 function data(){
  g.lineWidth=1.6;g.strokeStyle=ink;g.fillStyle=ink
  function mesh(fn,m,n){
   for(let j=0;j<=m;j++)curve(v=>fn(j/m,v),0,1,52,ink,1.6)
   for(let i=0;i<n;i++)curve(u=>fn(u,i/n),0,1,32,ink,1.6)
  }
  function points(fn,m,n){
   for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
    const seed=j*n+i,[x,y]=fn(j/m,i/n),a=noise(seed)
    const jitter=1.8+9*(1-ease(Math.abs(x-scan)/24))
    g.globalAlpha=.54+.46*a
    g.fillText(a>.86?'+':a>.62?'o':'.',x+jitter*(noise(seed+354)-.5),y+jitter*(noise(seed+57)-.5))
   }
   g.globalAlpha=1
  }
  const draw=graphics?mesh:points
  draw((u,v)=>handle(u,v*tau),graphics?12:24,graphics?6:10)
  // Hidden lines behind the bowl are removed before projecting its front.
  g.beginPath();g.moveTo(cx-105,top)
  for(let i=0;i<=25;i++)g.lineTo(...ring(i/25,0))
  for(let i=0;i<=32;i++)g.lineTo(...ring(1,i*Math.PI/32))
  g.closePath();g.fillStyle=bg;g.fill();g.fillStyle=ink
  draw((u,v)=>ring(u,Math.PI*v),graphics?10:22,graphics?16:39)
  if(graphics){
   oval(g,cx,top,105,105*tilt,null,ink,2)
   oval(g,cx,top,96,96*tilt,null,ink,1.4)
   for(let i=0;i<24;i++)curve(u=>[cx+(96+9*u)*cos(i*tau/24),top+tilt*(96+9*u)*sin(i*tau/24)],0,1,1,ink,1.2)
  }else points((u,v)=>[cx+(97+8*u)*cos(v*tau),top+tilt*(97+8*u)*sin(v*tau)],2,75)
 }
 g.font='bold 13px monospace';g.textAlign='center';g.textBaseline='middle'
 // Sweep left to right in both scenes.
 const split=scan
 for(let i=0;i<2;i++){
  g.save();g.beginPath();g.rect(i?split:0,0,i?360-split:split,360);g.clip()
  if(Boolean(i)===graphics)data();else glazed()
  g.restore()
 }
 if(!graphics){
  g.strokeStyle=ink;g.lineWidth=3;g.globalAlpha=.7
  for(const x of [22,338])for(const y of [35,325]){
   g.beginPath();g.moveTo(x+(x<180?24:-24),y);g.lineTo(x,y);g.lineTo(x,y+(y<180?24:-24));g.stroke()
  }
  g.globalAlpha=1
 }
 if(scan>12&&scan<348){
  g.globalAlpha=ease((scan-12)/32)*ease((348-scan)/32)
  g.fillStyle=gradient(g,scan-18,0,scan+4,0,[ink+'00',ink+'40',ink+'99'])
  g.fillRect(scan-18,41,22,278)
  g.fillStyle=dark?'#fff6dc':ink;g.fillRect(scan-1.5,41,3,278);g.globalAlpha=1
 }
}

// Generate a small landscape at several spatial scales. At each step, refine
// the same sample so the composition stays stable as detail emerges.
const scales=[]
function landscape(){
 const art=document.createElement('canvas')
 art.width=art.height=360
 const g=art.getContext('2d')
 g.fillStyle=gradient(g,0,0,0,212,['#283863','#885f8d','#fb8c74','#ffd18c'])
 g.fillRect(0,0,360,215)
 for(let i=0;i<52;i++){
  g.fillStyle='#ffeac5';g.fillRect(noise(i)*360,noise(i+97)*120,i%4?2:4,2)
 }
 oval(g,199,122,56,56,'#ffecaa')
 for(let i=0;i<14;i++){
  g.fillStyle=i%2?'#ffc68b':'#ff937b'
  g.fillRect(noise(i+60)*330-35,70+noise(i+5)*76,12+noise(i+8)*95,2+i%4)
 }
 function ridge(heights,col){
  g.fillStyle=col;g.beginPath();g.moveTo(0,215)
  for(let x=0;x<360;x++){
   const p=x/360*(heights.length-1),i=Math.floor(p)
   g.lineTo(x,heights[i]+(heights[i+1]-heights[i])*(p-i)+noise(x)*3+sin(x*.27)*1.7)
  }
  g.lineTo(360,215);g.fill()
 }
 ridge([148,138,102,144,124,166,151,162,115,134,109,157],'#b76066')
 ridge([100,123,151,131,176,158,183,159,145,162,116],'#654461')
 ridge([119,150,161,187,195,211,190,172,147],'#312f50')
 g.fillStyle=gradient(g,0,210,0,360,['#ffa072','#b26670','#524168','#162442'])
 g.fillRect(0,210,360,150)
 for(let i=0;i<160;i++){
  const h=noise(i+41)*140
  g.fillStyle=i%3?'#262a5144':'#ffd2a655'
  g.fillRect(noise(i)*360,210+h,noise(i+10)*68,1+i%3)
  if(i%3===0){
   g.fillStyle=i%2?'#ffe496':'#ffac68'
   g.fillRect(186+(noise(i+83)-.5)*(28+.62*h),210+h,8+noise(i+2)*25,3)
  }
 }
 g.fillStyle='#101d34'
 for(let i=0;i<40;i++){
  const x=i<23?i*5:360-(i-23)*6,y=256+.0025*(x-180)**2
  const h=(.35+.75*noise(i+77))*Math.abs(x-180)
  g.fillRect(x-2,y-h,4,h+20)
  for(let j=1;j<10;j++){
   const b=y-h+j*h*.09,r=h*(.018+.013*j)
   g.beginPath();g.moveTo(x,b-h*.18);g.lineTo(x-r,b);g.lineTo(x+r,b);g.closePath();g.fill()
  }
  g.fillRect(x-5,y-8,12,160)
 }
 for(const n of [7,19,55,360]){
  const layer=document.createElement('canvas');layer.width=layer.height=n
  layer.getContext('2d').drawImage(art,0,0,n,n)
  scales.push(layer)
 }
}
function denoise(g,p,t,dark){
 if(!scales.length)landscape()
 g.save();g.beginPath();g.arc(180,180,150,0,tau);g.clip()
 const detail=p*3
 g.drawImage(scales[Math.floor(detail)],0,0,360,360)
 if(detail<3){
  g.globalAlpha=detail%1
  g.drawImage(scales[Math.ceil(detail)],0,0,360,360)
 }
 g.globalAlpha=(1-ease(p*1.25))*.99
 g.fillStyle=dark?'#080f19':'#e9f6ff';g.fillRect(0,0,360,360)
 const palette=dark?['#ffad77','#ffdaa6','#aba6e3','#ff796e','#6daccc']:['#923d21','#af631d','#412e82','#bd3844','#175374']
 g.font='bold 13px monospace';g.textAlign='center';g.textBaseline='middle'
 const step=Math.min(t,4)*4
 if(p<1)for(let y=32;y<335;y+=10)for(let x=32;x<335;x+=8){
  const i=x+367*y
  if((x-180)**2+(y-180)**2>150**2)continue
  const r=noise(i),s=noise(i+29)
  const a=1-ease((p-.06-.55*r)/.39)
  if(a<.01)continue
  // Offset glyph changes to avoid a full-frame flash.
  const n=noise(i+Math.floor(step+s)*379)
  g.globalAlpha=a*(.27+.73*s)
  g.fillStyle=palette[Math.floor(noise(i+7)*5)]
  g.fillText(':.x=*#%@+'[Math.floor(n*9)],x,y)
 }
 g.restore()
}
export function sketch(c,k,t,dark,still=false){
 if(c.width!==360)c.width=c.height=360
 const g=c.getContext('2d')
 g.clearRect(0,0,360,360)
 const clock=still?(k===2?2.85:2.48):t%7
 const phase=clock*tau/7
 // Briefly dissolve the finished example into the next capture, without
 // playing the transformation backwards.
 const progress=ease((clock-.72)/3.8)
 if(k===2)denoise(g,progress,clock,dark)
 else cup(g,k===1,phase,dark,progress*360)
 if(clock>6){
  const a=ease(clock-6)
  g.globalCompositeOperation='destination-out'
  g.fillStyle='rgba(0,0,0,'+a+')';g.fillRect(0,0,360,360)
  g.globalCompositeOperation='source-over'
  const next=resets[k]??=document.createElement('canvas')
  if(next.width!==360)next.width=next.height=360
  const ctx=next.getContext('2d')
  if(k===2)denoise(ctx,0,0,dark)
  else cup(ctx,k===1,phase,dark,0)
  g.globalCompositeOperation='lighter'
  g.globalAlpha=a;g.drawImage(next,0,0);g.globalAlpha=1
  g.globalCompositeOperation='source-over'
 }
}
const resets=[]
