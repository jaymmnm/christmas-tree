
const icons={
 comet:'M15 2l1.8 5.2L22 9l-5.2 1.8L15 16l-1.8-5.2L8 9l5.2-1.8Z M9 14l-7 7 M13 16l-5 5 M8 10l-5 5',
 wind:'M3 8h9a3 3 0 1 0-3-3 M2 12h17a2.8 2.8 0 1 0-2.8-2.8 M5 16h9a2.8 2.8 0 1 1-2.8 2.8',
 note:'M9 17V5l12-2v12 M9 9l12-2 M9 17a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0 M21 15a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',
 equalizer:'M3 10v4 M7.5 6v12 M12 3v18 M16.5 8v8 M21 5v14',
 heart:'M12 21C9 18 2 14 2 8a5 5 0 0 1 10-1A5 5 0 0 1 22 8c0 6-7 10-10 13Z',
 sleigh:'M3 18Q4 20 8 20H18Q22 20 22 16 M6 15H15Q20 15 20 9Q20 6 17 8L15 11H8Q8 6 3 6Q5 9 4 12Q4 15 6 15Z M8 15L7 20 M15 15L16 20 M12 2v6 M9 5h6',
 full:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 replay:'M4 12a8 8 0 1 0 2-5 M3 3v6h6',pause:'M8 5v14 M16 5v14',play:'M6 4v16l13-8Z',
 palm:'M7 13V5a1.6 1.6 0 0 1 3.2 0v6V3a1.6 1.6 0 0 1 3.2 0v8V4.5a1.6 1.6 0 0 1 3.2 0V12 7.5a1.6 1.6 0 0 1 3.2 0v7.1c0 9-10 9.6-13 4.8L2.5 13c-1.1-2.1.8-3.5 2.5-2Z',
 mute:'M3 9h4l5-5v16l-5-5H3Z M16 10l5 5 M21 10l-5 5',sound:'M3 9h4l5-5v16l-5-5H3Z M16 8q4 4 0 8 M19 5q7 7 0 14',
 picture:'M3 4h18v16H3Z M3 16l5-5 5 5 4-4 4 4 M14 8a1.4 1.4 0 1 1 0 .1Z',
 save:'M12 2v13 M7 10l5 5 5-5 M4 15v6h16v-6',eye:'M2 12q10-15 20 0-10 15-20 0Z M15 12a3 3 0 1 1 0-.1Z',
 close:'M5 5l14 14 M5 19 19 5',left:'M16 5l-7 7 7 7',right:'M8 5l7 7-7 7'
};
function icon(el,key){
 let svg=el.querySelector('svg');
 if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');el.prepend(svg)}
 svg.innerHTML='<path d="'+icons[key]+'"/>';
}
for(let b of document.querySelectorAll('[data-icon]'))icon(b,b.dataset.icon);
let toastID;
function notify(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastID);toastID=setTimeout(()=>$('toast').hidden=true,3400)}
const caption=(id,str)=>$(id).querySelector('span').textContent=str;
function press(id,y){$(id).setAttribute('aria-pressed',String(y))}
function toggleUI(){wishList(false);let hidden=!$('top').hidden;$('top').hidden=$('foot').hidden=hidden;$('restore').hidden=!hidden}
$('restore').onclick=$('hide').onclick=toggleUI;
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{notify('当前浏览器不支持全屏，可点眼睛图标隐藏操作栏')}
};
if(!document.fullscreenEnabled)$('full').hidden=true;
let ac,enabled=false;
function bell(note,delay=0,duration=1.83,volume=.072){
  if(!enabled||!ac)return;
  const f=440*2**((note-69)/12),start=ac.currentTime+delay;
  for(const [ratio,gain] of [[1,1],[2.008,.36],[3.99,.09]]){
    let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*ratio;g.gain.setValueAtTime(.00001,start);
    g.gain.exponentialRampToValueAtTime(volume*gain,start+.016);g.gain.exponentialRampToValueAtTime(.00001,start+duration/Math.sqrt(ratio));
    o.connect(g).connect(ac.destination);o.start(start);o.stop(start+duration+.05);
  }
}
$('sound').onclick=()=>{
  if(!ac)ac=new AudioContext();enabled=!enabled;press('sound',enabled);caption('sound',enabled?'音效开':'音效关');icon($('sound'),enabled?'sound':'mute');
  if(enabled){ac.resume();bell(79);bell(84,.16)}else ac.suspend()
};
const chimes=[[2.1,88],[2.22,84],[2.35,79],[4.41,62],[5.55,74],[6.13,79],[6.54,86],[7.66,81],[8.20,86],[8.82,90],[9.34,60],[9.51,72],[10.1,76],[10.64,79],[11.24,84],[11.76,86],[12.28,88],[12.85,91],[13.42,93],[13.99,96],[14.04,79],[14.15,84],[14.43,88],[16.09,74],[16.25,79],[16.43,83],[16.77,86]];
// Scene changes, including the camera switch, leave the music timeline alone.
function resetScene(){
 resetWishes();resetSigns();wishList(false);clearFlight();resetLove();resetTreeTone();tm=clock=album=spinOffset=target=0;musicLight.pulse=musicLight.chorus=0;albumGoal=false;lastStamp=0;
}
function replayAll(){
 resetScene();song.currentTime=0;syncLyrics(0,true);playSong()
}
function practice(){
  resetScene();tm=6.83;target=7.42;startFlight();
  if(!cameraOn)notify('拖动画面试飞，或点「开启手势」用食指引导');
}
$('pilot').onclick=()=>canRecall()?recallSleigh():practice();
const gains=[['标准',1.17,1.13],['高',1.75,1.59],['极高',2.28,2.05]];
let gain=1;
$('gain').onclick=()=>{
 gain=(gain+1)%gains.length;
 caption('gain','灵敏度 · '+gains[gain][0]);
 flight.anchor=null;
};
$('love').onclick=()=>celebrate();
function wishList(open){
 $('wishList').hidden=!open;$('wishes').setAttribute('aria-expanded',String(open))
}
$('wishes').onclick=()=>wishList($('wishList').hidden);
$('wind').onclick=()=>{blowSnow(-wishes.dir);wishList(false)};
$('bigHeart').onclick=()=>{beginWish(wishes.mode?'return':'heart');wishList(false)};
$('meteor').onclick=()=>{beginWish('wish');wishList(false)};
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#wishes,#wishList')&&!$('wishList').hidden)wishList(false)
});
function cue(n){
 if(wishes.mode&&n!==2){beginWish('return');return}
 if(n===1){if(tm>=14.35){showAlbum(true);return}if(tm>4.16)resetScene();tm=max(2,tm);target=4.16}
 else if(n===2){if(canRecall()){recallSleigh();return}if(tm>7.42)return;tm=max(tm,4.16);target=7.42}
 else if(n===3){if(tm>=14.35){showAlbum(!albumGoal);return}tm=max(tm,7.41);target=14.97}
 if(reduced){tm=target;if(tm>=14.35)clearFlight()}
}
function showAlbum(open){
 signs.treeUntil=0;signs.treeAim=null;
 resetWishes(true);
 clearFlight();resetLove();albumGoal=open;tm=max(14.97,tm);target=tm;if(open)bell(84);
 // Opening early cancels the launch, but the tree still takes the chosen color.
 if(open&&tintChange)tintChange.start=min(tintChange.start,clock-.29);
 love.armed=prevGesture!=='heart'&&prevGesture!=='pinch';
}
function advance(){
 if(wishes.mode){beginWish('return');return}
 if(tm<2)cue(1);else if(tm<4.2)cue(2);else if(tm<7.55)cue(3);else if(tm<14.35){clearFlight();tm=14.9;target=14.97}
 else showAlbum(!albumGoal)
}
$('replay').onclick=replayAll;
function setHint(){
 const steering=target===7.42&&tm>=6.82;
 const recall=canRecall();
 const mode=wishes.mode;
 $('love').hidden=!loveReady();
 const show=tm>=14.36&&(!mode||mode==='heart');
 if($('wishes').hidden===show||$('wishes').dataset.scene!==mode){
   $('wishes').hidden=!show;$('wishes').dataset.scene=mode;
   wishList(false);$('wind').hidden=!!mode;
   caption('bigHeart',mode?'返回圣诞树':'星光爱心');
   $('bigHeart').title=mode?'握拳返回圣诞树':'单手食指和拇指交叉比心，其余三指收起，稍停一下';
   $('bigHeart').querySelector('small').textContent=mode?'握拳 · B':'交叉比心 · B'
 }
 $('gain').hidden=!cameraOn||!steering;
 $('pilot').hidden=steering||flight.recalled;
 const label=recall?'召回雪橇':'操控雪橇';
 if($('pilot').querySelector('span').textContent!==label){caption('pilot',label);$('pilot').setAttribute('aria-label',label)}
 let hint='';
 if(cameraLoading)hint='正在准备手势识别…';
 else if(mode==='heart')hint=cameraOn?'竖起拇指许愿　·　握拳返回圣诞树':'按 M 看流星雨　·　点击画面返回圣诞树';
 else if(mode)hint='';
 else if(tm>=14.35&&albumGoal)hint=cameraOn?'食指指住照片 0.3 秒放大　·　握拳收起　·　按数字键 2 召回雪橇':'拖动相册旋转　·　点击照片放大　·　点空白收起';
 else if(tm>=14.36&&cameraOn&&album===0&&performance.now()<signs.treeUntil)hint='食指指向圣诞树展开照片　·　指住照片 0.3 秒放大';
 else if(tm>=14.35)hint=album>0?'正在收起照片…':cameraOn?'比二下大雪　·　张手看照片　·　单捏烟花　·　交叉比心　·　点赞许愿':'点礼盒看照片　·　左右滑动吹雪　·　点「心愿」看更多';
 else if(steering){
   if(!cameraOn)hint=flight.recalled?'拖动控制雪橇　·　轻点画面飞回树上':'拖动控制雪橇　·　轻点画面点亮树';
   else if(flight.recalled)hint='只伸食指控制雪橇　·　捏指飞回树上';
   else hint='只伸食指引导雪橇　·　捏指点亮树';
 }
 else if(flight.recalled)hint='雪橇正在飞回圣诞树';
 else if(recall)hint='按数字键 2 或点上方按钮召回雪橇';
 else if(cameraOn)hint=target===0?'张开手掌，让星光散开':target===4.16?'伸出食指或握拳，召唤雪橇':target===7.42?'伸出食指，准备控制雪橇':'星光正在飞向圣诞树';
 else hint=tm<2?'点击画面，散开星光':tm<4.17?'点击画面，召唤雪橇':tm<7.56?'点击画面，点亮圣诞树':'星光正在飞向圣诞树';
 if(hint!==phase){phase=hint;$('hint').textContent=hint}
}
function frame(stamp){
 requestAnimationFrame(frame);
 if(!$('welcome').hidden){
   if(!document.hidden)render(14.97,reduced?0:stamp/1000,0);
   return
 }
 const dt=lastStamp?min(.18,(stamp-lastStamp)/1000):0;lastStamp=stamp;
 if(lightbox<0&&!document.hidden){
   const old=tm;tm=min(tm+dt*(flight.recalled?1.5:1),target);clock+=dt;
   if(flight.recalled&&old<10.93&&tm>=10.93)bell(88);
   else if(!flight.recalled&&enabled)for(const [ts,n] of chimes)if(old<ts&&tm>=ts)bell(n);
   updateFlight(dt);
   if(selection.slot>=0&&!reduced&&!pointer)spinOffset-=dt*.178;
   const goal=albumGoal?1:0;
   album=reduced?goal:album+Math.sign(goal-album)*min(abs(goal-album),dt/.67);
   // Compare camera frames in capture order. Only fall back to the display
   // clock when no recent detection has arrived.
   if(love.pending&&stamp-love.lastSample>170)finishPinch(stamp);
   updateMusicLights(song,dt)
 }
 setHint();
 if(!document.hidden){render(tm,reduced?0:clock,album);syncLyrics(song.currentTime)}
}
function keys(e){
 if(!$('welcome').hidden)return;
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 if(lightbox>=0){
   if(e.key==='ArrowLeft')showPhoto(lightbox-1);
   if(e.key==='ArrowRight')showPhoto(lightbox+1);
   return
 }
 if(e.code==='Space'&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
 switch(e.key.toLowerCase()){
  case 'r':replayAll();break;case 'h':toggleUI();break;
  case '1':case '2':case '3':cue(Number(e.key));break;
  case ' ':case 'arrowright':e.preventDefault();advance();break;
  case 'p':toggleSong();break;
  case 'f':celebrate();break;
  case 'w':$('wind').click();break;
  case 'b':$('bigHeart').click();break;
  case 'm':$('meteor').click();break;
  case 'escape':if(!$('wishList').hidden)wishList(false);else if(wishes.mode)beginWish('return');else if($('top').hidden)toggleUI();break;
 }
}
addEventListener('keydown',keys);
addEventListener('resize',resize);
calm.addEventListener('change',()=>{reduced=calm.matches;if(reduced)resetScene()});
let pointer=null;
function bindScene(el){
 el.onpointerdown=e=>{
  if(!e.isPrimary)return;
  clearSelection();pointer={id:e.pointerId,x:e.clientX,y:e.clientY,offset:spinOffset,moved:false,
    canSteer:tm>=6.82&&tm<=7.55,ox:flight.active?flight.x:art.cx/W,oy:flight.active?flight.y:art.cy/H-.007};
  el.setPointerCapture(e.pointerId)
 };
 el.onpointermove=e=>{
  if(!pointer&&e.pointerType==='mouse'&&loveReady())traceFinger(e.clientX/innerWidth,e.clientY/innerHeight);
  if(!pointer||pointer.id!==e.pointerId)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
  if(hypot(dx,dy)>6)pointer.moved=true;
  if(!pointer.moved)return;
  if(pointer.canSteer&&tm<=7.55){
    tm=min(tm,7.42);target=7.42;startFlight();flight.anchor=null;flight.seen=clock;
    aimSleigh(pointer.ox+dx/el.clientWidth,pointer.oy+dy/el.clientHeight);
  }else if(album>.4&&!flight.recalled)spinOffset=pointer.offset+dx*D/W*2.9
 };
 el.onpointercancel=()=>pointer=null;
 el.onpointerup=e=>{
  if(!pointer||pointer.id!==e.pointerId)return;
  const dragged=pointer.moved||hypot(e.clientX-pointer.x,e.clientY-pointer.y)>6;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
  pointer=null;
  if(dragged){
    if(!albumGoal&&abs(dx)>min(88,.16*innerWidth)&&abs(dx)>abs(dy)*1.28)blowSnow(Math.sign(dx));
    return
  }
  const x=e.clientX*D,y=e.clientY*D;
  const p=albumGoal&&cardAt(x,y);
  if(p){showPhoto(p.idx,p);return}
  advance();
 };
}
bindScene(canvas);
function showPhoto(n,card){
 clearSelection();love.pending=null;
 if(!photos.length)return;
 lightbox=(n+photos.length)%photos.length;
 const pic=photos[lightbox];$('enlarged').src=pic.src||pic.toDataURL();
 $('position').textContent=(lightbox+1)+' / '+photos.length;
 if($('viewer').open)return;
 const viewer=$('viewer'),img=$('enlarged');
 viewer.showModal();signs.blockPoint=true;
 if(!card||reduced)return;
 const source=img.src;
 img.decode().then(()=>{
   if(!viewer.open||img.src!==source)return;
   const box=img.getBoundingClientRect();
   const x=card.px/D-box.left-box.width*.5,y=card.py/D-box.top-box.height*.5;
   img.animate([{transform:'translate('+x+'px,'+y+'px) rotate('+card.tilt+'rad) scale('+card.w/(box.width*D)+')'},
                {transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.22,1)'})
 }).catch(()=>{})
}
$('viewer').onclose=()=>{lightbox=-1;$('enlarged').removeAttribute('src')};
$('viewer').onclick=e=>{if(e.target===$('viewer'))$('viewer').close()};
$('exit').onclick=()=>$('viewer').close();
$('prev').onclick=()=>showPhoto(lightbox-1);$('next').onclick=()=>showPhoto(lightbox+1);
$('choose').onclick=()=>$('files').click();
async function readPictures(files){
 if(!files.length)return;
 let selection=Array.from(files).slice(0,24),results=[];notify('正在本机处理照片…');
 for(const file of selection){
   let url=URL.createObjectURL(file);
   try{
     let im=await decodeImage(url),scale=min(1,1450/max(im.width,im.height)),out=surface(max(1,Math.round(im.width*scale)),max(1,Math.round(im.height*scale)));
     let c=out.getContext('2d');c.fillStyle='#101529';c.fillRect(0,0,out.width,out.height);c.drawImage(im,0,0,out.width,out.height);
     results.push(out.toDataURL('image/jpeg',.91));
   }catch{}finally{URL.revokeObjectURL(url)}
 }
 if(!results.length){notify('没能读取照片，试试 JPG 或 PNG 文件');return}
 await loadPhotos(results);spinOffset=0;showAlbum(true);
 notify('已载入 '+results.length+' 张照片'+(files.length>results.length?'，其余已跳过':'')+'。点「保存副本」可保留照片')
}
$('files').onchange=async e=>{await readPictures(e.target.files);e.target.value=''};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();readPictures(e.dataTransfer.files)});
$('save').onclick=async()=>{
 if(!custom.length)return;
 const pictures=custom.slice();
 $('save').disabled=true;
 try{
 notify('正在准备离线副本…');
 await prepareVision();
 const clone=document.documentElement.cloneNode(true),find=id=>clone.querySelector('#'+id);
 find('custom').textContent=JSON.stringify(pictures);
 find('song').removeAttribute('src');
 find('save').disabled=false;find('upgrade').hidden=true;
 clone.querySelector('body').classList.add('arriving');find('welcome').hidden=false;
 find('enlarged').removeAttribute('src');find('viewer').removeAttribute('open');find('toast').hidden=true;find('toast').textContent='';
 for(let id of ['top','foot'])find(id).hidden=false;
 find('gain').hidden=find('love').hidden=true;find('pilot').hidden=false;find('gain').querySelector('span').textContent='灵敏度 · 高';
 find('lyrics').replaceChildren();find('lyrics').removeAttribute('data-active');
 find('wishes').hidden=find('wishList').hidden=true;find('wishes').removeAttribute('data-scene');find('wishes').setAttribute('aria-expanded','false');
 find('restore').hidden=true;find('hint').textContent='';
 const url=URL.createObjectURL(new Blob(['<!doctype html>\n',clone.outerHTML],{type:'text/html;charset=utf-8'}));
 let a=document.createElement('a');a.href=url;a.download='星光圣诞树-我的照片.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
 notify('副本含本机照片，不含音乐和歌词，请妥善保管')
 }catch{notify('离线资源未能下载，请检查网络和登录状态后重试')}
 finally{$('save').disabled=false}
};


// Local hand tracking. The camera is opened only from the hand control.
let detectorPromise=null,cameraOn=false,cameraLoading=false,stream=null,session=0;
const feed=Object.assign(document.createElement('video'),{muted:true,autoplay:true,playsInline:true});
function unpack(data){
 const raw=atob(data),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return bytes
}
async function createHandModel(packed){
   const arr=JSON.parse(packed);
   const urls=arr.slice(0,3).map((a,i)=>URL.createObjectURL(new Blob([unpack(a)],{type:i===2?'application/wasm':'text/javascript'})));
   try{
     const {HandLandmarker}=await import(urls[0]);
     return await HandLandmarker.createFromOptions({wasmLoaderPath:urls[1],wasmBinaryPath:urls[2]},{
       baseOptions:{modelAssetBuffer:unpack(arr[3]),delegate:'CPU'},runningMode:'VIDEO',numHands:1,
       minHandDetectionConfidence:.48,minHandPresenceConfidence:.47,minTrackingConfidence:.5
     })
   }finally{urls.forEach(u=>URL.revokeObjectURL(u))}
}
async function detector(){
 if(detectorPromise)return detectorPromise;
 detectorPromise=createHandModel($('runtime').textContent);
 try{return await detectorPromise}catch(e){detectorPromise=null;throw e}
}
// The worker receives only one outstanding frame. Keep inference off the
// animation thread without building up a queue of stale steering positions.
function handWorkerMain(){
 let model;
 self.onmessage=async({data})=>{
   try{
     if(data.packed){
       model=await createHandModel(data.packed);
       self.postMessage({ready:true});
     }else{
       const hands=model.detectForVideo(data.frame,data.stamp);
       self.postMessage({hands:hands.landmarks})
     }
   }catch(error){self.postMessage({error:error.message||'Hand detection failed'})}
   finally{data.frame?.close()}
 };
}
let handWorker=null;
function createHandWorker(){
 const code=[unpack.toString(),createHandModel.toString(),'('+handWorkerMain.toString()+')()'].join('\n');
 const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
 let worker;
 try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
 let pending=null;
 function finish(error,result){
   if(!pending)return;
   const {resolve,reject,timer}=pending;pending=null;clearTimeout(timer);
   if(error)reject(error);else resolve(result)
 }
 worker.onmessage=({data})=>finish(data.error?new Error(data.error):null,data.hands);
 worker.onerror=e=>{e.preventDefault();finish(new Error(e.message||'Worker unavailable'))};
 function request(data,transfer=[]){
   return new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>finish(new Error('Worker timed out')),data.packed?10000:3000);
     pending={resolve,reject,timer};
     try{worker.postMessage(data,transfer)}catch(e){data.frame?.close();finish(e)}
   })
 }
 return {
   init:()=>request({packed:$('runtime').textContent}),
   detect:(frame,stamp)=>request({frame,stamp},[frame]),
   close(){worker.terminate();finish(new Error('Worker closed'))}
 }
}
function classify(pts,ratio=1){
 if(!pts)return '';
 const dist=(i,j)=>hypot((pts[i].x-pts[j].x)*ratio,pts[i].y-pts[j].y,(pts[i].z-pts[j].z)*ratio*.48);
 const unit=max(dist(5,17),dist(0,9)*.76);
 if(unit<.05)return '';
 const fingers=[8,12,16,20].map(i=>dist(i,0)>dist(i-2,0)*1.13&&dist(i,i-3)>.64*unit);
 const straight=fingers.filter(Boolean).length,gap=dist(4,8)/unit;
 const fingerReach=dist(0,8)/unit,thumbReach=dist(0,4)/unit;
 const others=fingers.slice(1).filter(Boolean).length;
 // The extended index steers. Infer a finger heart only in the lit-tree scene.
 const two=fingers[0]&&fingers[1]&&others===1&&gap>.56&&dist(8,12)>.41*unit;
 if(two)return 'two';
 // A folded fist also brings both tips close. Require them to project past the knuckles.
 if(tm>=14.36){
   if(others<=1&&gap>.115&&gap<.78&&fingerReach>1.39&&thumbReach>1.25&&
      max(fingerReach,thumbReach)>1.56&&dist(8,5)>.39*unit&&
      max(dist(8,12),dist(4,12))>.34*unit&&crossedTips(pts,ratio,unit))return 'heart';
   // Only a thumb clearly above a curled hand counts. A plain fist still closes the album.
   const top=min(...[5,8,9,12,13,16,17,20].map(i=>pts[i].y));
   const lift=pts[2].y-pts[4].y;
   if(straight<=1&&!fingers[0]&&gap>.56&&top-pts[4].y>.155*unit&&
      lift>.48*unit&&lift>abs(pts[2].x-pts[4].x)*ratio*.82&&dist(4,5)>.49*unit)return 'thumb';
   const raised=fingerReach>1.38&&thumbReach>1.20&&
     (dist(8,12)>.32*unit||fingerReach>1.79||dist(8,0)>dist(6,0)*1.015);
   const touching=gap<.38&&fingerReach>1.43&&thumbReach>1.22&&dist(8,5)>.48*unit;
   if((others<=1&&gap<.42&&raised)||touching)return 'pinch'
 }
 const lifted=fingerReach>1.52&&thumbReach>1.38&&(dist(8,12)>.41*unit||fingerReach>1.87);
 if(others===0&&gap>.55&&fingerReach>1.42&&dist(8,0)>dist(6,0)*1.085&&dist(8,5)>.56*unit)return 'point';
 if(straight>=3&&gap>.57)return 'open';
 if(tm<14.36&&((gap<.53&&lifted)||(straight>=1&&(gap<.43||dist(4,12)<.36*unit))))return 'pinch';
 if(!straight&&dist(8,0)<1.5*unit)return 'closed';
 if(tm<14.36&&gap<.55&&fingerReach>1.46)return 'pinch';
 if(tm>=14.36&&gap>.94)return 'released';
 return ''
}
// In a finger heart both tips extend past the other finger, unlike a pinch.
// Signed distances in palm units keep the test independent of hand and tilt.
function crossedTips(p,ratio,unit){
 function side(i,j,k){
   const dx=(p[j].x-p[i].x)*ratio,dy=p[j].y-p[i].y;
   return (dx*(p[k].y-p[i].y)-dy*(p[k].x-p[i].x)*ratio)/(unit*max(.001,hypot(dx,dy)))
 }
 function crosses(thumb,index){
   const a=side(thumb,4,8),b=side(index,8,4);
   if(a*b>=0||min(abs(a),abs(b))<.04||max(abs(a),abs(b))<.085)return false;
   // Allow the joint itself to sit on the crossing in a bent finger.
   return side(thumb,4,index)*Math.sign(a)<.045&&side(index,8,thumb)*Math.sign(b)<.045
 }
 return crosses(2,6)||crosses(3,6)||crosses(2,7)
}
let prevGesture='',gestureSince=0,lastAction=0;
function steerHand(pts,gesture,stamp){
 if(lightbox>=0||pointer||target!==7.42||tm<6.82){
   flight.anchor=null;return
 }
 if(!pts||gesture!=='point'){
   if(clock-flight.seen>.24)flight.anchor=null;
   return
 }
 startFlight();
 const f=flight,tip=pts[8],[,gx,gy]=gains[gain];
 // Mirror the fingertip. Filter tiny tremors, but let deliberate steps through.
 const x=.5+(.5-tip.x)*gx,y=.47+(tip.y-.365)*gy;
 if(!f.anchor||clock-f.seen>.22)f.anchor={x,y,dx:0,dy:0};
 const a=f.anchor,step=hypot(x-a.x,y-a.y);
 if(step>.0016){
   const weight=.38+.60*smooth(.002,.031,step);
   a.x=mix(a.x,x,weight);a.y=mix(a.y,y,weight)
 }
 f.seen=clock;
 aimSleigh(a.x+a.dx,a.y+a.dy);
 // Absorb travel past an edge so reversing the finger starts moving immediately.
 a.dx=f.tx-a.x;a.dy=f.ty-a.y;
}
// A crossed pose can pass through a pinch. Give it priority before firing.
const crossHoldMs=180,pinchWaitMs=620,heartReleaseMs=410;
function finishPinch(stamp){
 const tap=love.pending;
 if(!tap)return;
 if(tap.kind==='heart'){
   if(stamp-tap.last>190)love.pending=null;
   return
 }
 if(stamp<tap.until)return;
 love.pending=null;
 if(!tap.confirmed)return;
 if(prevGesture==='two'&&stamp-gestureSince>=165)return;
 if(loveReady())celebrate(tap)
}
function trackHeart(gesture,stamp,hand){
 if(lightbox>=0||wishes.mode)return;
 if(tm<14.36){
   // Holding the pinch that lit the tree cannot fire another effect.
   if(tm>7.56&&gesture!=='pinch'&&prevGesture===gesture&&stamp-gestureSince>=150)love.armed=true;
   return
 }
 if(stamp-love.lastSample>210)love.released=null;
 love.lastSample=stamp;
 if(gesture==='heart'&&hand&&love.armed){
   love.tip=love.released=null;
   const pose=love.pending;
   if(pose?.kind!=='heart'||stamp-pose.last>190){
     love.pending={kind:'heart',start:stamp,last:stamp,count:1};
     return
   }
   pose.last=stamp;
   if(++pose.count>=3&&stamp-pose.start>=crossHoldMs){
     beginWish('heart');love.armed=false
   }
   return
 }
 if(love.pending?.kind==='heart'&&gesture&&gesture!=='pinch')love.pending=null;
 finishPinch(stamp);
 if(gesture==='pinch'&&hand){
   love.released=null;
   if(!love.armed){
     if(loveReady())fingerTrail(hand);
     return
   }
   if(!loveReady()||clock-love.at<2.35)return;
   const tap=love.pending;
   if(tap?.kind==='heart')return;
   if(tap){
     if(stamp-tap.start>=25&&stamp-tap.last<210)tap.confirmed=true;
     tap.last=stamp;
     return
   }
   const x=1-(hand[4].x+hand[8].x)*.5,y=(hand[4].y+hand[8].y)*.5;
   love.tip={x,y,t:clock};
   love.pending={...love.tip,kind:'pinch',start:stamp,last:stamp,confirmed:false,until:stamp+pinchWaitMs};
   return
 }
 const released=hand&&['point','closed','open','released'].includes(gesture);
 if(!love.armed&&released){
   if(love.released===null||prevGesture!==gesture)love.released=stamp;
   if(stamp-love.released>=heartReleaseMs)love.armed=true
 }else love.released=null;
 if(gesture==='point'&&hand&&loveReady())traceFinger(1-hand[8].x,hand[8].y)
}
function trackAction(gesture,stamp,hand){
 trackHeart(gesture,stamp,hand);
 if(wishes.mode)return;
 if(gesture==='open'&&love.pending)gestureSince=stamp;
 if(prevGesture!==gesture){prevGesture=gesture;gestureSince=stamp;return}
 if(!gesture||lightbox>=0||stamp-gestureSince<145||stamp-lastAction<500)return;
 if(tm>=14.36){
   if(gesture==='open'&&!albumGoal&&!love.pending&&stamp-gestureSince>=350)showAlbum(true);
   else if(gesture==='closed'&&albumGoal)showAlbum(false);
   else return;
 }else if(target<2&&gesture==='open')cue(1);
 else if(target===4.16&&tm>2.84&&(gesture==='closed'||gesture==='point'))cue(2);
 else if(target===7.42&&tm>=6.82&&gesture==='pinch'&&stamp-gestureSince>=245&&(!flight.recalled||flight.age>.83)){
   love.armed=false;cue(3)
 }
 else return;
 lastAction=stamp;
}
function stopHands(){
 resetSigns();
 love.pending=love.tip=love.released=null;
 session++;cameraLoading=cameraOn=false;flight.anchor=null;prevGesture='';
 handWorker?.close();handWorker=null;
 if(stream)stream.getTracks().forEach(track=>track.stop());
 stream=null;feed.srcObject=null;press('hands',false);caption('hands','开启手势');
}
async function beginHands(){
 if(cameraLoading||cameraOn){stopHands();notify('手势已关闭，可点击画面继续');return}
 if(!navigator.mediaDevices?.getUserMedia){notify('这里无法使用摄像头。可以用电脑端 Chrome 或 Edge 打开，也可以点击画面');return}
 const id=++session;cameraLoading=true;caption('hands','取消');press('hands',true);
 try{
   let acquired=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:30},facingMode:'user'},audio:false});
   if(session!==id){acquired.getTracks().forEach(t=>t.stop());return}
   stream=acquired;feed.srcObject=acquired;
   acquired.getVideoTracks()[0].onended=()=>{if(session===id)stopHands()};
   await feed.play();
   if(session!==id)return;
   if(!$('runtime').textContent.length)notify('正在加载手势识别，画面只在本机处理');
   await prepareVision();
   if(session!==id)return;
   let model=null;
   if(typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&typeof createImageBitmap==='function'){
     try{
       handWorker=createHandWorker();
       await handWorker.init()
     }catch(error){
       if(session!==id)return;
       handWorker?.close();handWorker=null
     }
   }
   if(!handWorker)model=await detector();
   if(session!==id)return;
   cameraLoading=false;cameraOn=true;caption('hands','关闭手势');prevGesture='';lastAction=0;
   if(tm>=6.82&&tm<=7.56){
     target=7.42;tm=min(tm,target);flight.anchor=null;
     notify(flight.recalled?'只伸食指控制雪橇，捏指飞回树上':'只伸食指引导雪橇，捏合拇指和食指点亮树')
   }
   else if(tm>=14.36){
     tm=target=max(tm,14.97);love.armed=true;
     notify('比二下大雪，捏一下放烟花，食指和拇指交叉比心，竖起拇指许愿。');
   }
   else if(tm>7.56){target=14.97;notify('圣诞树成形后，伸出食指和中指比二，停留 0.3 秒下大雪')}
   else{resetScene();notify('手势已开启。请让整只手出现在镜头里')}
   let lastVideo=-1,misses=0,exposure=1,busy=false;
   const recovery=surface(480,Math.round(480*feed.videoHeight/feed.videoWidth)),boost=recovery.getContext('2d');

   async function loop(){
     if(session!==id||!cameraOn)return;
     if(feed.requestVideoFrameCallback)feed.requestVideoFrameCallback(loop);
     else setTimeout(loop,30);
     if(busy||document.hidden||feed.readyState<2||feed.currentTime===lastVideo)return;
     busy=true;
     try{
         lastVideo=feed.currentTime;const now=performance.now();
         // Use one input surface so a dark-frame recovery keeps the same dimensions.
         if(misses===2||misses>2&&misses%4===2){
           exposure=exposure===1?1.7:exposure===1.7?2.2:1;
         }
         boost.filter=exposure===1?'none':'brightness('+exposure+')';
         boost.drawImage(feed,0,0,recovery.width,recovery.height);
         let hands;
         if(handWorker){
           try{
             const frame=await createImageBitmap(recovery);
             if(session!==id){frame.close();return}
             hands=await handWorker.detect(frame,now)
           }catch(error){
             if(session!==id)return;
             handWorker.close();handWorker=null;model=await detector();return
           }
         }else hands=model.detectForVideo(recovery,now).landmarks;
         if(session!==id||document.hidden)return;
         misses=hands.length?0:misses+1;
         processHands(hands,feed.videoWidth/feed.videoHeight,now)
     }catch(error){
       if(session!==id)return;
       console.error(error);stopHands();notify('手势已停止，点击画面可继续演出')
     }finally{busy=false}
   }
   loop()
 }catch(e){
   if(session!==id)return;
   console.warn(e);stopHands();
   notify(e.name==='NotAllowedError'?'没有获得摄像头权限，仍可用点击或按键控制':'无法启用手势，请检查摄像头或用点击控制')
 }
}
$('hands').onclick=beginHands;
addEventListener('pagehide',stopHands);
async function start(){
  prepareLyrics();showMusicState();song.volume=.55;
  press('sound',false);caption('sound','音效关');caption('hands','开启手势');press('hands',false);
  resize();render(14.97,0,0);
  initAlbum().catch(()=>notify('示例未能打开，仍可导入自己的照片'));
  requestAnimationFrame(frame)
}
start();
