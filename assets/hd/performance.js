// Actions use local pose coordinates and an explicit clock. No state survives a seek.
window.HDPerformance = function(g, art, images, layer, T, mark, stage, age=T) {
 const {track,ramp,unit}=HDMotion
 const {sin,cos,PI}=Math, ink='#311d36', milk='#fff5d6', red='#e94557', gold='#ffcb61'
 const {P,D,L,l,R,E,O,at,clip,grad,star,glow,sparkle}=art
 const opacity=(k,f)=>{g.save();g.globalAlpha*=unit(k);f();g.restore()}
 const pop=a=>a<=0?0:1-Math.exp(-9*a)*cos(12*a)
 function heart(x,y,s,c=red,angle=0){
  at(x,y,s,()=>{D('M0 34C-8 26 -42 8 -42 -13C-42 -40 -13 -43 0 -24C15 -43 42 -39 42 -14C42 7 12 24 0 34Z',c,3,ink)
   L('M-31 -12Q-28 -27 -16 -26','#fff7e9',5)
  },angle)
 }
 function courier(x,y,k,rot=0,happy=false,flap=0,insert=null){
  if(k<.01)return
  at(x,y,k,()=>{
   for(let sign of [-1,1]){
    g.save();g.scale(sign,1)
    at(48,6,1,()=>{D('M0 12Q-6 -7 27 -28C59 -46 46 -12 31 -9Q58 -13 40 5Q37 9 24 9Q39 14 26 20Q15 24 0 12Z',milk,4)
     L('M12 4L28 -6','#e4af80',3)
    },sin(T*18)*28-12-28*flap)
    l(21,29,26,46+4*sin(T*13+sign),ink,6);E(30,47+4*sin(T*13+sign),11,5,red,ink,3);g.restore()
   }
   const fold=1-2*flap
   function seal(){
    at(0,-35,1,()=>{
     D('M-50 5Q-50 0 -42 0H42Q50 0 50 5L0 35Z',grad(0,35,'#fffcf2','#ffe3bd'),2.5,'#bc664d')
     at(0,22,1,()=>heart(0,0,.28,'#ed4353'),0,fold<0?-1:1)
    },0,fold)
   }
   if(fold<0)seal()
   if(insert)insert()
   R(-55,-38,110,75,grad(-38,37,'#fffdf2','#ffefd0','#efbb95'),12,ink,5)
   L('M-46 29L-21 12M46 29L21 12','#d99876',2.2)
   if(fold>.001)seal()
   if(flap>0){
    opacity(flap,()=>D('M-52 -34H52L0 -10Z','#bc6756',1.5,'#843547'))

   }
   for(const d of [-1,1]){
    E(d*36,15,8,5,'#ff9282')
    if(happy)L('M'+[d*28-6,7]+'q6 -12 12 0',ink,4)
    else {E(d*28,5,4.2,7,ink);O(d*28+1,2,1.8,milk)}
   }
   D('M-8 11Q0 14 8 11Q1 31 -8 11','#e65358',2.4)
  },rot)
 }
 function hop(t,start,duration){
  return sin(PI*unit((t-start)/duration))
 }
 function accents(x,y,age,angle=0){
  if(age<0||age>.33)return
  const p=age/.33
  for(let j=-1;j<=1;j++)at(x,y,1,()=>{
   const z=8+p*32
   l(0,-z,0,-z-17*sin(PI*p),ink,7*(1-p))
   l(0,-z,0,-z-17*sin(PI*p),gold,4.4*(1-p))
  },angle+32*j)
 }
 function littleStar(x,y,k,tilt,win=false){
  if(k<=0)return
  at(x,y,k,()=>{
   glow(0,0,55,'#ffcf6066')
   star(0,0,32,grad(-25,26,'#fffcb0','#ffda4d','#f58a22'),ink,2.5)
   for(const j of [-1,1]){
    E(j*11,5,4,2.6,'#ff845a')
    if(win)L('M'+[j*7-3,1]+'q3 -5 6 0',ink,2.1)
    else E(j*7,0,2,3.2,ink)
   }
   L('M-3 5Q0 9 3 5',ink,2)
   L('M-4 -14L0 -22',milk,2.8)
  },tilt)
 }
 function shoulder(){
  const lift=ramp(T,.07,.76),rest=ramp(T,.71,.99)
  const lean=track(T,0,0,.37,0,.89,.74,1.21,1,1.55,.92)
  const up=ramp(T,.95,1.54)
  // Two independent back views with fixed soles. His hand clears the hair before it settles.
  {
   E(-133,-1,110,17,'#29355e57');E(132,-1,109,17,'#29355e57')
   function part(id,path){clip(path,()=>g.drawImage(images[id],0,0))}
   at(135-256*.914,-730*.914,.914,()=>{
    part(1,'M184 527H325L331 564L383 610V746H125V610L178 564Z')
    at(256,530,1,()=>{
     g.translate(-256,-530)
     part(1,'M69 20H442V554H324L254 544L181 551L62 561Z')
    },-10*lean-2*up)
   })
   at(-391,-730,1,()=>{
    part(0,'M183 522H325L331 565L375 616V749H139V616L177 565Z')
    const angle=2.1*lift+2.1*lean
    at(256,523,1,()=>{
     g.translate(-256,-523)
     part(0,'M78 337H307L332 362L314 389L312 415L328 530L289 544L196 537L166 570H80Z')
     L('M307 393Q311 453 329 519L326 530',ink,8)
     R(232,315,46,24,'#fdc4a3',4,ink,5)
     at(254,328,1,()=>{
      g.translate(-254,-328)
      part(0,'M58 10H460V310L326 328L265 330H209L92 300Z')
     },3*lean-4*up)
     const wx=354+169*lift-5*lean,wy=483-149*lift+37*rest
     const ex=334+37*lift,ey=435-55*lift+28*rest+51*sin(PI*lift)
     const t=Math.atan2(wy-ey,wx-ex)
     const path='M302 386Q'+[ex,ey,wx,wy]
     L(path,ink,81);L(path,'#004d60',66)
     L('M302 383Q'+[ex,ey-6,wx,wy-4],'#057988',54)
     L('M303 368Q'+[ex-1,ey-24,wx-7,wy-17],'#16929e',9)
     at(wx,wy,1,()=>{
      mark('palm',40,0)
      L('M-21 -32Q-17 0 -21 32','#ffe8b1',11)
      D('M0 -30C32 -30 54 -27 58 -8Q66 5 56 16Q50 32 18 30L0 29Q7 1 0 -30Z',grad(-30,30,'#ffedd3','#ffd8bd','#f6b28b'),8,ink)
      L('M40 -11Q52 -9 56 -3M41 4L55 9','#e19279',4)
     },t*180/PI)
    },angle)
   })
  }
 }
 function stride(){HDKinetics.move(g,art,images,layer,T,mark,age)}
 function highFive(){
  const lift=track(T,0,0,.38,26,.55,0,.91,-80,1.04,-74,1.36,0,1.46,23,1.76,0)
  const space=track(T,0,43,.55,43,.91,0,1.1,0,1.36,43)
  const kick=ramp(T,.41,.88)-ramp(T,1.1,1.42)
  const crouch=Math.max(0,lift)
  const {trouser,shoe}=HDKinetics.paint(g,art)
  for(const side of [-1,1]){
   const hip=side*166, x=hip+side*space,y=-229+lift
   E(x,0,105+lift*.33,13,'#321b3338')
   // The inner foot only travels in the air. Both knees compress before and
   // after the jump while the source hands still meet at their original seam.
   at(x,y,1,()=>{
    g.scale(-side,1)
    const ankle=190-crouch
    trouser(26,-4,39+crouch*1.1,85,29,ankle,false)
    shoe(29,ankle,0,false)
    const heel=-66-52*kick, height=ankle-105*kick
    trouser(-29,0,-44+35*kick+crouch,90,heel,height,true)
    shoe(heel,height,58*kick,true)
   })
   const lean=side*track(T,0,2,.39,7,.91,0,1.1,0,1.51,5,1.94,1)
   at(x,y,1,()=>{
    g.translate(-hip-520,-505)
    const upper=side<0?'M0 0H520V521H409L401 505L360 501L354 526L285 524H0Z':
     'M520 0H1024V535H732L723 521L666 530L659 502L621 498L615 523H520Z'
    clip(upper,()=>g.drawImage(images[0],0,0))
    mark(side<0?'leftPalm':'rightPalm',520,269)
   },lean)
  }
  accents(0,-610,T-.91)
  const p=unit((T-.91)*1.7)
  if(p>0&&p<1)for(let j=0;j<7;j++){
   const a=PI*(.21+.58*j/6)
   star(212*p*cos(a),-601-194*p*sin(a)+75*p*p,17*sin(PI*p),gold,ink,3,j*46+T*91)
  }
 }
 // Join on plain trouser fabric below the lowest sleeve, not through a
 // moving hand, jacket trim or hair. Shoes retain their authored footprint.
 function planted(im,cx,angle,upper){
  clip('M0 588H512V768H0Z',()=>g.drawImage(im,0,0))
  clip('M-128 -80H640V589H-128Z',()=>at(cx,588,1,()=>{
   g.translate(-cx,-588)
   upper()
  },angle))
 }
 function message(){
  const girl=layer.role==='girl', side=girl?-1:1
  const power=stage?.feature==='power'
  const reaction=hop(T,.85,.48), lift=track(T,0,0,.5,2,.88,-3,1.05,5,1.56,-2,1.81,4,2.13,-2,2.3,0)
  const phone=girl?226:302
  E(0,0,120,15,'#32203b38')
  at(-256,-740,1,()=>{
   planted(images[+girl],256,-side*lift,()=>{
    g.drawImage(images[+girl],0,0)
    mark('phone',phone,401)
    if(layer.face)HDFace.profile(g,art,'message',girl,layer,age,mark)
    else if(!power&&T>1.31&&T<1.51){
     // Read first, smile, then send. Leave the original fringe and cheeks intact.
     const skin=girl?'#fcd1bd':'#fdccb1'
     function lid(x,y,w,h,path){
      clip(path,()=>{
       g.save();g.translate(x,y);g.scale(w,h)
       const tone=g.createRadialGradient(0,0,.73,0,0,1)
       tone.addColorStop(0,skin);tone.addColorStop(1,skin+'00')
       R(-1,-1,2,2,tone);g.restore()
      })
     }
     if(girl){
      lid(184,284,49,55,'M169 246L192 249L214 248L220 322L193 317Q175 314 170 298L160 283L156 266Z')
      lid(284,280,54,51,'M230 236L293 238L321 255L318 293Q305 307 291 310L277 312L244 316Z')
      L('M168 285Q184 266 201 283M264 281Q281 263 303 278','#21111b',8)
      L('M168 285L162 281M302 279L309 274','#21111b',5)
     }else{
      lid(253,295,48,41,'M210 270L298 261L296 323L250 320L228 316Z')
      lid(345,285,47,42,'M305 260L371 253L367 297L350 309L331 315H310Z')
      L('M234 304Q252 283 273 297M331 291Q346 273 359 286','#21111b',8)
     }
    }
    if(reaction>0){
     glow(phone,366,110*reaction,power&&stage.drain?'#ff535882':'#a8faffb0')
     if(!power&&!layer.quiet)for(let x of girl?[196,273]:[263,341])sparkle(x-4,291,9*reaction)
    }
   })
   const k=pop((T-.86)*1.45)*(power?1:1-ramp(T,1.66,1.87))
   if(k>0)at(256+side*162,125-24*k,k,()=>{
    g.scale(side,1)
    D('M-46 25Q-65 22 -65 -2Q-65 -36 -33 -36H33Q65 -36 65 -2Q65 27 35 28H-17L-49 51Z',milk,6)
    if(power){
     if(stage.drain){L('M0 -21V1',red,10);O(0,13,5,red)}
     else P('M4 -24L-15 1H-3L-9 18L16 -8H3Z','#1a9875')
    }else for(let i=-1;i<=1;i++)O(29*i,-4-6*hop(T,1.14+.15*i,.37),8,red)
   },5*side)
   accents(256-side*145,156,T-.89,-43*side)
   // The reply leaves the phone after the typing dots, along the actor's gaze.
   const send=ramp(T,1.55,2.29)
   if(!power&&layer.reply!==false&&send>0&&send<1){
      // Leave at wrist height and clear the cheek before climbing.
      const x=phone+side*send*(662-310*send), y=392-252*send**1.45-40*sin(PI*send)
    glow(phone,373,85*sin(PI*send), '#c1f5ff85')
    at(x,y,1.56*sin(PI*send),()=>{
     g.scale(side,1)
     D('M-33 -6L34 -20L-3 22L-9 6Z','#fff8de',4)
     L('M-9 6L31 -18L5 12','#5496b4',3)
     L('M-46 12L-64 18M-36 26L-43 29','#fff6c2',4)
    },side*(-32+45*send))
   }
  })
 }
 // The shoulder pivots stay on the jacket. One object trajectory drives both wrists.
 function jewelBox(reveal=ramp(T,.37,1.18)){
    R(-75,-11,150,64,grad(-11,53,'#f25c68','#a51d4d'),16,ink,7)
    E(0,-12,75,17,'#661345',ink,6)
    at(0,-26,1,()=>{
     R(-74,-33,148,59,grad(-33,26,'#ff7080','#ba2950'),15,ink,7)
     if(reveal>.45)R(-63,-21,126,37,'#491735',12,ink,4)
    },-6*reveal,1+reveal*.65)
    if(reveal>0)at(0,-15-50*reveal,reveal,()=>{
     O(0,7,29,null,ink,16);O(0,7,29,null,gold,9)
     D('M-24 -24L-12 -39H12L24 -24L0 -6Z','#aff8fd',5,ink)
     L('M-20 -24H20M-8 -39L2 -7L9 -39',milk,3)
     sparkle(23,-37,11+6*sin(T*9),milk)
    })
 }
 function jewel(){
  const bounce=hop(T,.21,.58), reveal=ramp(T,.37,1.18)
  E(0,1,139-18*bounce,18,'#4a194337')
  const lift=hop(T,1.14,1.5)
  at(0,-102-bounce*34-lift*16,1.86,()=>{
   mark('prop',0,-25-47*reveal)
   jewelBox(reveal)
  },-5+6*reveal-4*bounce+7*lift*sin(T*5))
  if(T>1)for(let i=0;i<8;i++){
   const a=PI*(1.13+i*.11)
   const p=unit((T-1-.018*i)/1.27)
   sparkle((115+78*p)*cos(a),-203+(90+63*p)*sin(a)+83*p*p,14*sin(PI*p),milk)
  }
 }
 function handoff(){
  const reverse=layer.role==='girl'
  const take=ramp(T,.61,1.25), release=ramp(T,1.48,2.09)
  const dx=(reverse?-1:1)*track(T,0,-37,.52,-49,1.25,0,1.48,0,2.12,45,2.47,38,2.8,42)
  const dy=track(T,0,-262,.37,-250,.91,-300,1.25,-282,1.48,-285,1.9,-302,2.4,-288)
  const arms=[]
  for(let i=0;i<2;i++){
   const girl=!!i, side=girl?-1:1, base=-side*190
   const origin=girl?193:347,waist=girl?273:278
   const lean=girl?track(T,0,1,.53,-5,1.25,-2,1.64,5,2.22,-4,2.8,-1)
                  :track(T,0,0,.43,-3,.97,4,1.43,1,1.91,-4,2.45,1)
   const shoulder=base+199*sin(lean*PI/180)
   E(base-side*65,-1,101,15,'#371a3533')
   at(base-origin,-740,1,()=>planted(images[i],waist,lean,()=>{
    if(girl)g.drawImage(images[1],0,0)
    else {
     clip('M0 0H512V350H340L348 477L352 527L349 580H512V768H0Z',()=>g.drawImage(images[0],0,0))
     L('M340 370L348 476Q354 507 351 527L346 578','#261325',8)
    }
    const flush=girl!==reverse?ramp(T,1.42,1.92):ramp(T,.24,.75)
    for(const [x,y] of girl?[[150,309],[254,327]]:[[272,318],[374,292]]){
     opacity(flush,()=>{glow(x,y,36,'#ff575ab3');for(let j=-1;j<=1;j++)l(x+j*9,y-5,x+j*9-5,y+6,'#e95856',3)})
    }
   }))
   const touch=girl!==reverse?take:1-release
   const wrist=dx-side*99, X=shoulder+(wrist-shoulder)*touch+side*27*(1-touch)
   const Y=dy*touch-211*(1-touch)
   const inArmSpace=action=>at(shoulder,-351,2.25,()=>{g.scale(side,1);action()})
   const length=side*(X-shoulder)/2.25, h=(Y+351)/2.25
   // Keep a constant sleeve width through the bend. The cuff and palm
   // rotate together after release, including when the wrist drops vertically.
   const angle=65*(1-touch)
   inArmSpace(()=>{
    const ex=length*.22-2,ey=h-10+touch*19
    const sleeve='M0 0Q'+[ex,ey,length,h]
    at(length,h,1,()=>clip('M-160 -180H0V180H-160Z',()=>{
     g.rotate(-angle*PI/180);g.translate(-length,-h)
     L(sleeve,ink,30)
     L(sleeve,girl?'#c5434b':'#004858',23)
     L('M0 -1Q'+[ex+3,ey-2,length,h-2],girl?'#fd786a':'#087b87',20)
     L('M3 -5Q'+[ex+8,ey-9,length,h-9],girl?'#ffab8a':'#14959d',3)
    }),angle)
    at(length,h,1,()=>{
     R(-9,-11,9,22,girl?'#fd786a':'#057886')
     R(-9,-11,4,22,girl?'#ffe8cf':'#ffe1a6')
     L('M-1 -12Q-5 1 -1 12',ink,3)
    },angle)
   })
   arms.push(()=>{
    inArmSpace(()=>at(length-2,h,.96,()=>{
    if(touch===1)mark(girl?'rightPalm':'leftPalm',16,0)
    D('M0 -8C4 -8 6 -12 11 -13Q16 -14 17 -11L17 -8C24 -10 27 -7 26 -3Q29 0 26 4Q26 8 21 9Q18 12 10 10L0 8Q-4 1 0 -8Z',grad(-12,11,'#ffeacf','#ffdac0','#f6ab92'),2.9,'#331828')
    L('M17 -8Q13 -8 11 -5','#d98771',1.5)
    L('M26 -3Q23 -4 20 -3M26 4Q23 3 20 3','#c57969',1.4)
    L('M5 -7L11 -10','#fff0d7',2.2)
    },angle))
   })
  }
  at(dx,dy,1,()=>{
   mark('prop',0,0)
   mark('leftEdge',-71,0);mark('rightEdge',71,0)
   if(layer.prop==='ring'){
    jewelBox()
   }else if(layer.prop==='letter'){
    R(-75,-45,150,94,'#ffedc7',10,ink,7)
    L('M-70 -39L0 13L70 -39','#b26253',5);heart(0,8,.61)
   }else if(layer.prop==='photo'){
    R(-77,-60,154,125,'#fff9e7',4,ink,7)
    R(-66,-49,132,85,grad(-49,38,'#73bad9','#ffe19a'))
    O(32,-20,18,'#fffaac');P('M-66 36V15L-24 -14L17 18L47 -5L66 8V36Z','#498080')
   }else art.gift(0,52,3,'#e94e59','#ffda67')
  })
  arms.forEach(paint=>paint())
  accents(0,-450,T-1.25)
  const k=pop((T-1.64)*1.8)
  if(k>0)heart(reverse?-146:146,-614-k*42,.83*k,red,9)
 }
 function object(){
  const y=-86+5*sin(4*T)
  at(0,y,1,()=>{
   mark('prop',0,0)
   HDProps(g,art,T,layer.prop,0,{elapsed:(age??T)-(layer.propAt??0)})
  },layer.prop==='lantern'?sin(4*T)*8:0)
 }
 function wave(){
  const girl=layer.role==='girl',d=girl?-1:1,im=images[+girl]
  const {sleeve}=HDKinetics.paint(g,art)
  const wind=track(T,0,58,.37,14,.66,32,.88,4,1.16,31,1.46,6,1.74,27,2.05,12,2.5,50)
  const lean=track(T,0,0,.32,-2,.62,2.5,.88,1,1.35,-1,1.84,2,2.5,0)
  const settle=ramp(T,1.97,2.51)+1-ramp(T,0,.36)
  E(0,0,118,14,'#39234640')
  at(-256,-740,1,()=>planted(im,256,lean*d,()=>{
    // Reconstruct only the cheek and hair hidden by the source wrist.
    if(girl){
     D('M117 283Q133 327 112 370L95 425L132 458L195 464L245 354L148 292Z',grad(304,461,'#3c1e26','#6c3236','#421c2a'),8,ink)
     L('M133 334Q144 389 116 426','#944248',9)
    }
    const outline=girl?'M0 0H512V768H0V382L109 382L134 438L175 452L222 400L201 365L211 348L183 326L162 307L113 298H0Z':
     'M0 0H512V280H376L369 299L348 313L323 337L312 363L319 392L343 431L358 448H512V768H0Z'
    clip(outline,()=>g.drawImage(im,0,0))
    if(girl){
     P('M156 301C156 331 199 347 215 346L210 335L177 318L157 305Z','#fed0b7')
     L('M156 307C156 327 187 341 214 347','#25111c',8.4)
    }else{
     P('M372 292Q370 323 320 343L315 331L349 309L365 298Z','#ffd0b6')
     L('M314 344Q372 326 372 292','#23111c',8.8)
    }
    if(layer.face)HDFace.profile(g,art,'wave',girl,layer,age,mark)
    const ex=(girl?115:409)+d*(2-20*settle),ey=(girl?424:413)+31*settle
    const wx=ex+d*57*sin(wind*PI/180),wy=ey-57*cos(wind*PI/180)
    const col=girl?['#ff796d','#ffa182','#ca4748','#ffdfc5']:['#047688','#15929f','#014756','#ffdfad']
    sleeve(girl?201:321,girl?396:389,ex,ey,wx,wy,col,()=>{
     g.rotate(PI/2);g.scale(d,1)
     mark('palm',1,-32)
     D('M-23 -3C-30 -18 -44 -25 -40 -40Q-35 -53 -23 -44L-17 -37L-18 -67Q-17 -81 -6 -79Q5 -79 4 -60Q10 -82 22 -75Q31 -71 26 -56Q36 -66 43 -56C49 -44 40 -20 22 -4Q-3 4 -23 -3Z',grad(-74,3,'#ffeada','#ffcfad'),7,'#281526')
     L('M-17 -37Q-6 -33 -6 -23M4 -60L4 -52M26 -56L23 -46','#ec9c7f',3)
     accents(14,-88,T-.88,21)
    })
  }))
 }
 function reaching(){
  const girl=layer.role==='girl',d=girl?-1:1,im=images[+girl]
  const {sleeve}=HDKinetics.paint(g,art)
  const stretch=track(T,0,.14,.32,0,.77,.71,1.10,1,1.4,.84,1.59,.91,2.5,.28)
  const sx=girl?194:293,sy=girl?398:425
  E(0,0,125,15,'#291d4242')
  at(-256,-739,1,()=>{
   // The reaching sleeve crosses her hair but stays behind both chins.
   if(girl){
    D('M137 309Q145 367 138 426Q136 452 155 462L202 453L217 351Z',grad(317,440,'#39162a','#713237','#582329'),8,ink)
    L('M158 370L158 452','#9d4a42',7)
   }else{
    P('M280 432L298 421L295 489L270 488Z','#04515c')
    L('M296 432Q292 452 297 486','#231021',8)
   }
   const outline=girl?'M0 0H512V768H0V416L142 418L195 421L207 394L209 359Q158 348 137 325L117 322H0Z':
    'M0 0H512V350H381Q337 380 298 388L293 398L288 445L295 477L318 535H512V768H0Z'
   clip(outline,()=>g.drawImage(im,0,0))
   const ex=sx+d*(29+23*stretch),ey=sy+82-65*stretch
   const wx=sx+d*(72+33*stretch),wy=sy+92-103*stretch
   const col=girl?['#ff796d','#ffa182','#ca4748','#ffdfad']:['#047688','#15929f','#014756','#ffdfad']
   sleeve(sx,sy,ex,ey,wx,wy,col,theta=>{
    g.rotate(-theta*PI/180);g.scale(d,1);g.rotate((29-42*stretch)*PI/180)
    mark('palm',33,0)
    D('M1 -20Q16 -32 31 -37Q43 -42 45 -33Q46 -28 38 -19L61 -21C91 -20 82 20 46 25Q22 28 0 20Q6 0 1 -20Z',grad(-37,26,'#ffe9d3','#ffd7bb','#f4ae90'),8,ink)
    L('M74 -5L58 -3M69 9L56 10M38 -19L29 -14','#ee9d7f',3)
   },d>0?29-42*stretch:151+42*stretch)
   const face=girl?'M0 0H512V331H310L247 363Q168 361 136 324L120 318H0Z':
    'M0 0H512V350H378Q321 395 241 391L178 369H0Z'
   clip(face,()=>g.drawImage(im,0,0))
   if(layer.face)HDFace.profile(g,art,'reach',girl,layer,age,mark)
  })
 }
 function letter(){
  const open=ramp(T,.8,1.32),fly=ramp(T,1.3,2.29)
  const x=track(T,0,-144,.62,6,.91,-12,1.27,0,2.4,48)
  const y=-134-40*hop(T,0,1.1)+14*sin(T*7)
  courier(x,y,1.38,8*sin(4*T),T>1.21,open,()=>{
   at(0,-12-59*open,1,()=>{R(-40,-14,80,61,'#fff9ee',4,ink,3);heart(0,3,.28)})
  })
  mark('seal',x,y)
  if(fly>0)littleStar(x-100*fly,y-133-136*fly,1.1*pop(fly*2),-27*fly,fly>.75)
 }
 function shootingStar(){
  const x=track(T,0,-57,.48,8,.81,23,1.18,12,2.05,-28)
  const y=track(T,0,-205,.57,-117,.83,-169,1.01,-151,1.48,-173,2.05,-146)
  for(let j=0;j<5;j++)sparkle(x-54-20*j,y+j*22,3+5*(1+sin(8*T+j)),milk)
  littleStar(x,y,3.4,17*sin(5*T),T>.83);mark('star',x,y)
  accents(x+30,y-134,T-.83,29)
 }
 if(layer.motion==='handle'||layer.motion==='exchange')return HDInteract(g,art,images,layer,T,mark,stage,age)
 return ({object,wave,reach:reaching,catch:()=>HDKinetics.receive(g,art,images,layer,T,mark,accents),shoulder,highFive,message,handoff,jewel,letter,star:shootingStar,stride,sprint:stride})[layer.motion]()
}
