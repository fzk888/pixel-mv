// The wrist, prop and eye line use one continuous coordinate space. The
// drawing clock is phase-warped to the contact, acting keys use song seconds.
window.HDInteract=function(g,A,images,item,t,mark,stage,age){
 const {PI,sin,cos,atan2,hypot,sqrt,min,max}=Math,rad=PI/180
 const {ramp,track,unit}=HDMotion,ink='#281422'
 const {E,at,grad,D,L,P,sparkle}=A
 const {jacket,sleeve,shoe,trouser,fist}=HDKinetics.paint(g,A,mark)
 const {act,prop}=item, spec=PixelHD.rigs.props[prop], {physics,scale}=spec
 const hit=1.1, pair=item.motion==='exchange',lead=item.role==='girl'?-1:1
 const bottom=spec.bottom??spec.grip[1]
 const clearance=(bottom-spec.grip[1])*scale
 const k=(...values)=>track(t,...values),p=unit(t/hit),q=unit((t-hit)/1.5)
 const rise=physics==='rise',float=physics==='flutter',glide=physics==='glide',bounce=physics==='bounce'
 const wind=stage?.wind??.7
 const dip=k(1.06,0,1.29,1,1.67,0)
 const scoop=act==='pickup'?1-ramp(t,1.23,1.64):0
 const reach=ramp(t,.25,1.1),relax=ramp(t,1.24,1.99)
 let x=0,y=0,roll=0,held=true,separation=0
 const arms=[]
 // Middle of the supporting edge, local to the performer. In a handoff
 // the two hands share a world-space origin but leave it at different times.
 const V=(...values)=>values.map(path=>k(...path))
 function solo(){
  let elbow=0,angle=0,cup=0,dodge=0,tilt=0
  let [px,py,lean,turn,bend]=[147,-246,0,0,0]
  if(act==='catch'||act==='miss'){
   const miss=act==='miss'
   ;[px,py,lean,turn,angle]=V(
    [0,107,.33,125,.82,196,hit,235,1.31,miss?246:212,1.88,miss?180:140,2.6,miss?112:143],
    [0,-195,.36,-224,.85,-284,hit,-322,1.28,miss?-306:-275,1.84,miss?-245:-241,2.6,miss?-207:-255],
    [0,-4,.48,-1,hit,9,1.44,miss?13:5,2.2,miss?6:0],
    [0,-8,.55,-7,hit,2,1.46,miss?-3:8,2.2,miss?14:6],
    [0,62,.43,38,.98,2,hit,0,1.48,5,2.14,miss?57:0])
   bend=miss?k(.86,0,1.17,.43,1.66,0):dip*.62
   cup=miss?0:ramp(t,1.19,1.84)
   elbow=reach*(1-relax)
   held=!miss&&t>=hit
   const a=1-p
   x=235+a*(445-125*p)+sin(p*PI*2)*(float?55:0)
   y=-322-a*162-86*sin(PI*p)+(glide?26*sin(PI*p*2):0)
   roll=a*(bounce?250:float?72:-12)-sin(PI*2*p)*(float?33:14)
   if(miss){
    const m=unit((t-hit)/1.25)
    // A genuine near miss: the prop clears the fingertips and keeps moving.
    x+=62+91*m+21*sin(m*PI)*(float?2:1)
    y+=-43+(rise?-160*m:glide?-72*m+41*sin(2*m*PI):fall(m)*(356-clearance))
    roll+=float?45*sin(PI*m*3):bounce?210*m:20*sin(PI*m)
   }
  }else if(act==='release'||act==='drop'){
   const drop=act==='drop'
   ;[px,py,lean,turn,angle]=V(
    [0,142,.55,drop?161:117,.87,203,hit,229,1.32,drop?201:235,2.05,124,2.6,108],
    [0,-242,.55,drop?-257:-218,.87,drop?-252:-273,hit,drop?-245:-343,1.35,drop?-199:-340,2.07,-205,2.6,-187],
    [0,-1,.53,drop?2:-9,hit,11,1.42,12,2.31,0],
    [0,8,.52,5,hit,drop?12:-7,1.56,drop?16:-10,2.46,drop?8:-4],
    [0,0,.75,0,hit,drop?23:-19,1.4,drop?58:-7,2.12,64])
   bend=k(0,0,.6,.53,1.16,0,1.4,.24,1.83,0)
   cup=1-ramp(t,.27,.85);elbow=k(.5,0,1.25,1,2.2,0)
   held=t<=hit
   if(!held){
    const m=unit(q*(drop?1.26:1))
    x=229+(drop?80*m:rise?137*m:427*m)+wind*(float?43:12)*sin(PI*m)
    y=(drop?-245:-343)+(drop?fall(m)*(237-clearance):rise?-298*m:glide?-133*m-56*sin(2*PI*m):
       float?-117*m-95*sin(PI*m):(335-clearance)*m-271*sin(PI*m))
    roll=(drop?2:-5)*(1-m)+(glide?-15*sin(2*PI*m):bounce?317*m:float?53*sin(PI*m*3):rise?7*sin(m*PI*2):m*16)
   }
  }else if(act==='pickup'){
   bend=k(.1,0,.96,1,1.26,1,1.9,0,2.21,.06,2.6,0)
   ;[px,py,lean,turn,angle]=V(
    [0,114,.61,172,hit,226,1.33,217,1.99,142,2.6,145],
    [0,-193,.46,-159,hit,-56,1.28,-78,1.94,-271,2.2,-242,2.6,-249],
    [0,1,.45,14,1.04,24,1.29,22,1.95,-2,2.37,1],
    [0,9,.63,18,1.2,20,1.84,6,2.6,11],
    [0,61,.56,72,hit,56,1.49,24,1.87,0])
   elbow=bend*.62;cup=ramp(t,1.47,2.05)
   held=t>=hit;x=226;y=-56;roll=0
  }else if(act==='show'){
   ;[px,py,lean,turn]=V(
    [0,134,.55,131,hit,232,1.35,211,1.75,220,2.6,190],
    [0,-246,.5,-198,hit,-360,1.36,-314,1.67,-338,2.6,-290],
    [0,2,.48,-5,hit,7,1.47,1,2.6,3],
    [0,7,.56,9,hit,-8,1.66,1,2.6,-4])
   cup=1-ramp(t,.35,.89);elbow=reach*(1-relax*.72)
   bend=k(0,0,.51,.3,hit,0,1.34,.17,1.74,0)
   tilt=-7*reach*(1-relax)
  }else{
   ;[px,py,lean,turn]=V(
    [0,187,.4,195,hit,122,1.4,114,2.36,137],
    [0,-246,.36,-274,hit,-238,1.4,-248,1.75,-241,2.6,-248],
    [0,4,.47,5,hit,-4,1.44,-1,2.6,1],
    [0,2,.58,7,hit,13,1.65,11,2.6,4])
   cup=ramp(t,.26,1.11);bend=.14*dip
  }
  if(held){x=px;y=py;roll=tilt+3*sin(6*t)}
  return {px,py,bend,lean,turn,cup,elbow,angle,touch:held,dodge}
 }
 function fall(u){
  const a=unit(u/.55),tail=unit((u-.55)/.45)
  return a*a-(bounce?.42:float?.055:.08)*Math.abs(sin(tail*PI*2))*(1-tail)
 }
 const base=230
 const take=ramp(t,.49,hit),release=ramp(t,1.32,1.94)
 const stem=spec.grasp==='stem'
 // Narrow things rest on finger pads, not two overlapping flat palms.
 // On a shaft the second hand closes below the first before it lets go.
 const together=pair&&act==='give'?ramp(t,.66,1.03)*(1-ramp(t,1.43,1.86)):0
 const height=side=>stem?together*(side===lead?-21:20):0
 const pad=stem?0:together*max(0,33-max(15,spec.span*scale))
 function exchange(side){
  const giver=side===lead, refuse=act==='refuse'
  const transfer=refuse?0:release
  const shy=ramp(t,.84,1.4)*(1-ramp(t,1.64,2.26))
  x=lead*k(0,-90,.41,-105,hit,0,1.38,0,2.13,refuse?-98:91,2.6,refuse?-91:84)
  y=k(0,-241,.45,-225,hit,-277,1.38,-274,1.81,refuse?-211:-237,2.6,-249)
  separation=max(15,spec.span*scale)
  const contact=giver?1-transfer:refuse?take*.43*(1-shy):take
  const standby=giver?104:116
  const px=standby+(base+x*side-separation-pad-standby)*contact
  const py=-186+(y+height(side)+186)*contact
  const cup=giver?(1-reach)+(refuse?release:0):transfer
  const lean=(giver?7:5)*contact+dip*3-(refuse&&!giver?shy*12:0)-cup*4
  const turn=giver?8-11*reach+(refuse?14:4)*release:6*reach+(refuse?-10:6)*shy
  return {px,py,lean,turn,cup,bend:.18*dip,angle:(1-contact)*61,touch:contact===1,elbow:0,dodge:!giver&&refuse?shy:0}
 }
 const pose=pair?null:solo()
 const flight=item.flight, throwing=act==='release'
 const showProp=!flight||throwing===(age+1e-6<flight.cut)
 if(flight&&age>=flight.start&&age<flight.end){
  const u=unit((age-flight.start)/(flight.end-flight.start))
  const distance=flight.distance, run=distance-229-(flight.miss?297:235)
  const progress=229+run*u
  x=throwing?progress:distance-progress
  const height=min(370,run*.31+92)*(glide?.54:1)
  y=-343+(flight.miss?-22:21)*u-4*u*(1-u)*height+(glide||float?25*sin(2*PI*u):0)
  roll=(throwing?1:-1)*(bounce?360*u:(glide?14:27)*sin(PI*u*2))
 }
 // Facing changes the reach, not the printing on the object. Only objects
 // with a directional silhouette turn into their flight path.
 const flip=spec.directional?(item.propFacing??(lead*(['miss','catch'].includes(act)?-1:1))):1
 const gripX=spec.grip[0]-lead*flip*scoop*max(spec.span,.5*spec.grip[1])
 const support=spec.grip[1]+(prop==='bubble'?3*sin(5*t):0)-(44-clearance)*scoop/scale
 const skin=()=>grad(-22,23,'#fff0d9','#ffd6ba','#f0a787')
 function person(side){
  const {px,py,bend,lean,turn,cup,elbow,angle,touch,dodge}=pair?exchange(side):pose
  const girl=side===-1,c=girl?HDKinetics.coral:HDKinetics.jade
  const prefix=pair?(girl?'right':'left'):''
  const rot=angle*rad
  const wx=px-38*cos(rot)-17*sin(rot),wy=py-38*sin(rot)+17*cos(rot)
  const kneel=act==='pickup'
  const baseX=pair?-base*side:0
  const local=fn=>at(baseX,0,1,()=>{g.scale(side,1);fn()})
  const actor=(pair&&side!==lead)?item.partner:item
  const face=actor?.face?actor:{face:[[0,'平静']]}
  const mood=HDFace.read(face,age,girl)
  const slouch=mood.weight('失落')+mood.weight('忍泪')+mood.weight('落泪')+mood.weight('痛哭')
  const lively=mood.weight('大笑')+mood.weight('期待')
  const flutter=mood.weight('慌张')+mood.weight('痛哭')
  const hx=lean*.96-dodge*19+8*elbow+bend*(kneel?22:0)+3*flutter*sin(19*age)
  const hy=-220+(kneel?127:35)*bend+3*sin(age*4+(girl?.5:0))+slouch*10-lively*6*(1+sin(15*age))
  const posture=lean+(slouch*3-lively*2)*(1-bend)
  const body=posture*rad
  function hair(back){
   at(hx+143*sin(body)+mood.turn*4,hy-142*cos(body)+mood.dip*5,1,()=>{
    HDKinetics.head(g,A,images[+girl],'catch',girl,back,wind*sin(4*age)*6)
    if(!back){
     mark(prefix+'Crown',girl?267:237,girl?60:40)
     mark(prefix+'Temple',girl?414:81,girl?180:204)
     HDFace.profile(g,A,'catch',girl,face,age,(key,x,y)=>mark(prefix?prefix+'Eye':key,x,y))
    }
   },turn+mood.tilt*.58+sin(age*4)*1.4+(slouch*6-lively*4+flutter*sin(age*22)+mood.dip*7+mood.turn*5)*(1-bend))
  }
  function arm(near,x,y,hand){
   const sx=hx+(near?-48:43)*cos(body)+108*sin(body)
   const sy=hy+(near?-48:43)*sin(body)-108*cos(body)
   const dx=x-sx,dy=y-sy,d=max(.1,hypot(dx,dy))
   const joint=min(60,sqrt(max(0,78**2-d*d*.25)))
   const ex=sx+dx*.5-dy*joint/d,ey=sy+dy*.5+dx*joint/d
   const dir=near?atan2(y-ey,x-ex)/rad*(1-cup)-cup*7:angle
   sleeve(sx,sy,ex,ey,x,y,c,hand,dir)
  }
  local(()=>{
   E(2,0,117+17*bend,14,'#291d4242')
   if(!pair)mark('floor',0,0)
   hair(true)
   for(const side of [1,-1]){
    const x=side*54
    const knee=(x+hx)*.5+21+bend*(kneel?79:25)
    trouser(hx+side*22,hy,knee,-126+bend*(kneel?51:12),x,-39,side<0)
    shoe(x,-39,0,side<0)
   }
   arm(false,wx,wy)
   at(hx,hy,1,()=>jacket(c),posture)
   hair(false)
   at(wx,wy,1,()=>{
    if(!pair||touch)mark(pair?prefix+'Palm':'palm',38+pad,-17)
    if(pair){
     mark(prefix+'Knuckle',38,0)
     mark(prefix+'Tip',69,0)
    }else mark('knuckle',38,0)
    if(!pair)mark('tip',68,5)
    D('M4 -19Q20 -16 60 -22Q73 -22 72 -11Q77 -3 69 5Q59 27 21 22L4 20Q10 1 4 -19Z',skin(),8,ink)
    L('M71 -9L56 -6M66 3L56 5','#df8c76',3)
   },angle)
  })
  arms.push(()=>local(()=>{
   const close=pair?(side===lead?1-(act==='refuse'?0:release):act==='refuse'?0:take):
    act==='miss'?0:act==='drop'||act==='release'?1-ramp(t,.94,1.17):
    act==='catch'||act==='pickup'?ramp(t,1.07,1.32):1
   at(wx,wy,1,()=>{
    const curl=close*(1-scoop)
    if(stem&&curl>.01){
     // Wrap the fingers on the near side of a string or stem. The shaft
     // remains visible above the fingers and below the closed palm.
     at(59,-1,1,()=>{
      g.beginPath();g.rect(-38,-26,53*curl,55);g.clip()
      D('M-1 -17Q-25 -21 -31 -8Q-35 9 -21 10Q-24 19 -7 17Q9 17 12 -1',skin(),5,ink)
      L('M-22 9Q-18 3 -8 5M-25 -2L-12 -5','#dd8f75',3)
     })
    }
    const lift=spec.grasp==='pinch'?7*curl:0
    at(23,-12-lift*.51,1,()=>{
     D(scoop>.05?'M-15 0Q-13 -20 0 -22Q11 -23 10 -6Q8 10 -11 9':
       'M-9 3Q-12 '+(-22-lift)+' 0 '+(-22-lift)+'Q10 '+(-23-lift)+' 10 -6L9 0',skin(),6,ink)
    },(spec.grasp==='stem'?65:spec.grasp==='pinch'?49:30)*close-18)
   },angle)
   const sx=(-90-39*elbow)*(1-cup)+(wx-46)*cup
   const sy=(hy+25-20*elbow-78*dodge)*(1-cup)+(wy+36)*cup
   arm(true,sx,sy,()=>{
    if(!cup)return fist()
    const top=-25+9*cup,tip=60+8*cup
    D('M4 -24Q26 '+(top-5)+' 39 '+top+'Q'+[tip,top-6,tip,-1]+'Q'+[tip,26,40,30-5*cup]+'Q21 34 4 23Q10 1 4 -24Z',skin(),8,ink)
    L('M'+[tip-16,5]+'l11 -3M'+[tip-18,15]+'l10 -3','#dd9377',3)
    D('M15 -14Q'+[21,-34,33,-24-6*cup]+'Q'+[46,-16-8*cup,41,-10]+'Q33 0 23 -5',skin(),4,'#e29a7e')
   })
  }))
 }
 if(pair){person(1);person(-1)}
 else person(lead)
 const X=pair?x:x*lead
 if(showProp&&y>-148)E(X-gripX*flip*scale,-1,48*scale,8,'#281f3344')
 if(showProp)at(X,y,scale,()=>{
  g.scale(flip,1)
  g.translate(-gripX,-support)
  mark('prop',0,0)
  mark('propTop',0,-64)
  if(!pair)mark('propBottom',spec.grip[0],bottom)
  if(pair){
   // Edge names are in stage space. A left-facing drawing has the opposite
   // local x direction. The two palms retain their world-space sides.
   for(const d of [-1,1])mark(d===-1?'leftEdge':'rightEdge',spec.grip[0]+d*flip*separation/scale,support+height(-d)/scale)
   mark('focus',0,0)
  }else if(held)mark('fold',gripX,support)
  HDProps(g,A,flight?age:t,prop,0,{wind,held,handling:true,spin:bounce?lead*roll:undefined,quiet:item.quiet,
    elapsed:(age??t)-(item.propAt??0)})
 },bounce?0:lead*roll)
 arms.forEach(f=>f())
 if(item.accent==='spark'&&t>=hit&&t<=hit+.58){
  const size=sin((t-hit)*PI/.58)
  sparkle(X+54,y-85,size*16,'#fff8cc')
  sparkle(X-64,y-47,size*12,'#fff8cc')
 }
}
