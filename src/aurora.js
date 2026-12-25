// Playback analysis only. No audio input is requested.
const musicLight={pulse:0,chorus:0};
function updateMusicLights(audio,dt){
 let p=0,chorus=0;
 if(!reduced&&!audio.paused&&!audio.seeking&&audio.readyState>=2&&meter){
   meter.getByteFrequencyData(bins);
   p=(bins[1]+bins[2]+bins[3])/765;
   chorus=smooth(.37,.8,p)
 }
 musicLight.pulse+= (p-musicLight.pulse)*(1-exp(-dt*(p>musicLight.pulse?17:6)));
 musicLight.chorus+=(chorus-musicLight.chorus)*(1-exp(-dt*3));
}
const baseColors=[ice,silver,blush,pearl,lilac,blue];
for(const p of fir)p.band=baseColors.indexOf(p.c);
// The tree keeps its last chosen palette independently of the short firework effects.
const originalTone={deep:blue,light:silver,accent:ice,bands:baseColors,stroke:blueInk,edge:frostInk,amount:0};
const glow={...originalTone,brightness:1,effect:0};
let tintChange=null;
function resetTreeTone(){
 tintChange=null;Object.assign(glow,originalTone,{effect:0})
}
function chooseTreeTone(mode){
 const steps=Array.from({length:17},(_,n)=>{
   const tint=(c,target)=>{
     if(n===0)return c;
     if(n===16)return target;
     const shade=c.map((v,i)=>mix(v,target[i],n/16));
     shade.intermediate=true;return shade
   };
   const deep=tint(glow.deep,mode.shadow),light=tint(glow.light,mode.edge);
   return {deep,light,accent:tint(glow.accent,mode.main),stroke:color(deep),edge:color(light),
     amount:mix(glow.amount,1,n/16),
     bands:glow.bands.map((c,i)=>tint(c,i%3===1?mode.alt:i%3?mode.main:mode.shadow))}
 });
 tintChange={steps,start:clock+1.18,step:0}
}
function lightScene(){
 const age=clock-love.at;
 glow.effect=loveReady()?smooth(1.18,2.14,age)*smooth(8,6.28,age):0;
 glow.brightness=1+.15*musicLight.pulse+.06*musicLight.chorus;
 if(!tintChange)return;
 const {start,steps}=tintChange;
 const n=reduced?16:Math.round(16*smooth(start,start+.96,clock));
 if(n!==tintChange.step){Object.assign(glow,steps[n]);tintChange.step=n}
 if(n===16)tintChange=null
}
// Two bands at different depths. Bake the fine vertical folds once and drift them separately.
function lightCurtain(layer){
 const w=1280,h=352,field=surface(w,h),p=field.getContext('2d'),img=p.createImageData(w,h);
 for(let x=0;x<w;x++){
   const u=x/w,v=u*TAU,a=v+layer*3.32;
   const edge=.55+.17*sin(a*1.15+.7)+.074*sin(a*2.2+1)+.026*sin(a*4.7)-.12*u;
   const long=.21+.085*cos(2.7*a);
   const fold=.75+.14*sin(33*a+2*sin(26*a))+.08*sin(91*a)+.045*sin(214*a);
   const light=fold*(.62+.26*sin(3.3*a+.5)+.12*sin(8*a))*(.25+.75*smooth(.11,.32,u));
   const violet=.5+.5*sin(a*1.65+1.4);
   for(let y=0;y<h;y++){
     const d=edge-y/h;
     if(d<-.175)continue;
     const beam=d>0?exp(-d/long):exp(d*24);
     const rim=exp(-abs(d)*95);
     const f=light*(beam+.25*rim)*smooth(0,.11,y/h);
     const px=floor(x+(y-h*.5)*(.04+.065*layer));
     if(px<0||px>=w)continue;
     const q=4*(y*w+px);
     const red=layer?78+66*violet:18+54*violet;
     img.data[q]=red*f;img.data[q+1]=(layer?90:231-129*violet)*f;img.data[q+2]=249*f;img.data[q+3]=255
   }
 }
 p.putImageData(img,0,0);return field
}
const curtains=[lightCurtain(0),lightCurtain(1)];
function aurora(time,photo){
 const h=H*(art.side?.53:.46);
 const cold=love.theme===1?glow.effect:0;
 const b=(.32+.075*musicLight.chorus+.24*cold)*(1-.24*photo);
 ctx.globalAlpha=b*(.92+.08*sin(time*.54));
 ctx.drawImage(curtains[0],W*(-.16+.125*sin(time*.115)),H*(-.042+.034*sin(time*.15)),1.32*W,h);
 ctx.globalAlpha=b*.69;
 ctx.drawImage(curtains[1],W*(-.14+.117*cos(time*.092)),H*(.014+.03*cos(time*.17)),1.31*W,h*1.07);
 ctx.globalAlpha=1;
 if(reduced)return;
 const shower=love.theme===3&&glow.effect>.03;
 const phase=shower?clock-love.at-1.36:(time+6)%18, count=shower?21:5;
 for(let i=0;i<count;i++){
   const p=sparks[i],t=(phase-i*(shower?.145:.23))/(.86+p.k*.45);
   if(t<0||t>1)continue;
   const mag=sin(t*PI)*(shower?.94:.65),s=min(W,H)*(.073+p.l*.11);
   const x=(.27+.83*p.k-.34*t)*W,y=(p.color*(shower?.49:.23)+.34*t)*H;
   const grad=ctx.createLinearGradient(x,y,x+s,y-s*.57);
   grad.addColorStop(0,color(pearl,mag));grad.addColorStop(1,'#91c8ff00');
   ctx.strokeStyle=grad;ctx.lineWidth=D*(.6+.9*p.k);
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+s,y-s*.57);ctx.stroke();
   halo(x,y,10*D,ice,mag);star(x,y,D*4.7,white,mag)
 }
}
function reflection(time,strength){
 // Mirror the moving garland in thin, broken ripples just below the tree.
 for(let i=0;i<105;i++){
   const u=i/105,q=helix(u*.68,time),a=strength*(1-u)**1.55;
   const x=q[0]+sin(i*1.32+time*1.5)*(1+u*9),y=194+(181-q[1])*.205;
   halo(x,y,16+u*22,glow.accent,a*.14,1.32);
   if(i%3===0)line(x-6,y,x+7,y,glow.light,a*.21,.67);
 }
 halo(0,201,181,glow.deep,strength*.2,18)
}
// One shared stamp per moving bead, including its four rays and glow.
const bead=surface(64,64);
{
 const p=bead.getContext('2d'),g=p.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'#fff');g.addColorStop(.14,'#ffe6e5e0');g.addColorStop(.34,'#bccaff70');g.addColorStop(1,'#9baeff00');
 p.fillStyle=g;p.fillRect(0,0,64,64);p.translate(32,32);
 p.fillStyle='white';
 for(let i=0;i<4;i++){
   p.beginPath();p.moveTo(0,2);p.lineTo(20,0);p.lineTo(0,-2);p.fill();p.rotate(PI/2)
 }
}
function albumThreads(cards,a,time,space){
 const show=smooth(.13,.72,a);
 if(show<=0)return;
 ctx.save();ctx.resetTransform();ctx.globalCompositeOperation='lighter';
 ctx.strokeStyle=frostInk;ctx.lineWidth=max(.64*D,space*.94);
 for(let i=0;i<cards.length;i++){
   const p=cards[i],q=cards[(i+1)%cards.length];
   const sx=p.px,sy=p.py,ex=q.px,ey=q.py;
   const height=(26+12*sin(time+i))*space;
   const alpha=show*(.25+.29*p.depth);
   ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo((sx+ex)*.5,(sy+ey)*.5+height,ex,ey);
   ctx.globalAlpha=alpha;ctx.stroke();ctx.globalAlpha=alpha*1.6;
   for(let j=0;j<4;j++){
     const t=(time*.13+i*.37+j*.25)%1,x=mix(sx,ex,t),y=mix(sy,ey,t)+2*t*(1-t)*height;
     const r=space*(5+4*glint(cos(time+i+j)));ctx.drawImage(bead,x-r,y-r,r*2,r*2)
   }
 }
 ctx.restore()
}
const dustTrail=[];
function traceFinger(x,y){
 if(reduced)return;
 const last=dustTrail.at(-1);
 if(last&&(clock-last.t<.015||hypot(x-last.x,y-last.y)<.003))return;
 dustTrail.push({x,y,t:clock});if(dustTrail.length>48)dustTrail.shift()
}
function drawTrail(time){
 if(reduced)return;
 while(dustTrail.length&&clock-dustTrail[0].t>.8)dustTrail.shift();
 for(let i=0;i<dustTrail.length;i++){
   const p=dustTrail[i],a=(clock-p.t)/.8,l=1-a,dx=p.x*W,dy=p.y*H;
   if(i&&p.t-dustTrail[i-1].t<.08)line(dx,dy,W*dustTrail[i-1].x,H*dustTrail[i-1].y,ice,l*.28,D*l);
   for(let j=0;j<5;j++){
     const f=p.t*134+j*10.2;
     point(dx+sin(f)*a*23*D,dy+cos(f)*a*16*D+32*D*a*a,(1+cos(f)*.44)*D,j%2?glow.accent:pearl,l*(.8+.4*cos(f+time*8)))
   }
   halo(dx,dy,D*9,ice,l*.18)
 }
}
