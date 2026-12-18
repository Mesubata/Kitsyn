const tracks=['Снег на проводах','Ергаки до утра','По М-54','Ровно дыши','Минус тридцать пять','После смены']
const songs=[
[172,[50,46,53,48],[12,7,3,7,10,7,5,3,0,3,7,14,12,10,7,5]],
[115,[52,55,50,48],[7,10,12,15,12,7,3,5,7,7,10,14,12,7,5,3]],
[195,[45,48,41,43],[15,14,12,7,3,0,7,10,12,7,5,3,7,5,2,0]],
[100,[42,42,43,41],[0,7,0,7,1,7,0,6,0,12,7,6,0,7,0,1]],
[126,[47,43,50,45],[0,3,7,12,7,10,12,14,15,14,12,7,10,7,5,3]],
[210,[48,43,45,41],[16,14,12,7,9,7,4,2,4,7,9,12,11,7,4,0]]]
function read(k,d){try{return JSON.parse(localStorage['kit.'+k])??d}catch{return d}}
function write(k,v){try{localStorage['kit.'+k]=JSON.stringify(v)}catch{}}
let cfg=read('audio',{all:72,music:48,fx:75,m:true,f:true}),ac,track=0,step=0,next=0,mute=false
const rate=22050, tau=Math.PI*2, hz=n=>440*2**((n-69)/12)
let winterLoop, lastScene=-1, lastMode='', lastStep=0, footX=0,footY=0
const voices=new Set()
function unlock(){
 if(typeof game==='undefined'||!game?.sound?.context)return
 ac=game.sound.context
 if(ac.state==='suspended')ac.resume()?.catch(()=>{})
}
for(let e of ['pointerdown','keydown','touchend'])addEventListener(e,unlock,true)

// One circular 16-bar recording at 75 BPM. Release tails cross the loop point.
function winterScore(){
 const length=rate*16*3.2,buffer=ac.createBuffer(2,length,rate)
 const l=buffer.getChannelData(0),r=buffer.getChannelData(1)
 const samples=new Map()
 function note(beat,n,kind,vol,pan=0){
  const key=kind+n
  if(!samples.has(key)){
   const seconds={keys:3,bass:1.55,bell:2.4,kick:.36,brush:.26,hat:.085}[kind]
   let data=new Float32Array(rate*seconds),low=0
   for(let i=0;i<data.length;i++){
    let t=i/rate,x=t*tau*hz(n),y
    if(kind==='keys')y=.73*Math.sin(x)+.27*Math.sin(x*1.003)+.27*Math.sin(2*x)*Math.exp(-4*t)
    if(kind==='bass')y=Math.sin(x)+.32*Math.sin(x*2)
    if(kind==='bell')y=Math.sin(x+.55*Math.exp(-6*t)*Math.sin(2*x))+.18*Math.sin(x*3.01)
    if(kind==='kick')y=Math.sin(tau*(49*t+2.6*(1-Math.exp(-34*t))))
    if(kind==='brush'||kind==='hat'){
     let noise=Math.random()*2-1;low+=(noise-low)*.24
     y=kind==='brush'?low+.14*Math.sin(t*tau*185):noise-low
    }
    data[i]=y*Math.min(1,t*(kind==='keys'?37:370))*Math.exp(-4*t/seconds)*Math.min(1,(seconds-t)*15)
   }
   samples.set(key,data)
  }
  let data=samples.get(key),start=Math.round(beat*.8*rate)
  for(let i=0;i<data.length;i++){
   let at=(start+i)%length,y=data[i]*vol
   l[at]+=y*(1-pan);r[at]+=y*(1+pan)
  }
 }
 const harmony=[[38,54,57,61,64],[37,52,57,59,64],[35,50,54,57,61],[33,52,55,59,62],
 [31,50,54,57,59],[35,50,54,57,62],[40,55,59,62,66],[33,55,59,61,64]]
 const phrases=[[78,81,76],[73,71],[74,78,81],[79],[78,74],[73,74,71],[76,78,79],[76,73],
 [81,85,83],[81],[78,76,74],[71,74],[78,81,83],[86,85,81],[79,76],[74,73,69]]
 for(let j=0;j<16;j++){
  const b=j*4,[root,...chord]=harmony[j%8]
  chord.forEach((n,i)=>{
   note(b+i*.019,n,'keys',.074,(i-1.5)*.24)
   if(j%4!==3)note(b+2.55+i*.01,n,'keys',.035,(1.5-i)*.25)
  })
  note(b,root,'bass',.15);note(b+2.05,root+(j%2?7:0),'bass',.11)
  phrases[j].forEach((n,i)=>{
   let a=b+[.54,1.56,2.95][i]
   note(a,n,'bell',.092,.15);note(a+.75,n,'bell',.024,-.48)
  })
  if(j===15)continue
  for(let a of [0,2.55])note(b+a,0,'kick',.135)
  for(let a of [1,3])note(b+a,0,'brush',.145,-.12)
  for(let i=0;i<8;i++)note(b+i*.5+(i%2?.048:0),0,'hat',i%2?.023:.012,.3)
 }
 return buffer
}
function tone(f,d=.12,v=.12,type='soft',end=f,m=false,delay=0){
 if(!ac||ac.state!=='running'||(!m&&!cfg.f)||paused)return
 const id=['kit',type,Math.round(f),Math.round(end),d.toFixed(3)].join('-')
 const bank=game.cache.audio
 if(!bank.exists(id)){
  let n=Math.ceil(rate*d),b=ac.createBuffer(1,n,rate),a=b.getChannelData(0),phase=0,z=0
  for(let i=0;i<n;i++){
   let u=i/n;phase=(phase+(f+(end-f)*u)/rate)%1
   let x=phase*tau,noise=Math.random()-.5
   z+=(noise-z)*(type==='wind'?.048:.31)
   let wave=type==='noise'?z:type==='wind'?z*2:type==='snap'?noise-z:type==='triangle'?Math.abs(4*phase-2)-1:type==='sine'?Math.sin(x):type==='square'?(phase<.5?1:-1):type==='motor'?(.55*Math.sin(x)+.22*Math.sin(2*x)+.13*Math.sin(4*x)+z*.55)*(.75+.25*Math.sin(i/rate*72)):Math.sin(x)*.76+.22*Math.sin(x*2.03)
   let env=['motor','wind','hum'].includes(type)?Math.sin(u*Math.PI)**.55:Math.exp(-5*u)
   a[i]=wave*Math.min(1,i/(m?155:40),(n-i)/110)*env
  }
  bank.add(id,b)
 }
 const sound=game.sound.add(id)
 const voice={sound,m,v}
 voices.add(voice)
 sound.once('complete',()=>{voices.delete(voice);sound.destroy()})
 sound.play({volume:Math.min(1,v*(m?cfg.music:cfg.fx)/100),delay})
}
function silence(test){
 for(const voice of voices)if(test(voice)){
  voices.delete(voice);voice.sound.destroy()
 }
}
function tune(n){
 let nextTrack=(n+6)%6
 if(track===nextTrack&&mode==='home'&&winterLoop?.isPlaying)return
 track=nextTrack;step=next=0
 silence(a=>a.m)
}
function music(){
 if(!ac||ac.state!=='running')return
 let now=ac.currentTime
 game.sound.setVolume(paused?0:cfg.all/100)
 const playing=!paused&&!mute&&cfg.m&&track>=0
 const menu=mode==='home'&&track===0
 if(menu&&playing&&!winterLoop){
  game.cache.audio.add('winter-menu',winterScore())
  winterLoop=game.sound.add('winter-menu',{loop:true,volume:0})
 }
 if(winterLoop){
  if(!menu){if(winterLoop.isPlaying||winterLoop.isPaused)winterLoop.stop()}
  else if(!playing){if(winterLoop.isPlaying)winterLoop.pause()}
  else{
   winterLoop.setVolume(cfg.music/100)
   if(winterLoop.isPaused)winterLoop.resume()
   else if(!winterLoop.isPlaying)winterLoop.play()
  }
 }
 if(lastScene!==revision||lastMode!==mode&&['home','end','exit','off'].includes(mode)){
  silence(a=>!a.m);lastScene=revision;lastStep=0
 }
 silence(a=>a.m?!playing:paused||!cfg.f)
 if(!paused&&cfg.f)foley()
 lastMode=mode
 if(!playing||menu||now<next)return

 let [ms,roots,mel]=songs[track],i=step%16,j=step>>4&3,r=roots[j],hz=n=>440*2**((n-69)/12),s=ms/1000
 if(i%4==0){tone(hz(r-12),s*4,.36,'triangle',hz(r-12),true);tone(132,.18,.26,'sine',39,true)}
 if(i%4==2)tone(0,.1,.24,'noise',0,true)
 let a=hz(r+[0,7,j==0&&track!=5?3:4,12][i%4]);tone(a,s*1.6,.055,'square',a,true)
 if(i%2==0||i==15){let f=hz(roots[0]+12+mel[(i/2|0)+(j%2)*8]);tone(f,s*(i==14?1:2.6),.085,'square',f,true)}

 next=now+s;step=(step+1)%128
}
function ping(){tone(740,.21,.16);tone(1110,.35,.13,'soft',1110,false,.12)}
function wind(){tone(0,2.4,.42,'wind')}
function cue(name){
 switch(name){
 case 'glass':case 'bottle':case 'mug':{
  let f=name==='glass'?1240:name==='mug'?745:490
  tone(f,.65,.16,'sine');tone(f*2.35,.27,.07,'sine')
  if(name==='glass'){
   tone(0,.66,.48,'noise',0,false,.08)
   for(let j=0;j<5;j++)tone(280+j*60,.09,.08,'sine',620+j*70,false,.12+j*.077)
  }
  break
 }
 case 'jacket':case 'coat':case 'mitt':case 'pizza':
  tone(0,.55,.57,'noise');tone(0,.33,.15,'snap',0,false,.16);break
 case 'helmet':case 'tool':case 'box':case 'board':
  tone(111,.24,.23);tone(name==='helmet'?353:850,.28,.13,'soft',403,false,.07);break
 case 'turn':
  tone(260,.16,.13,'soft',140);tone(0,.22,.34,'snap');tone(560,.07,.11,'soft',320,false,.105);break
 case 'break':
  tone(109,.62,.56,'soft',43)
  for(let i=0;i<4;i++)tone(0,.17,.48-i*.08,'snap',0,false,.044*i)
  tone(225,.19,.28,'soft',110,false,.17);break
 case 'error':tone(214,.27,.2,'soft',93);break
 case 'win':tone(523,.25,.13);tone(784,.4,.14,'soft',784,false,.105);break
 case 'phone':ping();break
 default:tone(455,.095,.105,'soft',690)
 }
}
function foley(){
 const moving=mode==='walk'&&p.moving&&Math.hypot(p.x-footX,p.y-footY)>.15
 const walkingCut=mode==='pass'||mode==='done'||mode==='drive'&&((t>2.6&&t<5)||(t>=5&&t<8.6)||(t>=9&&t<11.4))
 if((moving||walkingCut)&&time>=lastStep){
  let snow=s===4||mode==='drive'&&t<9
  if(snow){tone(0,.41,.42,'noise');tone(0,.21,.125,'snap')}
  else if(s===2||s===3){tone(210,.12,.095,'soft',100);tone(0,.095,.19,'snap')}
  else{tone(134,.2,.17,'soft',79);tone(0,.15,.22,'noise')}
  tone(0,.32,.115,'noise',0,false,.055)
  lastStep=time+(moving?.25:.31)
 }
 footX=p.x;footY=p.y
 if(lastMode!==mode){
  if(['frozen','miss'].includes(mode))cue('error')
  if(mode==='green'||mode==='success')cue('win')
 }
 if(s===4&&!['home','end','exit','off'].includes(mode))
  once('hum'+Math.floor(time/2),true,()=>tone(55,2.8,.072,'hum'))
 if(mode==='fix')for(let [at,x] of flakes)
  once('ice'+x,t-at>=.54,()=>{tone(1580,.24,.082,'sine',1350);tone(0,.21,.16,'snap')})
 if(mode==='walk'&&s===0)once('party'+Math.floor(time/3),true,()=>{
  for(let j=0;j<8;j++){
   let f=[145,173,153,128,203,222,210,182][j]
   tone(f,.36,.065,'soft',f-17,false,j*.205)
   tone(f*3,.26,.02,'sine',f*2.8,false,j*.205)
  }
 })
}

