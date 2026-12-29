window.HDTogether = (()=>{
// Pose space uses the same units as the 1024 x 768 character drawings.
const {track,ramp,unit}=window.HDMotion
const {PI,sin,cos,atan2}=Math
const ink='#291522',cream='#fff3df'
const green=['#006877','#1b959e','#004758','#ffe3ad']
const peach=['#ee655a','#ff9981','#b73747','#ffe5c7']
function together(g,images,A,T){
 const {P,D,L,O,E,R,at,clip,grad,l}=A
 const k=(...points)=>track(T,...points)
 const blend=(a,b,t)=>a+(b-a)*t
 const kneel=k(1.13,0,1.35,.31,1.67,1,1.79,.96,1.92,1)
 const sit=k(1.22,0,1.45,.34,1.78,1,1.9,.96,2.02,1)
 const relax=ramp(T,1.88,2.56)
 const close=k(0.23,0,0.54,1,0.77,.94,1.02,1,1.26,0)
 const separate=k(0.21,.83,0.57,0,0.97,0,1.4,1,1.82,.88,2.56,.48)
 const breath=sin((T-0.3)*5)*3.1
 const bendM=sin(kneel*PI),bendF=sin(sit*PI)
 const mx=422-48*separate-10*kneel, my=504+172*kneel+11*bendM
 const fx=582+55*separate+41*sit, fy=516+162*sit+9*bendF
 const chestM=[mx+4+24*bendM+18*kneel,my-171-6*close+breath]
 const chestF=[fx+23-18*bendF-9*sit-15*relax,fy-161-5*close+breath]
 const [a,b]=chestM,[c,d]=chestF
 const step=ramp(T,0.2,0.59)-ramp(T,0.98,1.25)
 // Stroke a volume in several tones. Hands use the wrist tangent, never a mirrored whole character.
 function volume(path,col,w){
  L(path,ink,w+15);L(path,col[2],w)
  g.save();g.translate(-1,-4);L(path,col[0],w-9)
  g.translate(-2,-5);L(path,col[1]+'72',w*.37);g.restore()
 }
 function shoe(x,y,rot,left){
  at(x,y,left?-1:1,()=>{
   D('M-38 -4Q-37 -33 -21 -37Q3 -44 28 -33Q51 -21 52 6Q54 23 27 24L-19 24Q-42 24 -38 -4Z',grad(-35,24,'#fffef9','#f9eded','#d1bfd0'),9,ink)
   L('M-33 10Q-8 17 44 11','#c6b3c2',4)
   L('M-20 -19Q-2 -27 20 -20','#ffffff',6)
  },rot,1)
 }
 function leg(x,y,X,Y,foot,floor,rot,left=false){
  const shoeY=floor-28-29*Math.abs(sin(rot*PI/180))
  const p='M'+[x,y-10]+'Q'+[x,y+18,X,Y]+'Q'+[X+(foot-X)*.47-4,Y+(shoeY-19-Y)*.47+4,foot,shoeY-19]
  volume(p,['#4c2d45','#724461','#332035'],76)
  shoe(foot,shoeY,rot,left)
 }
 function skin(x,y,w,h,tone){
  g.save();g.translate(x,y);g.scale(w,h)
  const patch=g.createRadialGradient(0,0,.63,0,0,1.03)
  patch.addColorStop(0,tone);patch.addColorStop(.43,tone);patch.addColorStop(1,tone+'00')
  R(-1,-1,2,2,patch);g.restore()
 }
 function torso(girl,x,y,hip,h){
  const [base,light,dark,trim]=girl?peach:green
  at(x,y,1,()=>{
   const dx=hip-x,H=h-y
   const line='M-57 14Q-48 -8 -16 -11H20Q50 -10 58 14L'+[dx+68,H-19]+'Q'+[dx+35,H+14,dx-68,H-5]+'Z'
   D(line,grad(-7,H,light,base,base,dark),10,ink)
   clip(line,()=>{
    L('M'+[dx-70,H-27]+'q60 23 146 -7',trim,10)
    D('M-25 4L-18 29L'+[dx-26,H+7]+'h49L23 12Z',grad(0,H,'#f8c9c1',cream,'#ddc3bd'),7,ink)
    L('M-47 6Q-49 22 -17 38M46 7Q45 25 19 38',dark,10)
   })
   E(0,0,29,20,'#ffd6b9',ink,7)
  })
 }
 function palm(x,y,deg,flip,spread){
  at(x,y,1,()=>{
   const p=spread?'M-8 -17Q12 -17 20 -19Q31 -23 35 -14L56 -6Q66 1 58 7Q52 10 46 8L18 18Q3 20 -9 15Z':'M-5 -19L8 -18Q19 -28 26 -21Q32 -21 36 -15Q47 -14 46 -3Q51 3 44 10Q42 20 31 20Q15 23 -6 17Q-9 2 -5 -19Z'
   D(p,grad(-23,21,'#ffefd7','#ffd7b7','#f6af96'),7,ink)
   L(spread?'M29 -14L45 -7M44 4L60 2':'M32 -10L42 -7M35 2L44 3','#dc8e79',2.7)
  },deg,flip)
 }
 function arm(start,elbow,wrist,color,flip,turn,open=false){
  const [x,y]=start,[ex,ey]=elbow,[X,Y]=wrist
  const dx=X-ex,dy=Y-ey
  const rad=atan2(dy,dx),angle=rad*180/PI
  const cuff=atan2(.58*sin(rad)+.42*sin(turn*PI/180),.58*cos(rad)+.42*cos(turn*PI/180))
  const path='M'+[x,y]+'Q'+[ex,ey,X,Y]
  L(path,ink,65)
  L(path,color[2],51)
  const upper='M'+[x,y-2]+'Q'+[ex,ey-4,X,Y-2]
  L(upper,color[0],46)
  L('M'+[x-3,y-14]+'Q'+[ex-10,ey-16,X-2,Y-7],color[1]+'95',7)
  at(X,Y,1,()=>{
   D('M-5 -26Q19 -28 20 -20L21 21Q15 27 -5 26Z',color[0],6,ink)
   R(-14,-24,25,48,color[0],6)
   L('M-4 -24Q1 1 -4 24',color[3],9)
  },cuff*180/PI)
  palm(X+18*cos(cuff),Y+18*sin(cuff),turn,flip,open)
 }
 function boyHead(){
  const angle=k(0.2,-2,0.56,6,0.96,5,1.37,-4,1.65,6,2.1,-5,2.55,1,3.3,4)
  at(a-3,b-8,.994,()=>{
   g.translate(-414,-426)
   clip('M172 90H514L530 195L527 247L516 278L514 390Q508 431 408 432L357 417L282 411L157 350Z',()=>g.drawImage(images.lean,0,0))
   if(T<1.17||T>1.57&&T<1.71||T>2.93){
    for(const [x,y,ang,w] of [[406,360,-11,34],[489,339,-12,25]]){
     at(x,y,1,()=>{
      g.save();g.beginPath();g.rect(-w-9,-41,w*2+7,82);g.clip();skin(0,0,w+10,39,'#ffdac3');g.restore()
      L('M'+[-w*.67,7]+'q'+[w*.64,-16,w*1.28,-1],ink,9)
     },ang)
    }
   }
  },angle)
 }
 function girlHead(){
  const tilt=k(0.21,16,0.57,7,0.86,8,1.31,17,1.63,25,1.92,17,2.1,16,2.6,-6,2.83,-3,3.52,-4)
  at(c+7-21*relax,d+13*relax,.995,()=>{
   g.translate(-649,-455)
   D('M551 435Q483 413 490 318Q497 247 567 213Q598 199 625 201L693 267L607 413Z',grad(235,436,'#a54e40','#692931','#3f1a2b'),8,ink)
   clip('M518 278L531 251L553 223L598 175H795V438L724 428L675 444L628 458L579 465L542 451L517 419L515 386L519 360L514 308Z',()=>g.drawImage(images.lean,0,0))
   P('M519 418L534 441L543 454L522 437Z','#351b26')
   if(T>1.26&&T<2.34){
    P('M530 400L585 390L591 409Q575 423 549 433L538 424Z M620 375L669 353L683 364L683 381Q654 399 620 391Z','#ffd5bd')
    HDMotion.openEye(g,A,564,406,43,-20,-1,-4)
    HDMotion.openEye(g,A,652,373,49,-20,1,-4)
   }
  },tilt)
 }
 // The hair behind her coat follows her shoulders and settles just after her head.
 const sway=13*sin(PI*relax)+12*bendF
 at(c,d,1,()=>{
  D('M-93 -95Q-142 -13 -116 47L-94 138Q-75 182 -16 166Q76 191 107 167L106 180Q138 173 144 131L151 141Q177 118 149 49Q111 -29 38 -130Z',grad(-110,182,'#8a4341','#612b2e','#391c28'),10,ink)
  L('M94 -29Q105 17 128 51Q153 94 127 135','#8c4440',8)
  L('M100 -13Q91 43 114 81','#a15349',6)
 },-5+sway*.35)
 const settleM=ramp(T,1.27,1.8),settleF=ramp(T,1.36,1.9)
 const mL=380-42*ramp(T,1.11,1.43), mR=467-12*settleM
 const fL=558+45*settleF,fR=650+145*settleF+22*step
 const raised=()=>leg(mx+31,my,mx+34+66*kneel+49*bendM,584-18*kneel,mR,730,-3+8*kneel)
 if(kneel<.52)raised()
 leg(fx+19,fy,fx+37+61*settleF-12*step,591+40*settleF-17*step,fR,729-53*step,-22*step+17*settleF)
 leg(mx-23,my,mx-45-51*settleM-32*bendM,584+46*settleM,mL+7*settleM,730,-16*settleM,true)
 const crossed=()=>leg(fx-20,fy,fx-17-60*settleF-20*bendF,590+60*settleF,fL+102*settleF,730,12*settleF)
 if(sit<.68)crossed()
 // The inside arms slide into view past the coats before turning forward.
 const letGo=ramp(T,1.01,1.51)
 const reach=ramp(T,.14,.56)*(1-letGo)
 function insideBoy(){
  const swing=ramp(T,1.09,1.32),fold=ramp(T,1.32,1.56)
  arm([a+45,b+34],[a+18+99*swing+20*fold,b+70+12*fold],
      [a+4+100*swing-21*fold,b+78+12*swing-33*fold],green,1,92+27*fold)
 }
 function insideGirl(){
  const swing=ramp(T,1.11,1.35),fold=ramp(T,1.35,1.58)
  arm([c+39,d+28],[c+18+65*swing-24*fold,d+64],
      [c+6+68*swing-43*fold,d+90-6*fold],peach,1,88+15*fold)
 }
 if(T<1.32)insideBoy()
 if(T<1.35)insideGirl()
 torso(false,a,b,mx,my)
 torso(true,c,d,fx,fy)
 if(kneel>=.52)raised()
 if(sit>=.68)crossed()
 if(T>=1.32)insideBoy()
 if(T>=1.35)insideGirl()
 // The front arms go around the partner, then return to supporting the body.
 const gx=blend(c-41,a+22,reach),gy=blend(d+85,b+103,reach)
 arm([c-32,d+35],[blend(c-53,c-61,reach),d+65+50*reach],[gx,gy],peach,-1,71+110*reach)
 const brace=ramp(T,1.25,1.84)
 const bx=blend(a-86-44*brace,c-27,reach),by=blend(b+114+66*brace,d+31,reach)
 arm([a-44,b+34],[blend(a-82,a+15,reach),b+83-16*reach],[bx,by],green,1,blend(103+59*brace,2,reach),brace>.65)
 girlHead()
 boyHead()
}
return together
})()
