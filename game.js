const c=document.querySelector('#overlay'),g=c.getContext('2d'),ui=document.querySelector('section'),W=960,H=540,cream='#fff0ce',gold='#ffd080',ice='#9de4ee',navy='#08172df2'
let mode='home',s=0,t=0,time=0,p={},got={},keys={},paused=false,debug=false,focus='',talk='',who='',after,answer='',beat=0,hits=0,tries=0,heat=1,count=0,letter='',due=0,flash=0,notice='',hold=0,art={},last=0,cam=0,sceneTime=0,seen=read('seen',{}),flakes=[],events={},card=-1
const clamp=(a,b=0,d=1)=>Math.min(d,Math.max(a,b)),rnd=Math.random
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
function panel(x,y,w,h){rect(x-2,y-2,w+4,h+4,'#7794ad');rect(x,y,w,h,navy)}
function txt(a,x,y,z=18,col=cream,align='left',max=925){g.font='bold '+z+'px monospace';g.textAlign=align;g.fillStyle='#061325';g.fillText(a,x+1,y+2,max);g.fillStyle=col;g.fillText(a,x,y,max)}
function mid(a,y,z,col){txt(a,480,y,z,col,'center')}
function words(a,x,y,w,z=19){let l='';for(let b of a.split(' ')){if((l+b).length*z*.61>w){txt(l,x,y,z);y+=z+6;l=''}l+=b+' '}txt(l,x,y,z)}
function pic(a,x,y,w,h){g.drawImage(art[a],Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function crop(name,src,x,y,w,h,key=false){
 let el=document.createElement('canvas');el.width=w;el.height=h;let ctx=el.getContext('2d');ctx.drawImage(src,-x,-y)
 if(key){let im=ctx.getImageData(0,0,w,h),a=im.data,X=w,Y=h,R=0,B=0
 for(let i=0;i<a.length;i+=4){let j=i/4,u=j%w,v=j/w|0;if(a[i+1]>Math.max(a[i],a[i+2])*1.26&&a[i+1]>76)a[i+3]=0;else{X=Math.min(X,u);Y=Math.min(Y,v);R=Math.max(R,u);B=Math.max(B,v)}}
 ctx.putImageData(im,0,0);if(R>X)return crop(name,el,X,Y,R-X+1,B-Y+1)}
 art[name]=el
}
function grid(src,n,m,prefix,key=99){let w=src.width/n,h=src.height/m;for(let i=0;i<n*m;i++)crop(prefix+i,src,Math.round(i%n*w)+4,Math.round(Math.floor(i/n)*h)+4,Math.floor(w)-8,Math.floor(h)-8,i>=key)}
// Share the uncovered face across outfits while retaining each hat and collar.
function outfitFaces(){
 for(const [id,brow,nose] of [[4,34,0],[5,32,59],[7,32,60],[8,43,0],[9,39,52],[11,39,37]]){
  const frame=art['w'+id],ctx=frame.getContext('2d'),side=!!nose
  const ref=art[side?'w13':'w12']
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.translate(Math.floor(frame.width/2),brow)
  if(side){
   ctx.translate(nose,0)
   ctx.beginPath()
   ctx.moveTo(-48,10);ctx.lineTo(-16,0);ctx.lineTo(3,0);ctx.lineTo(3,53);ctx.lineTo(-16,53);ctx.lineTo(-48,32);ctx.closePath()
   ctx.clip()
   ctx.clearRect(-48,0,51,53)
   ctx.drawImage(ref,79,22,48,44,-56,0,57,52)
  }else{
   ctx.beginPath()
   ctx.moveTo(-23,0);ctx.lineTo(23,0);ctx.lineTo(26,31);ctx.lineTo(17,45);ctx.lineTo(0,51);ctx.lineTo(-17,45);ctx.lineTo(-26,31);ctx.closePath()
   ctx.clip()
   ctx.drawImage(ref,44,21,45,46,-26,0,52,51)
  }
  ctx.restore()
 }
}
// Build each office outfit once. Hats, hands and sleeves share the body's
// frame and facing direction so that they turn and animate with Kit.
function officeOutfits(){
 const seated=art.look6.getContext('2d')
 let pixels=seated.getImageData(0,0,172,309)
 for(let i=0;i<pixels.data.length;i+=4){
  const d=pixels.data,x=i/4%172,y=Math.floor(i/688)
  const uniform=y>69&&y<160&&(y<112||x<37||x>135)||y>210&&y<275
  if(!uniform||!d[i+3])continue
  const shade=.27*d[i]+.52*d[i+1]+.21*d[i+2]
  if(y<160){
   const light=shade*.68
   d[i]=light;d[i+1]=light*.93;d[i+2]=light*1.12
  }else if(d[i+1]>d[i]||d[i]>100){
   d[i]=shade*.38;d[i+1]=shade*.49;d[i+2]=shade*.76
  }
 }
 seated.putImageData(pixels,0,0)
 // Sweater back covers the shoulder stripe, behind the backrest.
 seated.drawImage(art.w2,0,0,132,108,5,0,162,112)
 for(let mask=0;mask<8;mask++)for(let pose=0;pose<4;pose++){
  const body=art['w'+((mask&1?12:0)+pose)],hat=!!(mask&4)
  const frame=document.createElement('canvas'),ctx=frame.getContext('2d')
  const top=hat?17:0
  frame.width=body.width+24;frame.height=body.height+top
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(body,12,top)
  if(mask&2){
   const hands=ctx.getImageData(0,top+146,frame.width,78),d=hands.data
   for(let i=0;i<d.length;i+=4){
    if(d[i]>d[i+1]*1.18&&d[i]>d[i+2]*1.15){
     const shade=.24*d[i]+.22*d[i+1]
     d[i]=shade;d[i+1]=shade*1.12;d[i+2]=shade*1.39
    }
   }
   ctx.putImageData(hands,0,top+146)
  }
  if(hat){
   const side=pose%2
   const center=12+Math.round(body.width/2)+[0,2,0,1][pose]
   ctx.translate(center,0)
   ctx.beginPath()
   ctx.moveTo(-44,0);ctx.lineTo(45,0);ctx.lineTo(45,side?35:43)
   ctx.lineTo(15,side?35:pose===2?52:39)
   ctx.lineTo(-34,side?50:pose===2?51:41)
   ctx.lineTo(-44,45);ctx.closePath();ctx.clip()
   if(side)ctx.drawImage(art.w11,0,0,88,54,-38,0,80,51)
   else ctx.drawImage(art[pose===2?'w10':'w8'],29,0,83,56,-36,0,72,52)
  }
  art['w'+(16+4*mask+pose)]=frame
 }
}
async function boot(){
 for(let [k,v] of Object.entries(images)){let a=new Image;a.src=v;await a.decode();art[k]=a}
 grid(art.npc,2,2,'n',0);grid(art.rooms,2,2,'r');grid(art.out,2,2,'o');grid(art.faces,3,3,'f',6);grid(art.walk,4,3,'w',0)
 crop('face',art.base,14,13,459,446);grid(art.icons,3,3,'i',0);crop('sit',art.poses,0,0,620,619,true);crop('sleep',art.poses,635,0,610,619,true);crop('boss',art.poses,0,630,550,620,true);crop('food',art.poses,555,630,690,620,true);crop('kit',art.base,14,477,459,451)
 grid(art.newrooms,2,2,'interior');grid(art.portraits,2,2,'v',2);grid(art.kitnew,4,2,'look',0)
 Object.assign(art,{r0:art.interior0,r2:art.interior2,r3:art.interior3,f3:art.v0,f5:art.face,f7:art.v2,n0:art.v3,boss:art.look7,sit:art.look4,sleep:art.look5})
 grid(art.winter,4,3,'casual',0)
 for(let i=0;i<4;i++){art['w'+i]=art['casual'+i];art['w'+(12+i)]=art['casual'+(4+i)]}
 // Keep the poster on the same wall in the arrival, sofa and phone shots.
 let room=art.r3.getContext('2d')
 room.save();room.scale(art.r3.width/960,art.r3.height/540)
 for(let i=0;i<56;i++){
  let u=i/56
  room.drawImage(art.f3,Math.floor((.22+u*.58)*art.f3.width),Math.ceil(art.f3.height*.08),Math.ceil(art.f3.width*.58/56),Math.floor(art.f3.height*.84),28+i,78+12*u,1,118-24*u)
 }
 room.restore()
 art.o3=art.panorama
 outfitFaces()
 art.look6=art.casual9;art.sit=art.casual8
 officeOutfits()
 g.imageSmoothingEnabled=false;home();launch()
}
function btn(label,fn,root=ui){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{tone(530,.085,.08);fn()};b.onmouseenter=()=>tone(760,.045,.045);root.append(b);return b}
function layout(html='',css=''){ui.className=css;ui.innerHTML=html;keys={}}
// Original Cyrillic wordmark. Preview alternate layouts with the local URL fragment.
const cover=new URLSearchParams(location.hash.slice(1))
function titleMark(style=Number(cover.get('type')??2)){
 const glyphs=[
 'M0 0H2.5V4H3.5L6 0H9L5.5 4.9 9 10H6L3.4 6H2.5V10H0Z',
 'M0 0H2.5V6L6 0H8.5V10H6V4L2.5 10H0Z',
 'M0 0H8V2.3H5.3V10H2.7V2.3H0Z',
 'M0 0H2.5V7.8H5.7V0H8.2V7.8H9.2V11.5H7V10H0Z',
 'M0 0H2.5V3.5H6L7.5 5V8.6L6 10H0ZM2.5 5.6V7.9H5V5.6ZM8.5 0H11V10H8.5Z',
 'M0 0H2.5V3.8H5.8V0H8.3V10H5.8V6.1H2.5V10H0Z']
 const blocks=['c6ccd8f0f0d8ccc6','c3c7cfdffbf3e3c3','ffff181818181818','6666666666667f03','c2c2c2f2dadaf2c2','c3c3c3ffffc3c3c3']
 const pixel=blocks.map((raw,i)=>raw.match(/../g).map((r,y)=>Array.from({length:8},(_,x)=>parseInt(r,16)&(128>>x)?'M'+(x+9*i)+' '+y+'h1v1h-1Z':'').join('')).join('')).join('')
 const paths=style===1?'<path d="'+pixel+'" transform="scale(1.13 1.25)"/>':glyphs.map((d,i)=>'<path d="'+d+'" transform="translate('+[0,10,19.5,28.5,39,51.3][i]+')"/>').join('')
 return '<h1 aria-label="КИТЦЫН"><svg viewBox="-1 -1 64 14" aria-hidden="true"><defs><linearGradient id="iceTitle" x2="0" y2="1"><stop stop-color="#fffcec"/><stop offset=".54" stop-color="#fff6d8"/><stop offset=".55" stop-color="#ffce88"/><stop offset="1" stop-color="#ef8946"/></linearGradient><g id="letters" fill-rule="evenodd" transform="'+(style===2?'translate(2 0) skewX(-11)':'')+'">'+paths+'</g></defs><use href="#letters" y="1.1" stroke="#06152b" stroke-width="1.1" fill="#06152b"/><use href="#letters" y=".72" fill="'+(style===2?'#a23c27':'#467397')+'"/><use href="#letters" fill="'+(style===2?'url(#iceTitle)':'#fff5d8')+'"/></svg></h1><h2>ЧАСТЬ I <span>◆</span> НАЧАЛО</h2>'
}
const kitOutline=typeof Path2D!=='undefined'&&new Path2D('M0 451V390L25 350 49 331 110 310 153 283 177 255 166 221 148 211 145 159 149 156 129 135 130 118 139 81 153 68 171 33 203 13 228 3H266L297 16 328 46 350 105 352 132 336 150 328 212 316 230 306 260 332 299 433 351 459 403V451Z')
function menuPortrait(){
 if(!kitOutline)return
 g.save()
 g.globalAlpha=1;g.translate(-63,192);g.scale(.79,.79)
 g.save();g.clip(kitOutline);g.imageSmoothingEnabled=true;pic('kit',0,0,459,451);g.restore()
 let light=g.createRadialGradient(250,44,2,250,44,79)
 light.addColorStop(0,'#e6fbff');light.addColorStop(1,'#93dfff00')
 g.globalAlpha=.47+.12*Math.sin(time*1.7);g.fillStyle=light;g.fillRect(170,-36,160,160)
 const exhale=(time%4.6)/1.9
 for(let i=0;i<38;i++){
  const u=exhale-i*.009
  if(u<0||u>1)continue
  g.globalAlpha=.16*Math.sin(Math.PI*u)
  rect(253+u*(79+29*Math.cos(i)),245-u*u*64+u*26*Math.sin(i*7),4+u*8,3+u*6,'#d7f0ff')
 }
 g.restore()
}
function home(){paused=debug=false;mode='home';t=0;tune(0);layout(titleMark(),cover.has('plain')?'home plain':'home')
 btn('Новая игра',fresh);if(read('save',0))btn('Продолжить · '+(read('save',0)+1)+'/6',()=>start(read('save',0)))
 btn('Настройки',()=>settings(home));btn('Полный экран',full);btn('Выход',()=>{mode='exit';track=-1;layout('<h2>КИТЦЫН · НАЧАЛО</h2>');btn('Вернуться',home)})
 ui.insertAdjacentHTML('beforeend','<small>WASD · движение　 E · действие　 Esc · пауза</small>')}
function fresh(){if(!debug&&read('save',0)&&!confirm('Начать заново и удалить сохранение?'))return;if(!debug)write('save',0);start(0)}
function full(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>alert('Включи полный экран клавишей F11'))}
function settings(back){layout('<h2>НАСТРОЙКИ</h2>');for(let [k,n] of Object.entries({all:'Общая громкость',music:'Музыка',fx:'Эффекты',m:'Включить музыку',f:'Включить эффекты'})){let l=document.createElement('label'),i=document.createElement('input');l.textContent=n;i.type=k.length==1?'checkbox':'range';i.checked=!!cfg[k];i.value=cfg[k];i.oninput=()=>{cfg[k]=k.length==1?i.checked:+i.value;write('audio',cfg);tone(680)};l.append(i);ui.append(l)}btn('Полный экран / окно',full);btn('Назад',back);btn('Главное меню',home)}
function pause(){paused=true;layout('<h2>ПАУЗА</h2>');btn('Продолжить',resume);btn('Настройки',()=>settings(pause));btn('Перезапустить сцену',()=>start(s));btn('Главное меню',home)}
function resume(){paused=false;layout();choices()}
function dev(){paused=true;layout('<h2>F8 · ПРОВЕРКА ИГРЫ</h2><small>Тестовые сцены не заменяют сохранение</small><div></div>');let root=ui.querySelector('div')
 function test(n,fn){btn(n,()=>{debug=true;fn()},root)}
 titles.forEach((v,i)=>test(i+1+' · '+v,()=>start(i)));test('Повтор сцены',()=>start(s));test('Пропустить сцену',()=>start((s+1)%6));test('Поймать стол',()=>{start(0);catchTable()});test('Сугроб',()=>{start(0);set('car')});test('Ритм',()=>{start(2);rhythm()});test('Ремонт',()=>{start(4);repair()});test('Титры',()=>{start(5);set('credits')});btn('Сброс прогресса',()=>{if(confirm('Удалить сохранение и историю просмотра?')){write('save',0);write('seen',seen={});home()}},root);btn('Закрыть',()=>['home','exit','end'].includes(mode)?home():resume)}
function set(m){mode=m;t=0;events={};layout();choices()}
function start(n){revision++;s=n;count=0;focus='';paused=false;got={};sceneTime=0;cam=0;hold=0;answer='';flakes=[];p={x:[531,0,475,351,651,0][s],y:[484,0,450,350,455,0][s],dir:0,moving:false}
 tune([1,2,0,0,4,5][s]);set(['walk','drive','walk','desk','walk','sofa'][s])
 if(!s)say('Мужики, у кого мой телефон? Мне в четыре вставать, я даже будильник не поставил.')
 }
function nextScene(){if(!debug)write('save',s+1);start(s+1)}
function say(a,b='Кит',fn=null,img=-1){talk=a;who=b;after=fn;card=img;set('talk')}
function note(a){notice=a;hold=2.3}
function catchTable(){set('catch');tone(0,.48,.42,'noise')}
function rhythm(){beat=hits=tries=0;flash=0;tune(3);set('pulse')}
function newKey(){let l=letter;while(l===letter)letter='WASD'[rnd()*4|0];due=t+2.6}
function repair(){
 // Use the same clear approach to the unit for normal play and F8.
 p.x=281;p.y=435;p.dir=-1
 if(live?.scene.key==='Yard')live.feet.body.reset(p.x,p.y)
 heat=1;count=0;flash=0;flakes=[];set('fix');newKey()
}
// A conversation owns its continuation. Reopening the UI after pause keeps the current choice.
function exchange(turns,done){
 let index=0
 function advance(){
  if(index===turns.length)return done?done():set('walk')
  const [speaker,line]=turns[index++]
  say(line,speaker,advance)
 }
 advance()
}
function guestChoice(i){
 const path=invitation[got.topic??i]
 const hint=got.phone?'Ну, бывай. Если в Черногорске будешь, заходи. Я там у рынка в пекарне работаю.':'Телефон забери. Я его на кровать у окна положила, слева. А то вы тут всё залили.'
 function goodbye(){got.girl=true;delete got.topic;set('walk')}
 if(got.topic!==undefined){
  const [question,response,ending]=path.exits[i]
  return exchange([['Кит',question],[guest,response],['Кит',ending],[guest,hint]],goodbye)
 }
 const turns=[['Кит',path.text],[guest,path.reply]]
 if(path.exits){
  got.topic=i
  return exchange(turns,()=>set('girl'))
 }
 exchange([...turns,['Кит','Мне ещё этих двоих собрать надо. Давай, пока.'],[guest,hint]],goodbye)
}
function choices(){
 if(mode==='girl'){
  const topic=invitation[got.topic]
  layout('<strong></strong><p></p>','conversation')
  ui.querySelector('strong').textContent=guest
  ui.querySelector('p').textContent=talk
  const options=topic?topic.exits.map(b=>b[0]):invitation.map(b=>b.text)
  options.forEach((text,i)=>btn((i+1)+' · '+text,()=>guestChoice(i)))
 }
 if(mode=='reply'){layout('','phone');replies.forEach((a,i)=>btn((i+1)+' · '+a,()=>{answer=a;ping();set('answer')}))}
 if(mode=='end'){layout(titleMark(),'final');btn('Играть заново',fresh);btn('Главное меню',home)}
}
function goal(){if(s===0){if(!got.girl)return got.phone?'Попрощаться с незнакомкой':'Спросить про телефон';if(!got.phone)return 'Телефон на кровати слева у окна';if(!got.caught)return 'Подойти к коллеге у окна';if(!got.fixed)return got.tool?'Починить стол':'Найти отвёртку';return need[0].every(k=>got[k])?'Найти трезвого друга':'Собрать вещи'}
 return s===2?'Пройти алкорамку':s===3?need[3].every(k=>got[k])?'Выйти на улицу':'Собраться на мороз':'Починить трансформатор'}
function interact(k){
 if(!k)return note('Подойди ближе к предмету')
 cue(k)
 if(need[s].includes(k)||k==='tool'){
  got[k]=true
  if(k==='phone'&&got.coat)return say('Два процента. Хорошо, провод с собой. Будильник на четыре, а в машине подзаряжу.')
  if(k==='coat'&&!got.phone)return say('Провод в кармане. Теперь бы ещё сам телефон найти.')
  if(k==='box'&&got.helmet&&got.jacket&&got.mitt)return say('Всё, можно идти. А ведь я даже чайник поставить не успел.')
  return say(lines[k])
 }
 if(k==='girl'){
  if(got.girl)return say(got.phone?'Забрал? Ну всё, а то я сейчас сама тут усну.':'Слева у окна, на кровати. Подойди поближе.',guest)
  const opening=got.phone?'Ты куда намылился? Даже не попрощался.':'Телефон ищешь? Видела я твой телефон.'
  return exchange([[guest,opening],['Кит',got.phone?'Да вот, уезжаем потихоньку.':'И где он? Я уже под столом ползал. Мне в четыре вставать, а будильник в нём.'],
   [guest,'Присядь, не мельтеши. А лучше ко мне пойдём, там тихо. Я соседок на дискотеку спровадила.']],()=>set('girl'))
 }
 if(k==='table'&&!got.caught)return say('За этот стол с меня залог взяли. А этот у окна уже ноги разминает…')
 if(k==='kick'){
  if(got.caught)return say(got.fixed?'Я хозяйке сам скажу. Если спросит.':'Держу, держу. Ты только пальцы убери.','Коллега')
  return exchange([['Коллега','Кит, глянь. Спорим, с вертухи над столом пройду?'],
   ['Кит','Я за этот номер залог внёс. Уйди от стола.'],['Коллега','Да я же выше стола! Смотри…']],catchTable)
 }
 if(k==='table')return got.fixed?say('Стоит. Теперь бы ещё залог забрать.'):got.tool?set('screw'):say('Ножку вырвало. Отвёртка у левой кровати валялась.')
 if(k==='glass'){got.glass=true;return say(got.phone?'Вот тебе и «на посошок». Хорошо, телефон убрал.':'Твою мать, опять рукавом. Телефон хоть не на столе был?')}
 if(k==='bottle')return say(lines.bottle)
 if(k==='driver'){
  if(!got.girl)return say(got.phone?'Тебя вон девчонка у кровати зовёт. Ты ей хоть скажи, что мы уезжаем.':'Вон у девчонки спроси. Она со стола всё убирала.','Друг')
  if(!got.caught)return say('Кит, ты б этого у окна угомонил. Он уже люстру чуть не снял.','Друг')
  if(!got.fixed)return say('Хозяйка утром придёт. Ты ей как этот стол сдавать будешь?','Друг')
  if(!got.phone)return say('У окна на левой кровати твой телефон остался.','Друг')
  if(!got.coat||!got.board)return say(got.coat?'Доска справа у кровати. Бери, я багажник открою.':'Куртку с правой кровати забери. Там на улице метёт.','Друг')
  return exchange([['Кит','Ты точно за руль можешь?'],['Друг','Я весь вечер чай пил. Ты провод нашёл?'],
    ['Кит','В кармане был. Давай я пока доску закину.'],['Друг','Погоди. Я у крыльца машину оставил. Там сейчас два сугроба.']],()=>set('car'))
 }
 if(k==='guard')return exchange([['Кит','Доброе утро. Я сегодня первый, что ли?'],['Охранник','Последний. Твои уже чай допивают.'],['Кит','Тогда я бегом?'],['Охранник',lines.guard]])
 if(k=='gate')return set('ready')
 if(k=='door'){if(need[3].every(a=>got[a])){wind();set('gust')}else note('Осталось взять: '+need[3].filter(id=>!got[id]).map(id=>items[id][0]).join(', '));return}
 if(k=='unit')return set('instructions')
 if(k==='chief'){p.dir=p.x<items.chief[1]?1:-1;return exchange([['Кит','Сергей Викторович, шли бы вы в тепло. Я как закончу, наберу.'],[boss,lines.chief],['Кит','Да понял я. Уже иду.']])}
 say(lines[k],k=='chief'?boss:k=='guard'?'Охранник':'Кит',null,k=='team'?4:k=='chief'?0:-1)}
function once(k,b,fn){if(b&&!events[k]){events[k]=true;fn()}}
const cuts={car:[10,nextScene],drive:[14,()=>set('alarm')],alarm:[3,nextScene],pass:[3,nextScene],gust:[1.6,nextScene],done:[4,()=>set('off')],off:[3,nextScene],sofa:[6,()=>{ping();set('chat')}],chat:[3,()=>set('reply')],answer:[6,()=>{ping();set('private')}],private:[8,()=>set('credits')],credits:[8,()=>{if(!debug)write('save',0);set('end')}]}
function finish(){if(!debug){seen[mode]=1;write('seen',seen)}cuts[mode][1]()}
const handled=new WeakSet()
function key(e){if(handled.has(e))return;handled.add(e)
 let k=e.code;if(e.repeat)return
 if(k=='F8'){e.preventDefault();dev();return}
 if(k=='Escape'){if(paused) return ['home','end','exit'].includes(mode)?home():resume();if(!['home','end','exit'].includes(mode))pause();else home();return}
 if(paused)return
 if(k=='KeyF'&&cuts[mode]&&(seen[mode]||debug))return finish()
 if(ui.childElementCount){
 let opts=[...ui.querySelectorAll('button')]
 if(['girl','reply'].includes(mode)&&/^Digit[123]$/.test(k))opts[+k.at(-1)-1]?.click()
 if(['ArrowUp','ArrowDown'].includes(k)){e.preventDefault();let i=opts.indexOf(document.activeElement);opts[(i<0?0:(i+(k=='ArrowUp'?-1:1)+opts.length)%opts.length)].focus()}
 return}
 keys[k]=true
 if(k=='Space')e.preventDefault()
 if(k=='KeyE'||k=='Space'||k=='Enter'){
 if(mode=='talk')return after?after():set('walk')
 if(mode=='walk'&&k=='KeyE')return interact(focus)
 if(mode=='desk'&&t>=3)return set('walk')
 if(mode=='sofa'&&t>2&&k=='KeyE'){ping();return set('chat')}
 if(mode=='ready')return rhythm()
 if(mode=='instructions'||mode=='frozen')return repair()
 if(mode=='miss')return catchTable()
 if(mode=='screw'&&k=='Space'){cue('turn');events.turn=(events.turn||0)+1;if(events.turn>=5){got.fixed=true;cue('win');exchange([['Кит','Всё. Отпускай потихоньку.'],['Коллега','Слушай, он теперь даже не шатается.'],['Кит','Вот утром хозяйке и расскажешь, как ты его починил.']])}return}
 if(mode=='catch'&&k=='Space'){if(t>=1&&t<=3){got.caught=true;tone(80,.4,.4);say(got.tool?'Держи с той стороны! Я сейчас ножку обратно прикручу.':'Держи с той стороны! Ножка отлетела. Где у нас отвёртка?')}else set('miss');return}
 if(mode=='pulse'&&k=='Space'){let i=Math.round((t-1)/.75);if(i>=0&&i<21&&events.tap!==i&&Math.abs(t-1-i*.75)<.19){events.tap=i;events['hit'+i]=true;hits++;flash=.2;tone(450,.08)}else{tries++;flash=-.2;cue('error')}}}
 if(mode=='fix'&&/^Key[WASD]$/.test(k)){
 if(k=='Key'+letter){count++;flash=.28;tone(370+count*21,.17,.18,'triangle',150);tone(0,.19,.4,'noise');flakes.push([t,95+rnd()*220]);if(count>=20){track=-1;set('success');return}}else{heat-=.05;flash=-.3;cue('error')}newKey()}}

function inactive(){keys={};if(!paused&&!['home','exit','end'].includes(mode))pause()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)inactive()})
window.addEventListener('blur',inactive)
function move(dt){
 const x=+!!keys.KeyD-!!keys.KeyA,y=+!!keys.KeyS-!!keys.KeyW
 p.moving=!!(x||y);if(x||y)p.dir=x?x:y<0?2:0
 live.feet.body.velocity.set(x,y).normalize().scale(152)
 p.x=live.feet.body.center.x;p.y=live.feet.body.center.y
 let d=99;focus=''
 for(let k of lists[s]){if(got[k]&&k!='girl')continue;let [,u,w]=items[k],q=Math.hypot(u-p.x,w-p.y);if(q<d){focus=k;d=q}}
 if(s===4&&!focus&&Math.hypot(p.x-items.chief[1],p.y-items.chief[2])<=132)focus='chief'
 if(s==0&&!got.girl&&Math.hypot(p.x-items.girl[1],p.y-items.girl[2])<57)interact('girl')
}
function tick(dt){
 t+=dt;time+=dt;sceneTime+=dt;hold-=dt;flash=Math.sign(flash)*Math.max(0,Math.abs(flash)-dt)
 if(mode=='walk')move(dt)
 if(mode=='desk')once('call',t>3,ping)
 if(mode=='catch')once('crash',t>=1,()=>{cue('break')})
 if(mode=='catch'&&t>3)set('miss')
 if(mode=='screw')events.turn??=0
 if(mode=='pulse'){if(t>=1+beat*.75&&beat<21){tone(100,.22,.75,'sine',39);tone(94,.15,.46,'sine',40,false,.15);if(beat>0&&!events['hit'+(beat-1)])tries++;beat++}
 if(t>=17){track=-1;tone(1080,.4,.2);set('green')}}
 if(mode=='green'&&t>1.3)say('Доброе утро, Галкин','Охранник',()=>set('pass'))
 if(mode=='fix'){heat-=dt/35;if(t>due){heat-=.035;newKey()}if(heat<=0)set('frozen')}
 if(mode=='success'){if(t>2)say('Хорошая работа, я знал что в тебе что-то есть, Галкин. ',boss,()=>set('done'),0)}
 if(mode=='car'){once('engine',t>4,()=>tone(41,4,.4,'motor',137));once('blast',t>6,()=>{wind();tone(0,1.3,1,'noise')})}
 if(mode=='drive')once('motor',true,()=>tone(94,3,.26,'motor',32))
 if(mode=='alarm'){track=-1;once(Math.floor(t*4),t<1.6,()=>tone(982,.18))}
 if(s==4&&!['home','end','exit','off'].includes(mode))once('wind'+Math.floor(time/2),true,wind)

 if(mode=='credits'&&t>5)track=-1
 if(cuts[mode]&&t>=cuts[mode][0])finish()
}

function sprite(id,x,y,h,flip=false){
 let a=art[id],w=h*a.width/a.height;g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1)
 g.fillStyle='#06102c55';g.beginPath();g.ellipse(0,0,w*.45,h*.06,0,0,7);g.fill();pic(id,-w/2,-h,w,h);g.restore()}
function man(x,y,row,dir=0,m=false,h=101){
 let step=m&&Math.sin(time*16)>0,id='w'+(row*4+(Math.abs(dir)==1?step?1:3:dir))
 sprite(id,x,y-(m?Math.abs(Math.sin(time*10))*5:Math.sin(time*3)*1.3),h,dir<0)}
function snow(n=135,w=25){for(let i=0;i<n;i++){let f=i%3+1;rect(((i*151+time*w*f+13*Math.sin(time+i))%970+970)%970,i*77%550<0?0:(i*77+time*24*f)%550,f+(w>80?4:0),f,'#effaffaa')}}
const iconKeys=['coat','jacket','helmet','mitt','box','board','tool','phone','mug']
function icon(k,x,y,z=1){
 g.save();g.translate(x|0,y|0);g.scale(z,z)
 let i=iconKeys.indexOf(k)
 if(i>=0){let a=art['i'+i],h=[47,46,36,32,31,57,51,36,36][i],w=h*a.width/a.height
 if(i===5||i===6)g.rotate(i===5?-.25:.65)
 pic('i'+i,-w/2,-h,w,h)
 if(i==8)pic('logo',-15,-22,19,18)}
 g.restore()}
function bubble(a,x,y){let w=Math.min(880,a.length*10.4+30);x=clamp(x,w/2+8,952-w/2);panel(x-w/2,y-26,w,36);txt(a,x,y,17,cream,'center',w-10)}
function machine(x,y,z,ok,g,rect){g.save();g.translate(x,y);g.scale(z,z)
 rect(-30,-145,60,145,'#374c64');rect(-27,-145,46,141,'#a0b6bf');rect(-24,-141,42,70,'#142234');rect(-20,-136,34,25,ok?'#3afa9d':'#65b4db');rect(-12,-99,18,18,'#030912');rect(-9,-96,12,12,'#728596');rect(-5,-92,5,5,'#182a36');for(let i=0;i<5;i++)rect(-17,-34+i*4,24,2,'#556677');rect(-28,-148,56,4,'#d7e7ee');rect(-19,-56,32,6,ok?'#38f589':'#f19538');g.restore()}
function world(){
 let camera=live.cameras.main
 g.save();g.translate(480,270);g.scale(camera.zoom,camera.zoom);g.translate(-480-camera.scrollX,-270-camera.scrollY)
 if(s==0){
 if(mode==='walk'&&time%9<3&&p.y>340)bubble(got.fixed?'Залог-то отдадут?':got.caught?'Я держу!':'Кит, глянь сюда!',items.kick[1]-151,143)

 }
 if(s==4){
 
 if(['success','done','talk'].includes(mode)&&count==20)rect(185,250,18,12,'#24ff92')
 for(let i=0;i<20-count;i++){let x=107+i*9,j=238-i;rect(x,j,4,12+i%4*5,'#93b7f4');rect(x+1,j+1,2,19+i%4*5,'#deffff')}
 for(let [at,x] of flakes){let h=t-at;if(h>0&&h<.55)rect(x,226+650*h*h,5,33,'#daffff')}
 }
 for(let k of lists[s]){if(got[k]&&k!='girl'||propSpec[k])continue;let [,x,y]=items[k]
 if(mode=='walk'&&k!=='gate'&&k!='team'&&k!='chief'&&k!='guard'&&k!='girl'&&k!='kick'&&k!='driver'){
  let j=y-47
  const anchor=lodgeMarkers[k]
  if(anchor){
   if(k==='table'&&focus!==k)continue
   const point=live.tablePoint(...anchor)
   x=point.x;j=point.y
  }
  j+=Math.sin(time*4)*3
  let color=k===focus?'#fff':gold
  rect(x-2,j-6,4,13,color);rect(x-6,j-2,12,4,color)
 }}
 let {x,y}=live.hero
 if(s===3&&mode==='walk'){
  const j=136+Math.sin(time*4)*3
  rect(132,j-9,6,18,navy);rect(126,j-3,18,6,navy)
  rect(133,j-8,4,16,focus==='team'?cream:gold);rect(127,j-2,16,4,focus==='team'?cream:gold)
 }
 if(s==4){let a=time%1.6;g.globalAlpha=(1-a/1.6)*.6;rect(x-12-a*21,y-67-a*8,9+a*11,6,'white');g.globalAlpha=1}
 g.restore()
 if(s===4||mode=='gust')snow(250,110)
 if(mode=='walk'){
 const [headX,headY]=aboveActor(live.hero)
 g.save()
 if(headX<418&&headY<92)g.translate(0,433)
 panel(17,17,348,63);txt(titles[s].toUpperCase()+(s===4?'  /  −35 °C':''),30,41,16,ice);txt(goal(),30,67,18,cream,'left',326)
 g.restore()
 if(need[s].length){
  g.save()
  if(headX>671&&headY<85)g.translate(-205,436)
  const width=need[s].length*58
  panel(943-width,17,width,54)
  need[s].forEach((k,i)=>{
   const x=943-width+i*58
   icon(k,x+25,59,.65)
   if(got[k])txt('✓',x+43,60,17,'#79efbf','center')
   else if(focus===k)rect(x+5,64,48,3,gold)
  })
  g.restore()
 }
 if(s===4&&focus!=='unit')chiefBubble(focus==='chief'?'E  ·  Поговорить':'С. В. Легенза')
 if(hold>0)bubble(notice,480,p.y>458?123:500);else if(focus==='chief')return
 else if(focus){
  const feetY=headY+live.hero.displayHeight*camera.zoom
  const label='E  ·  '+items[focus][0]
  if(feetY<300)bubble(label,headX+(headX<480?1:-1)*(78+label.length*5),feetY-63)
  else if(feetY<475)bubble(label,headX,feetY+36)
  else bubble(label,headX+(headX>480?-1:1)*(88+label.length*5),feetY-16)
 }
 else if(sceneTime<14&&s<3&&headY>92)bubble('WASD  ·  движение      E  ·  действие',p.x>480?234:726,513)
 }}
function cinema(){
 if(mode=='car')snowEscape(t)
 if(mode=='drive'){
 if(t<5){pic('o1',0,0,W,H);forester(470+530*(1-clamp(t/2.5))**2,435,164,530*(1-(1-clamp(t/2.5))**2),true);if(t>2.6)man(621+96*(t-2.6),507-18*(t-2.6),1,1,true,72-11*(t-2.6));snow()}
 else if(t<9){pic('o2',0,0,W,H);climbSteps(t-5);snow(65);rect(0,0,W,H,'rgba(4,9,20,'+clamp((t-8.5)*2)+')')}
 else{pic('r3',0,0,W,H);if(t<11.4){let approach=clamp((t-9)/1.9);man(554-106*approach,518-46*approach,0,-1,t<10.9,293-14*approach)}
 else{g.save();g.translate(65,374);g.rotate(-1.53)
  // Use the room's pillow under the head, not the second pillow in the pose atlas.
  g.beginPath();g.moveTo(-70,310);g.lineTo(-70,69);g.lineTo(-42,65);g.lineTo(-32,53);g.lineTo(-16,46)
  g.lineTo(-16,10);g.quadraticCurveTo(-15,-12,0,-12);g.quadraticCurveTo(16,-12,16,10)
  g.lineTo(16,45);g.lineTo(39,58);g.lineTo(70,71);g.lineTo(70,310);g.closePath();g.clip()
  g.shadowColor='#160f20cc';g.shadowBlur=6;g.shadowOffsetY=4
  pic('sleep',-61,-10,122,305);g.restore();rect(0,0,W,H,'#03143266');if(t>12.1){panel(298,88,364,364);pic('v1',300,90,360,360)}}rect(0,0,W,H,'rgba(4,9,20,'+Math.max(clamp(1-Math.abs(t-11.4)*3),clamp(1-(t-9)*3))+')')}
 }
 if(mode=='sofa'){
 pic('r3',0,0,W,H);sitOnSofa()
 if(t>2)bubble('E  ·  Открыть сообщение',480,491)}
 if(['alarm','off','credits'].includes(mode)){rect(0,0,W,H,'black');let a=mode=='credits'?t%4:t;g.globalAlpha=clamp(Math.min(a, (mode=='credits'?4:3)-a)*2);mid(mode=='alarm'?'ПОРА НА БАТРАЧКУ':mode=='off'?'БАТРАЧКА ЗАКОНЧЕНА':t<4?'КОНЕЦ ПЕРВОЙ ЧАСТИ':'ПРОДОЛЖЕНИЕ СЛЕДУЕТ…',286,42,'white');g.globalAlpha=1}
}
function phone(){
 let work=mode=='desk',pr=mode=='private',name=work||pr?boss:'Булыч'
 if(!work)pic('r3',0,0,W,H)
 rect(0,0,W,H,'#02091fa1');panel(268,11,424,518);rect(282,22,396,76,'#1b3854');pic(work||pr?'f0':'f1',294,29,60,60)
 txt(work?'ГЭС  /  Рабочий чат':pr?'Личное сообщение':'Футбол · Дивногорск',369,52,19,cream);txt(name,369,79,16,ice)
 rect(293,118,355,112,'#24425c');words(work?request:pr?tomorrow:'Кит, сегодня на футбол идёшь?',308,147,324)
 if(mode==='answer'){
  rect(331,245,334,84,'#246359');words(answer,348,275,308)
  if(t>1.3){rect(293,347,355,123,'#24425c');txt('Булыч',308,375,16,gold);words(chatReplies[replies.indexOf(answer)],308,402,324,17)}
 }
 if(work)mid('E  ·  Встать из-за стола',476,19,gold)
 if(pr&&t>3)mid('···',395,36,ice)}
function aboveActor(actor){
 const cam=live.cameras.main
 return [480+(actor.x-480-cam.scrollX)*cam.zoom,270+(actor.y-actor.displayHeight-270-cam.scrollY)*cam.zoom]
}
function chiefBubble(line){
 const [x,y]=aboveActor(live.npcs.chief)
 const w=clamp(line.length*10.4+30,144,342),left=clamp(x-w/2,10,950-w),h=line.length>30?70:42
 panel(left,y-h-15,w,h)
 words(line,left+13,y-h+11,w-25,17)
 for(let i=0;i<7;i++)rect(x-7+i,y-15+i,14-2*i,1,navy)
}
function repairMeter(){
 const [hx,hy]=aboveActor(live.hero)
 let x=clamp(hx,91,869),y=hy-78,remaining=clamp((due-t)/2.6)
 panel(x-79,y,158,64)
 txt(letter,x-53,y+39,36,flash<0?'#ff7755':flash>0?ice:cream,'center')
 txt(count+' / 20',x-24,y+21,16)
 txt('Тепло',x-24,y+41,13,ice)
 rect(x+23,y+31,46,9,'#354861');rect(x+23,y+31,46*clamp(heat),9,heat>.3?ice:'#ff7961')
 rect(x-69,y+50,138,6,'#354861');rect(x-69,y+50,138*remaining,6,remaining<.25?'#ff7961':gold)
}
function mini(){
 if(mode==='talk'&&s===4&&who===boss){
  chiefBubble(talk.trim());bubble('E  ·  Дальше',480,499);return
 }
 if(mode=='talk'){
 if(talk==='Доброе утро, Галкин')pic('inspection',0,0,960,540)
 if(talk===lines.mug){panel(353,111,254,248);icon('mug',488,335,5.6)}
 if(card===4){panel(301,20,358,358);pic('f4',308,27,344,344)}
 panel(42,393,876,128);let x=66
 if(who==='Кит'){drawKitPortrait(52,402,108);x=178}
 else if(card>=0&&card!==4){pic('f'+card,52,402,108,108);x=178}
 txt(who,x,425,20,gold);words(talk,x,455,868-x,18);txt('E  ▶',854,504,17,ice)}
 let hints={ready:['АЛКОРАМКА','Пробел в момент удара. Держи себя в руках.','Ритм влияет только на волнение.'],instructions:['−35 °C  /  РЕМОНТ','Нажимай буквы, пока не кончилось тепло.','20 действий · WASD'],frozen:['ЗАМЁРЗ','Пальцы не слушаются. Отогрей руки.','Попробовать ещё раз'],miss:['СТОЛ УПАЛ','Нажми пробел сразу после удара.','Ещё одна попытка']}
 if(hints[mode]){let [a,b,d]=hints[mode];panel(127,157,706,228);mid(a,207,29,gold);mid(b,254,19);mid(d,291,18,ice);mid('[ ПРОБЕЛ ]',352,22)}
 if(mode==='catch'||mode==='screw'){
  const catching=mode==='catch',wait=catching&&t<1,turns=events.turn||0
  const label=catching?(wait?'Приготовься…':'ПРОБЕЛ  ·  Лови стол!'):'ПРОБЕЛ  ·  Затянуть  '+turns+'/5'
  const center=live.hero.x<490?705:244
  panel(center-153,446,306,61)
  txt(label,center,474,18,cream,'center')
  rect(center-137,486,274,7,'#34445c')
  rect(center-137,486,274*(catching?clamp((3-t)/2):turns/5),7,wait?gold:ice)
 }
 if(['pulse','green'].includes(mode)){
 pic('inspection',0,0,960,540)
 if(mode=='green'){g.shadowColor='#36ff99';g.shadowBlur=16;rect(513,112,15,98,'#53ffab');g.shadowBlur=0}
 for(let i=0;i<Math.min(tries,9);i++)rect(583+(i*19)%40,98+(time*47+i*23)%52,3,7,ice)
 rect(0,382,960,158,'#051324e6')
 let d=Math.abs((t-1)/.75-Math.round((t-1)/.75))
 if(mode=='green')mid('ПРОХОД РАЗРЕШЁН',457,26,ice)
 else{mid('ПРОБЕЛ  ·  В ТАКТ ПУЛЬСУ',409,21);rect(155,448,650,13,'#324967');rect(155,448,650*t/17,13,ice);
  const size=Math.round(4+4*(1-2*d)),color=flash<0?'#f04140':d<.25?ice:gold
  const heart=['011101110','111111111','111111111','111111111','011111110','001111100','000111000','000010000']
  for(let row=0;row<heart.length;row++)for(let col=0;col<9;col++){
   if(heart[row][col]==='1')rect(480+Math.round((col-4.5)*size),456+(row-4)*size,size,size,row===1&&col===2?'#ffffff':color)
  }
  mid('Самообладание  '+hits+' / 21',527,16)}}
 if(mode=='fix'){repairMeter()
 if(t%5<3.9)chiefBubble(rush[Math.floor(t/5)%4])}
 if(mode=='success')bubble('Трансформатор снова в строю',480,80)}
function draw(){
 g.clearRect(0,0,W,H)
 if(['home','exit','end'].includes(mode)){
  // Shallow ripples beneath the lit bridge, leaving the skyline clear.
  for(let [i,x] of [537,577,619,662,697,733,768,802,841,870,896,917].entries()){
   for(let j=0;j<6;j++){
    const phase=time*1.6+i*13+j*3
    g.globalAlpha=.12+.1*Math.sin(phase)
    rect(x+Math.sin(phase*.8)*3-4,336+j*5-i*1.3,6+3*Math.sin(phase),1,gold)
   }
  }
  if(mode==='home'&&ui.className==='home')menuPortrait()
  g.globalAlpha=.67;snow(106,14);g.globalAlpha=1;return
 }
 if(s==1||s==5||mode=='car'||mode=='off')cinema();else world()
 if(s==5&&!['credits','sofa'].includes(mode)||mode=='desk'&&t>3)phone()
 mini()
 if(cuts[mode]){g.globalAlpha=clamp((t-cuts[mode][0]+.48)*2.1);rect(0,0,W,H,'black');g.globalAlpha=1;if(seen[mode]||debug)txt('F · пропустить',786,514,16)}
 if(debug)txt('F8 · ТЕСТ',14,524,14,gold)}
