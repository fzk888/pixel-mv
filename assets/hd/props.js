// Each prop is drawn around a local centre. The same drawing can be held,
// staged alone or used as a wipe source without importing a whole scene.
window.HDProps=function(g,A,t,name,turn=0,context={}){
 A.measureProp?.(g,t,name,turn,context)
 const {P,D,E,O,R,L,l,grad,glow,at,sparkle,star,clip}=A,{sin,cos,PI}=Math
 const ink='#36233e',cream='#fff7dc',red='#f25756',gold='#ffbc40',teal='#289e9c',navy='#355b84'
 const colors=[red,gold,teal,'#8484ea']
 function happy(y){
  if(context.quiet)return
  for(const d of [-1,1]){
   if(sin(t*4)>.94)L('M'+[d*15-4,y]+'q4 -7 8 0',ink,3)
   else E(d*15,y,2.7,4.3,ink)
   E(d*22,y+6,5,2.6,'#fb8879')
  }
  L('M-5 '+(y+3)+'q5 6 10 0',ink,2)
 }
 function plane(){
  // Project the two wings at different depths while banking. Even head-on,
  // the plane has a silhouette and the bottom of its fold stays registered.
  const a=PI*turn,point=(x,y,z=0)=>[-30+(x+30)*cos(a)+z*sin(a),y]
  const polygon=(...points)=>'M'+points.join('L')+'Z'
  D(polygon(point(-69,-31,-55),point(71,-7),point(-30,41),point(-34,14)),grad(-32,38,'#fffefa','#ffecbc'),4,ink)
  P(polygon(point(-34,14),point(71,-7),point(-30,41)),'#669dba',ink,3)
  D(polygon(point(-30,41),point(-9,13),point(67,-6)),'#33638b',3,ink)
  D(polygon(point(-12,13),point(65,-5),point(-54,27,52),point(-34,2),point(68,-7)),'#fbfaff',3,ink)
  L('M'+point(-58,-22,-43)+'L'+point(-41,-1,-14)+'M'+point(-46,-20,-37)+'L'+point(-36,-6,-18),red,4)
  star(...point(-24,-14,-26),7,gold,ink,1.4,14)
 }
 function pinwheel(){
  L('M0 -18L5 87',ink,10);L('M0 -18L5 87','#e59957',5)
  for(let j=0;j<4;j++)at(0,-12,1,()=>{
   D('M0 0L-40 -40L12 -55Q40 -22 0 0',colors[j],3,ink)
   P('M-38 -39L13 -53Q-12 -45 0 -2Z','#fff9d474',ink,1.5)
   L('M14 -41Q27 -26 12 -16','#fff6ca89',3)
  },j*90+t*225+29*sin(t*4)+65*(context.wind??0))
  O(0,-12,11,cream,ink,3);O(0,-12,6,gold);O(-2,-14,2,'white')
 }
 function boat(){
  at(0,0,1,()=>{
   D('M-44 13L1 -49L50 14Z',grad(-40,16,cream,'#70c8db'),3.5,ink)
   D('M1 -48L0 17L-39 12Z','#75b0cb',3,ink)
   D('M-70 -9L0 7L70 -9L39 35H-37Z',grad(-8,35,cream,'#ffb763'),4,ink)
   L('M-59 2L0 15L59 3','#cc543e',3)
   for(const d of [-1,1])O(29*d,20,5,navy,ink,2)
   l(1,-38,1,-67,ink,3);D('M2 -66L24 -59L2 -51Z',red,2.5,ink)
  },context.held?0:sin(4*t)*8)
  if(!context.handling)for(let j=-1;j<=1;j++)L('M'+[j*39+8*sin(t*6),45+5*cos(j*2+t*3)]+'q10 5 23 0','#a1edee',4)
 }
 function bubble(){
  const r=53+3*sin(t*5)
  glow(0,0,64,'#84f8ffd9')
  O(0,0,r,grad(-53,53,'#ffd4fbcb','#88efff79','#fff5ba94'),'#fff9ef',3)
  L('M-45 -5Q-40 -36 -13 -42','#fffefa',7)
  L('M7 46Q32 41 40 19','#ffabda',6)
  O(3,-43,4,'white');O(-28,28,6,'#fffc');happy(6)
  sparkle(39,-31,10+5*sin(7*t),cream)
 }
 function lantern(){
  glow(0,0,95,'#ffd14ea4')
  L('M-15 -41Q0 -87 15 -41',ink,3)
  E(0,1,47,47,grad(-48,47,'#fe5746','#ffb737','#ee4744'),ink,4)
  for(const r of [15,32])E(0,0,r,46,null,'#ae3c3e',2)
  for(const d of [-1,1])R(-23,d*44-5,46,11,navy,4,ink,3)
  at(0,49,1,()=>{L('M0 0V20',ink,4);R(-7,9,14,20,red,3,ink,2);O(0,6,5,gold,ink,2)},12*sin(4*t))
  star(0,0,16,cream,ink,2,12)
 }
 function sprout(){
  const growth=.6+.4*HDMotion.ramp(t,0,1)
  at(0,5,growth,()=>{
   L('M0 0Q-10 -27 3 -51','#285e50',7)
   for(const d of [-1,1])at(-3,d*13-32,1,()=>{
    g.scale(d,1)
    D('M0 0Q8 -37 51 -28Q42 10 0 0',d<0?'#69c676':'#209973',3,ink)
    L('M1 -1L32 -20','#daea80',3)
   },sin(t*6)*9)
  })
  D('M-42 -1H42L34 49Q6 57 -34 49Z',grad(0,48,'#ff8761','#df534b'),4,ink)
  R(-49,-10,98,20,gold,5,ink,4);happy(30)
 }
 function camera(){
  R(-37,-48,37,18,red,5,ink,4);R(-59,-36,118,82,cream,12,ink,5)
  R(-57,-11,114,41,teal,0,ink,3);R(22,-30,26,13,'#82cff7',4,ink,3)
  O(-5,5,33,navy,ink,4);O(-5,5,25,'#342951',cream,3);O(-11,-2,10,'#7892db');O(-15,-5,6,'white')
  O(6,13,4,'#f4a5ee');O(-43,-23,5,red,ink,2)
  const flash=Math.max(0,1-Math.abs(t-1)*6)
  if(flash){glow(34,-23,flash*86,'#fffde3ff');sparkle(34,-23,flash*32)}
 }
 function record(){
  at(0,0,1,()=>{
   O(0,0,61,'#312541',ink,4)
   for(let i=29;i<58;i+=5)O(0,0,i,null,'#775593',1.4)
   for(const d of [0,180])at(0,0,1,()=>P('M0 0L-30 -50Q-15 -58 10 -57Z','#97def573'),d)
   O(0,0,25,red,ink,3);star(0,0,17,gold);O(0,0,5,cream,ink,2)
  },t*130)
  if(context.handling)return
  L('M63 -49L65 7L38 31',ink,10);L('M63 -49L65 7L38 31',cream,5);O(64,-49,8,teal,ink,3)
 }
 function mug(){
  for(let j=-1;j<=1;j++){
   const dx=6*sin(t*4+j)
   L('M'+[j*18,-25]+'q'+[dx*2,-8,1,-18,-dx*2,-9,1,-18],cream+'bf',4)
  }
  O(40,8,25,null,ink,14);O(40,8,25,null,'#ffa762',7)
  D('M-49 -21H43Q41 44 24 46H-26Q-47 44 -49 -21',grad(-20,44,cream,'#ffb55a'),4,ink)
  E(-3,-21,46,12,cream,ink,4);E(-3,-19,39,8,'#934531')
  L('M-24 -18Q-11 -24 6 -21','#fceace',3);happy(14)
 }
 function umbrella(){
  L('M0 -60V66Q0 87 19 71',ink,9);L('M0 -60V66Q0 87 19 71',gold,4)
  D('M-69 9Q-60 -51 0 -51Q60 -51 69 9Q50 -4 28 9Q1 -4 -28 9Q-50 -4 -69 9Z',red,4,ink)
  D('M-28 9Q-25 -38 0 -51Q25 -38 28 9Q0 -4 -28 9Z',cream,3,ink)
  if(!context.handling)for(const d of [-1,1]){
   const y=(t*145+80+(d+1)*29)%130-63
   if(y>13)E(d*65,y,3,6,'#80d6ef','#fff',1)
  }
 }
 function key(){
  at(-4,1,1,()=>{
   L('M-20 -28L26 28L38 18M11 9L22 1',ink,17)
   L('M-20 -28L26 28L38 18M11 9L22 1','#de7936',11)
   L('M-17 -26L26 25L35 17M12 9L20 2','#ffdc72',7)
   O(-23,-28,23,null,ink,16);O(-23,-28,23,null,gold,10)
   L('M-43 -28Q-43 -46 -25 -48',cream,4)
   at(-27,-51,1,()=>{
    D('M0 0Q-31 -22 -30 -2Q-28 12 -5 6Q-19 12 -15 29L-6 24L0 7Q19 17 26 -1Q25 -14 0 0Z',red,3,ink)
    O(-1,1,5,cream,ink,2)
   },12*sin(t*5))
   sparkle(35,17,5+3*sin(t*8))
  },16)
 }
 function flower(){
  L('M1 76Q-5 32 0 -30',ink,10);L('M1 76Q-5 32 0 -30','#62bd67',5)
  for(const d of [-1,1])at(-1,d*8+28,1,()=>{
   g.scale(d,1);D('M0 0Q14 -30 42 -26Q36 3 0 0',d<0?'#5cba64':'#358964',3,ink)
   L('M7 -4L26 -15','#c6e17e',3)
  },-5+6*sin(5*t+d))
  at(0,-25,1,()=>{
   for(let j=0;j<8;j++)at(0,0,1,()=>{
    D('M0 -5C-43 -35 8 -64 15 -33Q16 -13 0 -5Z',grad(-44,-7,'#fffefa','#ffe699'),2.6,ink)
    L('M-2 -28L0 -12','#ffbe60',2)
   },j*45)
   O(0,0,18,gold,ink,3);O(-4,-6,7,'#ffe06a');L('M-6 5q6 5 12 0','#9b4325',3)
  },8*sin(4*t))
 }
 function ball(){
  O(0,0,53,grad(-56,54,'#fffef0','#ffd179','#ffa148'),ink,4)
  clip('M-52 0A52 52 0 1 0 52 0A52 52 0 1 0 -52 0',()=>at(0,0,1,()=>{
   D('M-16 -59C31 -10 -48 -13 -43 34L-59 15Q-60 -45 -16 -59',red,3,ink)
   D('M57 -20Q8 -38 -1 -16Q32 -32 21 56Q68 32 57 -20','#319da8',3,ink)
   D('M-49 43Q-29 -5 1 -18Q-16 15 3 57L-35 59',cream,3,ink)
   O(2,-19,13,cream,ink,3);star(2,-20,9,red)
  },context.spin??(context.held?0:85*t)))
  E(-26,-27,12,5,'#ffffffac',null,0,-.69)
 }
 function twinkle(){
  glow(0,0,75+6*sin(t*7),'#ffdf79b5')
  star(0,-3,58,grad(-55,50,'#fff4aa','#ffd254','#ff8b42'),ink,4)
  L('M-14 -15L1 -45L10 -23',cream,5);happy(1)
  sparkle(42,-40,7+3*sin(5*t))
 }
 function leaf(){
  D('M0 50Q-20 17 -58 10L-42 -1L-58 -26L-23 -16L-29 -43L-13 -34L1 -66L16 -34L29 -42L23 -14L55 -23L41 4L58 12Q14 26 0 50Z',grad(-55,44,'#ffdb54','#ff7c3e','#d54047'),3.8,ink)
  L('M-7 64Q11 8 2 -45M2 26L40 -7M2 17L-33 -4','#77334b',4)
  L('M0 -10L-12 -22M5 6L18 -15M-18 11L-34 7','#ffe166',2.8)
 }
 function book(){
  R(-57,-52,110,106,'#0e5964',9,ink,5)
  R(-46,-48,94,103,cream,7,ink,3)
  L('M-32 49H42M-32 43H46','#d6956b',2.5)
  D('M-55 -46Q-55 -55 -46 -55H43Q54 -56 54 -48V36H-44Q-55 35 -55 47Z',grad(-58,39,'#2cab9e','#296a86'),4,ink)
  L('M-36 -51V32M-26 -47H46V29H-26Z','#ffc658',2.5)
  O(9,-12,25,navy,cream,2);star(9,-13,20,gold,ink,2)
  at(27,38,1,()=>D('M-9 -2H9V29L0 20L-9 29Z',red,2,ink),9*sin(t*4))
 }
 function phone(){
  R(-37,-62,74,119,'#597899',12,ink,5)
  R(-36,-65,69,118,'#182943',11,ink,3)
  R(-30,-57,57,100,grad(-48,41,'#8aeaea','#628cd8','#5c569a'),6,'#e8f8ff',2)
  R(-13,-58,24,7,ink,3)
  for(let j=0;j<3;j++){
   const k=HDMotion.ramp(t,.08+j*.32,.38+j*.32)
   if(k)at(j===1?2:-7,23-j*22,k,()=>{
    R(-18,-9,37,18,j===1?'#7eefaf':cream,7,ink,2)
    for(let u=-1;u<=1;u++)O(u*7,0,1.8,teal)
   })
  }
  L('M-10 37H8',cream,2)
 }
 function letter(){
  R(-67,-43,134,85,'#ffd690',7,ink,4)
  D('M-64 36L-13 -9Q0 -21 13 -9L64 36',cream,3,ink)
  D('M-66 -37L-11 7Q0 16 11 7L66 -37Q66 -43 58 -43H-58Q-67 -43 -66 -37Z','#ffefcb',3.5,ink)
  for(let i=-2;i<=2;i++)L('M'+[i*24-7,-36]+'l14 0',i%2?red:navy,4)
  O(0,7,13,'#c72e51',ink,3);star(0,7,8,gold)
 }
 function gift(){
  R(-53,-19,106,70,grad(-22,59,'#ef554c','#c52647'),6,ink,4)
  R(-57,-31,114,27,'#fb8363',6,ink,4)
  R(-11,-31,22,82,gold,1,ink,3)
  for(let j of [-1,1])at(0,-30,1,()=>{
   g.scale(j,1)
   D('M0 0Q9 -38 30 -34Q52 -21 36 -9Q24 0 0 0Z',gold,3.8,ink)
   L('M9 -8Q28 -29 34 -21','#ed722e',5)
  },sin(6*t)*6)
  O(0,-31,11,cream,ink,4);sparkle(-38,7,7+2*sin(6*t))
 }
 function photo(){
  R(-50,-62,100,117,'#fff5d3',4,ink,4)
  R(-42,-53,84,82,grad(-52,29,'#378dba','#ffc777'),0,ink,2)
  O(18,-27,13,'#ffdc7b')
  D('M-42 10L-19 -14L7 7L24 -7L42 13V28H-42Z',teal,2,ink)
  R(-42,13,84,15,'#5cb4d1')
  L('M5 19H27M3 23H11M-28 43H-2',navy,2)
  sparkle(21,-23,5+3*sin(5*t))
 }
 function ring(){
  O(0,7,31,null,ink,15);O(0,7,31,null,gold,9)
  L('M-23 23Q-36 6 -19 -14',cream,4)
  D('M-27 -39L-15 -55H14L27 -39L0 -14Z',grad(-55,-15,cream,'#62ede4','#7a88ee'),3.4,ink)
  L('M-26 -39H25M-12 -52L-7 -39L0 -18L8 -39L14 -53',navy,2)
  sparkle(17,-46,8+5*sin(6*t))
 }
 function balloon(){
  const sway=sin(5*t)*5
  L('M0 93Q'+[-12+sway,57,sway,14],ink,3)
  at(sway,-25,1,()=>{
   D('M0 49C-53 25 -50 -45 0 -45C50 -45 53 25 0 49L8 56H-8Z',grad(-52,54,'#ffbe9a','#ff645e','#d92e5a'),4,ink)
   L('M-28 -9Q-27 -24 -17 -29',cream,6);O(-7,-34,3,'white')
   star(3,1,16,cream,ink,2,8)
  },-sway*.58)
 }
 function shell(){
  D('M-14 40Q-64 9 -54 -19Q-51 -32 -35 -34Q-27 -48 -13 -46Q0 -57 14 -46Q32 -47 38 -29Q62 -24 54 0Q48 18 16 41Z',grad(-50,45,'#fff7c4','#fcaa8a','#b85b84'),4,ink)
  for(let i=-2;i<=2;i++)L('M'+[i*4,37]+'Q'+[i*15,23,i*19,-33+Math.abs(i)*6],cream,4)
  O(0,23,16,grad(10,38,'#fffefa','#eedfea','#9c91d2'),ink,2);O(-4,17,5,'white')
  sparkle(17,11,6+sin(t*8)*3)
 }
 function cassette(){
  R(-64,-41,128,81,navy,6,ink,4)
  R(-58,-34,116,53,cream,6,ink,3)
  R(-54,-30,108,10,red,2);R(-53,-18,106,32,gold,4)
  R(-44,-15,88,27,ink,10)
  for(let i of [-1,1]){
   at(i*28,-1,1,()=>{
    O(0,0,11,teal)
    for(let j=0;j<4;j++)at(0,0,1,()=>R(-2.5,-12,5,6,cream),j*90)
   },t*135)
   O(i*54,31,3,cream)
  }
  D('M-39 39L-30 23H30L39 39Z','#809fbd',3,ink)
 }
 function apple(){
  D('M0 -26Q-10 -53 6 -67',null,8,ink)
  D('M3 -37Q12 -67 44 -56Q38 -35 3 -37Z','#69b87a',3,ink)
  D('M0 -31C-59 -55 -63 11 -33 40Q-25 50 0 44Q32 53 41 24C58 -13 42 -49 0 -31Z',grad(-36,45,'#fc896e','#f4454f','#c0204c'),4,ink)
  L('M-35 -4Q-33 -16 -24 -19',cream,6);O(-13,-22,3,'#fff0a4')
 }
 function heart(){
  D('M0 45C-8 35 -75 -3 -49 -36Q-24 -59 0 -31Q22 -60 46 -38C76 -9 12 36 0 45Z',grad(-46,46,'#ff9773','#fa444c','#bd2959'),4,ink)
  L('M-39 -19Q-36 -32 -23 -31',cream,6);O(-39,-7,3,cream)
 }
 const models={plane,pinwheel,boat,bubble,lantern,sprout,camera,record,mug,umbrella,key,flower,ball,
  star:twinkle,leaf,book,phone,letter,gift,photo,ring,balloon,shell,cassette,apple,heart}
 if(Object.hasOwn(models,name))return models[name]()
 const paths=PixelHD.rigs.props[name]?.paths
 if(!paths)throw Error('未知道具 '+name)
 for(const [path,fill,stroke,width] of paths)P(path,fill,stroke,width)
}
