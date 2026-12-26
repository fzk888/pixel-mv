window.HDMotion = (()=>{
const {sin,cos,PI}=Math,TAU=2*PI,ink='#2d1724'
const unit=x=>Math.max(0,Math.min(x,1)),ease=x=>unit(x)**2*(3-2*unit(x)),ramp=(x,a,b)=>ease((x-a)/(b-a))
function track(x,...k){
 for(let i=2;i<k.length;i+=2)if(x<=k[i])return k[i-1]+(k[i+1]-k[i-1])*ramp(x,k[i-2],k[i])
 return k.at(-1)
}
function clapTime(t){
 const lift=track(t,0,0,.42,.2,.75,0,1.24,1,1.53,1,1.98,.45,2.55,.12,3,.23,4,.17)
 const dy=track(t,0,0,.43,-4,.82,13,1.24,-41,1.47,-35,1.78,11,2.05,-3,2.45,0,4,0)
 const gap=track(t,0,56,1,56,1.24,0,1.53,0,1.65,33,4,33)
 return {lift,dy,gap}
}
// Reopen a closed eye in the pose's own coordinates. Use the same iris,
// lashes and reflected light for a close-up or a standing figure.
function openEye(g,A,x,y,w,a,lash,look=0){
 const {at,E,P,L,O,R,clip,grad}=A
 at(x,y,w/52,()=>{
  const tone=g.createRadialGradient(0,0,21,0,0,36)
  tone.addColorStop(0,'#ffd7c2');tone.addColorStop(.44,'#ffd8c3');tone.addColorStop(1,'#ffd8c300')
  E(0,-3,38,20,tone)
  const d=lash||1, arch=lash?10:4
  const top='M'+[-22*d,-19]+'Q'+[d*2,-23-arch,22*d,-17+(lash?6:0)]
  const eye=top+'Q'+[22*d,16,16*d,20]+'Q'+[0,22,-17*d,20]+'Q'+[-24*d,16,-22*d,-19]+'Z'
  clip(eye,()=>{
   P(eye,grad(-23,24,'#e9d9d6','#fffdfd','#fffdfd'))
   const cx=look-1.9*lash
   R(cx-15,-28,30,48,grad(-12,21,'#10080c','#1c0d11','#351818'),6,'#1b0d15',2)
   R(cx+2,-17,10,10,'#fffefa',2)
   O(cx-7,14,1.9,'#d49173')
  })
  L(top,'#160e14',8.6)
  if(lash)L('M'+[19*d,-14]+'l'+[d*9,-3]+'M'+[15*d,-18]+'l'+[d*4,-7],'#160e14',5.2)
 },a)
}
function animate(g,imgs,t,art,mark){
 const {P,D,L,l,E,O,R,at,clip,grad,glow,star,sparkle}=art
 function cell(id,path){clip(path,()=>g.drawImage(imgs[id],0,0))}
 function alpha(a,f){g.save();g.globalAlpha*=unit(a);f();g.restore()}
 function sleeve(x,y,X,Y,r,[base,light,dark,band],bend,palm){
  const a=Math.atan2(Y-y,X-x),mx=(X+x)/2-sin(a)*bend,my=(Y+y)/2+cos(a)*bend
  const d='M'+[x,y]+'Q'+[mx,my,X,Y]
  L(d,ink,r*2+13);L(d,dark,r*2)
  at(0,-r*.17,1,()=>L(d,base,r*1.73))
  at(0,-r*.5,1,()=>L(d,light,r*.51))
  const end=Math.atan2(Y-my,X-mx)
  at(X,Y,1,()=>{
   L('M-12 '+(-r+2)+'Q-4 0 -12 '+(r-2),band,r*.23)
   L('M0 '+(-r)+'Q7 0 0 '+r,ink,6)
   palm(end)
  },end*180/PI)
 }
 const apricot=['#ffbe69','#ffe5a6','#e58c42','#fff6d6'],jade=['#08634e','#189172','#063738','#ffc564'],coral=['#ff7568','#ffa68b','#c64345','#fff2d7']
 function mitten(){
  D('M1 -23Q18 -40 28 -25Q54 -24 57 0Q54 26 25 26Q13 28 1 20Q8 0 1 -23',grad(-24,25,'#fff0dc','#ffc1ac'),6,ink)
  L('M42 0L54 2M39 11L47 15','#e99789',3)
 }
 function burst(x,y,age,s){
  if(age<0||age>1.2)return
  at(x,y,s,()=>{
   const k=1-(1-unit(age*1.6))**3
   alpha(1-unit(age*2.6),()=>glow(0,0,64,'#ffda62ce'))
   for(let i=0;i<11;i++){
    const a=3.46+i*.25,r=(37+54*k)*(i%2?.79:1.1)
    alpha(1-ramp(age,.33,1.1),()=>{
     const x=cos(a)*r,y=sin(a)*r+age*age*30
     if(i%2)star(x,y,8,'#ffdf59',ink,1.8,i*51+age*141)
     else sparkle(x,y,6,'#fffdd8')
    })
   }
  })
 }

 function walk(){
  const u=t/HDKinetics.cycles.walk[0],dx=HDKinetics.travel('walk',t)
  const {legs}=HDKinetics.paint(g,art,mark)
  // Keep the drawn fingers together while each partner transfers weight
  // independently. A small roll through the joined hands absorbs the difference.
  const stride=[u,u+.407],bob=stride.map(p=>7*cos(TAU*(p-.12)*2))
  at(dx,0,1,()=>{
   at(0,bob[1],1,()=>D('M538 486Q557 595 627 535Q698 589 740 487Z','#49212a',10,ink))
   for(const [i,x] of [368,651].entries()){
    E(x,734,121,16,'#57324544')
    at(x,734,1,()=>legs(stride[i],'walk',-220+bob[i],6,i?'girl':'boy'))
   }
   at(512,504+(bob[0]+bob[1])*.5,1,()=>{
    g.translate(-512,-504)
    cell('walk','M0 0H1024V557H758L740 528L726 517L714 525Q706 536 683 537L679 511H627L620 536Q589 536 562 519L553 525L550 540L515 546H448L434 525L405 533L402 503L353 502L342 533L296 529L278 557H0Z')
    if(Math.abs(t-.76)<.065||Math.abs(t-2.75)<.068){
     P('M348 265Q376 251 405 252L408 302L360 310Z M440 244Q461 235 475 240L476 289L448 293Z','#fed2bb')
     L('M357 286Q374 264 398 280M446 271Q456 255 472 265','#24141b',7)
    }
    if(Math.abs(t-1.42)<.067||Math.abs(t-2.54)<.072){
     P('M564 260L572 244L608 248L607 271L604 306L567 306L565 274Z M644 256Q676 246 709 263L708 287L691 316L644 312Z','#fed2bb','#fed2bb77',1.6)
     L('M572 278Q584 265 599 282M649 285Q670 269 691 291M692 290L700 287','#21121a',7)
    }
    if(mark)mark('hands',511,503)
   },(bob[1]-bob[0])*.16)
  })
 }
 function dog(){
  const [period,distance]=HDKinetics.cycles.dog
  const u=t/period,x=HDKinetics.travel('dog',t)
  const y=-1+14*cos(TAU*(u-.22)),pitch=-3*sin(TAU*(u-.22))
  E(384+x,491,201+y,18,'#5638423d')
  at(384+x,0,1,()=>{
   g.scale(-1,1);g.translate(-384,0)
   function body(f){
    at(381,310+y,1,()=>{g.translate(-381,-310);f()},pitch)
   }
   function paw(front,near){
    const phase=u+(front?0:.48)+(near?0:.13)
    const p=phase-Math.floor(phase),q=unit((p-.32)/.68)
    const hip=front?296:531
    const fx=hip+(near?18:-20)+distance*(p-.16-2*q*q*(1.5-q))+52*sin(TAU*q)*sin(PI*q)
    const fy=458-49*sin(PI*q)**2
    const sx=hip+(near?12:-16),sy=341+y+(hip-381)*pitch*.017
    const bend=front?25:-23
    const leg='M'+[sx,sy]+'Q'+[(sx+fx)*.5+bend,(sy+fy)*.5,fx,fy]
    L(leg,ink,74);L(leg,near?'#e69458':'#bd6746',55)
    if(mark&&p<=.32)mark((near?'near':'far')+(front?'Front':'Hind'),fx,490)
    at(fx,fy,1,()=>{
     D('M-28 -17Q-59 -7 -45 14Q-35 33 10 26Q40 23 32 -10L26 -21Q6 -17 -8 -27L-9 -19Z',
      grad(-20,28,near?'#fff6eb':'#dbb0a2',near?'#ffefe7':'#d09f91',near?'#efcfc7':'#c0867d'),8,ink)
     L('M-29 20Q-33 9 -27 4M-13 24Q-17 16 -12 10','#c78574',3)
    },(front?-20:15)*sin(TAU*q))
   }
   paw(true,false);paw(false,false)
   body(()=>{
    D('M226 285C212 344 260 407 378 407C505 412 590 389 578 318Q562 269 523 267L276 280Z',grad(325,398,'#e69458','#ffe6d4','#ffeae1'),10,ink)
   })
   paw(false,true);paw(true,true)
   body(()=>cell('dog','M0 0H768V289H553Q588 349 515 360Q473 351 429 363Q391 376 335 366L302 355L254 365Q223 339 215 312L166 311H0Z'))
  })
 }

 function coast(){
  const rise=track(t,0,0,.48,19,.88,-86,1.08,-81,1.49,20,1.8,-2,2.2,1,3.5,0)
  const lift=track(t,0,-.32,.46,-.17,.92,1,1.16,.92,1.61,.36,1.96,.56,2.46,.24,3.03,-.37,3.6,-.31)
  const {trouser,shoe}=HDKinetics.paint(g,art,mark)
  const air=Math.min(0,rise)
  E(290,740,109+air*.53,18,'#48634246')
  trouser(305,471+rise,303+Math.max(0,rise),589+rise,294,701+air,false)
  shoe(294,701+air,-air*.11,false)
  at(0,rise,1,()=>{
   const tuck=track(t,0,0,.39,0,.74,.74,.98,1,1.46,.45,1.9,.68,2.47,0)
   const fx=185-59*tuck,fy=701-rise+air-142*tuck
   trouser(263,475,229+13*tuck,589-31*tuck,fx,fy,true)
   shoe(fx,fy,67*tuck,true)
   // Leave the hand-sized opening in the back locks behind the arm. The
   // original flyaway tips stay intact and never get drawn over a reaching hand.
   at(281,293,1,()=>{
    g.translate(-281,-293)
    D('M123 312Q65 387 115 440Q173 469 205 471Q222 489 267 479C360 462 421 391 415 310L352 254L153 274Z',grad(312,484,'#682c32','#56262e','#311523'),9,ink)
    cell('spin','M0 0H432V295Q425 319 417 340Q355 318 289 331Q211 348 147 349Q99 345 110 380Q98 417 129 429Q207 422 245 397L192 452L201 487H0Z')
    P('M106 407C105 363 149 349 209 334Q146 355 106 407Z',grad(338,407,'#6c3031','#913e38','#4e2130'))
    P('M123 423Q131 373 224 345Q142 380 123 423Z','#3e1b29')
    L('M120 403Q156 364 179 368','#723239',4)
   },1.3*sin(t*5)+1.4*lift)
   const spread=(1-lift)*.84-.22
   sleeve(345,371,345+cos(spread)*87,371+sin(spread)*99,27,coral,18,mitten)
   cell('spin','M307 300L349 329L365 380L393 428L411 492L359 500L350 474L310 472L298 505L220 482Q169 464 235 427L270 389L277 355Z')
   sleeve(280,367,280-cos(spread)*126,367+sin(spread)*107,27,coral,-18,mitten)
   cell('spin','M124 31H455V260L418 298L410 310Q388 334 351 331L337 360L305 355L278 329Q225 329 196 305L137 307Z')
   if(t<.61||t>2.24&&t<3.18){
    P('M239 263Q266 235 301 249L299 269Q267 267 242 281Z M338 245L344 223L380 220L384 240L358 249Z','#ffd5be')
    openEye(g,art,272,263,53,-13,-1,3);openEye(g,art,361,237,46,-16,1,3)
   }
   if(t>.85)burst(77,266,t-.85,1)
  })
 }

 function winter(){
  const react=ramp(t,1.74,2.22), grin=ramp(t,2.7,3.07)
  const {lift,dy,gap}=clapTime(t),jump=Math.max(0,-dy-5)
  for(const side of [-1,1]){
   const male=side<0,hip=male?198:473,delta=side*gap
   E(hip+delta,499,87-jump*.5,12,'#30468545')
   at(delta,0,1,()=>{
    for(let j of [-1,1]){
     const X=hip+j*34,Y=467-jump*1.22
     const p='M'+[hip+j*19,366+dy]+'Q'+[X+side*dy*.49,429+dy,X,Y]
     L(p,ink,66);L(p,male?'#442b46':'#523454',56)
     L('M'+[X+12,407+dy]+'L'+[X+15,Y-5],'#71496591',9)
     at(X,Y,1,()=>{
      R(-35,-10,70,39,grad(-10,28,'#fff','#f1dbe6'),14,ink,7)
      L('M-29 19Q-6 23 30 18','#e6d3db',4)
     },-side*jump*.27)
    }
    g.save()
    // Transfer the weight through the hips after landing, keeping the boots planted.
    const lean=react*(male?4:6)-grin*3
    g.translate(hip,dy+370);g.rotate(lean*PI/180);g.translate(-hip,-370)
    {
     if(male){
      cell('winter','M0 0H298V230L252 258L284 388L246 406L237 381H197L191 405L100 396H0Z')
     }else{
      D('M411 231Q443 275 434 373Q382 386 394 338Z','#613033',5,ink)
      cell('winter','M366 0H665V434H548L512 402L482 407L476 383H442L438 403L393 397L420 291L430 263L405 241L366 210Z')
     }
     // 26 px palm plus 3 px outline. Both touch the same centre on the hold.
     const X=332.5+side*(29+19*(1-lift)),Y=368-124*lift
     sleeve(male?255:419,297,X,Y,22,male?jade:apricot,-side*24,end=>{
      g.rotate(-end);g.scale(-side,1);g.rotate((1-lift)*1.46)
      if(mark)mark(male?'leftPalm':'rightPalm',29,-23)
      D('M-15 -9Q-10 -17 0 -17L3 -37Q7 -49 17 -47Q26 -46 26 -32L26 0Q23 17 9 18Q-4 17 -15 -9Z',grad(-42,12,'#ffecd5','#ffbfa5'),6,ink)
      L('M10 -26Q11 -37 16 -37','#fff1db',4);L('M-1 -16Q7 -18 7 -8','#ed9682',3)
     })
     if(male)cell('winter','M0 0H296V224L250 258V295L187 300H0Z')
     else cell('winter','M371 0H665V252H529L538 310H430L430 265L404 240L371 204Z')
     if(t<.92||t>1.96&&t<2.95){
      const look=react*5

      if(male){openEye(g,art,187,208,39,-13,0,look+2);openEye(g,art,250,193,32,-12,0,look+2)}
      else{openEye(g,art,433,207,34,13,-1,look-3);openEye(g,art,499,222,40,15,1,look-3)}
     }
    }
    g.restore()
   })
  }
  burst(332.5,158,t-1.24,.78)
 }

 function selfie(){
  E(512,733,322,21,'#1d0c3f96')
  const u=track(t,0,0,.3,.12,1.04,1,1.26,.95,1.65,1,3.4,.98)
  D('M609 273Q711 234 707 322Q753 435 706 476L658 438L596 343Z','#653035',9,ink)
  const a=1.03-u*1.51
  const X=647+143*cos(a),Y=374+143*sin(a)
  sleeve(634,374,X,Y,33,coral,24,end=>{
   g.rotate(-end)
   g.rotate((1-u)*.34)
   E(24,-6,43,40,'#ffdbbd',ink,8)
   R(-20,-119,78,132,grad(-110,8,'#423744','#241e2c'),14,ink,8)
   R(-12,-109,33,42,'#15121f',8,'#65516c',2)
   for(let y of [-98,-80]){O(-1,y,8,'#0f0c19','#756680',2);O(-3,y-2,3,'#9aabdf')}
   O(13,-92,4,'#ffefda')
   D('M54 -45Q83 -43 72 -10Q71 12 56 13Q29 8 37 -6Q27 -14 38 -23Q33 -42 54 -45Z','#ffddc5',6,ink)
   L('M39 -23L47 -25M38 -7L45 -9','#f59b90',3)
  })
  cell('selfie','M0 0H734V263L692 306L630 339L642 395L675 448L713 477L726 503L820 550V768H0Z')
  if(t<1.63||t>2.74)openEye(g,art,655,240,47,-20,1,4)
  if(Math.abs(t-.45)<.08){
   P('M349 245Q373 224 407 227L417 282L366 294Z M442 218Q464 199 481 209L488 263L454 268Z','#fecfb8')
   L('M363 275Q375 252 400 264M454 252Q465 233 482 241','#21121a',8)
  }
  if(t>1.6)burst(X+14,Y-93,t-1.6,1.35)
  if(t>1.5){
   const s=ramp(t,1.5,1.72)
   alpha(1-ramp(t,2.53,2.95),()=>at(491,73,s,()=>{
    D('M0 29C-74 -7 -31 -49 0 -20C34 -49 74 -7 0 29Z','#ff427c',5,'#fff4de');O(-18,-16,6,'#fff')
   },10*sin(6*t)))
  }
 }
 function actor(id,x,y,s,shadow,color){
  const fn={walk,dog,spin:coast,winter,selfie}[id]
  if(!fn)return false
  const im=imgs[id],b={walk:734,dog:490,spin:740,winter:498,selfie:734}[id]
  at(x-im.width*s/2,y-b*s,s,fn)
  return true
 }
 return {actor}
}
return {animate,track,clapTime,ramp,ease,unit,openEye}
})()
