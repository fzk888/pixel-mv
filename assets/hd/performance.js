// Actions use local pose coordinates and an explicit clock. No state survives a seek.
window.HDPerformance = function(g, art, images, layer, T, mark, stage) {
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
 function stride(){
  const run=layer.motion==='sprint', girl=layer.role==='girl'
  const cycle=run?.62:.94, u=T/cycle, step=run?158:99
  const travel=(u-1.2/cycle)*step*2, lift=run?29:9
  const dy=-lift*(1-cos(4*PI*u))
  // Linear phase travel cancels the stance foot's horizontal displacement.
  at(travel,0,1,()=>{
   E(0,0,137+dy*.6,15,'#28173642')
   for(let j=0;j<2;j++){
    const gait=HDMotion.gait(u,step,j*.5),x=gait.x+(j?13:-13),y=-43-gait.lift*(run?2.1:1.12)
    const hip=j?29:-28
    const path='M'+[hip,-215+dy]+'Q'+[x*.48+gait.lift*1.27,-112+dy,x,y]
    L(path,ink,91);L(path,j?'#54334e':'#43283f',71)
    L('M'+[hip+19,-191+dy]+'Q'+[x*.48+gait.lift*1.27+21,-103+dy,x+20,y-26],j?'#754967':'#573149',9)
    at(x,y,1,()=>{
     D('M-42 -4Q-41 -24 -12 -24H27Q75 -15 64 30Q42 39 -34 34Q-49 28 -42 -4Z',grad(-24,37,'#fff','#e9d8e5'),10,ink)
     L('M-37 22Q1 29 60 22','#bb9dac',5)
    },gait.lift*.36)
   }
   at(0,dy-225,1,()=>{
    if(girl)g.scale(-1,1)
    g.translate(run?-234:-251,-515)
    const path=run?(girl?'M0 0H512V550H296L244 520L175 519L147 553H0Z':
                   'M0 0H512V507H316L290 487L220 502L177 515H0Z'):
                   (girl?'M0 0H512V575H312L269 546L231 548L227 530H186L166 560H0Z':
                   'M0 0H512V542H314L292 529H276L268 555L196 547L153 580H0Z')
    clip(path,()=>g.drawImage(images[girl?1:0],0,0))
   },sin(2*PI*u)*(run?5:3))
  })
 }
 function highFive(){
  const lift=track(T,0,0,.28,12,.55,0,.91,-80,1.04,-74,1.36,5,1.59,-2,1.84,0)
  const space=track(T,0,39,.42,68,.91,0,1.1,0,1.62,54,2.25,41)
  for(const side of [-1,1]){
   const ankle=side<0?-149:134
   E(ankle+space*side,0,91+lift*.32,13,'#321b3338')
   // Keep the original palm contours. Their common edge is x=520 in the source.
   const lean=side*(space/8)
   at(ankle+space*side,Math.min(0,lift),1,()=>{
    g.translate(-ankle-520,-734)
    clip(side<0?'M0 0H520V768H0Z':'M520 0H1024V768H520Z',()=>g.drawImage(images[0],0,0))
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
 function message(){
  const girl=layer.role==='girl', side=girl?-1:1
  const power=stage?.feature==='power'
  const reaction=hop(T,.85,.48), lift=track(T,0,0,.5,2,.88,-3,1.05,5,1.56,-2,1.81,4,2.13,-2,2.3,0)
  const phone=girl?226:302
  E(0,0,120,15,'#32203b38')
  at(-256,-740,1,()=>{
   // Keep fingers and phone in the same image. The seam stays below the hem.
   clip('M80 516H412V756H80Z',()=>g.drawImage(images[girl?1:0],0,0))
   at(260,515,1,()=>{
    g.translate(-260,-515)
    clip('M0 0H512V541H0Z',()=>g.drawImage(images[girl?1:0],0,0))
    mark('phone',phone,401)
    if(reaction>0){
     glow(phone,366,110*reaction,power&&stage.drain?'#ff535882':'#a8faffb0')
     if(!power)for(let x of girl?[196,273]:[263,341])sparkle(x-4,291,9*reaction)
    }
   },-side*lift)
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
   if(!power&&send>0&&send<1){
    const x=phone+side*send*248, y=365-258*send-110*sin(PI*send)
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
   const girl=!!i, side=girl?-1:1, shoulder=-side*190
   const origin=girl?193:347
   const lean=girl?track(T,0,1,.53,-5,1.25,-2,1.64,5,2.22,-4,2.8,-1)
                  :track(T,0,0,.43,-3,.97,4,1.43,1,1.91,-4,2.45,1)
   E(shoulder-side*65,-1,101,15,'#371a3533')
   at(shoulder,-351,1,()=>{
    g.translate(-origin,-389)
    if(girl)g.drawImage(images[1],0,0)
    else {
     clip('M0 0H512V350H340L342 493L356 519L349 591H512V768H0Z',()=>g.drawImage(images[0],0,0))
     L('M341 366L341 493',ink,8)
    }
    const flush=girl!==reverse?ramp(T,1.42,1.92):ramp(T,.24,.75)
    for(const [x,y] of girl?[[150,309],[254,327]]:[[272,318],[374,292]]){
     opacity(flush,()=>{glow(x,y,36,'#ff575ab3');for(let j=-1;j<=1;j++)l(x+j*9,y-5,x+j*9-5,y+6,'#e95856',3)})
    }
   },lean)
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
    L(sleeve,ink,30)
    L(sleeve,girl?'#c5434b':'#004858',23)
    L('M0 -1Q'+[ex+3,ey-2,length,h-2],girl?'#fd786a':'#087b87',20)
    L('M3 -5Q'+[ex+8,ey-9,length,h-9],girl?'#ffab8a':'#14959d',3)
    at(length,h,1,()=>{
     R(-9,-11,13,22,girl?'#fd786a':'#057886')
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
 return ({shoulder,highFive,message,handoff,jewel,letter,star:shootingStar,stride,sprint:stride})[layer.motion]()
}
