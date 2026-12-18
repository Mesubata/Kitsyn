// Each chapter owns its display list, camera, input bindings and physics world.
let live, revision=0, game
const sceneIds=['Lodge','Homecoming','Checkpoint','Office','Yard','Evening']
function target(){return ['home','end','exit'].includes(mode)?'Menu':sceneIds[s]}
const walls=[
 [[0,0,960,205],[0,205,335,48],[0,253,311,63],[0,316,282,59],[0,375,254,68],[0,443,230,97],
 [762,205,198,45],[784,250,176,77],[807,327,153,79],[829,406,131,134],
 [441,303,195,92],[412,261,70,80],[610,261,72,80]],[],
 [[0,0,960,359],[0,359,166,43]],
 [[0,0,960,275],[0,275,166,45],[0,320,145,54],[0,374,119,68],[0,442,97,98],
  [820,275,140,75],[846,350,114,80],[884,430,76,110],[302,275,96,46],[626,275,99,46]],
 [[0,0,960,361],[0,361,140,89],[140,361,95,64],[235,361,81,41],[842,465,118,75]],[]]
// Rest pose uses the same face, tracksuit and shoes as the kick frame.
function restPose(src){
 const dst=document.createElement('canvas')
 dst.width=302;dst.height=471
 const c=dst.getContext('2d')
 function part(outline){
  c.save();c.beginPath()
  for(let [x,y] of outline)c.lineTo(x,y)
  c.closePath();c.clip();c.drawImage(src,0,0);c.restore()
 }
 const leg=[[86,211],[178,213],[166,290],[143,472],[65,472]]
 c.save();c.translate(302,0);c.scale(-1,1);part(leg);c.restore()
 part(leg)
 c.save();c.translate(151,221);c.rotate(.32);c.translate(-132,-221)
 c.save();c.translate(139,101);c.rotate(1.09);c.translate(-139,-101)
 part([[126,71],[253,66],[253,135],[126,135]])
 c.restore()
 part([[0,0],[132,0],[154,89],[152,142],[182,166],[178,235],[72,251],[0,211]])
 c.restore()
 return dst
}
function prepareLodge(){
 // Rebuild the sill and panelling with strips from the same timber wall.
 const room=document.createElement('canvas')
 room.width=960;room.height=540
 const ctx=room.getContext('2d')
 ctx.drawImage(art.r0,0,0,960,540)
 for(let x=473;x<627;x+=22)ctx.drawImage(room,448,130,22,78,x,130,22,78)
 for(let x of [477,600])ctx.drawImage(room,575,208,23,17,x,208,23,17)
 // Extend the unobstructed middle of the floor along the boards.
 for(let [x,w] of [[382,112],[602,112]]){
  ctx.save()
  ctx.translate(x+w,0);ctx.scale(-1,1)
  ctx.drawImage(room,493,356,110,155,0,356,w,155)
  const shade=ctx.createLinearGradient(x<500?0:w,0,x<500?w:0,0)
  shade.addColorStop(0,'#421e2600')
  shade.addColorStop(.55,'#421e2673')
  shade.addColorStop(1,'#321421aa')
  ctx.fillStyle=shade
  ctx.fillRect(0,356,w,155)
  ctx.restore()
 }
 art.r0=room
 // Sprite details expressed in a 200-unit local coordinate system.
 for(let id of ['n0','n1','n2']){
  let sprite=art[id],c=sprite.getContext('2d')
  c.save();c.scale(sprite.height/200,sprite.height/200)
  let bar=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  c.globalCompositeOperation='source-atop'
  bar(0,0,200,200,id==='n1'?'#39284340':'#321d2b24')
  if(id==='n1'){
   bar(47,25,11,4,'#352025');bar(50,27,9,3,'#211821')
   bar(47,32,8,2,'#763e36');bar(48,42,10,5,'#40211b')
   bar(47,42,8,1.8,'#1c1414');bar(55,43,4,2,'#1c1414')
  }else if(id==='n2'){
   bar(28,21,10,3,'#2c1919');bar(34,23,5,3,'#241215')
   bar(36,36,9,2,'#3b1a16')
  }else{
   bar(52,25,10,3,'#4e281e');bar(58,27,6,2,'#36191a')
   bar(60,43,10,2,'#7c2225')
  }
  c.restore()
 }
}
// World props use the local character scale. Desk and bed items have a
// separate surface height from the point the player approaches on foot.
const propSpec={
 coat:{h:88,angle:-23,aspect:.74},jacket:{h:96,angle:-16,aspect:.69},helmet:{h:44,angle:14,aspect:.83},
 mitt:{h:32,y:181,angle:-11},box:{h:49},board:{h:163,angle:-6,narrow:.72},
 tool:{h:28,angle:51},phone:{h:20,angle:12},mug:{h:27,x:439,y:155}
}
function placeProp(scene,k){
 const {h,x=items[k][1],y=items[k][2],angle=0,aspect=1,narrow=1}=propSpec[k]
 const key='prop-'+k,flat=['phone','tool','mitt','coat','jacket','helmet'].includes(k)
 if(!scene.textures.exists(key)){
  const image=art['i'+iconKeys.indexOf(k)],canvas=document.createElement('canvas')
  canvas.width=image.width;canvas.height=image.height
  const ctx=canvas.getContext('2d')
  ctx.drawImage(image,0,0)
  if(k==='mug')ctx.drawImage(art.logo,canvas.width*.10,canvas.height*.39,canvas.width*.51,canvas.height*.50)
  scene.textures.addCanvas(key,canvas)
  if(flat){
   const mask=canvas.cloneNode(),brush=mask.getContext('2d')
   brush.drawImage(canvas,0,0)
   brush.globalCompositeOperation='source-in';brush.fillStyle='#241529'
   brush.fillRect(0,0,mask.width,mask.height)
   scene.textures.addCanvas(key+'-shade',mask)
  }
 }
 const sprite=scene.add.image(x,y,key).setOrigin(.5,1).setAngle(angle)
 sprite.setScale(narrow*h/sprite.height,aspect*h/sprite.height).setDepth(y)
 const bounds=sprite.getBounds()
 const shadow=flat
  ?scene.add.image(x+2,y+3,key+'-shade').setOrigin(.5,1).setAngle(angle).setScale(sprite.scaleX,sprite.scaleY).setAlpha(.52)
  :scene.add.ellipse(x+2,y-1,sprite.displayWidth*.94,Math.max(4,h*.09),0x241529,.36)
 shadow.setDepth(y-1)
 const marker=scene.add.graphics().setDepth(y+.5)
 marker.fillStyle(0x301c16,.86).fillRect(-3,-8,6,16).fillRect(-8,-3,16,6)
 marker.fillStyle(0xffd080).fillRect(-2,-7,4,14).fillRect(-7,-2,14,4)
 const side=k==='coat'
 return {k,sprite,marker,shadow,x:side?bounds.left+10:bounds.centerX,y:side?bounds.top+16:bounds.top-12}
}
class Chapter extends Phaser.Scene{
 constructor(id){super(id)}
 create(){
  live=this;this.rev=revision
  if(!this.textures.exists('w0')){
   prepareLodge()
   art.rest=restPose(art.n2)
   fitActors()
   officeOutfits()
   for(let id of ['rest','r0','r1','r2','dam','o3','food','n0','n1','n2','n3','f7','boss','look6',...Array.from({length:48},(_,i)=>'w'+i)])this.textures[art[id].getContext?'addCanvas':'addImage'](id,art[id])
   for(let row=0;row<12;row++)this.anims.create({key:'stride'+row,frames:[1,3].map(i=>({key:'w'+(row*4+i)})),frameRate:8,repeat:-1})
   this.anims.create({key:'watch',frames:[{key:'boss',duration:3100},{key:'f7',duration:1760}],frameRate:6,repeat:-1})
  }
  let keyboard=this.input.keyboard
  keyboard.on('keydown',key);keyboard.on('keyup',this.release)
  this.events.once('shutdown',()=>{keyboard.off('keydown',key);keyboard.off('keyup',this.release);keys={}})
  this.events.on('postupdate',this.paint,this)
  this.events.once('shutdown',()=>this.events.off('postupdate',this.paint,this))
  this.feet=null
  this.inMenu=this.scene.key==='Menu'
  if(this.inMenu){unlock();this.add.image(480,270,'o3').setDisplaySize(960,540);return}
  if(s===1||s===5)return
  this.add.image(480,270,['r0','','r1','r2','dam'][s]).setDisplaySize(960,540)
  this.feet=this.add.zone(p.x,p.y,22,12)
  this.physics.add.existing(this.feet)
  this.physics.world.setBounds(0,0,960,522)
  this.feet.body.setCollideWorldBounds(true)
  let obstacle=(x,y,w,h)=>{
   const block=this.add.zone(x+w/2,y+h/2,w,h)
   this.physics.add.existing(block,true)
   this.physics.add.collider(this.feet,block)}
  walls[s].forEach(a=>obstacle(...a))
  this.hero=this.add.sprite(p.x,p.y,'w0').setOrigin(.5,1)
  this.camPoint=this.add.zone(480,270,1,1)
  this.cameras.main.setZoom(1.075).setBounds(0,0,960,540).startFollow(this.camPoint,true,.115,.115)
  this.npcs={}
  this.props=lists[s].filter(k=>propSpec[k]).map(k=>placeProp(this,k))
  if(s===3){
   if(!this.textures.exists('office-wall')){
    const canvas=document.createElement('canvas')
    canvas.width=960;canvas.height=540
    const ctx=canvas.getContext('2d')
    ctx.save();ctx.transform(1,-1.23,0,1,108,187)
    ctx.fillStyle='#4e261d';ctx.fillRect(-2,-2,44,55)
    ctx.fillStyle='#e4d1ac';ctx.fillRect(0,0,40,51)
    ctx.drawImage(art.f4,2,3,36,45);ctx.restore()
    ctx.fillStyle='#1c344b';ctx.fillRect(383,484,136,18)
    ctx.font='bold 15px monospace';ctx.textAlign='center';ctx.fillStyle=cream;ctx.fillText('ВЫХОД',450,498)
    this.textures.addCanvas('office-wall',canvas)
   }
   this.add.image(480,270,'office-wall').setDepth(1)
  }
  for(let k of lists[s]){
   let id={girl:'n0',driver:'n1',kick:'n2',guard:'n3',chief:'boss'}[k]
   if(!id)continue
   let [,x,y]=items[k];obstacle(x-17,y-15,34,32)
   let a=this.npcs[k]=this.add.sprite(x,y,id).setOrigin(.5,1).setDepth(y)
   a.h=!s?({girl:175,kick:165,driver:184})[k]:k=='chief'?113:104;a.setScale(a.h/a.height)
   if(k==='guard')a.setScale(150/a.height)
   if(k=='chief')a.play('watch')
   else this.tweens.add({targets:a,x:x+(s?0:k=='girl'?3:-3),y:y-3,yoyo:true,repeat:-1,duration:k=='kick'?550:1300,ease:'Sine.inOut'})
  }
  if(!s){
   // The atlas contains both legs. Hinge the tabletop at its left socket.
   const part=(x,y)=>this.add.image(x,y,'food').setDisplaySize(187,124).setOrigin(0).setDepth(394)
   let w=art.food.width,h=art.food.height,joint=Math.round(h*170/248)
   this.table=part(459,358).setOrigin(29/374,joint/h).setCrop(0,0,w,joint)
   part(444.5,273).setCrop(0,joint,w/2,h-joint)
   this.leg=part(616,397).setOrigin(343/374,1).setCrop(Math.floor(.86*w),joint,Math.floor(.12*w),h-joint)
   this.spill=this.add.ellipse(0,0,23,6,0x831519,.8).setDepth(394)
   this.shadows=[this.hero,...Object.values(this.npcs)].map(a=>[a,this.add.ellipse(a.x,a.y,58,14,0x251323,.38).setDepth(1)])
   // Seat backs occlude the player walking along the far side of the chairs.
   for(let [x,y,w,h] of [[406,221,77,120],[626,221,56,120]])
    this.add.image(0,0,'r0').setOrigin(0).setCrop(x,y,w,h).setDepth(y+h)
  }
  if(s===2){
   checkpoint(this,false);checkpoint(this,true)
   this.gates=this.add.image(480,270,'gateClosed').setDepth(354)
   this.heroShadow=this.add.ellipse(p.x,p.y,51,13,0x0d152e,.42).setDepth(1)
   this.add.ellipse(items.guard[1],items.guard[2],52,14,0x0d152e,.42).setDepth(1)
  }
  this.zoomed=false
 }
 // Anchors use displayed pixels measured from the tabletop hinge.
 tablePoint(dx,dy){
  return this.table.getWorldTransformMatrix().transformPoint(dx/this.table.scaleX,dy/this.table.scaleY)
 }
 release(e){delete keys[e.code]}
 update(now,ms){
  if(this.scene.key!==target()||this.rev!==revision){this.scene.start(target());return}
  if(paused){this.physics.world.pause();this.tweens.pauseAll();this.anims.pauseAll();music();return}
  if(this.physics.world.isPaused){this.physics.world.resume();this.tweens.resumeAll();this.anims.resumeAll()}
  this.anims.resumeAll()
  if(this.feet&&mode!=='walk')this.feet.body.setVelocity(0,0)
  tick(Math.min(ms/1000,.065));music()
  if(!this.feet||this.rev!==revision||target()!==this.scene.key)return
  for(const {k,sprite,shadow,marker,x,y} of this.props){
   sprite.visible=shadow.visible=!got[k]
   marker.setVisible(sprite.visible&&mode==='walk').setPosition(x,y+Math.sin(time*4)*3).setScale(focus===k?1.32:1)
  }
  let x=p.x,y=p.y,dir=p.dir,m=p.moving&&mode=='walk'
  if(mode=='pass'){x=513;y=400-t*68;dir=2;m=true}
  if(mode=='done'){x+=(54-x)*clamp(t/3.6);y=438-72*clamp((t-2.7)/.9);dir=t<2.8?-1:2;m=true}
  if(mode=='desk'){x=351;y=309;dir=2;m=false}
  let row=outfitRow()
  let actor=this.hero
  if(m&&Math.abs(dir)==1)actor.play('stride'+row,true)
  else{actor.stop();actor.setTexture(mode==='desk'?'look6':'w'+(row*4+(Math.abs(dir)==1?3:dir)))}
  actor.setFlipX(dir<0).setPosition(x,y-(m?Math.abs(Math.sin(time*10))*5:Math.sin(time*3)*1.3)).setDepth(y)
  actor.setScale((!s?182:mode==='desk'?196:104)/actor.frame.height)
  if(s===2){
   this.heroShadow.setPosition(x,y-2)
   this.gates.setTexture(mode==='pass'?'gateOpen':'gateClosed')
  }
  if(s===2)actor.setScale((mode==='pass'?163-13*t:163)/actor.frame.height)
  if(s===3)actor.setScale((mode==='desk'?181:got.helmet?228:218)/actor.frame.height)
  if(s===4){
   actor.setScale(150/actor.frame.height)
   let a=this.npcs.chief;a.setScale(151/a.frame.height).setFlipX(a.texture.key==='boss')
  }
  if(!s){
   let a=this.npcs.kick,attack=mode==='catch',spin=attack?clamp((t-.34)/.66):0
   let lunge=spin*spin*(3-2*spin)*(1-clamp((t-1.08)*2.5))
   a.setTexture(attack&&t>.34&&t<1.51?'n2':'rest')
   a.setFlipX(true);a.scaleX=(.2+.8*Math.abs(Math.cos(spin*Math.PI*2)))*a.scaleY
   a.setRotation(-.82*lunge).setPosition(items.kick[1]+(707-items.kick[1])*lunge,229+Math.sin(time*4)*2+112*lunge).setDepth(lunge>.85?395:229)
   for(let [sprite,shadow] of this.shadows)shadow.setPosition(sprite.x,sprite.y-2)
   let broken=got.caught&&!got.fixed||mode==='miss'
   let tilt=attack?clamp((t-1)*5)*(.16+.035*clamp(t-1)):broken?.16:0
   if(mode==='screw')tilt*=1-(events.turn||0)/5
   this.table.setRotation(tilt)
   this.leg.setRotation(-tilt*8).setX(616+tilt*178)
   let stain=this.tablePoint(34,-11)
   this.spill.setVisible(!!got.glass).setPosition(stain.x,stain.y).setRotation(tilt)
  }
  let zoom=['catch','screw','fix'].includes(mode)
  if(zoom!==this.zoomed){this.zoomed=zoom;this.cameras.main.zoomTo(zoom?1.19:1.075,440,'Sine.easeInOut',true)}
  this.camPoint.setPosition(zoom?(s===4?400:538):480+(x-480)*.18,zoom?(mode==='catch'?264:330):270+(y-350)*.12)
 }
 paint(){if(!paused&&target()===this.scene.key&&revision===this.rev)draw()}
}
function launch(){
 game=new Phaser.Game({type:Phaser.CANVAS,parent:'play',width:960,height:540,backgroundColor:'#07142d',
  pixelArt:true,roundPixels:true,banner:false,scale:{mode:Phaser.Scale.NONE},
  physics:{default:'arcade',arcade:{gravity:{x:0,y:0},debug:false}},
  scene:['Menu',...sceneIds].map(id=>new Chapter(id))})
}
boot()
