// Draw in the two approved front portraits' native coordinates. The hair,
// jaw, neck, body and clip never change registration during a reaction.
window.HDFace=(()=>{
 const {ramp,unit,track}=HDMotion, {sin,PI}=Math
 // Lid, smile, jaw, brow angle, brow lift, blush, tilt, tears, asymmetry, width.
 const states={
  平静:[1,0,0,0,0,0,0,0,0,12],微笑:[1,1,0,0,1,0,0,0,0,16],
  大笑:[0,1,1,0,4,.4,3,0,0,21],害羞:[.83,.72,0,-.8,0,1,6,0,0,13],
  眨眼:[1,.78,.77,0,2,.5,-4,0,0,16],惊讶:[1.13,0,.62,0,5,0,-3,0,0,10],
  期待:[1,.8,.82,0,3,.3,-3,0,0,17],疑惑:[.78,-.15,.1,-.2,0,0,6,0,1,11],
  无语:[.51,0,0,0,-2,0,-2,0,0,11],赌气:[.65,-.25,0,.69,-3,.45,-6,0,0,9],
  生气:[.84,-.71,.85,1,-4,.25,3,0,0,20],慌张:[1.07,-.68,0,-1,2,.21,-4,0,0,15],
  失落:[.62,-.77,0,-.64,-2,0,3,0,0,14],忍泪:[1,-.43,0,-.88,1,.12,-2,.77,0,14],
  落泪:[.88,-.8,0,-.85,1,.12,3.5,1,0,12],痛哭:[0,-.86,.89,-1,2,.46,-3,1,0,20],
  含泪微笑:[0,1,0,-.5,1,.25,2,.86,0,15],安心:[0,.8,0,0,1,.15,3,0,0,13]
 }
 function sample(keys,t){
  // Reach the target on the marked beat. Hold the preceding pose until the lead-in.
  let a=keys[0]
  for(const b of keys.slice(1)){
   if(t<b[0])return [a,b,ramp(t,Math.max(a[0],b[0]-(b[2]??.23)),b[0])]
   a=b
  }
  return [a,a,0]
 }
 // Move the gaze before the neck. All channels are relative to the sung
 // syllable, so cutting to the other side never restarts a nod.
 function head(item,t,girl){
  if(!item.gesture)return {dip:0,turn:0,eye:0,lid:0}
  const [at,id]=item.gesture,k=t-at,sign=girl?-1:1
  if(id==='nod'){
   const dip=track(k,-.14,0,-.03,-.18,.16,1,.35,-.12,.52,.23,.73,0)
   return {dip,turn:0,eye:0,lid:.91*track(k,-.03,0,.11,1,.17,1,.32,0)}
  }
  if(id==='shake'){
   const turn=track(k,-.09,0,.1,-1,.31,.91,.52,-.66,.72,.21,.89,0)
   return {dip:.17*Math.abs(turn),turn,eye:turn*1.18,lid:0}
  }
  const stay=ramp(k,-.04,.32)*(1-ramp(k,1.17,1.61))
  if(id==='avert')return {dip:.37*stay,turn:-sign*.64*stay,eye:-sign*1.69*ramp(k,-.13,.08)*(1-ramp(k,1.14,1.4)),lid:0}
  return {dip:(id==='down'?1:-1)*stay,turn:0,eye:0,lid:id==='down'?stay*.17:0}
 }
 function read(item,t,girl){
  const [a,b,f]=sample(item.face,t)
  const blend=(x,y,p=f)=>x+(y-x)*p
  const from=states[a[1]],to=states[b[1]]
  const [,smile,jaw,brow,lift,flush,tilt,wet,ask,width]=from.map((v,i)=>blend(v,to[i]))
  // Lids close faster than a smile spreads. Avoid holding a sliver of iris
  // throughout a long emotional transition.
  const open=blend(from[0],to[0],!to[0]?ramp(f,.3,.8):!from[0]?ramp(f,.19,.73):f)
  const weight=name=>blend(+(a[1]===name),+(b[1]===name))
  const motion=head(item,t,girl)
  const look=Math.max(-1,Math.min(1,(item.gaze?track(t,...item.gaze.flat()):0)+motion.eye))
  const voice=item.mouth?track(t,...item.mouth.flat()):0
  const blinkAt=item.blinks??[girl?1.53:2.08]
  const blink=blinkAt.reduce((k,u)=>Math.max(k,track(t,u-.075,0,u,1,u+.033,1,u+.138,0)),motion.lid)
  return {smile,jaw,brow,lift,flush,tilt,wet,ask,width,open,weight,voice,blink,look,blend,...motion}
 }
 // Use one curve for the resting smile and both edges of the opening.
 // Keeping the corners on that curve also keeps the narrow vowels from folding over.
 function sing(A,m,side){
  const {L,P,E,clip}=A
  const {smile,jaw,width,weight,voice}=m

  const round=Math.max(weight('惊讶'),weight('疑惑')*.45)
  const talk=Math.max(jaw,voice*.83)
  const flow=ramp(talk,.22,.78)
  const joy=Math.max(0,smile), sad=Math.max(0,-smile)
  const h=(side?22:24)*flow*(1-.29*sad)
  const w=(width+voice*1.9)*(1-.19*sad-.10*round)
  const bend=smile*(6.7-4*flow)
  const anchor=-(bend*.5)+1.4-h*(.33*joy-.17*sad)
  const top=bend-h*(.25+.34*round+.35*sad)
  const bottom=top+h
  const taper=.61+.29*round
  const edge='#592124'
  // Cubic handles are paired. At zero opening the two edges coincide exactly.
  const x=w*taper,y=anchor+top/.75,Y=anchor+bottom/.75
  const curve='M'+[-w,anchor]+'C'+[-x,y,x,y,w,anchor]
  if(h<3.6){L(curve,edge,4.65);return}
  const low=x+(w-x)*flow*.85
  const shape=curve+'C'+[low,Y,-low,Y,-w,anchor]+'Z'
  P(shape,'#933440')
  clip(shape,()=>E(0,anchor+bottom,w*.90,h*.58,'#ff9590'))
  L(shape,edge,4.65-.9*flow)
 }
 // Keep the iris tucked under the upper lid with a rounded lower rim.
 function pupil(A,x,top,base,r,shine,stars=0){
  const {R,O,grad,sparkle}=A
  const h=base-top
  R(x-r,top-6,2*r,h+5.4,grad(top,base,'#150e12','#241014','#542821'),Math.min(7,r*.5),'#271116',1.6)
  if(shine>0){
   const a=Math.min(11,r*.80)*shine
   R(x+r*.43-a/2,top+4,a,a,'#fffdfb',2.5)
   O(x-r*.46,base-6,1.85*shine,'#ffc995')
   if(stars)sparkle(x-r*.24,base-11,stars*shine,'#ffdd80')
  }
 }
 function draw(g,A,item,t,girl,origin,mark){
  const {P,E,O,L,R,grad,glow,at,clip,sparkle,l}=A
  const {smile,jaw,brow,lift,flush,tilt,wet,ask,width,open,weight,voice,blink,look,blend,dip,turn}=read(item,t,girl)
  const bob=weight('大笑')*(1+sin(19*t))*2.9+weight('痛哭')*sin(24*t)*1.9
  const x=girl?202:208,y=girl?224:238
  const shake=weight('慌张')*sin(26*t)*1.9
  g.translate(shake+turn*4,-bob+2.5*sin(t*4+(girl?.7:0))+dip*14)
  g.rotate((tilt*.78+sin(t*3.6)*.7+turn*3.9+dip*(girl?-1.1:1.1))*PI/180)
  g.translate(-origin[0],-origin[1])
  g.drawImage(PixelHD.sprites[item.sprite],0,0)
  mark('focus',x,y)
  // Mask only the hand-traced interior of the face, including the two
  // separate forehead cutouts. Keep the fringe and both side locks intact.
  const inside=girl?'M112 203L132 178L153 162L166 163L168 174L174 189L184 181L188 186Q208 178 225 154L245 161L258 175L284 199L290 202L287 246L279 274L254 285L225 291H175L148 283L123 267L116 245Z':
   'M128 202L153 188L168 187L183 185L203 188L237 183L268 185L286 201L286 245L280 268L264 286L238 295H175L150 285L129 262Z'
  const skin=grad(y-59,y+65,girl?'#ffd2b9':'#ffd4bb','#ffdbc6',girl?'#ffdcc9':'#ffd2bb')
  clip(inside,()=>{
   // Match the original soft cheek lighting, feather the outer boundary.
   P(inside,skin)
   for(const dir of [-1,1]){
    const cx=x+dir*59,cy=y+(girl?41:35)
    glow(cx,cy,32+flush*7,'#ff625549')
    E(cx,cy,16,8.4,'#fa8a7687')
    if(flush>.01){g.save();g.globalAlpha*=flush
     glow(cx,cy,33,'#f9364baa')
     for(let j=-1;j<=1;j++)l(cx+3+8*j,cy-6,cx-4+8*j,cy+6,'#ed655c',2.5)
     g.restore()}
   }
  })
  const ink=girl?'#160e10':'#140c15'
  for(const d of [-1,1]){
   const cx=x+48*d
   const lid=open*(1-blink)*(d>0?1-weight('眨眼'):1)
   const h=girl?55:40
   const bottom=y+h*.5,top=bottom-h*lid-16*(1-lid),base=bottom-16*(1-lid)
   const arch=girl?12:4
   const bow=(girl?175:198)-lift+ask*d*5, slope=brow*8+ask*d*5
   clip(inside,()=>L('M'+[cx-17*d,bow+slope]+'Q'+[cx,bow-3-7*weight('惊讶'),cx+17*d,bow-slope+2],ink,8.6))
   const cy=top+4,spread=ramp(lid,.06,.61)
   const curve=blend(15*weight('痛哭')-17*Math.max(.15,smile,weight('眨眼')),girl?-15:-arch,spread)
   const lash='M'+[cx-22*d,cy]+'Q'+[cx+3*d,cy+curve,cx+22*d,cy+1+(girl?6:0)*spread]
   if(lid>.19){
    const h2=Math.max(cy,base-6)
    const path=lash+'L'+[cx+22*d,h2]+'Q'+[cx+21*d,base,cx+15*d,base]+'H'+(cx-15*d)+'Q'+[cx-22*d,base,cx-22*d,h2]+'Z'
    clip(path,()=>{
     P(path,grad(top,base,'#e4d7d2','#fffaf7','#fffdfa'))
     const iris=cx-d*(girl?3:2)+look*7
     if(girl)pupil(A,Math.max(cx-6,Math.min(cx+6,iris)),cy,base,15.6,ramp(lid,.25,.69))
     else{
     R(iris-15.7,y-h*.59+dip*8,31.4,h*1.12,grad(y-11,y+h*.52,'#170e11',girl?'#46201a':'#321216'),7,'#1d1016',2)
     R(iris-11,y-h*.55+dip*8,22,h*.68,'#0f080cb8',8)
     const glint=ramp(lid,.21,.71)
     if(glint>0){
      R(iris+4,top+7,11*glint,Math.min(11,h*lid*.28)*glint,'#fffcf9',2)
      O(iris-8,y+h*.26,2.2*glint,'#f5b791')
     }
     }
     const shine=weight('期待')
     if(shine)sparkle(iris,y+2,12*shine,'#ffdf61')
     if(wet>0&&spread>0){
      // Moisture follows the lower rim and never paints over the lash.
      g.save();g.globalAlpha*=wet*spread
      P('M'+[cx-21,base-6]+'q12 5 22 2t22 -1v8h-44Z','#86c5debc')
      E(cx+d*12,base-4,5.8,2.2,'#fffdfa');O(cx-d*9,base-6,2.1,'#e2faff')
      g.restore()
     }
    })
   }
   L(lash,ink,girl?8.7:8.1)
   if(girl){
    L('M'+[cx+d*21,cy+1+5*spread]+'q'+[d*7,2,d*10,-4],ink,5.5)
    L('M'+[cx+d*16,cy-2+2*spread]+'l'+[d*4,-6],ink,4.3)
   }
   if(wet>.01){
    const crying=weight('痛哭'),closed=weight('含泪微笑')
    const start=item.face.findLast(([at,name])=>at<=t&&(name==='痛哭'||name==='落泪'))
    const age=t-(start?.[0]??t)-(d<0?.17:0)
    const amount=(d>0?weight('落泪'):0)+crying
    const fall=ramp(age,.12,.94), drop=amount*(1-ramp(age,.71,1.03))
    // A loose bead stays on the cheek during a blink. A closed smile has
    // only a small glint at the outer corner, never a stream across the eye.
    const tip=cx+d*17
    const ty=bottom+2-4*crying-7*closed
    const gleam=(closed+crying)*(1-drop)*(1-ramp(lid,.02,.28))
    if(gleam>0)at(tip+d*3,ty,.94*gleam,()=>{
     E(0,0,5.2,3.2,'#b4e6ef','#8dafc2',1);O(-1,-1,1.9,'white')
    },d*19)
    if(drop>0)at(tip+d*1.7*sin(fall*PI),ty+2+fall*21,drop*(.67+.34*ramp(age,0,.22)),()=>{
     P('M0 -7C-2 -4 -6 0 -5 4C-4 10 5 9 5 3Q5 -1 0 -7Z',grad(-6,8,'#edfcffcf','#a2dcf0ed'),'#84acc2',1.1)
     E(-1.5,1.5,1.65,2.45,'white')
    },d*6)
   }
  }
  if(girl)at(x,y+47,1,()=>sing(A,{smile,jaw,width,weight,voice},false))
  else {
   const lip='#5e2123',w=width+voice*4,h=Math.max(voice*.82,jaw)*33
   const mid=y+40-.43*h
   const tremble=(weight('忍泪')+weight('慌张'))*(.39+.19*sin(24*t))
   at(x,mid,1,()=>{
    const line='M'+[-w,0]+'Q'+[-w*.5,smile*8-tremble*8,0,smile*7]+'Q'+[w*.5,smile*8-tremble*8,w,0]
    if(h<3)L(line,lip,4.5)
    else{
     const sad=Math.max(0,-smile),foot=h*(1-.21*sad),round=weight('惊讶')*.49
     const path='M'+[-w,round*h]+'Q'+[0,smile*7-sad*11-round*h,w,round*h]+'C'+[w+round*3,foot*(1.33-.48*sad-.36*round),-w-round*3,foot*(1.33-.48*sad-.36*round),-w,round*h]+'Z'
     P(path,'#9a3642')
     clip(path,()=>E(0,foot,1.14*w,foot*.62,'#fa8683'))
     L(path,lip,3.9)
    }
   })
  }
  const sweat=weight('无语')+weight('慌张')
  if(sweat)at(x+98,y-33+sin(t*6)*4,sweat,()=>{
   P('M0 -19Q-19 9 0 11Q17 10 0 -19Z','#b2e7f7',ink,3);O(-2,3,3,'white')
  })
 }
 // Native landmarks, independent of facing, shot size and stride phase.
 // [x,lower lid,half width,height,angle,brow centre] × 2, lip and skin mask.
 const profiles={
  wave:[
   [[244,299,22,43,-12,234],[336,282,16,41,-5,213],[302,313,-6,33,20],
    'M202 246L224 232L260 217L275 210L301 212L323 193L355 203L364 274L346 285L302 300L278 301L218 304Z'],
   [[189,295,18,47,-4,226],[286,283,22,48,-4,214],[242,318,-7,32,22],
    'M155 260L169 228L195 214L205 239L221 232L254 199L261 186Q283 217 321 239L321 287L253 293L205 302L164 300Z']
  ],
  message:[
   [[253,319,22,41,-7,253],[346,308,17,41,-7,240],[304,332,-6],
    'M209 262L240 248L280 236L312 225L356 218L373 240L367 302L332 316L275 320H228Z'],
   [[189,313,20,48,-6,232],[282,307,22,48,-3,226],[240,331,-5],
    'M158 265L171 233L193 219L202 249L223 247L259 213L278 211L320 244L317 301L286 310L205 316L170 314Z']
  ],
  reach:[
   [[260,333,22,44,-15,266],[350,311,14,44,-12,246],[321,347,-12,24,17],
    'M216 284L232 266L269 245L299 240L322 227L358 233L369 309L353 315L286 333L240 340Z'],
   [[175,291,18,47,6,222],[269,303,22,48,8,233],[211,327,11,25,20],
    'M150 242L164 217L194 206L204 236L220 231L251 207L280 208L316 258L296 309L246 305L177 294L150 292Z']
  ],
  catch:[
   [[263,288,22,44,-8,221],[348,275,14,43,-5,208],[316,305,-7],
    'M224 225L241 218L283 204L285 213L302 203L321 183L347 191L365 200L366 275L329 286L302 295L227 295Z'],
   [[192,277,18,50,1,199],[282,277,23,51,2,198],[234,297,-1],
    'M169 225L182 200L198 188L205 190L210 214L246 200L264 185L290 192L326 227L322 277L306 282H175Z']
  ],
  stride:[
   [[274,321,22,44,-8,255],[358,308,14,43,-5,242],[326,337,-6],
    'M235 260L257 250L293 238L303 240L326 223L368 224L376 248L376 308L339 316L312 325H243Z'],
   [[161,321,18,49,1,245],[251,323,23,51,2,246],[202,342,-1],
    'M140 266L150 246L171 230L176 239L182 263L209 251L238 227L269 237L296 268L290 321L280 326H146Z']
  ],
  sprint:[
   [[322,349,22,43,2,287],[397,348,10,42,6,288],[366,371,-1],
    'M283 290L309 277L338 274L353 277L384 262L416 273L417 289L415 313L411 323L405 351H297Z'],
   [[120,369,12,48,-7,298],[197,365,22,51,-4,292],[156,388,-6],
    'M94 311L100 285L122 290L127 311L160 293L201 278L241 307L240 365L179 372L105 373Z']
  ]
 }
 const cheeks={
   reach:['M150 242L164 217L196 206Q198 222 204 236L220 231L250 208Q257 211 271 198Q292 229 316 254L303 308Q286 336 251 345Q185 354 151 313L147 298Z',[[161,303],[271,317]],.14,347],
   wave:['M155 260L169 228L195 214Q199 233 205 239L221 232L254 199L273 196L299 219L321 239L321 289Q311 325 261 339Q206 348 170 320L162 301L160 284Z',[[185,308],[297,296]],-.1,344],
   catch:['M169 225L182 200L198 188L205 190L210 214L246 200L264 185L290 192L326 227L323 276Q310 310 269 318Q206 327 174 296L172 281Z',[[185,290],[292,290]],0,324],
   sprint:['M94 311L100 285L122 290L127 311L160 293L201 278L241 307L240 365Q218 410 155 409Q116 407 106 379Z',[[116,382],[208,376]],-.08,405]
  }
 function profile(g,A,kind,girl,item,t,mark){
  const [left,right,lip,mask]=profiles[kind][+girl]
  const {smile,jaw,brow,lift,flush,wet,ask,width,open,weight,voice,blink,look,dip}=read(item,t,girl)
  const {P,L,E,O,R,grad,at,clip,glow}=A, ink='#170d15'
  const skin=grad(left[5]-12,left[1]+24,'#ffd2b9',girl?'#ffdac3':'#ffd8bf',girl?'#ffdac5':'#ffd4bd')
  const cheek=girl&&cheeks[kind]
  if(cheek){
   // One continuous skin tint under both eyes and mouth, down to the jaw.
   const [shape,spots,angle,low]=cheek
   const tone=grad(left[5]-14,low,'#ffd1ba','#ffdac5','#ffd7c1')
   P(shape,tone,tone,.9)
   for(const [cx,cy] of spots){
    glow(cx,cy,21,'#ff927d47')
    E(cx,cy,kind==='sprint'&&cx<140?11:15,8,'#fd8d7e95',null,0,angle)
   }
  }else if(girl){
   const paint=grad(left[5]-8,left[1]+9,'#ffd2bc','#ffdbc5','#ffdbc6')
   P(mask,paint,paint,1)
  }else P(mask,skin,skin,1)
  mark?.('focus',(left[0]+right[0])/2,left[1]-24)
  for(const d of [-1,1]){
   const [x,base,w,h,angle,by]=d===-1?left:right
   const lid=open*(1-blink)*(d===1?1-weight('眨眼'):1)
   const a=brow*7+ask*d*4+(girl?0:1.2*d),up=by-lift+ask*d*4
   clip(cheek?cheek[0]:mask,()=>L('M'+[x-w*.7*d,up+a]+'Q'+[x,up-(girl?5:2)-4*weight('惊讶'),x+w*.7*d,up-a+1],ink,girl?8:9))
   at(x,base,1,()=>{
    const spread=ramp(lid,.06,.65),bottom=-16*(1-lid),top=bottom-4-(h-5)*lid
    const arch=(girl?-15:-3)*spread+(16*weight('痛哭')-17*Math.max(.11,smile,weight('眨眼')))*(1-spread)
    const lash='M'+[-d*w,top]+'Q'+[0,top+arch,d*w,top+(girl?6:0)*spread]
    if(lid>.16){
     const eye=lash+'L'+[d*w,bottom-6]+'Q'+[d*w,bottom,d*(w-7),bottom]+'H'+(-d*(w-6))+'Q'+[-d*w,bottom,-d*w,bottom-6]+'Z'
     clip(eye,()=>{
      P(eye,grad(top,bottom,'#e7d9d7','#fffdfb','#fffdfb'))
      if(girl){
       const r=Math.min(15.25,w*.70)
       const iris=Math.min(w-r-1,Math.max(-w+r+.6,-w*.08+look*w*.23))
       pupil(A,iris,top,bottom,r,ramp(lid,.29,.69),item.starlit?4.1+2.9*Math.cos(t*8+d):0)
      }else{
      const iris=Math.min(6,w/4)+look*w*.22
      const r=Math.min(w*.82,15.5)
      R(iris-r,-h*1.13+dip*7,2*r,h*1.15,grad(-36,0,'#140c14','#33181a'),5,ink,2)
      const shine=ramp(lid,.26,.69)
      if(shine){
       R(iris+r*.23,top+5,Math.min(10,w*.52)*shine,10*shine,'#fffefb',2)
       O(iris-r*.46,bottom-7,1.8*shine,'#f3ad85')
       if(item.starlit){
        const sz=(4.1+2.9*Math.cos(t*8+d))*shine
        A.sparkle(iris-r*.31,bottom-10,sz,'#ffdd80')
       }
      }
      }
      if(wet>.02){
       g.globalAlpha*=wet*spread
       E(0,bottom,w+1,5,'#9fd9ea')
       E(d*w*.55,bottom-5,4,2,'white')
      }
     })
    }
    L(lash,ink,girl?9.3:8)
    if(girl)L('M'+[d*w,top+4*spread]+'l'+[d*6,-5]+'M'+[d*(w-4),top+spread-2]+'l'+[d*3,-5],ink,5)
    if(flush){g.save();g.globalAlpha*=flush*(girl?.6:1);glow(d*5,12,20+6*flush,'#ff5349b8');g.restore()}
    const crying=weight('痛哭')
    const tears=item.face.findLast(([u,state])=>u<=t&&(state==='痛哭'||state==='落泪'))
    const age=t-(tears?.[0]??t)-(d>0?.12:0),fall=ramp(age,.12,.79)
    const amount=(crying+(d===(girl?1:-1)?weight('落泪'):0))*(1-ramp(age,.7,.95))
    const glint=(1-spread)*(weight('含泪微笑')+crying)*(1-amount)
    if(glint)at(d*w*.78,bottom+.8,glint,()=>{E(0,0,4.8,3.2,'#a9dcea','#779cbc',1);O(-1,-1,1.55,'white')})
    if(amount)at(d*w*.68,2+fall*21-7*crying,amount,()=>{
     P('M0 -6Q-10 8 0 8Q9 8 0 -6','#b6e7f3','#7db6cd',1.4);O(-1,2,1.8,'#fff')
    })
   },angle)
  }
  at(lip[0],lip[1],1,()=>{
   const radius=lip[3]??27,patch=g.createRadialGradient(0,0,radius*.77,0,0,radius)
   patch.addColorStop(0,girl?'#ffdac5':'#ffd4bd');patch.addColorStop(1,'#ffd6bf00')
   if(girl&&!cheek){
    const ry=16
    g.save();g.scale(1,ry/radius)
    const blend=g.createRadialGradient(0,0,0,0,0,radius)
    blend.addColorStop(0,'#ffdcc8');blend.addColorStop(.82,'#ffdbc6');blend.addColorStop(1,'#ffdac500')
    E(0,0,radius,radius,blend);g.restore()
   }else if(!girl)E(0,0,radius,lip[4]??16,patch)
   if(girl){
    at(0,kind==='reach'?-5:kind==='wave'?-2:0,1,()=>sing(A,{smile,jaw,width,weight,voice},true),kind==='reach'?-4:0)
    return
   }
   const w=width+voice*4,h=Math.max(voice*.8,jaw)*22,edge='#672225'
   const q=smile*11+weight('忍泪')*sin(t*21)*2
   const shake=weight('慌张')*(2+sin(21*t))
   const line='M'+[-w,-h*.43]+'Q'+[-w*.5,q*.5-shake-h*.45,0,q*.5+shake*.66-h*.45]+'Q'+[w*.5,q*.5-shake-h*.45,w,-h*.43]
   if(h<3)L(line,edge,5.3)
   else{
    const down=Math.max(0,-smile),round=weight('惊讶')*.46
    const edgeY=h*(-.43+down*.38+round)
    const path='M'+[-w,edgeY]+'Q'+[0,q-h*(.46+.48*down+round),w,edgeY]+
     'C'+[w*(1.02+round*.5),h*(1-.38*down),-w*(1.02+round*.5),h*(1-.38*down),-w,edgeY]+'Z'
    P(path,'#9b3941')
    clip(path,()=>E(0,h*(.72-.24*down),w*.88,h*.39,'#ff9289'))
    L(path,edge,4)
   }
  },lip[2])
 }
 return {draw,states,read,profile,head}
})()
