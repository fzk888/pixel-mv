window.HDMotion = (()=>{
const {sin,cos,PI}=Math,TAU=2*PI,ink='#2d1724'
const unit=x=>Math.max(0,Math.min(x,1)),ease=x=>unit(x)**2*(3-2*unit(x)),ramp=(x,a,b)=>ease((x-a)/(b-a))
function track(x,...k){
 for(let i=2;i<k.length;i+=2)if(x<=k[i])return k[i-1]+(k[i+1]-k[i-1])*ramp(x,k[i-2],k[i])
 return k.at(-1)
}
function gait(u,stride,phase){
 const c=(u+phase)%1,p=2*c-1
 return {x:stride*(.5-2*c+2*ease(p)),lift:p<=0?0:sin(p*PI)*stride*.31,plant:p<=0}
}
function clapTime(t){
 const lift=track(t,0,0,.42,.2,.75,0,1.24,1,1.53,1,1.98,.45,2.55,.12,3,.23,4,.17)
 const dy=track(t,0,0,.43,-4,.82,13,1.24,-41,1.47,-35,1.78,11,2.05,-3,2.45,0,4,0)
 const gap=track(t,0,56,.98,56,1.24,0,1.53,0,1.71,33,4,33)
 return {lift,dy,gap}
}
function animate(g,imgs,t,art,mark){
 const {P,D,L,l,E,O,R,at,clip,grad,glow,star,sparkle}=art
 function cell(id,path){clip(path,()=>g.drawImage(imgs[id],0,0))}
 function alpha(a,f){g.save();g.globalAlpha*=unit(a);f();g.restore()}
 function blink(x,y,w,a,f,close=true,look=0){
  if(!f)return
  at(x,y,w/52,()=>{
   const patch=g.createRadialGradient(0,0,18,0,0,41)
   patch.addColorStop(0,'#ffdac4');patch.addColorStop(.42,'#ffdbc5');patch.addColorStop(1,'#ffdbc500')
   O(0,0,41,patch)
   if(close)L('M-19 4Q0 -11 19 4','#1b1016',8)
   else{
    E(0,2,21,26,'#fffdfb')
    g.translate(look,0)
    R(-15,-21,30,46,grad(-21,22,'#170d15','#59261f'),9,ink,3)
    L('M-20 -16Q0 -28 19 -18','#1d0e14',8)
    O(7,-12,5,'#fff');O(-7,12,2.6,'#f7a881')
   }
  },a)
 }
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
  const u=t/.92,dy=8*cos(TAU*u*2),dx=(u-1.82)*208
  at(dx,0,1,()=>{
   E(512,734,286,23,'#65332745')
   for(const c of [370,653]){
    for(let j=0;j<2;j++){
     const {x,lift}=gait(u,104,j*.5)
     const a=c+(j?22:-22),X=a+x,Y=684-lift-(j?0:13)
     const d='M'+[a,486+dy]+'Q'+[a+x*.65+lift*.93,591+dy,X,Y]
     L(d,ink,98);L(d,j?'#57354f':'#3d243c',78)
     L('M'+[a+19,537+dy]+'Q'+[a+x*.65+lift*.93+19,591+dy,X+18,Y-21],j?'#754c65':'#52324b',14)
     at(X,Y,1,()=>{
      D('M-47 -7Q-45 -27 -20 -27L25 -24Q78 -20 72 31Q62 48 7 45H-32Q-51 42 -47 -7Z',grad(-14,36,'#fffcf7','#e9d9e3'),10,ink)
      L('M-42 29Q24 39 67 26','#a68499',6)
     },lift*.38)
    }
   }
   at(0,dy,1,()=>{
    cell('walk','M0 0H1024V561H735L713 532L684 537L658 510L620 510L600 530L575 525L535 561H454L435 527L408 530L389 511L349 509L308 516L269 548H0Z')
    const b1=Math.abs(t-.76)<.071||Math.abs(t-2.75)<.068,b2=Math.abs(t-1.42)<.07||Math.abs(t-2.54)<.084
    if(b1){
     P('M348 261Q368 250 405 252L408 302L360 309Z M440 244Q461 235 475 240L476 289L448 293Z','#fecfb8')
     L('M357 286Q374 264 398 280M446 271Q456 255 472 265','#24141b',7)
    }
    if(b2){
     P('M564 250Q583 241 607 252L600 307L568 304L566 276L560 259Z M640 254Q672 241 711 266L705 286L693 317L644 312Z','#fecfb8')
     L('M571 278Q584 266 599 283M649 285Q670 269 691 291M692 290L700 287','#21121a',7)
    }
   })
  })
 }
 function dog(){
  const u=t/.49,h=sin(u*TAU),x=(t-1.67)*392
  E(384+x,495,225,24,'#5638423d')
  at(384+x,0,1,()=>{
   g.scale(-1,1);g.translate(-384,0)
   const y=48-25*h
   for(const j of [1,-1])for(const i of [-1,1]){
    let k=sin(u*TAU+i*.61+j*.73),X=386+i*(139+62*k)+j*25,Y=460-32*(1+cos(u*TAU+i*.61+j*.73))
    let leg='M'+[385+i*114,319+y]+'Q'+[X+42*i,370+y,X,Y]
    L(leg,ink,81);L(leg,j===1?'#cc7958':'#e99a59',61)
    E(X-5,Y,42,32,j===1?'#d6a7a2':'#fff4eb',ink,10)
   }
   at(0,y,1,()=>cell('dog','M0 0H768V319L583 313Q563 398 435 390Q310 396 227 336L215 305H0Z'))
  })
 }

 function coast(){
  const rise=track(t,0,0,.48,17,.88,-86,1.08,-81,1.49,16,1.8,-2,2.2,1,3.5,-3)
  const lift=track(t,0,0,.46,-.15,.92,1,1.16,.92,1.8,.48,2.4,.69,3.6,.48)
  const wind=sin(t*4.1)*18+13*sin(t*6.5)
  E(290,740,109+Math.min(rise,0)*.6,18,'#48634246')
  const ankleY=684+Math.min(0,rise)
  const leg='M300 '+(465+rise)+' Q'+[291-rise*.38,567+rise,286,ankleY]
  L(leg,ink,90);L(leg,'#603e57',71)
  at(286,ankleY,1,()=>{D('M-40 -7Q-17 1 30 -4Q59 6 51 43Q44 61 -25 51Q-57 47 -40 -7Z',grad(-5,52,'#fff','#eedce6'),10,ink)},-rise*.11)
  at(0,rise,1,()=>{
   const liftFoot=74*lift
   const d='M270 464Q293 594 '+[235-liftFoot*.43,611-liftFoot*.64]+'L'+[186-liftFoot*.6,620-liftFoot]
   L(d,ink,87);L(d,'#59364d',68)
   at(164-liftFoot*.6,625-liftFoot,1,()=>D('M-29 -31Q-25 -51 24 -46Q35 -40 30 18Q24 55 -18 47Q-41 43 -29 -31Z',grad(-46,42,'#ebd6e1','#fffafa'),10,ink),32+lift*28)
   const end=42+wind
   D('M153 224Q109 295 '+[end,301+wind]+'Q'+[end-66,340+wind,end-23,384+wind]+'Q'+[end+12,358+wind,end+21,359+wind]+'Q'+[end-18,418+wind,end+44,450+wind]+'L'+[end+43,411+wind]+'Q'+[end+96,510+wind,285,474]+'Q408 445 402 284Z',grad(226,483,'#692e32','#8a4240','#311a25'),10,ink)
   P('M173 257Q119 312 '+[end+10,328+wind]+'Q'+[end+44,297+wind,end,369+wind]+'Q'+[end+33,336+wind,171,320]+'Z','#b55c50')
   L('M213 331Q'+[end+55,367+wind,end+73,419+wind],'#a75047',9)
   for(const j of [-1,1]){
    const a=(1-lift)*.84-.22
    const x=j<0?279:354,y=371
    sleeve(x,y,x+j*cos(a)*(j<0?132:90),y+sin(a)*108,27,coral,j*18,mitten)
   }
   cell('spin','M213 329L312 310L345 335L364 384L406 498L360 500L350 470L310 470L298 505L192 477L221 439L287 390L287 355Z')
   cell('spin','M58 0H460V274Q420 307 397 332L353 332L339 354L308 350L296 332Q212 332 195 304Q149 324 111 285L111 212Z')
   P('M152 278Q124 312 '+[end+26,328+wind]+'Q'+[end+55,336+wind,182,303]+'Z','#a44c46')
   P('M132 310Q91 334 '+[end+18,384+wind]+'Q'+[end+48,331+wind,193,319]+'Z','#763333')
   if(t<.61||t>2.24&&t<3.18){
    blink(272,263,53,-13,1,false);blink(361,237,46,-16,1,false)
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

      if(male){blink(187,208,39,-13,1,false,look);blink(250,193,32,-12,1,false,look)}
      else{blink(433,207,34,13,1,false,look);blink(499,222,40,15,1,false,look)}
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
  if(t<1.63)blink(656,240,49,-20,1,false)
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
return {animate,track,clapTime,gait,ramp,ease,unit}
})()
