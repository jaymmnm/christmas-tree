// Gesture times use the camera clock in milliseconds, independently of the song.
const signs={samples:[]};
function resetSigns(){
 Object.assign(signs,{quietUntil:0,treeUntil:0,treeAim:null,snow:null,blockPinch:false,blockFist:false,blockPoint:false,
                      thumbSince:null,thumbSeen:-Infinity,thumbHeld:false});
 signs.samples.length=0;clearSelection()
}
resetSigns();
function watchThumb(g,stamp){
 const s=signs;
 if(g!=='thumb'){
   if(stamp-s.thumbSeen>140)s.thumbSince=null;
   if(g&&stamp-s.thumbSeen>195)s.thumbHeld=false;
   return false
 }
 if(stamp-s.thumbSeen>205)s.thumbSince=null;
 s.thumbSeen=stamp;
 if(s.thumbSince===null)s.thumbSince=stamp;
 if(!s.thumbHeld&&stamp-s.thumbSince>=280){
   s.thumbHeld=true;s.blockFist=false;
   beginWish('wish')
 }
 s.samples.length=0;clearSelection();prevGesture='thumb';
 return true
}
// One gust per deliberate V. A short tracking gap cannot repeat the effect.
function watchSnow(hand,g,stamp,ratio){
 const s=signs,p=s.snow;
 if(g!=='two'){
   if(p){
     const away=stamp-p.last;
     if(p.held ? away>(g?190:550) : g||away>160)s.snow=null
   }
   return false
 }
 s.samples.length=0;clearSelection();s.treeAim=null;
 s.thumbSince=null;s.thumbHeld=false;
 if(prevGesture!=='two'){prevGesture='two';gestureSince=stamp}
 if(albumGoal||album>0||pointer){
   s.snow={last:stamp,held:true};
   return true
 }
 if(p?.held){
   p.last=stamp;
   if(s.treeUntil>0)s.treeUntil=stamp+2600;
   return true
 }
 const x=hand[9].x,y=hand[9].y;
 if(!p||stamp-p.last>190||hypot(x-p.x,(y-p.y)/ratio)>.09){
   s.snow={x,y,start:stamp,last:stamp,held:false};
   return true
 }
 p.last=stamp;
 if(stamp-p.start>=300){
   p.held=true;
   love.pending=love.tip=love.released=null;love.armed=true;
   blowSnow(-wishes.dir);
   s.treeUntil=stamp+2600
 }
 return true
}
// A moving palm only guards against accidental pinches and photo selection.
function watchWave(hand,g,stamp,ratio=1){
 const s=signs,q=s.samples;
 if(wishes.mode||pointer){q.length=0;return false}
 if(q.length&&stamp-q.at(-1).t>210)q.length=0;
 if(!hand)return false;
 const relaxed=g==='released'||g==='open';
 if(!relaxed){
   // A turn of the wrist can briefly hide fingers. Keep adjacent palm samples
   // together, but never measure a sweep from folded fingertips.
   if(q.length&&stamp-q.at(-1).t>130)q.length=0;
   return false
 }
 const x=1-(hand[5].x+hand[9].x+hand[13].x+hand[17].x)*.25;
 const y=(hand[5].y+hand[9].y+hand[13].y+hand[17].y)*.25;
 const tips=1-(hand[8].x+hand[12].x+hand[16].x+hand[20].x)*.25;
 const tipY=(hand[8].y+hand[12].y+hand[16].y+hand[20].y)*.25;
 const width=hypot(hand[5].x-hand[17].x,(hand[5].y-hand[17].y)/ratio);
 const threshold=clamp(width*.31,.052,.076);
 q.push({x,y,tips,tipY,t:stamp});
 while(q.length&&stamp-q[0].t>460)q.shift();
 let moving=false;
 for(const p of q){
   const age=stamp-p.t,dx=x-p.x,dy=(y-p.y)/ratio;
   const swing=tips-p.tips,rise=(tipY-p.tipY)/ratio;
   const palm=abs(dx)>abs(dy)*.98;
   const wrist=abs(swing)>abs(rise)*1.08&&abs(swing)>abs(dx)*1.45;
   if((palm&&abs(dx)>.029)||(wrist&&abs(swing)>.069))moving=true;
   if(age<45||age>210&&q.length<3)continue;
   const byPalm=palm&&abs(dx)>=max(threshold,age*.00014);
   const byWrist=wrist&&abs(swing)>=max(threshold*1.55,age*.00022);
   if(!byPalm&&!byWrist)continue;
   s.quietUntil=stamp+760;s.treeAim=null;
   q.splice(0,q.length-1);
   return true
 }
 return stamp<s.quietUntil||moving
}
function waveHasPriority(hand,g,stamp,ratio){
 const s=signs;
 // Continue guarding while the palm moves back and forth.
 const moving=watchWave(hand,g,stamp,ratio);
 const pinching=g==='heart'||g==='pinch';
 if(stamp<s.quietUntil){
   // A confirmed wave cancels a queued pinch or finger heart.
   // Releasing the palm after waving is also a fresh start for photo dwell.
   love.pending=love.tip=love.released=null;
   love.armed=true;
   s.thumbSince=null;s.thumbHeld=false;
   s.blockPinch=pinching;
   // Pointing can start a new hold on the very first frame after a wave.
   // It never inherits the progress made before the sweep.
   if(g==='point'&&!pointer&&!s.blockPoint&&(albumGoal||stamp<s.treeUntil)){
     s.samples.length=0;
     return false
   }
   if(g||stamp-selection.seen>aimGapMs)clearSelection();
   prevGesture='';return true
 }
 // Don't turn the same folded hand into a delayed pinch on timeout.
 if(s.blockPinch&&pinching){prevGesture='';return true}
 s.blockPinch=false;
 if(moving){
   clearSelection();prevGesture='';
   return true
 }
 // For a palm held at the end of a wave allow a little longer to settle.
 if(g==='open'&&s.quietUntil>0&&stamp<s.quietUntil+300){
   prevGesture='';return true
 }
 return false
}
// With the album closed, a deliberate point on the tree after snow
// opens the cards. Only a visible card can start a separate zoom hold.
function pointAtTree(tip,stamp){
 const s=signs,x=1-tip.x,y=tip.y,scale=treeScale();
 if(abs(x*W-art.cx)>177*scale||abs(y*H-art.cy)>190*scale){
   s.treeAim=null;return
 }
 const a=s.treeAim;
 if(!a||stamp-a.last>155||hypot(x-a.x,y-a.y)>.04){
   s.treeAim={x,y,start:stamp,last:stamp};return
 }
 a.last=stamp;
 if(stamp-a.start>=160)showAlbum(true)
}
function processHands(hands,ratio,stamp){
 const s=signs,h=hands[0],lit=tm>=14.36;
 const g=classify(h,ratio);
 if(g!=='closed'&&g)s.blockFist=false;
 if(g!=='point'&&g)s.blockPoint=false;
 if(lightbox>=0){
   if(g!==prevGesture){gestureSince=stamp;prevGesture=g}
   if(g==='closed'&&stamp-gestureSince>=200&&!s.blockFist){
     s.blockFist=true;$('viewer').close()
   }
   return
 }
 if(!lit||wishes.mode)s.snow=null;
 else if(watchSnow(h,g,stamp,ratio)||waveHasPriority(h,g,stamp,ratio))return;
 if(lit&&watchThumb(g,stamp))return;
 if(g==='closed'&&s.blockFist)return;
 if(lit&&wishes.mode){
   if(g!==prevGesture){prevGesture=g;gestureSince=stamp}
   if(wishes.mode==='heart'&&g==='closed'&&stamp-gestureSince>=240)beginWish('return');
   return
 }
 const aiming=lit&&g==='point'&&!pointer&&!s.blockPoint;
 if(!aiming&&g)s.treeAim=null;
 if(aiming&&!albumGoal&&album===0&&stamp<s.treeUntil&&!love.pending)pointAtTree(h[8],stamp);
 if(aiming&&albumGoal&&album>.72)aimPhoto(h[8],stamp);
 else if(stamp-selection.seen>aimGapMs||g&&g!=='point')clearSelection();
 if(lightbox>=0)return;
 steerHand(h,g,stamp);trackAction(g,stamp,h)
}
