// Positions are normalized to the visible canvas.
const flight={active:false,trail:[]};
const clamp=(n,lo,hi)=>max(lo,min(hi,n));
function clearFlight(){
 Object.assign(flight,{active:false,recalled:false,treeTime:0,trail:[],anchor:null,x:.5,y:.493,tx:.5,ty:.493,vx:0,vy:0,tilt:0,age:0,seen:-Infinity})
}
clearFlight();
function sleighSize(){
 return min(W/(art.side?1100:683),H/765)
}
function startFlight(){
 if(flight.active)return;
 const x=art.cx/W,y=art.cy/H-.007;
 Object.assign(flight,{active:true,x,tx:x,y,ty:y});
}
function canRecall(){
 return tm>=9.18&&!flight.recalled
}
function recallSleigh(){
 if(!canRecall()||lightbox>=0)return;
 const origin=min(14.97,tm);
 resetWishes();clearFlight();resetLove();startFlight();
 albumGoal=false;
 tm=target=7.42;
 aimSleigh(art.side?.22:.5,art.side?.32:.175);
 Object.assign(flight,{recalled:true,treeTime:origin,age:reduced?1:0,x:flight.tx,y:flight.ty});
 bell(74);bell(81,.14);bell(86,.32);
}
function aimSleigh(x,y){
 const s=sleighSize()*.66,px=318*s/W,py=158*s/H;
 flight.tx=clamp(x,px+.01,1-px-.01);flight.ty=clamp(y,py+.058,art.side?1-py-.115:art.bottom/H-py)
}
function updateFlight(dt){
 const f=flight;
 if(f.recalled){
   f.treeTime=min(14.97,f.treeTime+dt);
   if(tm>=10.93){
     tm=reduced?14.97:f.treeTime;target=14.97;
     clearFlight();return
   }
 }
 if(!f.active)return;
 if(tm>7.56){
   if(f.recalled)f.age+=dt;
   return
 }
 f.age+=dt;
 if(reduced){f.x=f.tx;f.y=f.ty;return}
 // Analytic critically damped spring, stable when camera and display rates differ.
 const w=52,damping=exp(-w*dt);
 for(const axis of ['x','y']){
   const v='v'+axis,goal=f['t'+axis],dx=f[axis]-goal,b=f[v]+w*dx;
   f[axis]=goal+(dx+b*dt)*damping;
   f[v]=(f[v]-b*w*dt)*damping;
 }
 const pitch=clamp(.23*f.vy-.042*f.vx,-.16,.16);
 f.tilt=mix(f.tilt,pitch,1-exp(-dt*11));
 f.trail.push([f.x,f.y,f.tilt,clock,f.age]);
 while(f.trail.length>1&&clock-f.trail[0][3]>.68)f.trail.shift()
}
function flySleigh(t,time,center,treeS){
 if(t>=10.93)return;
 const f=flight,release=smooth(7.56,9.87,t),scale=sleighSize();
 const factor=age=>f.recalled?.66:mix(1,.66,smooth(0,.5,age));
 const summoning=f.recalled&&f.age<1;
 const arrival=summoning?smooth(.48,.96,f.age):1;
 const height=summoning?ramp(9.28,13.94,f.treeTime)**1.13:1;
 const body=scale*factor(f.age);
 const bob=reduced?0:sin(time*2.28)*3.3;
 const x0=f.active?f.x*W:art.cx,y0=(f.active?f.y*H:art.cy-H*.007)-bob*body;
 const endX=center-treeS*166,endY=art.cy+treeS*183;
 const rightward=W*.075;
 const lead=min(W-body*284,x0+rightward);
 const headX=mix(x0,max(x0,lead),release),headY=y0-release*H*.089;
 const ca=cos(f.tilt),sa=sin(f.tilt),zoom=smooth(7.05,7.69,t);
 coords(0,0,1);
 // Draw two fading ribbons following the actual position of the runners.
 for(const side of [-1,1]){
   let prev=null;
   for(let i=0;i<f.trail.length;i++){
     const [x,y,tilt,at,age]=f.trail[i],past=clock-at;
     let s=scale*factor(age),dy=118+side*7;
     let u=x*W+(-256*cos(tilt)-dy*sin(tilt))*s-past*115*s;
     let v=y*H+(-256*sin(tilt)+dy*cos(tilt)+past*20)*s;
     let a=.62*smooth(.68,0,past)*(f.recalled?smooth(.51,.87,age):1);
     if(prev&&a>0){
       line(prev[0],prev[1],u,v,side>0?pearl:ice,a,max(1,body));
       halo(u,v,body*7,blue,.11*a)
     }
     prev=[u,v];
   }
 }
 const fade=arrival*(1-smooth(7.56,8.85,t));
 if(fade>0){
   ctx.save();ctx.translate(headX,headY);ctx.rotate(f.tilt);ctx.scale(body,body);
   for(let i=0;i<2;i++){
     let grad=ctx.createLinearGradient(-341,0,333,0);
     for(let k of [0,.25,.75,1])grad.addColorStop(k,color(i?pearl:ice,k===0||k===1?0:fade*.86));
     ctx.strokeStyle=grad;ctx.lineWidth=1+zoom*.58;ctx.beginPath();
     for(let j=0;j<=95;j++){const u=j/95;ctx.lineTo(mix(-341,333,u),trackAt(u,i))}
     ctx.stroke();
     const a=(time*.51+.37*i)%1;star(mix(-341,333,a),trackAt(a,i),6+zoom*10,pearl,fade*.9)
   }
   for(const [n,x,y] of [[0,-129,19],[1,92,-10],[2,241,-78],[3,-229,52]]){
     halo(x,y,79,n===3||n===0?blush:blue,fade*(.09+.07*zoom));
     if(n===1||n===2)star(x+17,y-21,7+zoom*9,pearl,fade*(.58+sin(time*3+n)*.29))
   }
   ctx.restore();
 }
 // Each particle leaves from its current pose. The leading deer flies first.
 for(let i=0;i<motes.length;i++){
   const m=motes[i],px=m.px,py=m.py+(px>75?sin(time*3+px*.011)*2.5:0);
   const w=.74+.26*sin(time*(1.3+2.7*m.k)+m.f),special=glint(sin(time*2.67+m.a));
   let x=headX+body*(ca*px-sa*py),y=headY+body*(sa*px+ca*py);
   let r=m.size*(m.rim?.96:1.02)+zoom*.21;
   let l=(m.rim?.24+.32*m.b:.147+m.b*.27)*(.48+w*.58+special*.4)*(1+.64*zoom),c=m.c;
   if(summoning){
     // Draw a staggered arc from the lit boughs into each runner and reindeer.
     const delay=.18*m.z+.17*sat((301-px)/605);
     if(f.age<=delay)continue;
     const u=smooth(delay,.65+delay,f.age),q=1-u,arc=4*q*u;
     const branch=fir[i],h=branch.h*height,a=branch.angle+time*.23;
     const startX=center+treeS*cos(a)*branch.radius;
     const startY=art.cy+treeS*(178-h*324+branch.dy+sin(a)*branch.radius*.068);
     const lane=m.b<.34?-1:m.b<.67?0:1;
     x=mix(startX,x,u)+arc*treeS*(19*lane+12*sin(m.f+5*u)-32);
     y=mix(startY,y,u)-arc*treeS*(67+29*lane+11*cos(m.a+4*u));
     l*=smooth(0,.15,u)*(.64+.36*u);r+=arc*.34;
     if(u<.85)c=m.b<.7?ice:pearl
   }
   if(t>7.56){
     const delay=(303-px)/610*1.47+.11*m.z,u=ramp(7.56+delay,9.29+delay,t);
     if(u===1)continue;
     if(u>0){
       const k=smooth(0,1,u),v=1-k,arc=4*k*v;
       const lane=m.b<.37?-54:m.b<.66?9:32;
       const bend=clamp((endX-headX)*.35,-W*.12,W*.12);
       const crest=max(H*.078,min(headY,endY)-body*(98-lane));
       const cx=clamp(headX+bend+body*(43+m.z*25),body*18,W-body*18);
       const cy=crest+(m.k-.5)*body*22;
       x=v*v*x+2*v*k*cx+k*k*endX+arc*body*11*sin(m.f+6*k);
       y=v*v*y+2*v*k*cy+k*k*endY+arc*body*9*cos(m.a+7*k);
       l*=1-.46*arc;c=k>.07?m.b<.84?ice:pearl:m.c;
       r+=arc*.21
     }
   }
   point(x,y,r*body,c,l);
 }
 if(t>9.08){
   const e=smooth(9.08,9.42,t)*(1-smooth(10.39,10.94,t));
   coords(endX,endY,treeS);halo(0,0,133,blue,.75*e);halo(0,0,47,silver,e);star(0,0,28,white,e);halo(0,0,24,white,e);
 }
}
