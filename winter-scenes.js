// Keep head dimensions stable across costumes and give the legs a longer stride.
function fitActors(){
 for(const id of ['n0','n1','n3',...Array.from({length:16},(_,i)=>'w'+i)]){
  const src=art[id],dst=document.createElement('canvas'),h=src.height,w=src.width
  const head=Math.round(h*.31),hip=Math.round(h*.60)
  dst.width=w;dst.height=Math.round(h*(id==='n3'?1.23:1.15))
  let ctx=dst.getContext('2d'),belt=Math.round(h*.64)
  ctx.drawImage(src,0,0,w,head,0,0,w,head)
  ctx.drawImage(src,0,head,w,hip-head,0,head,w,belt-head)
  ctx.drawImage(src,0,hip,w,h-hip,0,belt,w,dst.height-belt)
  art[id]=dst
 }
}
// Dialogue always uses the front view, including when Kit is facing away.
function outfitRow(){
 const gear=(got.jacket?1:0)+(got.mitt?2:0)+(got.helmet?4:0)
 return s===4?11:s===3?4+gear:s===2?3:s===0&&got.coat?1:0
}
function drawKitPortrait(x,y,size){
 const row=outfitRow()
 const frame=art['w'+row*4]
 const side=row===1?116:row>=8?118:106
 g.save()
 const backdrop=g.createLinearGradient(x,y,x+size,y+size)
 backdrop.addColorStop(0,'#101d35')
 backdrop.addColorStop(1,'#476383')
 g.fillStyle=backdrop
 g.fillRect(x,y,size,size)
 g.imageSmoothingEnabled=false
 const pad=Math.round(size*.04)
 g.drawImage(frame,Math.floor((frame.width-side)/2),0,side,side*(size-pad)/size,x,y+pad,size,size-pad)
 g.restore()
}
function sitOnSofa(){
 g.save()
 g.fillStyle='#160f20a8'
 for(const [x,y,w,h] of [[679,360,40,9],[600,428,26,6],[643,435,28,6]]){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);g.fill()
 }
 g.imageSmoothingEnabled=false
 pic('sit',573,197,157,240)
 // The near armrest is in front of the seated figure.
 g.beginPath();g.moveTo(704,467);g.lineTo(704,348);g.lineTo(709,335)
 g.lineTo(717,330);g.lineTo(760,327);g.lineTo(760,467);g.closePath();g.clip()
 pic('r3',0,0,W,H);g.restore()
}
function climbSteps(elapsed){
 const src=art.w6,u=clamp(elapsed/3.6),phase=8*Math.PI*u
 const h=274-23*u,w=src.width*h/src.height
 const y=553-169*u,x=470+2*Math.sin(phase)
 g.save();g.translate(x,y)
 g.fillStyle='#080e2080';g.beginPath();g.ellipse(0,0,w*.35,8,0,0,2*Math.PI);g.fill()
 const split=Math.round(src.height*.72),lower=(src.height-split)*h/src.height
 for(const side of [-1,1]){
  let lift=12*Math.max(0,side*Math.sin(phase))
  g.drawImage(src,side<0?0:src.width/2,split,src.width/2,src.height-split,side<0?-w/2:0,-lower,w/2,lower-lift)
 }
 g.drawImage(src,0,0,src.width,split,-w/2,-h, w,h-lower+1)
 g.restore()
}
// Two scenery layers keep the foreground walker in front of the equipment.
function checkpoint(scene,open){
 const id=open?'gateOpen':'gateClosed'
 if(scene.textures.exists(id))return
 const layer=scene.textures.createCanvas(id,W,H),g=layer.context
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 for(const x of [324,574,774]){
  g.fillStyle='#0e203b77';g.beginPath();g.ellipse(x+33,356,44,8,0,0,Math.PI*2);g.fill()
  for(let j=0;j<10;j++)rect(x+8-j,268+j,50+j*2,1,j===0?'#d7eafe':'#7893b3')
  rect(x,283,66,74,'#192d45')
  rect(x+3,286,60,67,'#57718b')
  for(let i=0;i<7;i++)rect(x+5+i*7,290,7,60,['#334966','#5a7790','#7996aa','#9bb3c2','#819cad','#64829a','#506882'][i])
  rect(x-2,278,70,19,'#193247')
  rect(x,280,66,4,'#c7d9de')
  rect(x+12,287,26,5,open?'#70fecb':'#fdb764')
  rect(x+4,344,58,5,'#40556b')
  rect(x+4,297,58,4,'#102d4966')
  for(let i=0;i<56;i++){
   const light=Math.round(70+98*Math.exp(-((i-24)**2)/180)+12*Math.cos(i*.8))
   rect(x+5+i,302,1,42,'rgb('+light+','+(light+23)+','+(light+45)+')')
  }
  for(const a of [7,55])for(const b of [305,339]){
   rect(x+a,b,3,3,'#33455c');rect(x+a,b,2,1,'#c9dded')
  }
  for(let j=0;j<4;j++)rect(x+20,330+j*3,25,1,'#293c54')
  rect(x+3,351,60,2,'#90a9cc')
  g.save();g.translate(x+60,305)
  if(x===324&&open)g.rotate(-1.5)
  rect(0,-2,x===324?58:136,9,'#23384a')
  rect(0,-1,x===324?58:136,4,'#aebfce')
  g.restore()
 }
 machine(428,356,.76,open,g,rect)
 for(let x of [459,558])for(let i=0;i<3;i++)rect(x,366+14*i,3,8,'#f3d99699')
 layer.refresh()
}

// Fixed seeds keep the banks and powder stable when the frame rate varies.
function flakeRand(i){let u=Math.sin(i*37.31+5)*17341;return u-Math.floor(u)}
function drift(left,width,base,height,seed,breakup=0){
 const bands=[.09,.37,.69,.92],palette=['#eef6ff','#c1d8fc','#95b8ef','#6e98d7','#4b6da6']
 for(let j=0;j<width;j+=3){
  let x=left+j,u=j/width,r=flakeRand(j+seed),edge=Math.sin(Math.PI*u)**.65
  let foot=base+edge*(5*Math.sin(u*17)+3*Math.sin(u*46)+r*4)
  let h=edge*(height*(.94+.06*Math.sin(u*13+seed)) + 6*Math.sin(j*.08)+3*Math.cos(j*.17)+r*4)
  h*=1-breakup*(.88+.08*Math.sin(u*19+seed))
  if(h<2)continue
  let top=foot-h
  // Overlap adjacent strips slightly to avoid translucent seams at reduced scale.
  let start=top
  for(let k=0;k<5;k++){
   let end=k===4?foot:top+h*bands[k]+Math.sin(j*.06+k+1)*h*.043
   g.fillStyle=palette[k]
   g.fillRect(x,start,5,Math.max(1,end-start+1))
   start=end
  }
  if(r>.56)rect(x,top+h*r*.76,3+r*5,2,'#e1efff99')
  if(u>.63)rect(x,top,3,Math.ceil(h*.17),'#ffe3bd66')
 }
}
function powder(cx,cy,age,amount,dir,seed){
 for(let i=0;i<amount;i++){
  let a=age-flakeRand(i+seed)*.39
  if(a<0||a>1.45)continue
  let vx=(flakeRand(i+78)-.3)*dir*440,vy=90+flakeRand(i+24)*430
  let x=cx+a*vx,y=cy-a*vy+423*a*a
  if(y>502)continue
  let size=2+flakeRand(i+7)**3*13
  g.globalAlpha=clamp(1.5-a*1.35)
  rect(x,y,size,size*.78,i%3?'#c3dfff':'#fff')
  if(size>6)rect(x+2,y-2,size*.65,3,'#f6fcff')
 }
 g.globalAlpha=1
}
function forester(x,y,w,travel,lights){
 const z=w/406
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(z,z)
 for(let i=0;i<5;i++){
  g.fillStyle='#0617302e';g.beginPath();g.ellipse(202,167,213-i*10,14-i*2,0,0,Math.PI*2);g.fill()
 }
 pic('f6',0,0,406,175)
 // Rotate only the rims, leaving the tyres and wheel arches intact.
 for(let [cx,cy] of [[145,140],[343,138]]){
  g.save();g.translate(cx,cy);g.beginPath();g.arc(0,0,21,0,Math.PI*2);g.clip()
  g.rotate(-travel/(34*z));pic('f6',-cx,-cy,406,175);g.restore()
 }
 if(lights){
  let light=g.createRadialGradient(77,98,3,77,98,115)
  light.addColorStop(0,'#fff8bcaa');light.addColorStop(1,'#ffb96000')
  g.fillStyle=light;g.fillRect(-40,-20,230,235)
  rect(63,94,23,9,'#fffbd1')
 }
 g.restore()
}
function snowEscape(sec){
 const age=sec-6,run=Math.max(0,age),travel=175*run+139*run*run
 const rev=sec>3.9&&age<0,shake=rev?Math.sin(sec*43)*2:0
 const x=281-travel+shake,y=303+Math.sin(run*9)*Math.exp(-run)*8+shake*.45
 pic('o0',0,0,W,H)
 g.save()
 // Stage the car on the road in front of the lodge, below the entrance.
 g.translate(480,493);g.scale(.49,.49);g.translate(-480,-490)
 drift(113,720,463,111,12)
 if(sec<3.6)man(907-87*sec,479,1,-1,true,181)
 if(sec<3.1)sprite('n1',101+115*sec,472-Math.abs(Math.sin(sec*9))*5,178,true)
 forester(x,y,424,travel+Math.max(0,sec-4)*255,sec>3.8)
 // Packed snow on the hood and roof slides backwards as the car pulls away.
 if(age<.65){
  const shed=clamp(run/.65)
  g.save();g.translate(Math.round(x+run*78),Math.round(y+run*run*250))
  drift(135,269,14,34,2,shed)
  drift(21,131,82,27,6,shed)
  g.restore()
 }
 let broken=clamp(run*2.7)
 drift(510,301,482,139,8,broken*.64)
 drift(166,330,490,132,5,broken)
 drift(330,414,500,67,3,broken*.74)
 if(rev)powder(639,451,(sec-4)%.62,55,.33,1)
 powder(346,438,age,285,-1,2)
 powder(578,351,age-.1,180,1,7)
 for(let k=0;k<6;k++)powder(637-78*k,457,age-k*.27,85,1,5+k)
 g.restore()
 snow(155,32)
 if(sec<2.6)bubble('Вон он. Дверь торчит.',480,90)
}
