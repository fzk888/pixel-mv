// Local pose space. Feet, body and the bounds used for review share a clock.
window.HDKinetics=(()=>{
 const {sin,cos,PI,hypot,atan2,sqrt}=Math, tau=2*PI,rad=PI/180
 const {unit,ramp,track}=HDMotion,ink='#281422'
 const jade=['#067584','#16949e','#024757','#ffe2a9']
 const coral=['#ff796b','#ff9f87','#be4046','#ffe6c8']
 const cycles={}
 function configure(motions){
  for(const [name,rig] of Object.entries(motions)){
   if(rig.cycle)cycles[name]=[...rig.cycle,rig.hit]
  }
 }
 function travel(name,t){
  const k=cycles[name]
  return k?(t-k[2])*k[1]/k[0]:0
 }
 function step(u,distance,run){
  const p=u-Math.floor(u),stance=run?.35:.56
  const q=unit((p-stance)/(1-stance))
  // The support point advances at exactly the inverse speed of the pelvis.
  // At heel strike and toe-off roll the shoe around the end touching the road.
  const heel=13,toe=run?27:20
  const angle=p<stance ? -heel*(1-ramp(p,0,.087))+toe*ramp(p,stance-.123,stance)
   :track(q,0,toe,.24,run?71:28,.48,run?39:5,.79,run?-24:-18,1,-heel)
  const roll=angle*rad, pivot=angle<0?-33:53
  const x=distance*(stance*.5-p+q*q*(3-2*q))
  const lift=sin(PI*q)**2*(run?67:19)*(1+.56*cos(PI*q))
  let ankle=x+pivot*(1-cos(roll))+39*sin(roll)
  if(run&&p>stance){
   // Cubic recovery: kick back first, tuck the heel, then reach forward.
   // Match the road speed on the first and last frame of the swing.
   const arc=(a,b,v,w,m,n)=>{
    const t=(p-a)/(b-a)
    return v+(w-v)*t*t*(3-2*t)+(b-a)*t*(1-t)*(m*(1-t)-n*t)
   }
   ankle=p<.504?arc(stance,.504,-distance*stance*.5+53*(1-cos(toe*rad))+39*sin(toe*rad),-139,-distance,0):
    p<.84?arc(.504,.84,-139,129,0,0):
    arc(.84,1,129,distance*stance*.5-33*(1-cos(heel*rad))-39*sin(heel*rad),0,-distance)
  }
  return {x:ankle,y:-lift-39*cos(roll)-pivot*sin(roll),angle,plant:p<=stance,contact:x}
 }
 function paint(g,A,mark=()=>{}){
  const {D,L,P,at,clip,grad}=A
  function volume(line,w,colors){
   L(line,ink,w+19);L(line,colors[2],w)
   at(-1,-4,1,()=>L(line,colors[0],w-9))
   at(-4,-w*.24,1,()=>L(line,colors[1]+'60',w*.33))
  }
  function shoe(x,y,angle,near){
   at(x,y,1,()=>{
    const path='M-43 5Q-41 -19 -29 -24Q-3 -13 26 -25Q58 -22 61 11Q64 32 50 33Q11 37 -29 34Q-46 33 -43 5Z'
    D(path,grad(-25,35,near?'#fffef8':'#f2e5e6',near?'#fcf7f6':'#e4d5de','#cdb9cd'),10,ink)
    L('M-36 20Q4 25 54 19','#b9a1b5',4.5)
    L('M21 -12Q37 -15 45 -4','#ffffffcf',6)
   },angle)
  }
  function trouser(hx,hy,kx,ky,x,y,near){
   const line='M'+[hx,hy]+'L'+[hx*.29+kx*.71,hy*.29+ky*.71]+'Q'+[kx,ky,kx*.71+x*.29,ky*.71+y*.29]+'L'+[x,y-5]
   const col=near?['#57334d','#8d5d79','#3c2137']:['#41243d','#653954','#301a31']
   volume(line,69,col)
   const dir=atan2(y-ky,x-kx)/rad-90
   at(x,y,1,()=>{
    L('M-32 -25Q-4 -20 32 -27',col[2],12)
    L('M-29 -28Q-6 -24 31 -31',col[0],8)
   },dir)
  }
  function legs(u,kind,hipY,offset=0,who=''){
   const run=kind==='sprint'
   for(let j=0;j<2;j++){
    const near=j===1, p=u+(near?0:.5), side=near?-1:1
    const foot=step(p,cycles[kind][1],run),hx=side*(run?10:18)
    const x=foot.x+offset*side, y=foot.y
    const dx=x-hx,dy=y-hipY, dist=hypot(dx,dy)
    // Two links point forward at the knee even as the trailing heel rises.
    const bend=Math.min(run?81:51,sqrt(Math.max(0,(run?95:91)**2-dist**2/4)))
    const kx=hx+dx*.5+dy*bend/dist, ky=hipY+dy*.5-dx*bend/dist
    trouser(hx,hipY,kx,ky,x,y,near)
    shoe(x,y,foot.angle,near)
    if(foot.plant)mark(who+(near?'nearFoot':'farFoot'),foot.contact+offset*side,0)
   }
  }
  function jacket(c){
   D('M-46 -134Q-34 -156 -5 -151L34 -145Q62 -141 68 -115L75 2Q3 11 -68 3L-73 -99Z',grad(-140,12,'#dbc6c4','#fffaf8','#efe2e6'),11,ink)
   D('M-32 -160L25 -159L30 -129Q6 -112 -27 -129Z',grad(-153,-121,'#ce7963','#ffc4a3','#ffe2c4'),9,ink)
   D('M-45 -136Q-82 -133 -79 -73Q-78 -19 -97 12Q-64 33 -14 31Q-8 -6 -12 -126L-28 -142Z',grad(-130,25,c[0],c[0],c[2]),12,ink)
   P('M-64 -106L-54 -52L-81 10L-60 16L-22 -96Z','#260f291f')
   D('M26 -130Q43 -153 57 -129C81 -99 62 -31 83 17Q69 27 45 27Q41 -75 26 -130Z',grad(-115,23,c[0],c[0],c[2]),10,ink)
   D('M-12 -101Q-34 -123 -69 -126Q-65 -158 -28 -150L-13 -129Z',c[2],9,ink)
   L('M-57 -135Q-39 -141 -22 -120',c[0],9)
   L('M-83 5Q-54 18 -20 16M50 13Q60 12 73 8',c[3],9)
   L('M-26 -100L-26 -20',c[1]+'80',6)
  }
  function sleeve(x,y,elbowX,elbowY,wx,wy,c,end,angle){
   const line='M'+[x,y]+'L'+[.25*x+.75*elbowX,.25*y+.75*elbowY]+'Q'+[elbowX,elbowY,.72*elbowX+.28*wx,.72*elbowY+.28*wy]+'L'+[wx,wy]
   const theta=angle??atan2(wy-elbowY,wx-elbowX)/rad
   // End the painted volume at the cuff, including when the palm turns up.
   at(wx,wy,1,()=>clip('M-430 -430H397V-45H5V45H397V430H-430Z',()=>{
    g.rotate(-theta*rad);g.translate(-wx,-wy);volume(line,58,c)
   }),theta)
   at(wx,wy,1,()=>{
    L('M-12 -28Q-3 0 -12 28',c[3],9)
    L('M2 -31Q11 0 2 31',ink,9)
    if(end)end(theta)
   },theta)
  }
  function fist(){
   D('M5 -24Q25 -33 39 -27Q65 -21 62 2Q62 26 40 31Q21 34 4 23Q10 1 5 -24Z',grad(-30,29,'#fff0d8','#ffdac2','#f4ad90'),9,ink)
   L('M29 -26Q45 -13 28 -4Q20 -1 15 -7','#ed9f84',4)
   L('M47 9L57 8M44 19L51 19','#db927b',3)
   L('M13 -18L23 -21','#fff0da',5)
  }
  return {jacket,sleeve,fist,legs,trouser,shoe}
 }
 // Only the complete original head is reused. The rear locks are separate so a
 // bent arm can pass in front of them without exposing the source hand.
 const faces={
  stride:[[276,373,'M0 0H512V370H328L310 377Q253 378 222 358L193 355H0Z'],
          [222,372,'M0 0H512V341H306L283 343Q249 380 207 378Q142 376 128 337H0Z']],
  sprint:[[284,393,'M0 0H512V366H424L398 390Q372 409 326 405Q283 401 255 384L224 367L202 357L174 347L159 341H0Z'],
          [207,412,'M0 0H512V359H315L268 377L245 383Q212 421 167 421Q116 420 97 392H0Z']],
  catch:[[256,340,'M0 0H512V317H379Q335 351 277 347Q225 345 194 327H0Z'],
         [252,334,'M0 0H512V306H334L307 324Q251 350 197 329L145 302H0Z']]
 }
 function head(g,A,im,kind,girl,back,wind){
  const {clip,D,P,L,grad}=A
  const [ox,oy,outline]=faces[kind][+girl]
  g.scale(girl?-1:1,1);g.translate(-ox,-oy)
  if(!back){clip(outline,()=>g.drawImage(im,0,0));return}
  if(!girl)return
  if(kind==='sprint'){
   const tip=483+wind
   D('M115 353L389 318Q451 341 416 440Q414 '+tip+' 377 '+(tip+4)+'Q395 456 356 445Q382 470 354 479Q300 463 268 446Q176 437 145 396Z',grad(327,tip,'#763736','#53232e','#371829'),11,ink)
   clip('M0 0H512V515H396L388 434L350 404L313 389L270 386L224 390L170 401L116 389H0Z',()=>g.drawImage(im,0,0))
   P('M238 386Q331 369 397 448Q326 398 241 405Z','#713335')
  }else if(kind==='catch'){
   D('M172 265L351 274Q402 368 381 488Q290 538 159 481Q136 427 172 265Z',grad(289,510,'#351426','#6d3033','#38192b'),10,ink)
   clip('M0 0H512V509H391L362 410L328 367L282 333L229 332L184 357L136 477H0Z',()=>g.drawImage(im,0,0))
  }else{
   const end=510
   D('M136 280L352 274Q387 329 388 '+(end-61)+'Q399 '+end+' 339 '+(end+wind+2)+'Q276 '+(end+28)+' 146 '+end+'Q118 '+(end-5)+' 119 441Z',grad(295,end,'#47212d','#6d3033','#34172a'),11,ink)
   const path='M0 0H512V536H398L354 456L290 404L247 370H187L141 415L134 404L138 364L131 345H0Z'
   clip(path,()=>g.drawImage(im,0,0))
  }
 }
 function move(g,A,images,layer,t,mark,age){
  const {at,E}=A,kind=layer.motion,run=kind==='sprint',girl=layer.role==='girl'
  const {legs,jacket,sleeve,fist}=paint(g,A,mark),c=girl?coral:jade
  const u=t/cycles[kind][0],bounce=cos(2*tau*(u-(run?.16:.12)))
  const hipY=-219+(run?18:7)*bounce,theta=(run?18:3)+(run?2.3:1.2)*sin(u*2*tau)
  const drive=-cos(tau*(u+(run?.096:-.018)))
  function arm(near){
   const d=drive*(near?1:-1),x=near?-48:43,y=-108
   const a=(run?-15+62*d:-3+36*d)*rad
   const b=run?(73+46*d-9*d*d)*rad:a+(15+10*d)*rad
   const ex=x+72*sin(a),ey=y+72*cos(a)
   sleeve(x,y,ex,ey,ex+63*sin(b),ey+63*cos(b),c,fist)
  }
  function upper(f){at(0,hipY,1,f,theta)}
  const {dip,turn}=HDFace.head(layer,age,girl)
  function hair(back){
   upper(()=>at(4*turn,-144+2*sin(2*tau*u-.66)+5*dip,1,()=>{
    head(g,A,images[+girl],kind,girl,back,5*sin(u*tau*2))
    if(!back&&layer.face)HDFace.profile(g,A,kind,girl,layer,age,mark)
   },-theta+(run?-5:-1)+1.1*sin(2*tau*u-.5)+dip*6+turn*4))
  }
  at(travel(kind,t),0,1,()=>{
   E(0,0,121+(run?16:5)*bounce,14,'#28173642')
   hair(true);upper(()=>arm(false))
   legs(u,kind,hipY,run?4:5)
   upper(()=>{jacket(c);arm(true)})
   hair(false)
  })
 }
 function receive(g,A,images,layer,t,mark,accents){
  const {D,L,P,E,at,grad,sparkle}=A
  const {jacket,sleeve,shoe,trouser,fist}=paint(g,A,mark)
  const girl=layer.role==='girl',c=girl?coral:jade,bubble=layer.prop==='bubble'
  const k=(...values)=>track(t,...values)
  const gust=layer.gust?ramp(t,1.76,2.5):0,follow=layer.gust?ramp(t,1.88,2.4):0
  const gather=k(.99,0,1.33,.27,1.77,1,2.42,.94)*(1-follow)
  const ready=ramp(t,.18,1.07),dip=k(1.1,0,1.29,1,1.6,0)
  const lean=k(0,-4,.46,-1,1.1,9,1.29,6,1.78,1,2.48,0)+follow*10
  const hx=-6+ready*17-gather*9+follow*5,hy=-220+dip*20+4*sin(4*t)
  const wx=k(0,91,.32,99,.77,161,1.1,196,1.32,176,1.75,116,2.4,119)+follow*76
  const wy=k(0,-206,.32,-215,.77,-273,1.1,-305,1.29,-268,1.76,-250,2.42,-260)-follow*65
  const angle=k(0,59,.32,48,.78,9,1.1,0,1.31,5,1.72,0)-follow*10
  const palmX=wx+38*cos(angle*rad)+17*sin(angle*rad),palmY=wy+38*sin(angle*rad)-17*cos(angle*rad)
  const turn=k(0,-6,.43,-9,1.05,3,1.34,10,1.84,8)-follow*18
  const face=back=>at(hx+143*sin(lean*rad),hy-142,1,()=>{
   const im=images[+girl]
   head(g,A,im,'catch',girl,back,4*sin(t*6))
   if(back)return
   // Work in the unchanged three-quarter portrait coordinates.
   const tone=girl?'#fdd5c1':'#fdd2b9'
   if(t>1.42&&t<1.67){
    const mask=girl?'M167 229L179 211H216L218 280L172 282L172 262Z M249 218L270 210L300 211L322 232L325 253L304 282L255 280Z':
     'M227 237L285 230L294 288L238 294Z M326 227L364 224L367 274L330 280Z'
    P(mask,tone,tone+'7f',2)
    L(girl?'M175 256Q192 240 207 255M262 254Q283 236 304 253':'M243 277Q261 257 280 269M336 262Q348 245 361 257','#1c1017',8.5)
    if(girl)L('M175 255L172 251M304 253L310 248','#1c1017',5)
   }
   const mx=girl?234:316,my=girl?297:305
   const joy=ramp(t,1.13,1.49),w=15+3*joy-9*follow
   if(joy)at(mx,my,1,()=>{
    E(0,2,23,13,tone)
    D('M'+[-w,-4*joy]+'Q0 '+(10-11*joy-13*follow)+' '+w+' '+(-4*joy)+'C'+[w,7+10*joy,-w,7+10*joy,-w,-4*joy]+'Z','#9f3a44',4,'#662124')
    E(0,6,6*joy,3*joy,'#ff998e')
   },girl?0:-8)
  },turn)
  function extend(near,x,y,hand,cup=0){
   const sx=hx+(near?-48:43)*cos(lean*rad)+108*sin(lean*rad)
   const sy=hy+(near?-48:43)*sin(lean*rad)-108*cos(lean*rad)
   const dx=x-sx,dy=y-sy,d=hypot(dx,dy)
   const bend=Math.min(58,sqrt(Math.max(0,75**2-d*d*.25)))
   const ex=sx+dx*.5-dy*bend/d,ey=sy+dy*.5+dx*bend/d
   const dir=near?atan2(y-ey,x-ex)/rad*(1-cup)-cup*7:angle
   sleeve(sx,sy,ex,ey,x,y,c,hand,dir)
  }
  const skin=()=>grad(-23,24,'#ffeeda','#ffd5b7','#f6a689')
  const palm=f=>at(wx,wy,1,f,angle)
  if(girl)g.scale(-1,1)
  E(2,0,122,14,'#291d4242')
  face(true)
  for(const side of [1,-1]){
   const x=side*54
   trouser(hx+side*22,hy,(x+hx)*.5+15+dip*24,-127+dip*12,x,-39,side<0)
   shoe(x,-39,0,side<0)
  }
  extend(false,wx,wy)
  at(hx,hy,1,()=>jacket(c),lean)
  face(false)
  palm(()=>{
   mark('palm',38,-17)
   D('M4 -19Q20 -16 60 -22Q73 -22 72 -11Q78 -3 70 5Q60 27 21 22L4 20Q10 1 4 -19Z',skin(),8,ink)
   L('M71 -9L56 -6M66 3L56 5','#e08e77',3)
  })
  const p=unit(t/1.1),end=1-p
  const X=p<1?234+end*(546-236*p):palmX+gust*344
  const Y=p<1?-322-202*end-69*sin(PI*p):palmY-gust*126-70*sin(PI*gust)
  const roll=-12*end-11*sin(PI*2*p)+angle*ready+5*dip-22*sin(PI*gust)
  at(X,Y,bubble?.85:.82,()=>{
   if(bubble)g.translate(0,-53-3*sin(5*t))
   else {g.scale(-1,1);g.translate(30,-41)}
   mark('prop',0,0)
   if(t>=1.1&&!gust)mark('fold',bubble?0:-30,bubble?53+3*sin(5*t):41)
   HDProps(g,A,t,bubble?'bubble':'plane',ramp(gust,0,.58))
  },roll)
  const close=ramp(t,1.08,1.29)*(1-ramp(gust,0,.12))
  palm(()=>{
   at(25,-12,1,()=>{
    D('M-9 1Q-12 -22 0 -22Q10 -23 10 -6L9 0',skin(),6,ink)
   },bubble?-21:32*close-19)
  })
  const back=k(0,0,.78,1,1.14,.85,1.76,0)+follow*.7
  // The second hand turns palm-up as it comes under the supporting wrist.
  const cup=ramp(gather,.38,.94)
  const sx=(-91-46*back)*(1-gather)+(wx-46)*gather
  const sy=(-197-25*back)*(1-gather)+(wy+35)*gather
  extend(true,sx,sy,()=>{
   if(!cup)return fist()
   const top=-25+9*cup,tip=60+8*cup
   D('M4 -24Q26 '+(top-5)+' 39 '+top+'Q'+[tip,top-6,tip,-1]+'Q'+[tip,26,40,30-5*cup]+'Q21 34 4 23Q10 1 4 -24Z',skin(),8,ink)
   L('M'+[tip-16,5]+'l11 -3M'+[tip-18,15]+'l10 -3','#dd9377',3)
   D('M15 -14Q'+[21,-34,33,-24-6*cup]+'Q'+[46,-16-8*cup,41,-10]+'Q33 0 23 -5',skin(),4,'#e29a7e')
  },cup)
  if(gather>.5&&t<2.04)sparkle(X+53,Y-47,13*sin(PI*ramp(t,1.56,2.04)),'#fff3ab')
  accents(238,-401,t-1.1,14)
  if(layer.gust)accents(-108,-600,t-1.95,-27)
 }
 return {move,receive,paint,head,jade,coral,travel,cycles,configure}
})()
