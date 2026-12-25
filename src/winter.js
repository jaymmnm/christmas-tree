
// A distant, slow snow field and a nearer layer with larger, defocused flakes.
const snow=Array.from({length:360},(_,i)=>{
 const z=i%4===0?.65+rnd()*.35:.08+rnd()*.52;
 return {x:rnd(),y:rnd(),z,a:rnd()*TAU,k:rnd(),speed:(.018+.071*z)*(.78+rnd()*.43)}
});
// Pre-render the soft white flakes so opening the album needs no new gradients.
const albumFlake=surface(48,48);
{
 const p=albumFlake.getContext('2d'),g=p.createRadialGradient(24,24,0,24,24,24);
 g.addColorStop(0,'#fff');g.addColorStop(.28,'#eff7ffff');
 g.addColorStop(.48,'#dceaffaa');g.addColorStop(.66,'#c1d7ff38');g.addColorStop(1,'#adcaff00');
 p.fillStyle=g;p.fillRect(0,0,48,48);
}
let snowClock=0,previousSnowTime=0;
function snowfall(time,photo){
 const age=clock-love.at;
 const slow=loveReady()?smooth(0,.3,age)*smooth(1.52,.55,age):0;
 const dt=time-previousSnowTime;
 snowClock=dt<0||dt>1?time:snowClock+dt*(1-.66*slow);
 previousSnowTime=time;time=snowClock;
 const opened=smooth(0,1,photo);
 const extra=musicLight.chorus*.36+(love.theme===3?.52*glow.effect:0);
 const intensity=opened+(1-opened)*extra;
 const n=W>H?230:155,unit=max(.67*D,min(1.75*D,min(W,H)/760));
 ctx.resetTransform();ctx.globalCompositeOperation='lighter';
 ctx.fillStyle=color(silver);
 for(let i=0;i<n;i++){
   const {x,y,z,a,k,speed}=snow[i];
   const v=(y+time*speed)%1;
   const wind=(sin(time*.56+a)*21+sin(time*.19+k*3)*34)*(z+.16);
   const px=((x*W+time*(.5+4*z)*unit+wind*unit+W*2)%(W+48*unit))-20*unit,py=v*(H+30*unit)-15*unit;
   const size=(.46+z*z*2.35)*unit*(1+.52*intensity),alpha=(.21+k*.47)*(.84+.15*sin(a+time*.76))*(1+.18*intensity);
   if(z>.88){
     halo(px,py,size*3.35,ice,alpha*.5);halo(px,py,size*1.95,silver,alpha*.55)
   }else{
     if(z>.56)halo(px,py,size*3.75,ice,alpha*.33);
     ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(px,py,size,0,TAU);ctx.fill();ctx.globalAlpha=1
   }
 }
 if(!intensity)return;
 // Keep each path tied to the clock even if the user reverses the gesture.
 const count=W>H?320:145;
 for(let i=0;i<count;i++){
   const {x,y,z,a,k,speed}=snow[i];
   const wind=sin(time*.81+a)*(12+z*17)+sin(time*.34+k*TAU)*22;
   const px=((1-x)*(W+36*unit)+(time*(5+z*11)+wind+48)*unit)%(W+36*unit)-18*unit;
   const py=((y+.37+time*speed*1.8)%1)*(H+36*unit)-18*unit;
   const r=(1.8+5.6*z*z)*unit*(.68+.32*intensity);
   ctx.globalAlpha=intensity*(.39+.45*k)*(.91+.09*sin(a+time));
   ctx.drawImage(albumFlake,px-r,py-r*1.12,2*r,2.24*r);
 }
 ctx.globalAlpha=1;
}
const rose=[1,.20,.39],pink=[1,.46,.64],peach=[1,.72,.5],orchid=[.79,.46,1],aqua=[.3,.69,1];
const themes=[
 {name:'粉色告白',main:pink,alt:[1,.69,.36],edge:[1,.77,.77],shadow:[1,.23,.51]},
 {name:'极光之夜',main:[.34,.96,1],alt:orchid,edge:[.71,.97,1],shadow:[.34,.36,1]},
 {name:'金色奇迹',main:[1,.66,.21],alt:peach,edge:[1,.89,.59],shadow:[1,.41,.09]},
 {name:'初雪浪漫',main:white,alt:ice,edge:white,shadow:[.5,.76,1]}
];
const love={at:-100,armed:true,trail:[],next:0,once:0,theme:0,origin:{x:.73,y:.69},
 released:null,lastSample:-Infinity,tip:null,pending:null};
const themeBag=[];
function nextTheme(){
 if(!themeBag.length){
   const pool=[0,1,2,3];
   if(!love.once){themeBag.push(0);pool.shift()}
   while(pool.length){
     let i=floor(Math.random()*pool.length);
     if(!themeBag.length&&pool[i]===love.theme)i=(i+1)%pool.length;
     themeBag.push(pool.splice(i,1)[0])
   }
 }
 return themeBag.shift()
}
function loveReady(){
 return !wishes.mode&&tm>=14.36&&!albumGoal&&album===0&&lightbox<0
}
function resetLove(){
 love.at=-100;love.armed=true;love.next=0;love.trail.length=0;
 love.pending=love.tip=love.released=null;love.lastSample=-Infinity;dustTrail.length=0
}
function celebrate(origin){
 if(!loveReady()||clock-love.at<2.35)return;
 love.origin=origin||{x:.5+treeScale()*151/W,y:.5+treeScale()*164/H};
 love.theme=nextTheme();chooseTreeTone(themes[love.theme]);love.at=clock;love.armed=false;love.once++;
 love.tip=love.pending=love.released=null;
 love.trail.length=0;love.next=clock;
 bell(79);bell(86,.48);bell(91,1.18);bell(95,1.5);bell(98,1.67,2,.034)
}
const crystal=Array.from({length:3650},(_,i)=>{
 // Parametric heart in a shallow volume, with soft inner arcs.
 const a=TAU*(i+rnd())/3650,x=sin(a)**3,y=(-13*cos(a)+5*cos(2*a)+2*cos(3*a)+cos(4*a)-2)/16;
 const z=rnd(),d=z<.42?1+normal()*.012:z<.67?.96+normal()*.06:z<.8?.86+normal()*.026:pow(rnd(),.52);
 return {x:x*d,y:y*d,a,z,phase:rnd()*TAU,depth:normal()*.07,size:.6+rnd()**3*1.88,c:pick([rose,rose,pink,blush,rose,pink,peach]),k:rnd()}
});
const sparks=Array.from({length:235},(_,i)=>{
 const a=i*2.39996323,z=1-2*(i+.5)/235,d=sqrt(1-z*z)*(.72+rnd()*.36);
 return {x:cos(a)*d,y:sin(a)*d,a,z,f:rnd()*TAU,l:.55+.45*rnd(),k:rnd(),color:rnd()}
});
function comet(age,x,y,r,c,from){
 if(age<-.66||age>.2)return;
 const p=ramp(-.66,0,age),fade=1-smooth(0,.2,age);
 for(let j=0;j<105;j++){
   let s=j/105,q=p-s*.34;if(q<0)break;
   const m=sparks[j],dx=x+from*r*(1-q)+sin(q*PI)*.13*r+(s*m.x*r*.04);
   const dy=y+min(H*.51,r*2.7)*(1-q)**1.64+s*m.y*r*.042;
   const intensity=(1-s)**2*fade;
   point(dx,dy,(j===0?3.2:1+m.k)*D,c,intensity*1.17);
   if(!j){halo(dx,dy,17*D,c,.68*fade);star(dx,dy,7*D,pearl,fade)}
 }
}
function bloom(age,x,y,r,c,c2,side,seed,intensity=1,theme=love.theme){
 if(age<-.66||age>2.68)return;
 comet(age,x,y,r,c,side);
 if(age<=0)return;
 const hit=exp(-age*7.7)*intensity;
 halo(x,y,r*.68,c,hit*.46);star(x,y,r*.18,c,hit);
 const willow=theme===2,drag=willow?1.58:2.3,reach=t=>1-exp(-drag*max(0,t)),gravity=r*(willow?.38:.134);
 const lag=willow?.21:.104,spread=reach(age),tail=reach(age-lag);
 const scale=clamp(r/140,D*.59,D*1.45);
 const angle=seed*1.91,ca=cos(angle),sa=sin(angle);
 if(theme===1){
   const fade=smooth(1.9,.58,age)*intensity;
   for(let i=0;i<6;i++){
     const a=TAU*i/6+angle*.14,dx=cos(a)*r*spread,dy=sin(a)*r*spread,cy=y+gravity*age*age;
     line(x,cy,x+dx,cy+dy,c,fade*.44,1.17*scale);
     for(const h of [.38,.65])for(const dir of [-1,1]){
       const u=x+dx*h,v=cy+dy*h;
       line(u,v,u+dx*.18-dy*.19*dir,v+dy*.18+dx*.19*dir,c2,.4*fade,scale)
     }
   }
 }
 for(let i=0;i<sparks.length;i++){
   const p=sparks[i],q=age/(1.08+1.46*p.k),glow=smooth(1,.28,q)*p.l*intensity;
   if(glow<.009)continue;
   let dx=r*(p.x*ca-p.y*sa),dy=r*(p.y*ca+p.x*sa);
   const tint=p.color>.79?pearl:p.color>.39?c:c2;
   if(theme===0&&seed%2===0){
     const f=p.k*.18+.82;
     dx=r*sin(p.a)**3*f;dy=-r*(13*cos(p.a)-5*cos(2*p.a)-2*cos(3*p.a)-cos(4*p.a)+2)/16*f
   }else if(theme===1){
     const a=TAU*(i%6)/6+angle*.14,arm=floor(i/6);
     const len=arm<16?0:((arm-16)%6)/5;
     const branch=arm<16?0:(arm%12<6?-1:1)*.19*r*len;
     const d=r*(arm<16?.06+.94*arm/15:(arm<28?.38:.65)+.18*len);
     dx=cos(a)*d-sin(a)*branch;dy=sin(a)*d+cos(a)*branch
   }else if(willow){
     dx*=1.07;dy=dy*.82-r*.24
   }
   const sx=x+dx*spread+age*age*scale*4,sy=y+dy*spread+gravity*age*age;
   const v=.54+.48*glint(sin(p.f+age*15));
   const lx=x+dx*tail+(age-.104)**2*scale*4,ly=y+dy*tail+gravity*max(0,age-lag)**2;
   line(sx,sy,lx,ly,tint,glow*(.24+.22*v),max(.42,scale*.86));
   point(sx,sy,scale*(1.28+.53*p.z),tint,glow*(1.6+v));
   if(i%3===0)halo(sx,sy,7*scale,tint,glow*.33);
   for(let j=1;j<=6;j++){
     const t=age-j*(willow?.104:.046)*(.8+p.l*.48);if(t<0)break;
     let a=reach(t);
     point(x+dx*a+4*t*t*scale+sin(p.f+j)*scale*.85,y+dy*a+gravity*t*t,scale*(1.05-j*.064),tint,glow*(1-j/7)*v)
   }
 }
}
function heartDust(age,x,y,r,mode){
 if(age<0||age>4.5)return;
 const t=reduced?1.5:age;
 const born=1-exp(-t*4.7),fade=smooth(4.03,3.05,age),drift=max(0,t-2.72);
 const pulse=1+.033*glint(cos(t*5.1));
 const swell=born*pulse*r;
 const s=clamp(r/168,.53*D,D*1.52),rot=.165*sin(t*1.7),cr=cos(rot),sr=sin(rot);
 const bright=fade*(reduced?smooth(0,.38,age):1);
 halo(x,y,r*1.76,mode.shadow,bright*.28,r*1.54);
 if(!reduced)star(x,y,65*s,blush,exp(-t*6));
 for(let i=0;i<crystal.length;i++){
   const p=crystal[i],dr=drift*drift*r;
   const inner=love.theme===0&&i%4===0;
   const dist=inner?swell*.69:swell;
   const tint=inner?mode.alt:(p.k>.82?mode.edge:mode.main);
   const u=sin(p.phase+t*2.8);
   const sx=x+dist*(p.x*cr+p.depth*sr)+u*s*1.5+dr*.082*cos(p.phase);
   const sy=y+dist*p.y+cos(t*2.4+p.phase)*s*1.5+dr*(.052+.18*p.k);
   const intensity=bright*(.38+.46*p.k+.78*glint(sin(p.phase+t*4.22)))*(p.z>.79?.42:1);
   point(sx,sy,s*p.size,tint,intensity*1.32);
   if(i%7===0)halo(sx,sy,10*s,tint,intensity*.19);
   if(i%121===0)star(sx,sy,s*(5+9*p.k),mode.edge,glint(u)*intensity);
   if(t<.74&&i%6===0){
     let pre=(inner?.69:1)*(1-exp(-max(0,t-.125)*4.7));
     line(sx,sy,x+pre*r*p.x,y+pre*r*p.y,tint,.28*(1-t/.74),s*.72)
   }
 }
}
const smallHeart=new Path2D('M0 .94C-.26 .66 -1 .2 -1 -.37C-1 -.97 -.31 -1.2 0 -.61C.31 -1.2 1 -.97 1 -.37C1 .2 .26 .66 0 .94Z');
function floatingHeart(x,y,size,angle,fade){
 if(size<.1||fade<.01)return;
 halo(x,y,size*3.6,glow.deep,.34*fade);
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);
 ctx.lineWidth=.135;ctx.strokeStyle=color(themes[love.theme].main,.87*fade);ctx.fillStyle=color(themes[love.theme].shadow,.27*fade);ctx.fill(smallHeart);ctx.stroke(smallHeart);ctx.restore()
}
function fingerTrail(hand){
 if(reduced||clock<love.next||!loveReady()||!hand||clock-love.at>8)return;
 const x=1-(hand[4].x+hand[8].x)*.5,y=(hand[4].y+hand[8].y)*.5;
 if(!love.trail.length||hypot(x-love.trail.at(-1).x,y-love.trail.at(-1).y)>.019){
   love.trail.push({x,y,t:clock});love.next=clock+.085
 }
}
function drawWinter(time,photo=0,scale){
 snowfall(time,photo);
 if(tm<14.36||albumGoal||album>0||lightbox>=0)return;
 coords(0,0,1);drawTrail(time);loveScene(clock-love.at,scale);
 if(reduced)return;
 while(love.trail.length&&clock-love.trail[0].t>1.27)love.trail.shift();
 for(let p of love.trail){
   const u=(clock-p.t)/1.27;
   floatingHeart(W*p.x+sin(p.t*4+u*4)*u*14*D,H*(p.y-.11*u),D*(5+u*4),.34*sin(p.t*4),1-u)
 }
}

function gathering(x,y,t,power){
 const s=min(D,min(W,H)/540);
 halo(x,y,44*s,rose,.58*power);star(x,y,9*s,pink,power);
 if(reduced)return;
 for(let i=0;i<72;i++){
   const p=sparks[i],u=(p.k+t*1.8)%1,r=(2+u*u*48)*s,a=p.a+t*2.8;
   point(x+cos(a)*r,y+sin(a)*r,s*(.85+p.l),i%3?blush:pink,power*(1-u)*1.34)
 }
}
function launch(age,sx,sy,x,y,mode){
 const t=age-.48;
 if(t<0||t>1.45)return;
 const side=sx<x?-1:1;
 for(let i=0;i<170;i++){
   const p=sparks[i],tail=i/170,u=t-tail*.42;
   if(u<0||u>1.025)continue;
   const v=smooth(0,1.02,u),arc=sin(v*PI),r=D*tail*11;
   const px=mix(sx,x,v)+side*arc*min(W*.14,H*.2)+r*p.x;
   const py=mix(sy,y,v)-arc*H*.17+r*p.y;
   const light=(1-tail)**1.36;
   point(px,py,D*(2.35-tail),i%2?mode.main:pearl,light*(1.2+p.k));
   if(i%4===0)halo(px,py,13*D,mode.shadow,.14*light);
   if(i===0){star(px,py,16*D,white,1);halo(px,py,35*D,mode.main,.61)}
 }
}
const bursts=[
 [2.96,.208,.395,.154,.42],[3.29,.785,.321,.167,-.48],
 [3.84,.872,.539,.116,.21],[4.21,.132,.583,.13,-.44],
 [4.55,.651,.154,.096,.63],[4.83,.331,.254,.112,-.5]
];
function loveScene(age,scale){
 if(love.tip&&clock-love.tip.t<.2)gathering(love.tip.x*W,love.tip.y*H,clock,smooth(.2,.05,clock-love.tip.t));
 if(age<0||age>8.04)return;
 const mode=themes[love.theme],x=art.cx,top=art.cy-168*scale;
 const r=min(top*.422,W*.177),y=top-1.095*r;
 if(!reduced){
   const sx=love.origin.x*W,sy=love.origin.y*H;
   if(age<.67)gathering(sx,sy,age,smooth(.67,.44,age));
   launch(age,sx,sy,x,top,mode);
   if(age>1.42&&age<2.3){
     const light=sin(PI*(age-1.42)/.88);
     star(x,top,60*D,mode.edge,light);halo(x,top,136*D,mode.main,light*.72)
   }
   const narrow=W<H*.94;
   for(let i=0;i<bursts.length;i++){
     let [at,u,v,size,side]=bursts[i];
     if(narrow){u=u<.5?.13+.33*u:.87-.33*(1-u);v=.26+(v-.14)*.97}
     if(!narrow&&u<.5)v=max(v,.34);
     const dt=age-at;
     if(dt<-.66||dt>2.68)continue;
     const c=i%2?mode.alt:mode.main;
     bloom(dt,u*W,v*H,size*min(H,W*1.27),c,mode.edge,side,i+love.once,.92)
   }
   if(love.theme===0){
     for(let i=0;i<27;i++){
       const p=sparks[i],t=(age-1.65-p.k*2.2)/2.06;
       if(t<0||t>1)continue;
       const side=i%2?1:-1;
       floatingHeart(x+side*r*(.64+t*.92+.23*sin(t*6+i)),top+r*(p.l-1.85*t),r*(.034+.054*p.k),sin(i+t*5)*.31,sin(t*PI)*.78)
     }
   }
 }
 heartDust(age-(reduced?0:1.49),x,y,r,mode);
}
