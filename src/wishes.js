
// Each effect has its own clock. Pausing the song never pauses the scene.
const aimHoldMs=300,aimGapMs=205;
const selection={x:0,y:0,slot:-1,anchorX:0,anchorY:0,since:0,seen:-Infinity,received:-Infinity,held:0,progress:0,trail:[]};
function clearSelection(){
 selection.slot=-1;selection.seen=selection.received=-Infinity;
 selection.held=selection.progress=0;selection.trail.length=0
}
function resetWishes(keepWind=false){
 Object.assign(wishes,{mode:'',progress:0,night:0,ring:0,pose:0});
 if(!keepWind)wishes.gust=-100;
 clearSelection()
}
// Use elapsed time even while the lightbox freezes the tree and carousel.
const windDuration=2.55;
function windAt(age){
 const w=wishes,decay=exp(-2.05*age);
 return {shift:w.windOffset+w.dir*(1-decay)*.77,speed:w.dir*decay,
         power:mix(w.windPower,1,smooth(0,.19,age))*smooth(windDuration,1.66,age)}
}
function blowSnow(dir=1){
 if(tm<14.36||lightbox>=0||wishes.mode)return;
 const w=wishes,now=performance.now()*.001,age=now-w.gust;
 if(age>=windDuration){w.windOffset=w.windPower=0;w.windStart=now}
 else{
   const {shift,power}=windAt(age);
   w.windOffset=shift;w.windPower=power
 }
 w.dir=dir;w.gust=now
}
function beginWish(mode){
 const w=wishes;
 if(tm<14.36||lightbox>=0||w.mode==='wish'||w.mode==='return'||mode===w.mode)return;
 clearSelection();resetLove();albumGoal=false;
 Object.assign(w,{mode,start:clock,from:w.progress,initialRing:w.ring,initialPose:w.pose,gust:-100});
 if(mode==='heart'){bell(79);bell(86,.48);bell(93,1.46)}
 if(mode==='wish'){bell(81);bell(88,.24);bell(93,1.39)}
}
function updateWishes(){
 const w=wishes;
 if(!w.mode)return;
 const age=clock-w.start;
 if(w.mode==='heart'){
   w.pose=reduced?16.5:12.1+age;
   w.progress=reduced?1:smooth(.68,3.1,age);
   w.ring=reduced?1:smooth(3.15,4.65,age);
   return
 }
 const meteor=w.mode==='wish',end=meteor?(reduced?4:8.88):(reduced?0:1.64);
 if(age>=end){resetWishes();return}
 w.pose=w.initialPose+(reduced?0:age);
 w.ring=w.initialRing*smooth(1.65,.18,age);
 w.night=meteor?windowed(age,.55,2.78,end-2.4,end):0;
 w.progress=w.from*smooth(end,meteor?1.16:0,age);
 if(meteor&&!reduced)w.progress=max(w.progress,.43*w.night)
}
const heartBursts=[[3.47,.186,.38,.164,1],[3.96,.841,.29,.154,2],[5.75,.854,.57,.141,1],
 [6.52,.15,.472,.129,2],[7.58,.782,.243,.17,1],[7.97,.216,.342,.157,1],[9.08,.883,.515,.113,2]];
function drawWishSky(time,photo,scale){
 const {mode,start,pose,night,ring,gust}=wishes,age=clock-start;
 if(night>0){
   ctx.resetTransform();ctx.globalCompositeOperation='source-over';
   ctx.fillStyle='rgba(1,4,19,'+night*.68+')';ctx.fillRect(0,0,W,H)
 }
 drawWinter(time,photo,scale);
 const now=performance.now()*.001;
 if(!mode&&now-gust>=windDuration)return;
 ctx.globalCompositeOperation='lighter';coords(0,0,1);
 if(!mode){snowGust(now-wishes.windStart,photo,windAt(now-gust));return}
 if(mode==='wish')fallingStars(reduced?25.8:age+21.57,night);
 if(mode!=='return'&&!reduced)meet(age,0,mode==='wish');
 if(mode==='heart'&&ring>0&&!reduced&&age<12){
   for(const [at,x,y,r,i] of heartBursts){
     const t=age-at;
     if(t>-.66&&t<2.68)bloom(t,W*x,H*y,min(H,W*.83)*r,i===1?blushGold:petal,ice,x<.5?.67:-.67,i,.97*ring,0)
   }
 }
 if(ring>0){
   if(used)paint();
   orbitalPhotos(pose,ring,false);
   coords(0,0,1);ctx.globalCompositeOperation='lighter'
 }
}
// Hit the visible front card first. A narrow margin absorbs fingertip jitter.
function cardAt(x,y,slot=-1,padding=2){
 for(const p of picRects){
   if(slot>=0&&p.slot!==slot)continue;
   const dx=x-p.px,dy=y-p.py,c=cos(p.tilt),s=sin(p.tilt),margin=padding*D;
   if(abs(dx*c+dy*s)<=p.w*.5+margin&&abs(dy*c-dx*s)<=p.h*.5+margin)return p
 }
}
function aimPhoto(tip,stamp){
 const a=selection,elapsed=stamp-a.seen;
 if(elapsed>aimGapMs)clearSelection();
 // Camera timestamps measure the hold. Start the pointer timeout only once
 // the detector returns, so inference time cannot clear a fresh selection.
 a.received=performance.now();
 const x=sat(1-tip.x),y=sat(tip.y);
 const mixBy=a.seen<0?1:.32+.64*smooth(.003,.05,hypot(a.x-x,a.y-y));
 a.x=mix(a.x,x,mixBy);a.y=mix(a.y,y,mixBy);a.seen=stamp;
 a.trail.push([a.x,a.y]);if(a.trail.length>9)a.trail.shift();
 const px=a.x*W,py=a.y*H;
 const p=(a.slot>=0&&cardAt(px,py,a.slot,14))||cardAt(px,py)||cardAt(px,py,-1,7);
 // Crossing one large photo isn't a dwell. Compare with the start of the
 // hold, not the previous frame, so even a slow pass resets the timer.
 if(!p||p.slot!==a.slot||hypot(a.x-a.anchorX,a.y-a.anchorY)>.032){
   a.slot=p?p.slot:-1;a.anchorX=a.x;a.anchorY=a.y;
   a.since=stamp;a.held=a.progress=0;return
 }
 // Don't let a stalled camera or a lost frame finish a hold by itself.
 a.held+=min(120,max(0,elapsed));
 a.progress=sat(a.held/aimHoldMs);
 if(a.progress===1)showPhoto(p.idx,p)
}
function drawPhotoPointer(){
 const a=selection;
 if(a.seen<0)return;
 if(performance.now()-a.received>aimGapMs){clearSelection();return}
 const s=max(.78*D,min(D*1.2,H/800)),x=a.x*W,y=a.y*H;
 ctx.save();ctx.resetTransform();ctx.globalCompositeOperation='lighter';
 a.trail.forEach(([tx,ty],i)=>halo(tx*W,ty*H,7*s,ice,.4*(i+1)/a.trail.length));
 star(x,y,11*s,white,1);halo(x,y,38*s,ice,.74);
 if(a.slot>=0){
   ctx.lineWidth=2*s;ctx.strokeStyle=color(ice,.28);ctx.beginPath();ctx.arc(x,y,18*s,0,TAU);ctx.stroke();
   ctx.strokeStyle='white';ctx.beginPath();ctx.arc(x,y,18*s,-PI*.5,TAU*a.progress-PI*.5);ctx.stroke()
 }
 ctx.restore()
}
