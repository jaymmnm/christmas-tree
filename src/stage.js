'use strict';
const $ = id => document.getElementById(id);
const canvas = $('stage'), ctx = canvas.getContext('2d',{alpha:false});
const surface = (w=1,h=1)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const {sin,cos,exp,sqrt,abs,pow,min,max,floor,PI,hypot}=Math, TAU=2*PI;
let seed=251226;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const normal=()=> (rnd()+rnd()+rnd()+rnd()-2)*1.73;
const sat=t=>min(1,max(0,t));
const mix=(a,b,u)=>a+(b-a)*u;
const ramp=(a,b,x)=>sat((x-a)/(b-a));
function smooth(a,b,x){const u=ramp(a,b,x);return u*u*(3-2*u)}
const glint=x=>{x=max(x,0);x*=x;x*=x;return x*x*x};
let W,H,D,S,env;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=calm.matches;
const blue=[.39,.55,1], ice=[.68,.77,1], silver=[.85,.86,1], pearl=[1,.86,.79], gold=[1,.67,.4], blush=[1,.68,.72], lilac=[.82,.68,1], white=[1,1,1];
const skyStars=Array.from({length:200},()=>[rnd(),rnd(),.22+rnd()**3*.98,rnd()*TAU]);
const spray=Array.from({length:940},()=>[normal(),normal(),rnd(),rnd()]);
const picRects=[];

function color(c,a=1){return 'rgba('+c.map(n=>Math.round(n*255)).join(',')+','+sat(a)+')'}
const lights=new WeakMap();
function halo(x,y,r,c,a,ry=r){
  if(a<.003||r<.05||ry<.05)return;
  let sprite=lights.get(c);
  if(!sprite){
    const d=c.intermediate?64:192;
    sprite=surface(d,d);let p=sprite.getContext('2d'),g=p.createRadialGradient(d/2,d/2,0,d/2,d/2,d/2);
    for(const [f,k] of [[0,1],[.09,.85],[.22,.53],[.4,.23],[.65,.065],[1,0]]) g.addColorStop(f,color(c,k));
    p.fillStyle=g;p.fillRect(0,0,d,d);lights.set(c,sprite);
  }
  ctx.globalAlpha=sat(a);ctx.drawImage(sprite,x-r,y-ry,2*r,2*ry);ctx.globalAlpha=1;
}
function line(x,y,u,v,c,a,w=.85){
  ctx.strokeStyle=color(c,a);ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
}
function star(x,y,r,c,intensity=1){
  if(intensity<=0)return;
  halo(x,y,r*2.4,blue,.23*intensity);halo(x,y,r*.70,c,.77*intensity);
  ctx.save();ctx.translate(x,y);
  for(let i=0;i<4;i++){
    const d=r*(i%2?.48:1),w=max(1,d*.072);
    ctx.beginPath();ctx.moveTo(-d,0);ctx.lineTo(-w*.6,-w*.42);ctx.lineTo(d,0);ctx.lineTo(w*.6,w*.42);
    ctx.fillStyle=color(i%2?c:white,intensity*(i%2?.59:1));ctx.fill();ctx.rotate(PI/4);
  }
  ctx.restore();halo(x,y,r*.2,white,intensity);
}
function backdrop(){
  env=surface(W,H);let b=env.getContext('2d');
  const bg=b.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#10182d');bg.addColorStop(.48,'#080f23');bg.addColorStop(1,'#050815');b.fillStyle=bg;b.fillRect(0,0,W,H);
    for(const [x,y,r,c] of [[.54,.57,.53,'#143487'],[.48,.63,.29,'#173ca5'],[.24,.08,.46,'#1a3149'],[.87,.2,.42,'#352a58'],[.65,.8,.31,'#242151']]){
      const g=b.createRadialGradient(x*W,y*H,0,x*W,y*H,r*max(W,H));
      g.addColorStop(0,c+'80');g.addColorStop(.48,c+'35');g.addColorStop(1,c+'00');b.fillStyle=g;b.fillRect(0,0,W,H);
    }
  const pix=b.getImageData(0,0,W,H),d=pix.data;
  for(let i=0;i<d.length;i+=4){let n=(Math.random()-.5)*3;d[i]+=n;d[i+1]+=n;d[i+2]+=n}
  b.putImageData(pix,0,0);
}
function sky(t){
  ctx.resetTransform();ctx.globalCompositeOperation='source-over';ctx.drawImage(env,0,0);
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<105;i++){
    let [x,y,r,p]=skyStars[i];const a=.53+.32*sin(p+t*(.45+r*.65));
    x*=W;y=((y+t*(.00038+.00042*r))%1)*H;
    if(r>.84)halo(x,y,5*S,blue,a*.35);
    ctx.fillStyle=color(silver,a*.85);ctx.beginPath();ctx.arc(x,y,max(.54,r*S*.82),0,TAU);ctx.fill();
  }
  if(!reduced)for(let i=0;i<2;i++){
    const tm=t+(i?2.23:0),n=floor(tm/4.94),f=tm%4.94,sg=cos(n*7.94+i)>0?-1:1;
    if(f>1.22)continue;
    const x=W*(.5+.2*sin(n*4.25+i)+sg*(f-.62)*.42),y=H*(.12+.24*f+.1*sin(n*6.7+i)),a=sin(f/1.22*PI);
    let u=x-sg*78*S,v=y-42*S,g=ctx.createLinearGradient(x,y,u,v);g.addColorStop(0,color(white,a));g.addColorStop(1,'#879cff00');
    ctx.strokeStyle=g;ctx.lineWidth=S*1.25;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();halo(x,y,12*S,blue,.45*a);halo(x,y,4.4*S,white,a);
  }
}
// Additive point renderer. Each point has a hot core and a low intensity halo.
const cloud=surface(), gl=cloud.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false});
const vertices=new Float32Array(6*48000);
let used=0,sizeLoc;
if(gl){
  const program=gl.createProgram();
  function shader(type,src){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(program,s);
  }
  shader(gl.VERTEX_SHADER,'attribute vec3 p;attribute vec3 tint;uniform vec2 dims;varying vec3 rgb;void main(){gl_Position=vec4(p.xy/dims*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=p.z;rgb=tint;}');
  shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 rgb;void main(){vec2 q=gl_PointCoord-0.5;float d=dot(q,q);gl_FragColor=vec4(rgb*(exp(-d*64.)+0.125*exp(-d*15.)),1.);}');
  gl.linkProgram(program);gl.useProgram(program);sizeLoc=gl.getUniformLocation(program,'dims');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
  for(const [id,off] of [['p',0],['tint',12]]){const i=gl.getAttribLocation(program,id);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,off)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
}
let ox=0,oy=0,unit=1;
function coords(x,y,s){
  ox=x;oy=y;unit=s;ctx.setTransform(s,0,0,s,x,y)
}
function point(x,y,r,c,l){
  if(l<=.005)return;
  const sz=r*unit*5.4,diam=max(3.8,sz);
  if(sz<3.8)l*=sz/3.8;
  vertices[used++]=ox+x*unit;vertices[used++]=oy+y*unit;vertices[used++]=diam;
  vertices[used++]=c[0]*l;vertices[used++]=c[1]*l;vertices[used++]=c[2]*l;
}
function paint(){
  ctx.resetTransform();
  if(gl && !gl.isContextLost()){
    gl.clear(gl.COLOR_BUFFER_BIT);gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices.subarray(0,used));gl.drawArrays(gl.POINTS,0,used/6);
    ctx.drawImage(cloud,0,0)
  }else{
    for(let i=0;i<used;i+=6){
      const r=max(.52,vertices[i+2]/6),x=vertices[i],y=vertices[i+1];ctx.fillStyle='rgb('+floor(vertices[i+3]*220)+','+floor(vertices[i+4]*220)+','+floor(vertices[i+5]*220)+')';
      ctx.fillRect(x-r*.65,y-r*.65,r*1.3,r*1.3)
    }
  }
  used=0;
}
// Keep the artwork and its gesture coordinates independent of the lyric overlay.
const art={side:false,cx:0,cy:0,bottom:0};
function layoutScene(){
  const side=innerWidth>=600&&W/H>=1.3;
  const bar=innerHeight<=390?49:innerHeight<=490||innerWidth<=700?74:90;
  art.side=side;art.cx=W*.5;art.cy=H*.5;art.bottom=H-D*bar;
}
function resize(){
  D=min(devicePixelRatio||1,2,sqrt(3900000/(innerWidth*innerHeight)));
  W=Math.round(innerWidth*D);H=Math.round(innerHeight*D);
  S=min(W/700,H/740);layoutScene();
  canvas.width=cloud.width=W;canvas.height=cloud.height=H;
  if(gl){gl.viewport(0,0,W,H);gl.uniform2f(sizeLoc,W,H)}
  if(flight.active){
    aimSleigh(flight.tx,flight.ty);
    flight.x=flight.tx;flight.y=flight.ty;flight.vx=flight.vy=0;
    flight.trail=[];flight.anchor=null;
  }
  backdrop();
}


// The sleigh is sampled along continuous curves and inside closed silhouettes.
const tracks=[];
function trace(d,c,weight=1,fill=false,tx=0,ty=0,scale=1,angle=0){
  let path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);
  const length=path.getTotalLength(),points=[];
  for(let i=0;i<=Math.ceil(length*1.7);i++){
    let v=path.getPointAtLength(min(length,i/1.7));
    points.push([tx+scale*(v.x*cos(angle)-v.y*sin(angle)),ty+scale*(v.y*cos(angle)+v.x*sin(angle))]);
  }
  tracks.push({d,c,weight,points,length,fill,tx,ty,scale,angle});
}
trace('M23 175 C-2 167 0 143 17 155 Q38 137 76 161 Q100 168 143 154 Q177 144 202 119 C207 95 238 104 226 133 C212 188 160 209 64 211 Q25 211 23 175Z',pearl,1.45,true);
trace('M25 185 C65 197 198 163 213 118 C216 111 209 112 207 118 M29 190 C70 201 205 163 217 119',silver,1.14);
trace('M81 209 L73 230 M144 202 L159 217 M195 178 L208 199 M34 228 C90 236 212 209 230 189 C249 162 268 188 241 202 C201 225 72 253 18 243 C10 242 14 236 22 237 C76 244 227 212 243 193 Q253 181 242 184 Q236 186 243 190',pearl,1.1);
trace('M20 162 Q36 125 78 148 Q67 124 45 132 L40 117 L31 121 L38 137 M41 125 L68 116 L78 139 M44 132 Q64 124 72 129 M44 123 Q26 109 30 123 Q35 126 44 123 Q43 107 52 113 Q55 119 44 123',gold,.9);
trace('M83 163 Q80 138 105 115 C96 103 109 93 120 94 Q138 91 144 103 Q160 106 149 111 Q142 115 146 120 Q158 135 171 124 L179 112 Q187 103 193 115 L201 123 L183 148 Q171 162 151 155 L150 161 Q108 175 83 163Z',lilac,1,true);
trace('M107 111 Q95 94 89 103 Q79 109 78 116 C70 124 62 113 70 110 Q79 81 102 87 Q119 64 137 93 L144 97 Q122 91 107 111Z M104 103 Q119 86 135 92 M125 115 Q131 120 137 115 Q139 126 152 128 Q140 137 133 142 Q118 136 125 115 M100 138 Q128 154 171 124 M180 113 L188 119',pearl,1.12);
trace('M186 113 Q266 154 376 128 Q464 110 517 70 M191 117 Q259 153 344 134 M380 126 Q453 120 525 75',pearl,1);
function deer(x,y,s,angle){
 const p=(d,c=silver,w=1,f=false)=>trace(d,c,w,f,x,y,s,angle);
 p('M38 91 L24 83 Q32 80 49 83 C69 67 93 88 114 73 Q126 64 124 44 L116 40 L108 31 Q123 32 129 37 Q140 31 146 40 L163 43 Q169 52 157 53 L145 54 C135 61 142 82 130 95 L145 106 L158 93 L165 90 Q176 87 170 95 L152 114 Q148 120 141 116 L120 104 Q108 109 86 104 L69 105 Q63 125 44 128 L18 148 L5 150 L14 140 L33 124 Q41 113 38 91Z',ice,1.37,true);
 p('M64 107 Q65 120 46 134 L30 148 L21 150 M129 95 L145 98 L161 83 L171 82 M47 91 Q68 82 93 90 M141 42 L143 42 M122 62 L138 67 M123 65 L137 70 M161 46 L164 47',pearl,1.1);
 p('M132 39 Q119 25 124 6 L120 1 M123 23 Q107 17 109 7 M117 19 Q116 10 113 7 M125 28 Q136 20 135 7 M131 22 Q145 20 146 11 M137 38 Q153 22 161 8 M146 27 L147 4 M152 19 L165 16 M135 34 Q104 25 102 15',pearl,1.45);
}
deer(261,72,.99,-.058);deer(411,12,.94,-.046);
const pathPool=[],bodyPool=[];
for(const path of tracks){
  for(let p of path.points)for(let k=0;k<path.weight;k++){
    if(k===1 && rnd()>path.weight-1)continue;
    pathPool.push([p[0],p[1],path.c]);
  }
  if(path.fill){
    let c=surface(635,270).getContext('2d');c.translate(path.tx,path.ty);c.rotate(path.angle);c.scale(path.scale,path.scale);c.fillStyle='white';c.fill(new Path2D(path.d));
    let data=c.getImageData(0,0,635,270).data;
    for(let i=0;i<data.length;i+=4)if(data[i+3]>120)bodyPool.push([(i/4)%635,floor(i/4/635),path.c]);
  }
}
const pick=arr=>arr[floor(rnd()*arr.length)];
const glyphs=[];
function letterMask(){
  let a=surface(2100,380),b=a.getContext('2d',{willReadFrequently:true});
  b.font='italic 278px Georgia, "Times New Roman", serif';b.textAlign='center';b.textBaseline='alphabetic';
  b.fillStyle='white';b.fillText('Merry Christmas',1050,265,2010);
  let pixels=b.getImageData(0,0,2100,380).data;
  for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>120)glyphs.push([((i/4)%2100-1050)*.298,(floor(i/4/2100)-180)*.27])
}
letterMask();
const motes=[];
for(let i=0;i<12100;i++){
 const [gx,gy]=pick(glyphs),rim=rnd()<.72,[x,y,c]=pick(rim?pathPool:bodyPool);
 const longitude=rnd()*TAU,latitude=rnd()*2-1,ring=sqrt(1-latitude*latitude)*pow(rnd(),.28),spread=.84+rnd()*.41;
 motes.push({gx:gx+normal()*.62,gy:gy+normal()*.6,px:x+normal()*.53-300,py:y+normal()*.57-124,c,rim,
  color:pick([ice,ice,silver,silver,lilac,pearl]),a:longitude,h:latitude,rad:ring*spread,z:rnd(),size:.48+rnd()**2*1.03,b:rnd(),k:rnd(),f:rnd()*TAU})
}
glyphs.length=bodyPool.length=pathPool.length=0;
function trackAt(x,i){
  return 131-103*x+sin(x*6.28+i*.37)*6+(i?8:-8)
}
function parade(t,time,center,scale){
  const y0=art.cy-H*.007;
  const shown=smooth(5.05,6.60,t),zoom=smooth(7.05,7.69,t);

  coords(center,y0,scale);
  if(t<2.85){
    const a=1-smooth(2.04,2.72,t);
    halo(14,-55,370,blue,.073*a,77);halo(30,164,314,blue,.14*a,67);
    for(let i=0;i<250;i++){
      const m=motes[i];halo(m.gx,171-m.gy*.59,5+m.z*10,blue,.008*a,15+m.k*26);
    }
    for(let i=0;i<5;i++){let m=motes[47+i*176];star(m.gx,m.gy-55,5+6*glint(sin(time*3.4+i)),ice,a*(.28+.71*glint(cos(i*4+time*2))))}
  }
  const topGleam=smooth(5,5.84,t)*(1-smooth(8.2,9.9,t));
  if(topGleam>0){
    ctx.save();
    for(let i=0;i<2;i++){
      const start=-341,finish=333;
      const gradient=ctx.createLinearGradient(start,0,finish,0);gradient.addColorStop(0,color(silver,0));gradient.addColorStop(.22,color(i?pearl:ice,.81*topGleam));gradient.addColorStop(.8,color(i?pearl:ice,.9*topGleam));gradient.addColorStop(1,color(ice,0));
      ctx.beginPath();
      for(let j=0;j<=95;j++){let v=j/95;ctx.lineTo(mix(start,finish,v),trackAt(v,i))}
      ctx.strokeStyle=gradient;ctx.lineWidth=1+zoom*.58;ctx.shadowBlur=5*S;ctx.shadowColor=color(ice,.8);ctx.stroke();ctx.shadowBlur=0;
      let f=(time*.51+.37*i)%1;star(mix(start,finish,f),trackAt(f,i),(6+zoom*10),pearl,topGleam*.9)
    }ctx.restore();
  }
  const burst=smooth(2.05,3.38,t),fall=smooth(4.18,5.41,t),bunch=smooth(4.64,5.87,t);
  const flyHeight=sin(time*2.28)*3.3;
  for(let i=0;i<motes.length;i++){
    const m=motes[i],w=.74+.26*sin(time*(1.3+2.7*m.k)+m.f),special=glint(sin(time*2.67+m.a));
    let x=m.gx,y=m.gy-55,r=m.size,l=(.24+.48*m.z)*w,c=m.color;
    if(t>=2){
      let p=smooth(2.01+abs(m.gx)*.00128+m.z*.10,2.70+abs(m.gx)*.00128+m.k*.16,t);
      let q=smooth(4.98+m.b*.50,6.25+m.b*.57,t);
      let angle=m.a+time*.14+fall*2.33,dist=345-143*fall+burst*97;
      let dx=cos(angle)*m.rad*dist,dy=m.h*dist*(.76+.4*m.k);
      const perspective=1/(1-.34*sin(angle)*m.rad);
      x=mix(x,(dx+cos(m.f+time)*15)*perspective,p);
      y=mix(y,(dy+sin(time*.8+m.f)*13)*perspective-45*(1-burst),p);
      l*=mix(1,.69+.63*special,p);r*=mix(1,perspective*.97,p);
      if(t>4.62){
        let target=m.px,vert=m.py-flyHeight;
        if(m.px>75)vert+=sin(time*3+m.px*.011)*2.5;
        const swirl=(1-q)*bunch,scatter=24*swirl;
        x=mix(x,target,q)+scatter*cos(m.f+4*fall);
        y=mix(y,vert,q)+scatter*sin(m.f+4*fall);
        r=mix(r,m.size*(m.rim?.96:1.02)+zoom*.21,q);
        l=mix(l,(m.rim?.24+.32*m.b:.147+m.b*.27)*(.48+w*.58+special*.4)*(1+.64*zoom),q);c=q>.45?m.c:c;
      }
    }
    point(x,y,r,c,l);
  }
  if(shown>0 && t<10){
    for(const [n,x,y] of [[0,-129,19],[1,92,-10],[2,241,-78],[3,-229,52]]){
      let xx=x,fade=shown;
      halo(xx,y-flyHeight,79,n===3||n===0?blush:blue,fade*(.09+.07*zoom));
      if(n===1||n===2)star(xx+17,y-flyHeight-21,7+zoom*9,pearl,fade*(.58+sin(time*3+n)*.29))
    }
  }
}


// Perspective layers of hanging boughs, ornaments, and a continuous rising helix.
const fir=[];
for(let i=0;i<18400;i++){
  const band=floor((1-pow(rnd(),.65))*10),v=rnd(),h=(band+v)/10;
  let angle=rnd()*TAU;
  const needle=(.54+.41*sqrt(1-v)+.07*sin(angle*13+band*8)+.035*sin(angle*36+band*4));
  const radius=(1-h)*166*needle*(rnd()<.64?.78+rnd()*.26:pow(rnd(),.55))+normal()*2.75;
  const dy=normal()*4.3+(1-h)*sin(angle*13+band*4)*3;
  fir.push({h,dy,angle,radius,ax:cos(angle),az:sin(angle),size:.56+rnd()**3*1.34,k:rnd(),p:rnd()*TAU,l:.1+rnd()**2*.60,c:pick([lilac,silver,ice,ice,pearl,pearl,silver,blush])})
}
const groundGlints=spray.map(([x,y,k,m],i)=>{
  const depth=pow(m,1.95)*127,sz=1-rndFixed(i)*.62;
  return {x:x*(68-depth*.27)-2,y:199+depth+y*3-sz*.6,w:5+8*sz,h:sz*1.2,alpha:1-depth/136}
});
const frostInk=color(ice,1),violetInk=color(lilac,1),blueInk=color(blue,1);
const ornaments=Array.from({length:146},()=>{const h=1-rnd()**.72;return {h,a:rnd()*TAU,r:(1-h)*148*(.65+rnd()*.48),c:pick([gold,pearl,pearl,ice,silver,blush]),s:1.14+rnd()**2*2.22,f:rnd()*TAU}});
function helix(h,t){
  const a=TAU*(h*4.67)+t*.43-.24,r=186*(1-h)**.88;
  return [cos(a)*r,181-h*332+sin(a)*r*.066,sin(a)]
}
// The helix rotates rigidly. Cache its 1280 samples instead of recomputing their powers and angles.
const garland=Array.from({length:1281},(_,i)=>{
  const h=i/1280,a=TAU*h*4.67-.24,r=186*(1-h)**.88;
  return {ax:cos(a),az:sin(a),r,y:181-h*332,fade:1-.47*smooth(.81,1,h),dx:sin(i*92.32)*3.8,dy:cos(i*18.17)*3}
});
function tree(t,time,cx,scale,album,fade=1,moving=false){
  if(t<9.18)return;
  coords(cx,art.cy,scale);
  const f=ramp(9.28,13.94,t),on=smooth(9.2,9.72,t),strength=fade*on*(1-(.70-.17*glow.amount)*album)*glow.brightness;
  const g=f**1.13,flash=smooth(13.66,14.09,t),rot=time*.23;
  const floorY=185,cr=cos(rot),sr=sin(rot);
  halo(0,184-g*145,300,glow.deep,.26*strength,106+260*g);halo(0,184-162*g,103,glow.accent,.09*strength,60+g*175);
  halo(0,215,243,glow.deep,.17*strength,52);
  reflection(time,strength*g);
  for(let i=0;i<spray.length;i++){
    let [x,y,k,m]=spray[i];
    let dx=sin(k*TAU+time*.08)*(100+m*91),dy=cos(k*TAU+time*.08)*(100+m*91)*.126;
    point(dx,floorY+dy+1+y*3,.7+m,ice,(.18+.21*sin(time+m*TAU))*strength);
    if(abs(x)<2.6){
      const streak=groundGlints[i];
      ctx.fillStyle=k>.54?violetInk:frostInk;
      ctx.globalAlpha=streak.alpha*(.018+.04*glint(cos(x+time*1.7)))*strength;
      ctx.fillRect(streak.x,streak.y,streak.w,streak.h)
    }
  }
  ctx.globalAlpha=1;
  if(!moving)for(let i=0;i<fir.length;i++){
    let m=fir[i],v=m.h;
    const reveal=smooth(-.045,.022,g-v+.025);
    if(reveal<=0)continue;
    let depth=m.az*cr+m.ax*sr,z=m.radius*depth,parallax=1+z*.00044;
    let x=(m.ax*cr-m.az*sr)*m.radius*parallax,y=178-v*324+m.dy+z*.068;
    const forming=1-smooth(.002,.2,g-v);
    if(forming>0){x+=forming*sin((m.angle+rot)*3+time*2)*9;y+=forming*(v*15+sin(m.p+time)*6)}
    const flicker=sin(m.p+time*(2+m.k*4));
    let intensity=(.69+.28*flicker+glint(flicker)*1.09)*(.78+.31*depth)*m.l*reveal*strength;
    const tint=glow.amount?glow.bands[m.band]:m.c;
    point(x,y,m.size*parallax,tint,intensity);
    if(i%55===0&&m.l>.35)halo(x,y,m.size*11,tint,intensity*.29);
  }
  for(let o of ornaments){
    const appear=smooth(o.h-.014,o.h+.02,g+.015)*strength;
    if(appear<=0)continue;
    const bulb=glow.amount?(o.f>3?glow.light:glow.accent):o.c;
    let a=o.a+rot,front=sin(a),x=cos(a)*o.r,y=175-o.h*324+sin(a)*o.r*.066,brightness=(.84+.35*front+.23*sin(o.f+time*2.4))*appear;
    halo(x,y,o.s*7,bulb,brightness*.39);halo(x,y,o.s*2,bulb,brightness*.87);
    point(x,y,o.s*1.19,bulb,brightness*1.32);point(x,y,o.s*.58,white,brightness*1.44);
    if(o.s>2.88)star(x,y,o.s*4.05,bulb,brightness*glint(sin(o.f+time*2.28))*.88);
  }
  const wrapHeight=min(1,g+.004),spin=time,spinCos=cos(spin*.43),spinSin=sin(spin*.43);
  let prev=helix(0,spin);
  // Keep every sample, batching adjacent strokes with nearly identical light levels.
  const stride=flight.recalled?3:1,limit=floor(1280*wrapHeight);
  let lightSum=0,segments=0;
  for(let i=stride;i<=limit;i+=stride){
    const p=garland[i],z=p.az*spinCos+p.ax*spinSin;
    const x=(p.ax*spinCos-p.az*spinSin)*p.r,y=p.y+z*p.r*.066,lum=strength*(.60+.31*z)*p.fade;
    if(i%2===0)halo(x,y,14,glow.deep,.080*lum*stride);
    if(!segments){ctx.beginPath();ctx.moveTo(prev[0],prev[1])}
    ctx.lineTo(x,y);lightSum+=lum;segments++;
    if(segments*stride>=8||i+stride>limit){
      const intensity=lightSum/segments;
      ctx.strokeStyle=glow.amount?glow.stroke:blueInk;ctx.globalAlpha=intensity*.13;ctx.lineWidth=3.5;ctx.stroke();
      ctx.strokeStyle=glow.amount?glow.edge:frostInk;ctx.globalAlpha=sat(intensity*1.06);ctx.lineWidth=1.28;ctx.stroke();
      ctx.globalAlpha=1;lightSum=segments=0
    }
    if(i%3===0)point(x+p.dx,y+p.dy,1.19,glow.accent,lum*.75);
    if(i%4===0)point(x,y,1.13,white,lum*.84);
    prev[0]=x;prev[1]=y;
  }
  if(f<1){
    const a=strength*(1-smooth(.95,1,f));star(prev[0],prev[1],19,white,a);halo(prev[0],prev[1],43,blue,a*.46);
    for(let i=0;i<1200;i++){
      const p=motes[i],u=p.b*.088,h=max(0,wrapHeight-u),q=helix(h,spin);
      point(q[0]+(p.k-.5)*u*217,q[1]+(p.z-.5)*u*128,1.82-p.b,ice,a*(1-p.b)*.85)
    }
  }
  if(flash>0){
    let b=flash*strength;
    star(0,-168,30+sin(time*2.9)*3+17*glint(cos((t-14.1)*2.5))*(1-smooth(14.15,14.7,t)),glow.light,b);
    halo(0,-168,72,glow.deep,b*.54);halo(0,-168,15,white,b);
    for(let i=0;i<50;i++){let p=motes[i];point(cos(p.f)*p.b*27,-168+sin(p.f)*p.b*27,.53+p.z,ice,b*(1-p.b*.8))}
  }
  const textOn=fade*smooth(9.46,9.85,t)*(1-.27*album);
  if(textOn>0){
    ctx.textAlign='center';ctx.font='24px "Brush Script MT", "Segoe Script", "Monotype Corsiva", Georgia, cursive';
    ctx.fillStyle=color(pearl,textOn);ctx.shadowBlur=11*scale;ctx.shadowColor='#9db3ff';ctx.fillText('Merry Christmas',0,241,163);
    ctx.fillStyle=color(white,.22*textOn);ctx.fillText('Merry Christmas',.44,240.6,163);ctx.shadowBlur=0;
  }
}
function rndFixed(i){return ((i*69841)%1000)/1000}
function present(t,time,cx,scale,album,fade=1){
  const k=fade*smooth(14.28,14.64,t);
  if(!k)return;
  const gx=cx+scale*151,gy=art.cy+scale*(177+sin(time*2.36)*1.85);

  coords(gx,gy,scale*k);
  halo(0,13,46,blush,.61*k,15);halo(0,0,46,blush,.38*k);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=k;
  const gradient=ctx.createLinearGradient(-18,0,18,0);
  ['#b57e92','#634b6a','#be8892','#fde8d0','#ab7191','#67445c','#dcabb2'].forEach((c,i)=>gradient.addColorStop(i/6,c));
  ctx.fillStyle=gradient;ctx.fillRect(-15,-7,30,19);ctx.fillRect(-17,-10,34,5);
  line(-17,-10,17,-10,pearl,.98,1.3);line(-17,-5,17,-5,pearl,.95,1.3);line(0,-10,0,12,pearl,.96,2.6);
  ctx.strokeStyle='#ffead7';ctx.lineWidth=1.5;ctx.stroke(new Path2D('M0 -10 C-23 -11 -12 -24 0 -10 C22 -11 12 -24 0 -10'));
  ctx.globalAlpha=1;ctx.globalCompositeOperation='lighter';star(0,-11,9,pearl,.6+sin(time*3)*.34);
}


let photos=[],cardPhotos=[],custom=[],spinOffset=0,lightbox=-1;
// A single pre-blurred shadow is shared by all cards, including the first frame.
const cardShadow=surface(456,546);
{
  const shadow=cardShadow.getContext('2d');
  shadow.shadowBlur=36;shadow.shadowColor='#02041a99';shadow.fillStyle='#02041a';
  shadow.fillRect(80,80,296,386);
  shadow.clearRect(80,80,296,386)
}
function decodeImage(src){return new Promise((ok,fail)=>{let im=new Image();im.onload=()=>ok(im);im.onerror=fail;im.src=src})}
// Cache the largest crop the rotating frame can reveal. The viewer and
// exported copy still use the full imported image, never this preview.
async function prepareCard(pic){
 const w=min(pic.width,pic.height*148/193);
 const h=min(pic.height,pic.width*193/(148*.68));
 const scale=min(1,640/h);
 const tile=surface(max(1,Math.round(w*scale)),max(1,Math.round(h*scale)));
 const p=tile.getContext('2d');
 p.imageSmoothingQuality='high';
 p.drawImage(pic,(pic.width-w)/2,(pic.height-h)/2,w,h,0,0,tile.width,tile.height);
 if(typeof createImageBitmap==='function'){
   try{return await createImageBitmap(tile)}catch{}
 }
 return tile
}
async function loadPhotos(sources){
  const list=await Promise.all(sources.map(decodeImage));
  const ready=await Promise.all(list.map(prepareCard));
  for(const pic of cardPhotos)pic.close?.();
  cardPhotos=ready;photos=list;custom=sources;$('save').hidden=!sources.length;
}
async function initAlbum(){
  let own=JSON.parse($('custom').textContent);
  if(own.length){await loadPhotos(own);return}
  photos=Array.from({length:6},(_,i)=>winterCard(i))
}
function imageFit(p,pic,w,h){
  let ratio=max(w/pic.width,h/pic.height),sw=w/ratio,sh=h/ratio;
  p.drawImage(pic,(pic.width-sw)/2,(pic.height-sh)/2,sw,sh,-w/2,-h/2,w,h)
}
function carousel(a,time,cx,scale){
  if(a<=0||!photos.length)return;
  ctx.globalCompositeOperation='source-over';
  const count=max(9,min(12,photos.length)),cards=[];
  const orbit=spinOffset+(time-16.5)*.178-.16;
  const space=min(scale,W/(art.side?1120:727)),room=W*.5;
  const mid=cx;
  for(let i=0;i<count;i++){
    let angle=orbit-TAU*i/count,z=cos(angle),x=sin(angle);
    const pop=smooth(i*.017,.78+i*.017,a);
    const depth=(z+1)*.5,s=space*(.49+.54*depth)*(.28+.72*pop)*(count>10?.91:1);
    const px=mid+x*min(space*278,room*.802)*pop;
    const py=art.cy+mix(176*scale,((i%2===0?-83:55)+23*sin(2*angle+.7*i)+10*sin(time*.93+i*3))*space,pop);
    const idx=((i+floor((angle+PI)/TAU)*count)%photos.length+photos.length)%photos.length;
    cards.push({px,py,z,x,s,depth,pop,idx,i,angle});
  }
  albumThreads(cards,a,time,space);
  for(let {px,py,z,x,s,depth,pop,idx,i,angle} of cards.sort((a,b)=>a.z-b.z)){
    const w=148*max(.6,1-.32*x*x),h=193,tilt=-.087*cos(3.1*i+time*.32);
    ctx.save();ctx.setTransform(s,0,0,s,px,py);ctx.rotate(tilt);ctx.transform(1,-x*.057,0,1,0,0);
    ctx.globalAlpha=pop*(.27+.73*smooth(-.86,.22,z));
    ctx.drawImage(cardShadow,-w/2-40,-h/2-33,w+80,h+80);
    ctx.fillStyle='#f8eef6';ctx.fillRect(-w/2-1.26,-h/2-1.26,w+2.52,h+2.52);
    imageFit(ctx,cardPhotos[idx]||photos[idx],w,h);ctx.restore();
    picRects.unshift({px,py,w:w*s,h:h*s,idx,tilt,slot:i})
  }
}
let tm=0,clock=0,target=0,lastStamp=0,phase='',album=0,albumGoal=false;
function treeScale(){
  if(document.body.classList.contains('arriving'))return min(W/510,H/822);
  return min(W/457,H/646,max(H/998,(art.bottom-art.cy)/248))
}
const wishes={mode:'',start:0,progress:0,ring:0,night:0,pose:0,gust:-100,dir:1};
function render(t,time,photo){
  picRects.length=0;lightScene();sky(time);aurora(time,photo);
  const center=art.cx;
  const second=treeScale();
  updateWishes();
  const {progress,night,ring,pose}=wishes;
  const treeFade=(1-smooth(0,.63,progress))*(1-.75*night);
  drawWishSky(time,photo,second);
  const background=flight.recalled?flight.treeTime:t;
  const overlap=flight.recalled?smooth(.28,.04,abs(flight.x-center/W))*smooth(.16,.38,flight.y):0;
  const dim=flight.recalled?(.86+.25*overlap)*smooth(0,.82,flight.age)*(1-smooth(7.65,10.8,t)):0;
  if(treeFade>.0001)tree(background,time,center,second,max(photo,dim),treeFade,progress>0);
  if(progress>0)heartTransition(pose,time,second,progress,photo,night);
  if(t<6.82||!flight.active&&t<=7.56)parade(t,time,center,sleighSize());
  else if(t<10.93)flySleigh(t,time,center,second);
  paint();
  if(treeFade>.0001)present(background,time,center,second,photo,treeFade);
  coords(0,0,1);ctx.globalCompositeOperation='lighter';
  snowFriends(time,smooth(13.7,14.67,background)*(1-.32*photo)*treeFade);
  if(ring>0)orbitalPhotos(pose,ring,true);
  carousel(photo,time,center,second*.86);
  if(photo>0)drawPhotoPointer();
}
