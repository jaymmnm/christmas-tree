// Six original winter views drawn locally. Each illustration has its own
// deterministic random stream so it never alters the stars in the main scene.
function winterCard(index){
 const card=surface(640,800),g=card.getContext('2d');
 let state=712+index*73;
 const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
 const [skyTop,horizon,ridge,ink,snow,accent]=[
  ['#122764','#dc9eb5','#7169a1','#122446','#e2e9ff','#bb4d47'],
  ['#062646','#79e4cf','#378393','#0b3048','#dcf9ef','#c05235'],
  ['#754c82','#ffc086','#bd7391','#452751','#fff1ec','#a3435b'],
  ['#0b1640','#5a70c4','#354998','#101738','#c2daff','#c43f40'],
  ['#244770','#ffc4cc','#7478a2','#13273e','#e7efff','#236377'],
  ['#422659','#ff9d84','#924f7d','#332344','#ffedeb','#be3c48']
 ][index];
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 function path(c,...points){
   g.fillStyle=c;g.beginPath();
   for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
   g.closePath();g.fill()
 }
 function haze(x,y,r,col){
   const a=g.createRadialGradient(x,y,0,x,y,r);
   a.addColorStop(0,col+'99');a.addColorStop(1,col+'00');dot(x,y,r,a)
 }
 function firAt(x,y,h,c,frost=false){
   g.save();g.translate(x,y);g.scale(h/100,h/100);
   rect(-1.6,-28,3.2,28,c);
   for(let i=0;i<5;i++){
     const w=8+i*3.9,t=-100+i*15,b=t+31+2*i;
     path(c,0,t,-w,b,-w*.5,b-3,0,b+1,w*.5,b-3,w,b);
     if(frost)path(snow,0,t,-w*.95,b-3,-w*.38,b-11,-w*.12,b-9,w*.19,b-19,w*.68,b-8)
   }
   g.restore()
 }
 function house(x,y,s){
   g.save();g.translate(x,y);g.scale(s,s);
   rect(-66,-67,131,68,accent);path(ink,6,-66,64,-66,64,0,6,0);
   rect(26,-116,13,41,ink);rect(24,-120,17,6,snow);
   path(accent,-66,-67,-29,-119,8,-67);
   path(ink,-80,-63,-29,-128,83,-63);
   path(ridge,-29,-129,38,-129,83,-63,15,-63);
   path(snow,-85,-65,-29,-140,38,-140,87,-65,14,-65,-29,-122,-73,-65);
   rect(-43,-45,24,45,ink);rect(-38,-39,14,16,'#ffe298');
   for(let i of [-55,33]){
     const k=i<0?-57:34;haze(k,-33,41,'#ffaf59');
     for(let j of [-1,1])for(let l of [-1,1])rect(k+j*5-4,-34+l*6-5,8,10,'#ffecab')
   }
   for(let i=0;i<9;i++){g.globalAlpha=.29-i*.03;dot(32+sin(i*.63)*12,-127-i*8,6+i*1.8,snow)}
   g.restore()
 }
 const grad=g.createLinearGradient(0,0,0,520);
 grad.addColorStop(0,skyTop);grad.addColorStop(1,horizon);rect(0,0,640,800,grad);
 const moonX=[448,196,310,425,229,339][index],moonY=[186,232,298,158,192,251][index];
 haze(moonX,moonY,210,'#ffe7ad');
 dot(moonX,moonY,index===2||index===5?84:46,'#fff5cf');
 for(let i=0;i<150;i++){
   const x=random()*640,y=random()*370,r=.4+random()*1.8;
   dot(x,y,r,'#ffffffac');
   if(i%17===0){path('#ffffed',x,y-10,x+1,y-1,x+8,y,x+1,y+1,x,y+10,x-1,y+1,x-8,y,x-1,y-1)}
 }
 if(index===1||index===3){
   for(let i=0;i<640;i++){
     const y=208+60*sin(i*.011)+18*cos(i*.023),a=g.createLinearGradient(0,y-185,0,y+20);
     a.addColorStop(0,'#a1ffef00');a.addColorStop(.83,'#8dffdc70');a.addColorStop(1,'#bdffe100');
     rect(i,y-185,1,205,a)
   }
 }
 for(let i=-1;i<6;i++){
   const x=i*145+random()*90,y=248+random()*155;
   path(ridge,x-225,528,x,y,x+216,528);path(ink+'55',x,y,x+216,528,x-5,518);
   path(snow,x-63,y+79,x,y,x+55,y+68,x+10,y+36,x+7,y+52,x-16,y+37)
 }
 for(let i=0;i<110;i++)firAt(random()*640,485+random()*24,30+random()*98,ink);
 rect(0,492,640,320,snow);
 function drift(top,amp,col){
   g.beginPath();g.moveTo(-10,810);
   for(let i=-10;i<=660;i+=10)g.lineTo(i,top+amp*sin(i*.009+index));
   g.lineTo(660,810);g.fillStyle=col;g.fill()
 }
 drift(502,18,snow);
 if(index===1||index===5){
   rect(0,510,640,245,ridge);
   for(let i=0;i<380;i++){
     const y=510+random()*220,x=random()<.55?moonX+(random()-.5)*(y-400):random()*640;
     rect(x,y,random()*39,1+random()*3,abs(x-moonX)<53?'#fff6baae':'#c2eafd48')
   }
   if(index===5){house(211,502,.68);house(311,500,.49)}
   drift(686,52,snow)
 }else if(index===0||index===4){
   if(index===4){house(226,514,.84);house(420,534,1.12)}
   else house(322,563,1.45);
   for(let i=0;i<11;i++){
     const x=285+sin(i*.46)*52+(i%2)*16;
     g.fillStyle=ridge+'79';g.beginPath();g.ellipse(x,565+i*18,4+i*.4,2+i*.2,.25,0,TAU);g.fill()
   }
 }else if(index===3){
   firAt(314,644,365,ink,true);
   haze(314,275,72,'#ffce73');dot(314,275,10,'#fff3a4');
   for(let i=0;i<44;i++){
     const k=i/44,x=314+sin(k*31)*k*79,y=321+k*298;
     haze(x,y,18,'#ffaf45');dot(x,y,3.8,i%3?'#ffefad':'#ff9f72')
   }
 }else{
   for(const [x,y,r] of [[336,573,83],[336,465,56]]){
     dot(x,y,r,ridge+'99');dot(x-7,y-4,r*.94,'#fffaf6')
   }
   rect(266,411,134,14,ink);rect(291,347,84,66,ink);rect(291,389,84,17,accent);
   rect(274,499,118,23,accent);rect(354,514,21,69,accent);
   dot(310,453,5,ink);dot(345,453,5,ink);path('#ef7e32',327,460,281,471,327,472);
   for(let i=0;i<3;i++)dot(326,544+i*26,6,ink)
 }
 for(let x of [31,109,546,621])firAt(x,617+random()*76,178+random()*250,ink,true);
 drift(738,26,ridge+'55');drift(769,18,snow);
 for(let i=0;i<220;i++)dot(random()*640,random()*800,.6+3*random()**3,'#ffffffa6');
 return card
}
