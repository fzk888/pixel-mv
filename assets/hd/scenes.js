window.HDSceneKit = function SceneKit(g,images,t=0,Path2D=globalThis.Path2D,motion=null,seed=8145){
let px=false; const N='#2b192d',B='#43243a',milk='#fff7db',skin='#ffebd6',sand='#ffc1a7',red='#de3046',gold='#ffc04d'
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(rnd()*a.length)]
function at(x,y,s,fn,deg=0,sy=s){g.save();g.translate(x,y);g.rotate(deg*Math.PI/180);g.scale(s,sy);fn();g.restore()}
function paint(p,f,o,w=3.6){if(f){g.fillStyle=f;g.fill(p)}if(o){g.lineWidth=w;g.strokeStyle=o;g.stroke(p)}}
function P(d,f,o,w){paint(new Path2D(d),f,o,w)}
function D(d,f,w=4,o=N){P(d,f,o,w)}
function L(d,o=N,w=3){P(d,null,o,w)}
function l(x,y,X,Y,o=N,w=3){L('M'+[x,y]+'L'+[X,Y],o,w)}
function R(x,y,w,h,f,r=0,o,k){let p=new Path2D();if(!r)p.rect(x,y,w,h);else p.roundRect(x,y,w,h,r);paint(p,f,o,k)}
function E(x,y,a,b,f,o,w,rot=0){let p=new Path2D();p.ellipse(x,y,a,b,rot,0,Math.PI*2);paint(p,f,o,w)}
function O(x,y,r,f,o,w){E(x,y,r,r,f,o,w)}
function clip(d,fn){g.save();g.clip(new Path2D(d));fn();g.restore()}
function grad(y,Y,...cs){let a=g.createLinearGradient(0,y,0,Y);cs.forEach((col,i)=>{a.addColorStop((px&&i>0)?(i-.25)/(cs.length-1):i/(cs.length-1),col);if(px&&i<cs.length-1)a.addColorStop((i+.15)/(cs.length-1),col)});return a}
function glow(x,y,r,col){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');O(x,y,r,a)}
function word(t,x,y,size,col,font='Arial',edge,w=3){g.font='bold '+size+'px "'+font+'"';g.textAlign='center';g.textBaseline='middle';if(edge){g.strokeStyle=edge;g.lineWidth=w;g.strokeText(t,x,y)} g.fillStyle=col;g.fillText(t,x,y)}
function sparkle(x,y,r,col=milk){if(px){R(x-r,y-1,2*r,2,col);R(x-1,y-r*1.3,2,2.6*r,col);if(r>5)R(x-2,y-2,4,4,col)}else at(x,y,r,()=>P('M0 -1.4Q.09 -.12 1 0Q.1 .1 0 1.4Q-.1 .1 -1 0Q-.1 -.1 0 -1.4',col))}
function star(x,y,r,f,o,k,rot=0){at(x,y,r/50,()=>P('M-6 -43Q0 -54 6 -43L17 -20L43 -16Q56 -14 46 -4L27 14L31 40Q32 52 21 46L0 35L-21 46Q-32 52 -31 40L-27 14L-46 -4Q-56 -14 -43 -16L-17 -20Z',f,o,k*50/r),rot)}
function glint(x,y,w,h,col){if(px){R(x-w,y-h,2*w,2*h,col);R(x+w+2,y-h*1.4,h,h*1.6,col)}else E(x,y,w,h,col,null,0,-.28)}
function conifer(x,y,h,lit=false,dim=0){
for(let i=0;i<3;i++){
let sc=1-i*.18
at(x,y-i*h*.19,h/170*sc,()=>{ // tapered boughs
let color=['#133452','#23577b','#5b86ab'][dim],s=['#a5cde6','#8fb7dc','#99b8d3'][dim]
if(!i)R(-6,-55,12,55,'#563d48')
for(let j=0;j<2;j++) at(0,-22-j*26,1-j*.2,()=>{
P('M0 -112Q-18 -48 -61 0L-39 -5L-51 5Q-28 5 -18 -1L-26 10L11 4L31 8L26 0L57 5L46 -10L62 -3Q23 -42 0 -112',color)
P('M0 -112L-54 -9L1 -16L-4 -3L24 -11L0 -51',dim===2?'#7897bc':'#23617a')
P('M0 -110Q-18 -59 -41 -41L-28 -43L-55 -16Q-49 -7 -28 -14Q-23 -5 -7 -11Q1 -3 17 -13Q41 -8 54 -18L33 -36L40 -33Q10 -80 0 -110',s)
if(!dim)P('M0 -110Q-14 -68 -38 -43L-22 -47L-52 -17Q-36 -12 -23 -24L-18 -17L0 -25L9 -21L33 -32L10 -64Z','#e7f8ff')
if(lit)for(let q=-2;q<3;q++){let x=q*17+4*(i%2),y=-8-5*Math.abs(q)+4*j;O(x,y,3.5,pick(['#fb5062','#ffc937','#50e5ce']));glow(x,y,10,'#ffb33999');O(x-1,y-1,1.7,milk)}
})
},0,h/170*sc)}
}
function sprig(x,y,s,angle=0){
at(x,y,s,()=>{
for(let k=-2;k<=2;k++)at(0,0,1,()=>{P('M0 0Q-15 -24 0 -34Q14 -22 0 0',k%2?'#16866b':'#125953');l(0,0,-1,-24,'#49ac78',2)},k*41+12)
for(let [x1,y1] of [[-8,0],[5,-7],[6,7]]){O(x1,y1,7,'#c93545',B,1.8);O(x1-2,y1-3,2,'#ffcf7d')}
},angle)}
function chalet(x,y,s,colors){
at(x,y,s,()=>{
const dark='#273355',snow='#e8f6ff'
R(-58,-65,116,66,colors,2,dark,4)
for(let j=0;j<4;j++)l(-55,-57+j*15,53,-57+j*15,'#9e504c',3)
R(18,-105,17,52,'#c36352',1,dark,3)
R(13,-108,27,11,snow,4,dark,3)
D('M-73 -50L-11 -112L23 -112L74 -52L66 -44L-12 -86L-67 -42Z','#86b8d5',3,dark)
D('M-58 -48L-12 -103L38 -46Z',colors,3,dark)
L('M-69 -48L-12 -107L44 -48',dark,20)
L('M-69 -49L-12 -110L44 -49','#b4d7f3',14);L('M-69 -54L-12 -112L44 -54',snow,9)
P('M-12 -112H22L78 -54H46Z',snow);O(-12,-75,9,gold,dark,3)
R(-23,-37,21,37,'#63414a',2,dark,3);R(-20,-35,15,14,'#ffc36e')
for(let a of [-41,20,47]){R(a-10,-38,20,25,'#ffb94b',1,dark,3);R(a-8,-36,16,10,milk);l(a,-38,a,-13,'#98454c',2);l(a-9,-26,a+9,-26,'#9d5857',2);glow(a,-24,31,'#ff973599')}
R(-67,-5,132,10,snow,5)
for(let j=0;j<9;j++)O(-60+14*j,-45,2.7,j%2?gold:milk)
})
}
function gift(x,y,s,col,rib,angle=0){at(x,y,s,()=>{
R(-24,-40,48,40,col,3,N,3);R(-23,-33,46,7,'#42243e50');R(-27,-45,54,12,col,2,N,2.7)
R(-5,-44,10,43,rib);D('M0 -46C-52 -74 -22 -81 0 -46C18 -78 41 -66 0 -46Z',rib,3)
O(0,-46,6,rib,N,2)},angle)}
function snowBunny(x,y,s){
at(x,y,s,()=>{
let d='#3b3860'
E(7,-20,38,19,'#92bfdf',d,3);E(12,-22,32,15,'#e4f8f7')
D('M-25 -31Q-55 -73 -37 -75Q-28 -78 -17 -45Q-8 -79 0 -68Q7 -63 -7 -35Z','#fffdfa',3,d)
L('M-37 -64L-28 -46M-4 -58L-8 -47','#ffa9a2',4)
E(-15,-28,26,21,milk,d,3);O(-26,-31,3,d);O(-5,-31,3,d);O(-33,-25,4,'#ffaaaa');O(2,-25,4,'#ffaaaa');L('M-19 -26l3 2l3 -2',d,2);O(40,-34,8,milk,d,2);L('M-34 -12Q-15 -4 5 -17',red,7)
},0,s)}
function flower(x,y,r,col,type=0){
at(x,y,r,()=>{
 if(type===1){O(0,0,1,'#bd404e');O(-.13,-.15,.86,col);O(.04,0,.54,'#d64555');L('M-.35 -.15Q.12 -.52 .3 0Q.25 .3 -.14 .14',col,.2)}
 else if(type===2){P('M0 1Q-1 .85 -.8 -.95L-.34 -.5L0 -1L.34 -.5L.8 -.95Q1 .85 0 1',col);P('M-.72 .02Q-.5 .6 .4 .99Q-.54 1 -.72 .02','#e87057')}
 else{for(let j=0;j<6;j++)at(0,0,1,()=>E(0,-.55,.43,.52,col),j*60);O(0,0,.38,col===gold?'#8f463e':'#ffa323')}
})
}
function leaf(x,y,s,col,angle){
at(x,y,s,()=>{P('M0 0Q-12 -13 0 -28Q13 -17 0 0Z',col);if(s>1)L('M0 -2L0 -19','#fffa9566',1.6)},angle)}
function bunch(x,y,s,col=coral,mix=true,type=0){
 at(x,y,s,()=>{
 for(let i=0;i<12;i++){let x1=rnd()*48-24,y1=-rnd()*30-16;l(x1,y1,0,6,'#275b4e',2);leaf(x1,y1+11,.6+rnd()*.65,pick(['#10655d','#509954','#84b43f','#228052']),rnd()*170-85)}
 for(let i=0;i<11;i++){let xx=i<6?-24+i*9+rnd()*4:-22+(i-6)*10,yy=(i<6?-43:-25)+rnd()*12;flower(xx,yy,rnd()*4+6,mix&&i%4===1?milk:col,type)}
 for(let i=0;i<6;i++)leaf(-20+i*9,-4-rnd()*6,.7,pick(['#36794b','#85ac36','#1e5c4a']),i*28-74)
 })
}
function pot(x,y,s,col,petals,t=0){
at(x,y,s,()=>{
bunch(0,-35,1,petals,true,t)
D('M-23 -39H23L16 -1Q0 4 -16 -1Z',col,2.5,B)
R(-26,-44,52,10,col,2,B,2.6);P('M6 -32H20L14 -2H2Z','#5c39402e')
l(-15,-26,-12,-9,'#ffffff82',3);R(-6,-28,15,9,milk,2)
})
}
function bike(x,y,s){
at(x,y,s,()=>{
for(let q of [-69,65]){
O(q,0,42,'#fbe5bd88',N,6);O(q,0,38,null,'#fff7dc',3)
for(let j=0;j<9;j++)at(q,0,1,()=>l(0,-36,0,36,'#877873',1),20*j)
O(q,0,5,'#b58b74',N,1.8)
}
let d='M-69 0L-31 -54L-5 -2Z M-31 -54L43 -58L-5 -2 M-30 -55L-39 -71M65 0L37 -84L21 -86'
L(d,N,8);L(d,coral,4)
L('M26 -86H11M-54 -72L-23 -72',N,9)
L('M-54 -74L-27 -74','#9d4734',4)
O(-6,0,14,milk,N,3);l(-6,0,4,14,N,3);l(0,14,11,14,N,4)
L('M-109 -26Q-78 -74 -29 -35M32 -32Q57 -61 98 -34',B,5);L('M-109 -26Q-78 -74 -29 -35M32 -32Q57 -61 98 -34',milk,2)
bunch(75,-76,.89,gold,true)
D('M48 -83L101 -83L94 -53L55 -53Z','#da9360',3)
for(let j=0;j<6;j++)l(55+j*7,-81,59+j*6,-54,'#9b563d',1.8)
for(let j=0;j<3;j++)l(53,-76+j*8,96,-76+j*8,'#ffcf7a',2.3)
},-4)}
const coral='#ed6251',teal='#267675',tan='#d69a69',pineG='#135454',cloud='#fffef2'
const {sin,cos,PI}=Math, tau=2*PI, wave=(a,b=0)=>.5+.5*sin(t*a+b)
function actor(id,x,y,s,shadow=0,ink='#53233f42'){
 if(motion && motion.actor(id,x,y,s,shadow,ink)) return
 const im=images[id],base=im.width===1024?734:im.width===512?740:im.width===665?498:490
 if(shadow)E(x,y-1,shadow,4+shadow*.04,ink)
 g.drawImage(im,x-im.width/2*s,y-base*s,im.width*s,im.height*s)
}
function sky(c1,c2,c3,h=340){R(0,0,960,540,grad(0,h,c1,c2,c3))}
function wisps(x,y,s,color,shade){
 at(x,y,s,()=>{let d='M-133 0Q-128 -8 -91 -8Q-84 -31 -57 -25Q-45 -64 -13 -52C10 -91 78 -78 73 -37Q106 -47 118 -15Q163 -14 166 -1Z';P(d,color)
 P('M-92 0Q-82 -20 -53 -14Q-20 -40 12 -19Q40 -50 70 -26Q108 -32 108 -7L140 0Z',shade);R(-149,7,184,3,color,3);R(69,6,51,2,color,1)})
}
function hills(y,h,col,f=0){g.beginPath();g.moveTo(-10,540);for(let i=-10;i<=970;i+=5)g.lineTo(i,y-h*(sin(i*.011+f)*.52+sin(i*.032+f)*.19+sin(i*.005+1)*.53+rnd()*.05));g.lineTo(970,540);g.fillStyle=col;g.fill()}
function ripple(y,H,cols,n){for(let j=0;j<n;j++){let x=rnd()*990-18,h=y+rnd()*H,w=4+rnd()*33;R(x+4*sin(t*1.6+j),h,w,1+rnd()*2,pick(cols),2)}}
function twinkles(x,y,w,h,n){for(let i=0;i<n;i++)sparkle(x+rnd()*w,y+rnd()*h,(1.6+rnd()*3.4)*(.35+wave(3,i*29)))}
function clock(x,y,r,ink,face=milk){at(x,y,r/40,()=>{O(0,0,40,face,ink,5);for(let i=0;i<12;i++)at(0,0,1,()=>l(0,-32,0,-26,ink,2.5),i*30);L('M-13 -10L0 0L16 -16',ink,4);O(0,0,4,coral)},0)}
function lamp(x,y,s,night=false){
 at(x,y,s,()=>{const d=night>.5?'#212945':'#3b3441'
 R(-5,-198,10,195,d,2);R(-11,-40,22,40,d,4);R(-18,-11,36,13,d,3)
 for(const a of [-195,-180,-46,-25])R(-9,a,18,5,gold,2,d,1.5)
 D('M-23 -242H23L14 -196H-14Z',grad(-243,-195,'#ffffdb','#ffbf45'),5,d)
 for(const a of [-1,1])l(a*10,-241,a*6,-196,'#ac6631',2)
 D('M-30 -241L-10 -256H10L30 -241Z',d,4,d);O(0,-262,6,gold,d,3);l(-20,-245,9,-245,'#b48f72',2)
 g.globalAlpha*=Number(night)
 glow(0,-217,61+19*night,'#ffba4fb0');O(0,-218,6,'#fff9c8')})
}
function flags(x,y,X,Y,h,n,colors){
 const pos=f=>[x+(X-x)*f,y+(Y-y)*f+4*h*f*(1-f)]
 let prev=pos(0)
 for(let i=1;i<=n;i++){
 const here=pos(i/n);l(...prev,...here,'#54415a',1.8)
 const [a,b]=pos((i-.5)/n)
 at(a,b,1,()=>{D('M-10 0L10 0L2 28Z',colors[i%colors.length],1.4,'#fff7df');O(0,7,2.5,milk)},Math.atan2(here[1]-prev[1],here[0]-prev[0])*180/PI+4*sin(i+t*2))
 prev=here}
}
function microHouses(x,y,scale,count,night=false,shade=(a,b)=>night?b:a){
 at(x,y,scale,()=>{let u=0;for(let i=0;i<count;i++){
 const w=28+rnd()*30,h=21+rnd()*43,edge=shade('#966155','#34385e'),col=shade(pick(['#ffce91','#ed996e','#f4b79a','#ffe0a5']),pick(['#494375','#654679','#614b82']))
 R(u,-h,w,h,col,0,edge,1.3);R(u+w-10,-h,10,h,'#57305c33');R(u+w*.7,-h-10,5,10,edge)
 D('M'+u+' '+(-h)+'l'+(w*.45)+' -14l'+(w*.55)+' 14Z',shade(pick(['#d36646','#80465a','#b44d39']),'#c9e2ff'),1.4,edge)
 for(let a=4;a<w-5;a+=10)for(let b=-h+5;b<-5;b+=14)R(u+a,b,5,9,shade(pick(['#7e6164','#ffed9a','#97665f']),pick(['#ffa864','#463b72','#ffe69a'])),1)
 u+=w
 }})
}
function balloon(x,y,s,col){
 at(x,y,s,()=>{D('M-33 -64C-33 -106 33 -106 33 -64Q33 -41 8 -19H-8Q-33 -41 -33 -64Z',col,2,B)
 P('M-3 -96Q-33 -84 -4 -20H2Q27 -85 4 -96',milk)
 l(-8,-20,-6,-9,B,1.4);l(8,-20,6,-9,B,1.4);R(-7,-10,14,10,tan,2,B,2)})
}
function render(key,only=-1){
 const layers=scenes[key]()
 layers.forEach((draw,i)=>{if(only!==-1&&only!==i)return
 seed=52218+i*1741;g.save();g.lineJoin='round';g.lineCap='round';draw();g.restore()})
}
const scenes={}, objects={}
function maple(x,y,s,rot,c){
 at(x,y,s,()=>{P('M0 -17L4 -7L8 -10L7 0L16 -4L14 1L19 3L6 9L7 12L1 10L-1 17L-2 10L-10 12L-8 9L-19 2L-14 0L-17 -6L-6 -1L-9 -11L-4 -8Z',c);L('M0 9L0 -9M0 6L-10 1M0 5L10 1','#93293f85',1.3)},rot)
}
function autumnCrown(x,y,s){
 at(x,y,s,()=>{
 const c=['#882f37','#c13d25','#e7561b','#f87d18','#ffa223','#ffd65a']
 for(let i=0;i<34;i++){
 let a=i*2.4,r=Math.sqrt(i/34),xx=r*100*sin(a),yy=60*r*cos(a)
 for(let j=0;j<9;j++){let k=Math.max(0,Math.min(5,Math.floor(1.4-yy/34+j*.27+rnd()*1.1)))
 E(xx+rnd()*32-16,yy+12-j*4,rnd()*19+8,11+rnd()*8,c[k])}
 }
 for(let i=0;i<180;i++){let a=rnd()*tau,r=Math.sqrt(rnd()),v=64*r*cos(a)
 E(r*125*sin(a),v-5,rnd()*4+2,2,c[Math.floor(Math.min(5,2.5-v/37+rnd()*1.8))],null,0,a)}
 })
}
function bookCafe(x,y,s){
 at(x,y,s,()=>{
 R(0,-342,312,342,'#bd5442',0,B,4)
 clip('M1 -342H311V0H1Z',()=>{for(let i=0;i<24;i++)for(let j=0;j<10;j++)R(j*35-(i%2)*16,-341+i*14,31,11,pick(['#d86746','#b74f37','#ec8552','#c35740']),2)})
 for(let i=0;i<3;i++){
 const a=i*99+9
 R(a,-342,79,108,'#ffdb94',3,B,3);R(a+7,-337,64,94,'#51455c')
 R(a+10,-302,57,57,'#ed9565');R(a+27,-299,26,57,'#ffdb88')
 l(a+39,-340,a+39,-241,B,5);l(a+8,-310,a+72,-310,B,5)
 R(a-6,-246,92,10,milk,2,B,3)
 }
 R(-7,-229,324,52,'#255055',5,B,4);R(-2,-223,313,40,null,4,'#ffda8b',2)
 word('BOOKS   &   BREW',154,-201,23,'#ffe3a1','Georgia');sparkle(27,-202,7);sparkle(281,-202,7)
 R(8,-162,284,161,'#ffb458',2,B,3);R(21,-141,166,116,'#62343c',3,B,5)
 for(let j=0;j<3;j++){let h=-32-j*33
 for(let k=0;k<17;k++){const x=k*9+27,len=11+20*rnd()
 R(x,h-len,8,len,pick(['#efac53','#548779','#e66945','#fada92','#6d515a']),1);l(x+2,h-6,x+5,h-6,milk,1)}
 R(20,h,169,5,'#a15935',1,B,2)}
 R(98,-139,7,113,B);P('M24 -132H71L27 -62ZM156 -123H180L116 -37H99Z','#ffefbd25')
 R(201,-148,82,148,'#236061',2,B,5);R(211,-118,62,75,'#ffcb6f',2,B,3)
 l(242,-116,242,-44,B,4);R(207,-36,68,25,null,1,'#86aa80',2);O(214,-51,5,gold,B,2)
 for(let i=0;i<12;i++)at(i*27-7,-173,1,()=>{
 const a=i%2?milk:'#da392b';D('M2 0H29L27 37H0Z',a,1.4,B);D('M0 36H27V41C27 57 0 57 0 41Z',a,2,B)},0)
 R(-6,-7,322,12,'#e79e68',0,B,3)
 })
}
function rail(x,y,w){
 R(x,y-57,w,6,'#493948',2);R(x,y-22,w,4,'#493948');R(x,y-55,w,2,'#ffc570')
 for(let i=0;i<w;i+=21){
 const a=i%84===0;R(x+i,y-(a?65:54),a?8:3,a?66:54,'#40394b',1)
 if(a)O(x+i+4,y-64,5,'#efaf45',B,1.8)
 }
}
scenes.classic=()=>[
()=>{sky('#589db1','#ffce86','#ffe1a1',290);O(678,130,57,'#fff3c2');glow(678,130,120,'#ffef9980')
 wisps(436+t*2,108,.67,'#fff1d7','#ffdb9f');wisps(802+t,148,.54,'#fff1d7','#ffdb9f')
 hills(243,61,'#dc987c');hills(253,43,'#b6706c',2)
 for(let j=0;j<16;j++){let X=310+j*40,h=40+rnd()*93
 R(X,271-h,38,h,'#98607162');for(let k=0;k<5;k++)R(X+3,280-h+k*10,28,3,'#ffe39977')}
 balloon(540,73+3*sin(t),.58,'#c44736')},
()=>{microHouses(277,285,1.03,18)
 for(let i=0;i<19;i++)autumnCrown(328+i*40,270+rnd()*10,.18+rnd()*.14)
 R(300,285,700,110,grad(285,375,'#d57958','#ffd37b','#6b8e93'));ripple(287,80,['#fff0ac','#c6705e99','#fffcd9','#af685190'],220)
 for(let i=0;i<4;i++)at(633+i*93,330,1,()=>{P('M0 0V-65H94V0H85C83 -70 9 -70 9 0Z','#88474d');L('M0 -64H96','#ffc980',4)})
 at(633,266,.51,()=>rail(0,0,665))
 R(0,362,960,178,grad(364,540,'#ffda93','#cf7761'))
 for(let i=0;i<10;i++)l(475+i*81-408,362,(i-5)*164+484,540,'#b2605177',2)
 for(let y of [373,392,422,469,529]){l(0,y,960,y,'#ae59538c',2);l(0,y+2,960,y+2,'#ffeaab9c',2)}
 P('M0 359H415L186 540H0M960 345L581 540H960Z','#77325436');rail(310,366,660)
 bookCafe(-16,392,1.12)
 R(876,80,44,318,'#5a3037',9);L('M893 344Q860 113 755 68M903 226Q941 171 975 154','#5a3037',23)
 for(let [x,y,s] of [[720,26,.95],[855,23,1.3],[958,101,1],[898,75,1.2],[775,55,.72],[324,4,.52]])autumnCrown(x,y,s)},
()=>{lamp(386,394,1.05)
 bike(142,398,.86);pot(27,429,1.4,'#f5c578','#ffdd76');pot(242,413,.96,'#84b19d',milk)
 flags(300,35,775,9,66,17,[coral,milk,teal,gold])
 for(let i=0;i<60;i++)maple(rnd()*960,383+rnd()*147,.21+rnd()*.26,rnd()*360,pick(['#c34826','#f98d21','#ffe76f']))},
()=>{actor('walk',581,454,.37,107);actor('dog',753,455,.216,43)},
()=>{for(let j=0;j<17;j++){const x=(rnd()*1150+1070-t*18)%1100-60,y=(rnd()*550+t*26)%550,k=pick(['#ea4824','#ffbb38','#d13620'])
 let size=.29+rnd()*.31; if((x<435||x>729||y<170)&&!(x<326&&y>125&&y<200)&&!(x>352&&x<420&&y>90&&y<195))maple(x+sin(j+t)*14,y,size,j*55+t*51,k)}
 autumnCrown(-22,542,.99);autumnCrown(934,532,1.15)
 maple(825,389+sin(t)*6,1.24,32+t*14,'#fd5e2f');maple(302,158+sin(t)*6,.86,-31-t*13,'#ffb429')}]
objects['河岸书店']=()=>bookCafe(34,331,.91)
objects['枫树冠']=()=>autumnCrown(180,181,1.15)
objects['街灯']=()=>lamp(180,335,1.15)
objects['单车']=()=>bike(180,213,1.4)
function tower(x,y,s){
 at(x,y,s,()=>{const d='#3c5560',cream='#fffee7',rust='#da6950'
 D('M-32 0L-20 -137H20L32 0Z',cream,3,d)
 P('M-26 -63L-23 -96H23L26 -63ZM-30 -18L-28 -39H28L30 -18Z',rust)
 P('M6 -136H20L32 0H12Z','#28546528')
 R(-12,-30,24,31,d,9);O(4,-12,2,gold)
 for(let h of [-53,-112])R(-4,h,8,12,d,4)
 R(-32,-139,64,7,rust,2,d,3)
 for(let i=-30;i<=30;i+=10)l(i,-140,i,-155,d,2)
 R(-19,-179,38,39,'#ffd56a',2,d,3)
 for(let i of [-10,10])l(i,-179,i,-141,d,2)
 l(-34,-155,34,-155,d,2.6)
 D('M-26 -179L0 -199L26 -179Z',rust,3,d)
 l(0,-199,0,-216,d,3);P('M0 -216L31 -212L0 -205Z',rust)
 glow(0,-164,24,'#ffe9a496');sparkle(0,-165,6)
 })
}
function sail(x,y,s,c=coral){
 at(x,y,s,()=>{D('M-34 -4H35L22 8H-23Z',milk,2,'#496d7b');R(-25,2,50,4,c);l(0,-5,0,-65,'#486977',2)
 P('M-3 -60L-30 -10H-3Z',milk);P('M4 -53Q24 -37 24 -10H4Z',c)
 P('M4 -53Q12 -34 11 -10H4Z','#fff3c766');R(-26,11,51,2,'#fffef6aa',1)},2*sin(t+x))
}
function gull(x,y,s,a=0){
 at(x,y,s,()=>{const h=sin(7*t+x*.01)*10;D('M-27 '+(h-9)+'Q-13 '+(h*.5-11)+' -3 0Q-2 '+(h*.6-11)+' 20 '+(h-18)+'Q7 '+(h*.6-7)+' 1 5L-4 7Q-12 '+(h*.5-4)+' -27 '+(h-9),milk,1.4,'#55788b');O(0,1,1,'#425373')},a)
}
function daisies(x,y,s){
 at(x,y,s,()=>{g.rotate(.068*sin(t*3+x*.009))
 for(let i=0;i<44;i++){const xx=rnd()*100-50,yy=-rnd()*35
 leaf(xx,yy,.67+rnd()*.83,pick(['#4b8976','#7ab387','#abc683','#32766b']),rnd()*136-65)}
 for(let i=0;i<12;i++){
 const xx=rnd()*96-48,yy=rnd()*-39-32;L('M'+xx+' '+yy+'q1 16 10 27','#598c66',2)
 flower(xx,yy,rnd()*7+5,i%5?cloud:'#ffe48c')}
 })
}
function coastFence(x,y,count){
 for(let k=0;k<count;k++){
 let a=x+k*112
 if(k)L('M'+(a-112)+' '+(y-57)+'q56 40 112 0','#976947',5)
 R(a-8,y-72,16,74,'#fff5d9',3,'#577770',2.5)
 R(a+2,y-70,5,69,'#d0d0ab');R(a-10,y-62,20,13,'#6ea698',1,'#577770',2)
 l(a-5,y-69,a-5,y-8,cloud,2)}
}
scenes.coast=()=>[
()=>{sky('#629fc0','#add9e3','#fdf5d3',263)
 glow(620,65,200,'#fffdeca1')
 for(const [x,y,s] of [[75,129,1.37],[825,164,1.6],[455,164,.49],[308,100,.64],[586,202,.55],[10,180,1]])wisps(x+t*2,y,s,'#fffdec','#eaf0e5')
 hills(250,22,'#99c0c1',3)
 R(0,247,960,300,grad(247,400,'#579db0','#75c5c3','#bbe3cb'))
 ripple(248,145,['#d8f5dc99','#c5e8e977','#469ba355','#fffdea90'],295)
 for(let j=0;j<48;j++){const h=rnd()*113;R(611+(rnd()-.5)*(h+63),249+h,rnd()*27,1.8,'#fffbe0c4',2)}
 twinkles(535,253,213,115,22)
},
()=>{P('M0 191L91 201L208 222L322 304L378 319L329 330H0Z','#688d82')
 P('M0 219Q76 176 206 203Q300 234 321 296L284 266L236 315L100 343L0 356Z','#91b27d')
 for(let i=0;i<88;i++)E(rnd()*220,209+rnd()*81,4+rnd()*11,3+rnd()*7,pick(['#7ba47b','#82a57f','#b8c781']))
 tower(156,214,.81)
 for(let j=0;j<4;j++)at(72+j*44,238+sin(j*3)*9,.76,()=>{
 R(-25,-29,50,29,milk);D('M-32 -27L0 -49L31 -27Z',j%2?'#51797d':'#cb745a',2,'#75504a')
 R(-6,-16,12,16,'#457277');O(0,-32,3,milk)
 })
  for(let i=0;i<15;i++){const a=i*24;at(a,344-a*.11+6*sin(a*.03),.5+rnd()*.76,()=>{
 P('M-39 0L-29 -35L-13 -49L9 -46L31 -16L36 0Z','#526f74');P('M-29 -35L-13 -49L9 -46L-4 -37L-10 -14L-37 -5Z','#91aaa0');P('M-25 -39L-7 -54L17 -41L3 -41Z','#b9c581');R(2,0,59,2,'#d9efe5')
 })}
 sail(762+t*3,282+sin(t),.85,'#d87861');sail(406+t,261,.43,'#eeb766')
 for(let j=0;j<3;j++)gull(419+j*108+t*3,94+sin(j*4)*32+sin(t+j)*7,[.67,.96,.55][j],14-j*12)
 P('M0 357Q236 293 450 385L960 374V540H0Z',grad(343,509,'#a1bd88','#d2d790','#7fab78'))
 P('M0 402Q366 332 680 409Q841 425 960 398V540H603Q571 447 0 440Z','#e8d7a4')
 for(let j=0;j<300;j++){const x=rnd()*960,y=369+rnd()*165;E(x,y,1+rnd()*6,1.6,pick(['#fcf6ce85','#88784548','#fffdd0a8']))}
},
()=>{coastFence(-5,377,4);coastFence(735,404,4)
 for(let i=0;i<4;i++)daisies(60+i*91,401+sin(i)*12,.89)
 for(let i=0;i<3;i++)daisies(750+i*101,425,.95)
 for(const [xx,yy] of [[824,62],[770,94],[876,100]])gull(xx+t*2,yy+sin(t)*5,.48,2)
},
()=>{actor('spin',523,452,.401,57,'#4a61484c');actor('bunny',294,456,.171,37)},
()=>{for(let j=0;j<9;j++){let x=[30,130,221,81,288,764,825,930,977][j];daisies(x,579+sin(j)*23,j%3===0?2.12:1.59)}
 for(let j=0;j<33;j++){let x=(rnd()*1090+35*t)%1090-65,y=rnd()*433+77
 const size=rnd()*5+2;if(x<404||x>655)E(x,y+sin(t+j)*7,size,2,'#fffdeeeb',null,0,j+t)}
 gull(940-97*t,170-23*t+7*cos(3*t),1.63,-13)}]
objects['灯塔']=()=>tower(180,330,1.35)
objects['帆船']=()=>sail(180,282,3.8)
objects['雏菊']=()=>daisies(184,284,2.05)
objects['海鸥']=()=>gull(190,197,5)
const violet='#241743',aqua='#65ffff',pink='#ff69c5',lemon='#ffdf6a'
function neon(d,c,w=3){
 g.save();g.shadowBlur=14;g.shadowColor=c;L(d,c,w*2);g.restore();L(d,'#fff7fb',w*.62)
}
function vinyl(x,y,s,fill=pink,cd=false){
 at(x,y,s,()=>{
 O(0,0,71,cd?grad(-71,71,'#ff95d2','#ddeeff','#63def9','#8869c9','#fec9ff'):'#170f30',violet,4)
 for(let i=0;i<10;i++)O(0,0,62-i*3.6,null,i%2?'#7c70ac80':'#cba9ff4f',1)
 for(let j=0;j<2;j++)at(0,0,1,()=>{
 P('M-67 -14L-66 -23L-59 -34L-18 -8Z',cd?'#ffffbdde':'#67659e91')
 P('M-50 -46L-36 -58L-19 -65L-10 -19Z',cd?'#ffffffaa':'#584982ab')
 },180*j)
 O(0,0,26,fill,violet,2.5);O(0,0,19,null,milk,1.5);O(0,0,7,violet,milk,2)
 },t*39)
}
function speaker(x,y,s){
 at(x,y,s,()=>{
 R(-65,-196,130,196,'#4b347c',12,violet,5);R(-57,-186,114,177,'#28184e',8,'#756bcc',2.5)
 for(let [a,b] of [[-144,30],[-62,48]]){
 O(0,a,b,'#080d2a',pink,3);O(0,a,b*.83,grad(a-b,a+b,'#707bf4','#2d2057','#9533a4'),'#463879',3)
 O(0,a,b*.44,'#161b43',aqua,2.4+wave(6)*2);O(-4,a-4,b*.22,'#463284')
 }
 for(let i of [-46,46])for(let j of [-176,-19])O(i,j,3,'#a898df')
 })
}
function discBox(x,y,s){
 at(x,y,s,()=>{
 for(let j=0;j<8;j++)at((j-3.5)*26,-77-rnd()*18,1,()=>{
 const c=pick([pink,aqua,lemon,'#8e7ced','#ff716a'])
 R(-44,-61,88,86,c,2,violet,3);R(-39,-56,78,76,null,1,'#fffaf5',1.5)
 O(0,-21,26,violet);O(0,-21,8,c);l(-31,10,32,10,milk,4);star(-29,-45,6,milk,violet,1)
 },rnd()*18-9)
 R(-140,-88,280,88,'#342759',5,'#140f31',5)
 R(-136,-82,272,13,'#7557bd');R(-119,-59,238,40,'#160f31',4,'#906cea',2)
 for(let k=0;k<25;k++){const n=1+Math.floor(5*wave(5,k*.73)*wave(3,k*.41));for(let j=0;j<n;j++)R(-109+k*9,-29-j*5,6,4,j>3?pink:j>1?lemon:aqua,1)}
 R(-132,-9,264,5,aqua,2)
 })
}
function neonCity(){
 sky('#23164c','#6043aa','#fb87b3',357)
 twinkles(2,5,954,210,89)
 O(610,164,37,'#ffdeeb');glow(610,160,82,'#ff85e788')
 for(let i=0;i<28;i++){
 let x=i*37-9,h=rnd()*161+45,w=23+rnd()*39
 R(x,347-h,w,h,pick(['#34346f','#472d7b','#36275f']));R(x+5,332-h,12,17,'#433475')
 for(let j=0;j<5;j++)for(let a=6;a<w-4;a+=10)if(rnd()>.29)R(x+a,357-h+j*14,5,7,pick([pink,'#887bd7','#ffc694',aqua]))
 }
}
scenes.y2k=()=>[
neonCity,
()=>{for(const x of [0,706]){
 R(x,0,254,399,'#372166');for(let i=0;i<12;i++)R(x,i*34,254,2,'#5c3596')
 for(let i=0;i<6;i++)l(x+i*46,0,x+i*46,400,'#29154e',3)
 }
 R(255,0,450,356,'#281b5844',0,violet,10)
 for(const x of [257,700]){R(x-4,0,8,360,'#160e34');neon('M'+x+' 5v328',aqua,2)}
 for(const x of [344,591])P('M'+x+' 0h42l-128 223v-64Z','#b8fbff0d')
 R(0,325,960,60,'#301950',0,violet,5);R(0,330,960,6,pink)
 R(0,375,960,165,grad(375,540,'#332152','#6252b4','#2a1e56'))
 let lines=[375,397,425,463,511,570]
 for(let j=0;j<5;j++){
 let y=lines[j],z=lines[j+1],a=(y-230)*.45,b=(z-230)*.45
 for(let i=-9;i<9;i++)P('M'+(480+i*a)+' '+y+'h'+a+'L'+(480+(i+1)*b)+' '+z+'h-'+b+'Z',(i+j)%2?'#27124796':'#977dff53','#e289ee77',1.3)
 }
 for(let x of [44,262,694,916])glow(x,405,126,x>480?'#35c7e264':'#ff2eac65')
 for(let i=0;i<47;i++)R(rnd()*960,380+rnd()*115,6+rnd()*28,1.4,pick(['#ffafe486','#72fcff80']))
 R(0,0,960,18,violet);R(0,18,960,3,pink)
},
()=>{at(478,81,1,()=>{
 R(-183,-40,366,80,'#201440',39,'#060d2b',8);R(-178,-34,356,68,null,36,pink,3)
 g.save();g.transform(1,0,-.17,1,0,0);g.shadowBlur=13;g.shadowColor=pink
 word('STEREO',6,6,54,pink,'Arial',violet,4);word('STEREO',3,1,54,'#fff4f5','Arial');g.restore()
 for(let j of [-1,1]){star(j*141,0,17,lemon,pink,2,11);sparkle(j*121,-14,6,aqua)}
 },-4)
 vinyl(117,144,1.28,'#ff448e')
 neon('M37 244H196',pink);word('SIDE A',119,225,21,milk,'Consolas',violet,5)
 at(821,141,.91,()=>{R(-82,-98,164,201,'#161738',15,aqua,3)
 R(-68,-84,136,140,'#654fc5',7)
 vinyl(0,-16,.87,pink,true)
 R(-59,67,118,5,'#786db3',2);R(-59,67,76,5,aqua,2);O(18,69,5,milk)
 P('M-9 81L5 89L-9 96Z',pink)
 },3)
 speaker(816,459,1.02)
 discBox(141,452,.91)
 for(let x of [285,676])for(let j=0;j<15;j++)R(x,315-j*9,16,6,j<6+8*wave(3,j*.21+x)?j>9?pink:aqua:'#684099',1)
},
()=>{actor('selfie',477,471,.475,157,'#12092e86')},
()=>{for(let [x,y,s] of [[301,183,13],[687,157,10],[244,313,8],[635,396,8],[167,65,9],[717,352,7],[756,76,10],[301,435,9]]){glow(x,y,23,'#fa86f8ab');sparkle(x,y,s*(.6+wave(4,x)))}
 for(let j of [0,1])at(j?921:25,556,1,()=>vinyl(0,0,1.18,j?pink:aqua,true),j?15:-33)
 for(let i=0;i<23;i++){const x=rnd()*960,y=467+rnd()*74;at(x,y,1,()=>R(0,0,6,13,pick([lemon,pink,aqua]),1),rnd()*360)}
}]
objects['黑胶唱片']=()=>vinyl(180,180,2)
objects['镭射光盘']=()=>vinyl(180,180,2,pink,true)
objects['低音音箱']=()=>speaker(180,328,1.5)
objects['唱片箱']=()=>discBox(180,274,1.12)
function paperShadow(x,y,w,h,c,r=2){
 g.save();g.shadowColor='#451e26a6';g.shadowOffsetX=6;g.shadowOffsetY=14;g.shadowBlur=14;R(x,y,w,h,c,r);g.restore()
}
function camera(x,y,s,angle=0){
 at(x,y,s,()=>{
 paperShadow(-117,-70,234,143,'#391f2d',17)
 R(-94,-84,46,21,'#423744',5,B,3)
 for(let i=0;i<6;i++)l(-89+i*7,-82,-89+i*7,-74,'#8c7067',2)
 R(39,-79,39,14,'#ffb74d',4,B,3);R(-119,-69,238,137,grad(-70,70,'#fff4cf','#d4ae8c'),13,B,4)
 R(-118,-28,236,78,'#bd4a38',5,B,3)
 for(let i=0;i<22;i++)for(let j=0;j<6;j++)O(-109+i*10,-16+j*11,1.3,'#e87854')
 R(-105,-58,42,22,'#332638',4,B,2);R(-98,-55,26,13,'#7ba29c',1)
 R(61,-60,46,23,'#ffefb8',3,B,3)
 for(let j=0;j<7;j++)l(65+j*6,-57,66+j*6,-39,'#ceae81',1.8)
 for(let [rad,col]of [[61,'#522f36'],[57,'#ffe7b2'],[50,'#3c3440'],[43,'#88746c'],[38,'#192d39'],[31,'#34616b'],[25,'#184051'],[16,'#261d30']])O(7,9,rad,col,B,1.8)
 O(-10,-8,10,'#cafff1cf');O(25,22,5,'#ffdb94');O(84,9,10,milk,B,3);O(84,9,5,coral)
 for(let i=0;i<18;i++)at(7,9,1,()=>l(0,46,0,49,'#d2aa79',1.5),i*20)
 },angle)
}
function coffee(x,y,s){
 at(x,y,s,()=>{
 g.save();g.shadowColor='#6431328c';g.shadowBlur=13;g.shadowOffsetY=13;O(0,0,104,milk,B,2.4);g.restore()
 O(0,0,97,null,'#68a399',4);O(0,0,82,'#d1ae82');O(3,6,74,'#ad7b56')
 L('M58 9C133 -3 102 58 53 42',B,24);L('M58 9C133 -3 102 58 53 42',milk,18)
 O(0,0,73,milk,B,2.5);O(0,0,62,'#bd7042','#713c34',3);O(0,0,54,'#995035');O(0,0,52,'#bd7447')
 for(let j=0;j<37;j++){const a=j*2.4;O(cos(a)*57,sin(a)*57,1+2*rnd(),'#ffe8aaad')}
 for(let j=0;j<4;j++)at(0,10-j*9,1-j*.123,()=>P('M0 29C-64 2 -41 -38 0 -9C40 -40 65 2 0 29Z',j%2?'#cd8451':'#ffeabc'))
 P('M0 38Q-9 10 0 -28Q6 20 0 38',milk)
 },-18)
}
function tape(x,y,s,angle,c='#ffcc68b3'){
 at(x,y,s,()=>{
 P('M-54 -13L54 -13L49 -7L55 -3L49 3L56 12L-55 13L-49 7L-54 0L-48 -6Z',c)
 for(let j=-4;j<5;j++)O(j*10,j%2?4:-4,2.1,'#fffbddaa')
 },angle)
}
function photo(x,y,s,a,withActors,kind=0){
 at(x,y,s,()=>{
 if(!withActors){
 paperShadow(-185,-198,370,398,milk)
 R(-167,-179,334,310,kind?'#abdada':'#ffe5b1')
 }
 clip('M-167 -179H167V131H-167Z',()=>{
 if(withActors){
 if(kind)actor('lean',-2,121,.395);else actor('hug',0,124,.412,104)
 R(-167,-179,334,310,'#ffa33c11')
 }else{
 R(-167,-179,334,310,kind?grad(-179,30,'#76bcca','#d8efce','#fff0b8'):grad(-179,70,'#ec965b','#ffe29f','#ffeebf'))
 O(93,-94,35,'#fff1bb')
 for(let j=0;j<4;j++)E(-140+j*69,-87+rnd()*32,41,4,'#fff8e9b3')
 P('M-210 9Q-70 -100 50 -6Q160 -91 195 -34V172H-210Z',kind?'#4b9891':'#c77653')
 R(-175,7,350,138,kind?'#8ec8c0':'#ffce7d')
 for(let j=0;j<52;j++)R(rnd()*333-174,9+rnd()*72,29,2,'#fff4be')
 if(!kind){autumnCrown(-161,-161,.8);autumnCrown(163,-174,.68)}
 P('M-183 74Q-31 105 180 65V155H-180Z','#7b995e')
 for(let j=0;j<31;j++)flower(rnd()*340-170,95+rnd()*40,3+rnd()*6,j%3?milk:gold)
 }
 })
 if(!withActors){
 word(kind?'JUL  09':'OCT  23',0,166,23,'#975841','Georgia')
 l(-110,165,-63,165,'#be8666',2);l(63,165,110,165,'#be8666',2)
 }
 },a)
}
function film(x,y,s,a){
 at(x,y,s,()=>{
 R(-300,-47,600,94,'#342331',2);for(let j=-288;j<300;j+=14)for(let yy of [-42,35])R(j,yy,8,6,'#ffdfb3',1)
 for(let j=0;j<6;j++)at(-290+j*98,-25,1,()=>{
 R(0,-5,90,60,['#e79670','#82b6b4','#90596a'][j%3],2)
 O(60,14,10,'#ffe5a3');P('M0 43L27 21L43 39L64 28L90 41V55H0Z','#342139aa')})
 },a)
}
scenes.album=()=>[
()=>{R(0,0,960,540,grad(0,540,'#b85c37','#f4ac61','#be6441'))
 for(let j=0;j<7;j++){
 let y=j*87
 l(0,y,960,y,'#82452d',4);l(0,y+3,960,y+3,'#ffca7b',2)
 for(let i=0;i<47;i++){
 const x=rnd()*1020-99,v=rnd()*75+y+6
 L('M'+x+' '+v+'q30 -6 86 -1t98 1',pick(['#7b35232b','#ffeba933']),1.1+rnd())
 }
 }
 P('M0 0H250L0 303ZM360 0H756L216 540H0V422Z','#fff1b339')
},
()=>{film(212,473,1,-19)
 at(452,257,1,()=>{
 paperShadow(-282,-220,564,436,'#315f59',13);R(-267,-207,535,412,null,9,'#ebbf79',2)
 for(let j=0;j<9;j++)R(-222,-206+49*j,9,23,'#dba24f',3,B,1.4)
 R(-198,-195,445,390,'#3f7165',5,'#f5d896',1)
 },-8)
 photo(772,355,.61,15,false,1);photo(453,253,1.02,-8,false)},
()=>{L('M139 66Q82 0 20 14Q-47 58 84 203','#6b342b',16)
 L('M139 66Q82 0 20 14Q-47 58 84 203','#d39056',5)
 camera(124,119,.9,-16);coffee(839,98,.94)
 tape(313,85,.94,-39);tape(609,428,1,-36);tape(810,241,.76,15,'#ef856da1')
 at(148,341,1,()=>{
 for(let i=0;i<4;i++){const x=32*i-62,y=-124+rnd()*23;l(0,85,x,y,'#42664e',4);leaf(x*.6,y*.42,1.6,i%2?'#517b56':'#9aaf51',i%2?52:-58);flower(x,y,20+rnd()*10,milk)}
 D('M-45 -2L-15 83L26 90L49 -15Z','#ddb16c',2.2,B);R(-26,44,56,9,'#cb3e32');L('M0 44Q-41 13 -33 49Q-24 65 0 44Q50 3 34 46Q29 60 0 44L-8 70M0 44L22 71','#be3833',4)
 },24)},
()=>{photo(772,355,.61,15,true,1);photo(453,253,1.02,-8,true)},
()=>{at(906,382,1,()=>{
 paperShadow(-10,-128,20,235,'#315b5d',6);R(-10,-83,20,5,gold);R(-10,82,20,10,gold);l(3,-119,3,-69,'#ffdb8a',4)
 D('M-10 107L0 138L10 107Z',gold,2,B)
 },26)
 for(let j=0;j<6;j++)maple(...[[285,440],[657,61],[700,114],[561,514],[53,309],[790,494]][j],1+rnd()*.6,j*59,'#d8592e')
 for(let i=0;i<90;i++){let x=rnd()*960,y=rnd()*540;if(x<260||x>850)O(x,y+sin(t+i)*10,.7+2.2*rnd(),'#ffebb1d9')}
 glow(71,0,300,'#fffbc574');glow(836,509,267,'#ffda8842')
 }]
objects['复古相机']=()=>camera(181,177,1.27)
objects['咖啡杯']=()=>coffee(177,183,1.43)
objects['胶片']=()=>film(180,180,.52,-14)
function belfry(x,y,s){
 at(x,y,s,()=>{
 const d='#222647',snow='#eefaff',brick='#ad5356'
 R(-45,-208,90,210,brick,0,d,4)
 for(let j=0;j<17;j++)for(let i=0;i<4;i++)R(-40+i*20,-205+j*12,17,9,pick(['#b95d58','#a24c50','#ce7c69']),1)
 R(26,-207,16,208,'#5b2c484f')
 R(-33,-97,66,91,'#443758',31,d,4);R(-27,-91,54,82,grad(-95,-5,'#fffac5','#ff9247'),26)
 for(let a of [-13,0,13])l(a,-89,a,-7,d,4)
 l(-29,-52,29,-52,d,5)
 for(const a of [-122,-205]){R(-54,a,108,13,d,4);R(-56,a-2,112,9,snow,4)}
 R(-40,-236,80,33,'#504468',2,d,4)
 for(let i=0;i<5;i++)R(-34+i*14,-231,9,25,gold,4)
 D('M-61 -234Q-14 -255 0 -310Q21 -258 61 -234Z','#336589',4,d)
 P('M-55 -234Q-14 -259 0 -311Q3 -280 31 -251L2 -265L-12 -248L-24 -250Z',snow)
 l(0,-300,0,-327,d,4);O(0,-316,7,gold,d,2);star(0,-329,11,lemon,d,2)
 clock(0,-160,34,d,'#ffde8e');glow(0,-160,51,'#ffbe5775')
 R(-12,-9,24,9,d)
 })
}
function fairyLights(x,y,X,Y,h,n,power=1){
 const pt=u=>[x+(X-x)*u,y+(Y-y)*u+4*u*(1-u)*h]
 let last=pt(0)
 for(let j=1;j<=n;j++){
 const a=pt(j/n);l(...last,...a,'#16294a',2);last=a
 let [q,b]=a,z=j%6===0?18:7
 l(q,b,q,b+z,'#182344',1.6)
 const col=['#ffbd48','#ffe3a5','#ff7578','#81ffed'][j%4]
 if(z===18)star(q,b+z,9,col,'#693751',1,17)
 else O(q,b+z,3.5,col)
 if(power){g.save();g.globalAlpha*=power;glow(q,b+z,15+5*wave(2,j),col+'9b');O(q,b+z,1.6,milk);g.restore()}
 }
}
function snowPal(x,y,s){
 at(x,y,s,()=>{
 const a='#253552'
 for(let i of [-1,1]){
 l(i*20,-43,i*49,-68,B,5);l(i*43,-63,i*43,-77,B,3)
 }
 for(let [v,r] of [[-29,34],[-79,26]]){
 O(0,v,r,'#92c9ec',a,2.6);O(-4,v-4,r-5,'#f2feff')
 }
 R(-30,-62,60,13,coral,5,B,2);R(9,-56,14,29,coral,5,B,2);l(12,-36,20,-36,gold,3)
 for(let j of [-10,10]){O(j,-83,3,a);E(j*1.52,-75,5,3,'#ff9983')}
 D('M-3 -79L17 -73L-3 -71Z','#ff8b26',1.6,B)
 for(let j of [-36,-21])O(-4,j,3.5,a)
 at(-3,-99,1,()=>{R(-24,-23,48,28,teal,13,a,2);O(2,-25,8,milk,a,2);R(-29,-3,58,11,milk,5,a,2)},-12)
 })
}
scenes.winter=()=>[
()=>{sky('#091944','#40569d','#fbb4a0',329)
 for(let j=0;j<143;j++)O(rnd()*960,rnd()*240,.5+rnd(),'#ffffff9c')
 twinkles(0,0,960,192,36)
 O(680,108,32,'#ffefba');glow(680,108,95,'#ffe5b36b')
 for(let i=0;i<4;i++)E(689+i*39,124+i*4,72,2.5,'#f9ddf5aa')
 P('M0 168L69 128L154 203L232 169L312 202L390 108L463 195L506 163L615 224L730 128L875 227L960 132V333H0Z','#4b6298')
 P('M334 175L390 108L448 177L397 150L383 159L387 137ZM681 169L730 128L789 168L730 147L720 158L717 154Z','#bec8e9')
 hills(238,33,'#324577')
 for(let i=0;i<47;i++)conifer(i*23,281,rnd()*57+43,false,2)
},
()=>{microHouses(-5,304,1.4,21,true)
 belfry(217,329,.85)
 for(let [x,y,k,c]of [[59,330,1.27,'#bf6068'],[344,337,.91,'#60879e'],[696,337,1.15,'#c36855'],[834,332,1.42,'#4e6a96']])chalet(x,y,k,c)
 P('M0 310Q144 340 298 329T581 320T960 307V540H0Z',grad(323,539,'#b9dbf2','#e9f9ff','#9bc1ec'))
 for(let i=0;i<81;i++)E(rnd()*960,rnd()*181+342,rnd()*21+5,rnd()*3+1,pick(['#7799cf48','#fffefbaa','#a5cdef77']))
 for(let i=0;i<10;i++)E(318+26*i,520-i*12+(i%2)*5,10-i*.55,4-i*.19,'#799bd464',null,0,i%2?.28:-.3)
},
()=>{conifer(917,405,392,true);conifer(814,381,209,true);conifer(17,396,300,true);conifer(115,358,143)
 star(917,47,20,lemon,'#e38036',2);glow(917,47,53,'#ffeb74a6')
 fairyLights(-18,27,245,-5,58,15);fairyLights(245,-5,669,1,39,26);fairyLights(669,1,970,63,85,19)
 lamp(321,380,.97,true);lamp(734,391,1.06,true)
 for(let [x,y,r] of [[158,424,48],[321,381,31],[734,393,30],[817,452,74],[917,406,59],[17,396,52]])E(x,y,r,8,'#637ab946');snowPal(158,420,1.13)
 gift(843,437,1.27,coral,lemon,6);gift(774,446,1.01,teal,pink,-9);gift(804,464,.86,'#ffe7a6','#f75665')
},
()=>{actor('winter',511,459,.585,148,'#506ca444')
},
()=>{P('M0 433Q79 453 146 480T346 540H0ZM960 446Q924 471 812 482T614 540H960Z',grad(451,558,'#ffffff','#bbdafa'))
 for(let i=0;i<198;i++){
 const x=(rnd()*960+sin(i+t)*8+t*5)%960,y=(rnd()*550+t*(20+i%32))%550
 const r=rnd()*2.3+.4
 if(x>347&&x<678&&y>180&&y<355)continue
 O(x,y,r,'#ffffffe3')
 }
 for(let j=0;j<5;j++){sprig(13+j*31,505+j%2*33,1.64,-3+j*42);sprig(824+j*33,519+j%2*27,1.93,108-j*38)}
 twinkles(125,452,750,76,13)}]
objects['雪松']=()=>conifer(180,325,285,true)
objects['钟楼']=()=>belfry(180,333,.91)
objects['雪人']=()=>snowPal(180,313,2.12)
objects['木屋']=()=>chalet(180,291,1.98,'#d46e51')
objects['礼盒']=()=>gift(180,315,3.9,coral,lemon)
return {wisps,ripple,bunch,pot,bike,balloon,bookCafe,autumnCrown,tower,sail,gull,daisies,coastFence,neon,speaker,discBox,camera,tape,paperShadow,conifer,sprig,chalet,gift,snowBunny,flower,leaf,twinkles,clock,lamp,flags,microHouses,rail,coffee,film,belfry,fairyLights,snowPal,sky,hills,neonCity,render,scenes,objects,P,D,L,l,E,O,R,at,clip,grad,glow,star,sparkle,maple,vinyl}
}
