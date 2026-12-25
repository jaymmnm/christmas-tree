
// Physical canvas coordinates. Cache the snow sprites and heart targets once.
const windowed=(t,a,b,c,d)=>smooth(a,b,t)*smooth(d,c,t);
const blushGold=[1,.7,.47],flame=[1,.23,.43],petal=[1,.54,.69],warm=[1,.85,.69];
const breeze=Array.from({length:860},(_,i)=>({x:rnd(),y:rnd(),z:rnd(),f:rnd()*TAU,speed:rnd(),k:rnd(),q:rnd()}));
const unitScale=()=>min(H/800,W/625);
function dot(g,x,y,rx,ry,fill){
 g.fillStyle=fill;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()
}
function snowDoll(scarlet){
 // Draw each figure in layers so the two heads can lean in and the eyes can blink.
 const tile=surface(420,470),p=tile.getContext('2d');
 p.setTransform(4,0,0,4,210,440);p.lineCap='round';p.lineJoin='round';
 const b=scarlet?['#781735','#e54b53','#ffac8c']:['#29396e','#4e8ad3','#afedff'];
 const shading=(x,y,r)=>{
   const g=p.createRadialGradient(x-r*.34,y-r*.54,r*.04,x,y,r*1.1);
   for(const [a,c] of [[0,'#fffef9'],[.46,'#edf5ff'],[.76,'#c3d9f4'],[.94,'#879ed3'],[1,'#a9caff']])g.addColorStop(a,c);
   return g
 };
 const wool=(x,w)=>{
   const g=p.createLinearGradient(x,0,x+w,0);
   for(const [a,c] of [[0,b[0]],[.27,b[1]],[.42,b[2]],[.59,b[1]],[1,b[0]]])g.addColorStop(a,c);
   return g
 };
 const pen=(d,col,width)=>{p.strokeStyle=col;p.lineWidth=width;p.stroke(new Path2D(d))};
 const shape=(d,col)=>{p.fillStyle=col;p.fill(new Path2D(d))};
 function fuzzy(x,y,r){
   dot(p,x,y,r,r,shading(x,y,r));
   for(let i=0;i<72;i++){let a=i*2.4,d=r*(.65+.36*rnd());dot(p,x+d*cos(a),y+d*sin(a),.45+rnd(),.42+rnd(),i%3?'#f9fdff99':'#bdceeb88')}
 }
 for(const sign of [-1,1]){
   p.save();p.scale(sign,1);
   pen('M17 -19 Q27 -21 36 -35 M31 -29 L30 -35 M34 -32 L40 -33','#654456',2);
   pen('M20 -19 Q28 -23 36 -35','#ffc79f',.55);p.restore()
 }
 dot(p,0,-21,25,22,shading(0,-21,25));
 for(let i=0;i<3;i++){
   dot(p,1,-26+i*8,1.95,1.9,'#303754');dot(p,.55,-26.5+i*8,.57,.57,'white')
 }
 const head=surface(420,470),body=surface(420,470);body.getContext('2d').drawImage(tile,0,0);
 p.clearRect(-53,-111,106,119);
 dot(p,0,-53,20,18.9,shading(0,-54,20));
 // Knit scarf, tasseled ends and the folded ribbed band of the hat.
 p.save();p.scale(scarlet?1:-1,1);
 for(let i=0;i<5;i++)pen('M'+(-22+i*2)+' -15 l-1 5',b[2],1.3);
 shape('M-11 -38 Q-22 -33 -23 -15 L-13 -13 Q-13 -28 -3 -32Z',wool(-23,14));
 pen('M-21 -20 L-14 -18 M-21 -23 L-13 -21','#fff3cc',1.1);p.restore();
 shape('M-17 -41 Q-3 -32 16 -41 Q21 -38 16 -32 Q-3 -25 -18 -33 Q-21 -36 -17 -41Z',wool(-19,38));
 pen('M-17 -38 Q-3 -30 16 -38','#fff0c4aa',1.2);
 for(let i=0;i<64;i++)dot(p,rnd()*33-16,-35+rnd()*3,.19,.32,'#ffffff5a');
 for(let sign of [-1,1]){
   const grad=p.createRadialGradient(sign*11,-49,0,sign*11,-49,5);
   grad.addColorStop(0,'#ff7979aa');grad.addColorStop(1,'#f6819700');dot(p,11*sign,-49,5,3.8,grad);
 }
 p.save();p.scale(scarlet?1:-1,1);
 shape('M-1 -53 Q4 -52 10 -50 Q4 -48 0 -48 Q-3 -50 -1 -53','#ed7732');
 pen('M0 -52 L7 -50','#ffcb68',.9);p.restore();
 for(let i=-2;i<=2;i++)dot(p,i*2,-44.8-i*i*.34,.58,.6,'#4a4461');
 p.rotate(scarlet?-.094:.094);
 shape('M-19 -64 Q-18 -82 -8 -86 Q3 -92 13 -80 Q19 -74 18 -63Z',wool(-19,37));
 for(let i=-4;i<=4;i++){
   const x=i*4;
   pen('M'+x+' -65 Q'+(x*.94)+' -81 '+(x*.46)+' -85','#ffffff3d',.8);
 }
 pen('M-16 -73 L-12 -77 L-8 -73 L-4 -77 L0 -73 L4 -77 L8 -73 L12 -77 L16 -73','#fff5db',1.5);
 fuzzy(-4,-90,7.4);
 shape('M-20 -69 Q-2 -72 18 -69 Q23 -66 19 -59 Q-1 -62 -20 -59 Q-24 -63 -20 -69Z','#e4ecff');
 for(let i=-18;i<=18;i+=2.5)pen('M'+i+' -68 l.6 7',i%2?'#fafcff':'#bac9de',1.1);
 head.getContext('2d').drawImage(tile,0,0);
 return {body,head}
}
const couple=[snowDoll(true),snowDoll(false)];
function snowFriends(t,visible){
 if(visible<=0)return;
 const s=unitScale();
 ctx.save();ctx.globalCompositeOperation='lighter';
 const xx=W*.5-min(W*.5-71*s,219*treeScale()),yy=art.cy+193*treeScale();
 halo(xx,yy,165*s,ice,.26*visible,20*s);
 halo(xx,yy-24*s,105*s,blue,.2*visible,93*s);
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=visible;
 ctx.translate(xx,yy);ctx.scale(s,s);
 for(let i=0;i<135;i++){
   const f=spray[i],x=f[0]*36,y=f[1]*3;dot(ctx,x,y,f[2]*4,.43+f[3]*.57,'#deecff84')
 }
 const lean=windowed(t%11,.3,1.25,3.2,4.6);
 for(let i=0;i<2;i++){
   const dir=i?1:-1,k=i?.88:1;
   ctx.save();ctx.translate(dir*28,0);ctx.scale(k,k);
   dot(ctx,0,-1,31,4.5,'#50639094');
   ctx.rotate(-dir*(.06+.017*sin(t*2.1+i)));
   ctx.drawImage(couple[i].body,-52.5,-110,105,117.5);
   ctx.translate(0,-36);ctx.rotate(-dir*(.052+.157*lean+.019*sin(t*2.4)));ctx.translate(0,36);
   ctx.drawImage(couple[i].head,-52.5,-110,105,117.5);
   const blink=1-.91*glint(cos(t*1.72+i*.5))**14;
   for(const x of [-7,7]){
     dot(ctx,x-dir*.87,-54.1,1.65,2.08*blink,'#242b4c');
     if(blink>.62)dot(ctx,x-dir*.87-.46,-54.68,.48,.55,'white')
   }
   ctx.restore()
 }
 ctx.restore();ctx.globalCompositeOperation='lighter';
 if(lean>.01)floatingHeart(xx-2*s,yy-(99+lean*9)*s,6.9*s,sin(t*3)*.13,lean*visible);
}
function snowGust(t,albumAmount,{shift,speed:sweep,power:intensity}){
 const s=unitScale();
 if(intensity<=0)return;
 const density=.88-.17*albumAmount;
 const count=W>H?breeze.length:360;
 for(let i=0;i<count;i++){
   const p=breeze[i],a=smooth(p.q-.16,p.q,density)*intensity;
   if(a<.01)continue;
   const z=p.z,depth=.28+z*z*.82;
   let x=p.x+(.032+.022*z)*sin(t*.66+p.f)+shift*(.24+.74*depth)+t*(.003+.004*z);
   const swirl=(p.y+t*(.026+.086*z))%1;
   let y=swirl+intensity*(.11*sin(x*7+t*2+p.f*.25)-.091*depth);
   x=(x-floor(x))*(W+60*s)-30*s;y=((y+1)%1)*(H+60*s)-30*s;
   const r=(1.5+6.2*z*z*z)*s*(1+.25*albumAmount),tail=sweep*r*1.8;
   ctx.globalAlpha=a*(.34+.5*p.k);
   ctx.drawImage(albumFlake,x-r-abs(tail)/2,y-r,2*r+abs(tail),2*r);
 }
 ctx.globalAlpha=1;
 for(let i=0;i<320;i++){
   const p=breeze[i],x0=p.x+shift*.82,u=x0-floor(x0);
   const y=.49-.146*sin(u*5.1+t*.9)+(.11+p.z*.024)*sin(u*9.8+t*1.2)+.093*(p.y-.5);
   const x=u*W;
   const fade=intensity*sin(PI*u)*(.3+.57*p.k);
   point(x,y*H,s*(.7+p.z*1.35),i%5?ice:pearl,fade);
   if(i%21===0)star(x,y*H,5*s,white,fade);
 }
}

// Map the actual tree needles to a thick heart. z is independent for every point.
const heartCloud=fir.map((m,i)=>{
 const a=rnd()*TAU,c=cos(a),x=sin(a),y=.245-.8*c-.718*pow(abs(x),.62);
 const j=rnd(),h=j<.23?.99+normal()*.012:j<.31?.94+normal()*.009:sqrt(rnd());
 const b=sqrt(max(0,1-h*h)),z=(i%2?-1:1)*b*(.54+.13*abs(x))*(.82+.18*rnd());
 return {x:x*h,y:y*h+.064*(1-h),z,rim:j<.31,k:rnd(),a:rnd()*TAU,
  span:.03+.26*rnd(),n:normal(),glitter:rnd(),tint:pick([flame,flame,petal,petal,warm,blushGold,blush])}
});
const afterglow=[1,.14,.39];
function heartPose(t){
 const yaw=.52*sin((t-15.45)*.97),pitch=.18*sin(t*.82);
 const r=min(H*.232,W*.241)*(1+.018*sin(t*4.65)+.026*musicLight.pulse);
 return {c:cos(yaw),s:sin(yaw),co:cos(pitch),so:sin(pitch),r,y:H*(.443+.009*sin(t*1.6))}
}
function heartTransition(t,time,scale,progress,albumDim,night){
 if(progress<.000001)return;
 const s=unitScale(),rot=time*.23,cr=cos(rot),sr=sin(rot);
 const {c,s:sn,co,so,r,y:cy}=heartPose(t);
 const q=smooth(.84,1,progress)*(1-night);
 const cx=W*.5;
 coords(0,0,1);
 const born=smooth(.4,1,progress);
 halo(cx,cy,1.98*r,afterglow,born*.32*(1-night),1.75*r);
 halo(cx,cy+.51*r,r*1.4,flame,born*.19*(1-night),r*.87);
 if(q>0){
   halo(cx+r*.47,cy-r*.34,r*.65,blush,.18*q);
   halo(cx,H*.827,H*.31,petal,.23*q,H*.043)
 }
 const boost=1.02+.15*musicLight.pulse;
 for(let i=0;i<fir.length;i++){
   const m=fir[i],p=heartCloud[i],v=m.h;
   const u=smooth(p.span*.8,.71+p.span,progress),arc=4*u*(1-u);
   let z=m.radius*(m.az*cr+m.ax*sr),para=1+z*.00044;
   const tx=cx+(m.ax*cr-m.az*sr)*m.radius*para*scale,ty=art.cy+(178-v*324+m.dy+z*.068)*scale;
   const x=p.x*c+p.z*sn,zz=p.z*c-p.x*sn,y=p.y*co-zz*so;
   const dz=zz*co+p.y*so,proj=1/(1-dz*.14);
   const angle=p.a+u*2.42+t*.71;
   const burst=(.119+.22*p.k)*arc*min(H,W*.88);
   const px=mix(tx,cx+r*x*proj,u)+burst*cos(angle);
   const py=mix(ty,cy+r*y*proj,u)+burst*(sin(angle)*.61-.17);
   const flicker=sin(m.p+time*(2+m.k*4));
   const base=(.69+.28*flicker+glint(flicker)*1.09)*(.78+.31*(m.az*cr+m.ax*sr))*m.l*glow.brightness*(1-.70*albumDim);
   const strobe=glint(sin(t*3.14+p.a*4.33));
   const heartLight=(p.rim?.25:.115)*(.48+p.glitter*1.05+strobe*.98)*(.98+dz*.72);
   const fade=(1-.7*night)*(1+.46*arc);
   const l=mix(base,heartLight*boost*1.31,u)*fade;
   const size=mix(m.size*para*scale,(.59+1.24*m.k*m.k)*s*proj,u);
   const tint=u>p.glitter?p.tint:(glow.amount?glow.bands[m.band]:m.c);
   point(px,py,size,tint,l);
   if(i%47===0)halo(px,py,size*10,tint,l*.35);
   if(i%103===0&&p.glitter>.27&&u>.07){
     const shine=(.28+strobe*1.39)*fade*u;
     point(px,py,size*1.8,white,shine);
     halo(px,py,s*15,p.tint,.47*shine);
     if(strobe>.18)star(px,py,s*(4+9*p.k),warm,shine*.91)
   }
 }
 if(q>0){
   for(let i=0;i<2;i++){
     const a=t*1.87+i*PI,xx=sin(a),yy=.245-.8*cos(a)-.718*pow(abs(xx),.62);
     const z=-xx*sn,k=r/(1-z*.14);
     star(cx+xx*c*k,cy+(yy*co-z*so)*k,s*(11+6*glint(cos(a))),white,q);
   }
 }
}
// A six-photo orbit with a rear and a front pass so the heart stays readable.
function orbitalPhotos(t,show,front){
 if(show<=0||!photos.length)return;
 const s=min(H/800,W/805),cx=W*.5,cy=H*.45;
 const a0=(t-15.72)*.345-.145,rx=min(H*.438,W*.409),ry=min(H*.335,W*.382);
 ctx.resetTransform();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<525;i++){
   const a=TAU*i/525,z=cos(a);
   if((z>=0)!==front)continue;
   const px=cx+rx*sin(a),py=cy+ry*z+sin(a*2+.3)*.014*H;
   const p=breeze[i];
   const alpha=show*(.39+z*.17)*(.55+.45*sin(4*a-t*1.5)**2);
   ctx.globalAlpha=alpha;
   const r=(1.4+p.z*2.45)*s;
   ctx.drawImage(albumFlake,px-r,py-r,r*2,r*2);
   if(i%30===0)star(px,py,s*(3+4*p.k),blushGold,alpha*1.19)
 }
 ctx.globalAlpha=1;
 for(let i=0;i<6;i++){
   const a=a0+i*TAU/6,z=cos(a),x=sin(a);
   if((z>=0)!==front)continue;
   const op=smooth(i*.045,.76+i*.045,show);
   const sc=(1+.19*z)*s*(.23+.77*op);
   const px=cx+rx*x*(.73+.27*op),py=cy+(ry*z+sin(2*a+.3)*.014*H)*(.73+.27*op);
   const w=104*(1-.23*x*x),h=124;
   ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=op*(.87+.13*z);
   ctx.setTransform(sc,0,0,sc,px,py);ctx.rotate(-.106*x+.043*sin(t*.86+i*3));
   ctx.transform(1,.083*x,0,1,0,0);
   ctx.drawImage(cardShadow,-w*.5-27,-h*.5-22,w+54,h+53);
   ctx.fillStyle='#fff4e5';ctx.fillRect(-w*.5-1.6,-h*.5-1.6,w+3.2,h+3.2);
   const idx=(i+6*floor((a+PI)/TAU))%photos.length;
   imageFit(ctx,cardPhotos[idx]||photos[idx],w,h);
   ctx.restore();
   if(op>.83)star(px+w*.46*sc,py-h*.48*sc,s*(3+7*glint(cos(a+t))),warm,.75*op);
 }
}
function fallingStars(t,phase){
 if(phase<=0)return;
 const s=unitScale();
 for(let i=0;i<94;i++){
   const p=breeze[i],u=(t-22.53-5.1*p.k)/(.87+p.z*.99);
   if(u<=0||u>=1)continue;
   const life=sin(PI*u),q=u*(.55+.45*u);
   const d=(.16+.39*p.speed)*H;
   const x=W*(p.x*1.29+.013)-q*d*1.15,y=H*(-.12+.62*p.y)+q*d*.93;
   const len=(.06+p.z*.3)*H*(.2+.8*life),a=life*phase*(.48+.52*p.q);
   const g=ctx.createLinearGradient(x,y,x+len,y-len*.8);
   const tint=i%6?ice:blushGold;
   g.addColorStop(0,color(white,a));g.addColorStop(.18,color(tint,.63*a));g.addColorStop(1,color(tint,0));
   ctx.strokeStyle=g;ctx.lineWidth=s*(.76+1.52*p.z);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len,y-.8*len);ctx.stroke();
   halo(x,y,s*23,tint,a*.89);star(x,y,s*(3+p.z*6),tint,a);
   for(let j=0;j<19;j++){
     const k=j/20,py=y-.8*k*len+sin(i*21+j*9)*k*8*s;
     point(x+k*len,py,s*1.16,tint,(1-k)**2*a)
   }
 }
}
// Paired trails describe the two input paths that meet at the star.
function meet(t,at,wish){
 const age=(t-at)/1.54;
 if(age<0||age>1.36)return;
 const s=unitScale(),r=s*(wish?172:140);
 for(const dir of [-1,1]){
   for(let i=0;i<128;i++){
     const u=age-i*.00272;if(u<0||u>1)continue;
     const k=smooth(0,1,u),p=breeze[i];
     const x=W*.5+dir*r*(wish?1.5*(1-k):sin(PI*k)**3)+(p.x-.5)*i*.043*s;
     const y=H*(wish?.58-.29*k:.69-.32*k)-r*(wish?.24*sin(PI*k):.92*sin(PI*k)**2)+(p.y-.5)*i*.043*s;
     const a=(1-i/128)**1.5*smooth(0,.12,u);
     const tint=wish?ice:dir===1?petal:warm;
     point(x,y,2.45*s,tint,a*1.35);
     if(!i){star(x,y,15*s,tint,a);halo(x,y,s*38,tint,a*.63)}
   }
 }
 const a=glint(cos((age-1)*1.58))*smooth(.55,.93,age)*smooth(1.35,1,age);
 if(a>.01){const y=(wish?.29:.37)*H;star(W*.5,y,57*s,white,a);halo(W*.5,y,143*s,wish?ice:flame,a*.83)}
}
