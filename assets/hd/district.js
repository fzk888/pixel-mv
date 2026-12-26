// Buildings are drawn around an open playing area. The same shop can keep
// its subject while changing its materials, windows and time of day.
window.HDDistrict=function(A,s,t,paint){
 const {sin}=Math
 const {at,R,P,D,L,l,E,O,glow,grad,clip,star}=A
 const {side,ink,near,far,cream,rand,shade,evening,wind,wx}=paint
 const sea=s.style==='coast',paper=s.style==='album',neon=s.style==='y2k',snow=s.style==='winter'
 const left=side>0, x=left?104:856,dir=left?1:-1
 const trim=sea?'#347882':neon?'#55389d':paper?'#633547':'#34636a'
 const warm=sea?'#ef9272':neon?'#f58ab3':paper?'#c5673c':'#dd4e46'
 const gold=neon?'#85f5ff':paper?'#f6bd63':'#ffde94'
 const pale=sea?'#fff6de':paper?'#f9d19c':neon?'#ac98e3':cream
 const wall=shade(sea?'#f9e2ba':paper?'#be7047':neon?'#624891':'#de845e',
                  sea?'#75979a':paper?'#754452':neon?'#312355':'#985256')
 const glass=grad(-281,-16,shade('#85bac1','#354577'),evening('#d7ede3','#ffa968'),evening('#80b3aa','#f8c276'))
 function roofs(h){
  // Distant roof heights and shutters are stable when the sun or camera moves.
  for(let row=0;row<2;row++){
   let u=-60
   for(let i=0;u<980;i++){
    const k=row*215+i*6,w=40+rand(k)*49,y=h-34-(1-row)*38-rand(k+1)*52
    const face=row?near:far,roof=shade(sea?'#b77962':'#894959','#444461')
    R(u,y,w+1,h-y,face)
    R(u+w*.67,y,w*.33,h-y,ink+'20')
    if(paper||i%3){
     R(u+w*.61,y-23,7,20,face)
     P('M'+[u-3,y+1]+'l'+[w*.35,-16,w*.5,0,w*.15+5,16]+'Z',roof)
     l(u-2,y+1,u+w+2,y+1,pale+'7a',2)
    }else{
     R(u-2,y-4,w+4,5,pale)
     P('M'+[u+8,y-4]+'v-9h16v9Z',face)
    }
    for(let b=y+10;b<h-10;b+=18)for(let a=6;a<w-9;a+=14){
     const on=rand(k*5+a+Math.floor(b))<.13+wx.evening*.43
     R(u+a,b,7,10,on?'#ffe6a4':ink+'71',sea?3:0)
     if(!on&&sea)l(u+a-2,b,u+a-2,b+10,'#d8e0cd74',1.5)
    }
    u+=w
   }
  }
 }
 function windowBox(cx,y,w,h){
  at(cx,y,1,()=>{
   const r=w/2
   const path=neon?'M'+[-r,0]+'v-'+h+'h'+w+'v'+h+'Z':
     'M'+[-r,0]+'V'+(-h+r)+'a'+[r,r,0,0,1,w,0]+'V0Z'
   D(path,glass,9,trim);L(path,gold,2.5)
   clip(path,()=>{
    if(paper){
     P('M'+[-r,-h]+'q'+[w,20,6,h*.7]+'l'+[-6,h*.24]+'Z','#9e3e3d')
     P('M'+[r,-h]+'q'+[-w,20,-6,h*.7]+'l'+[6,h*.24]+'Z','#9e3e3d')
    }
    R(-2,-h,4,h,trim)
    R(-r,-h*.52,w,4,trim)
    P('M'+[-r+2,-h+4]+'h'+(w-5)+'l'+[-w+5,h*.73]+'Z','#fffce348')
   })
   R(-r-6,-3,w+12,8,pale,2,ink,2.4)
  })
 }
 function display(kind){
  R(-66,-126,132,123,trim,5,ink,3)
  R(-58,-117,116,99,shade('#527383','#412c48'),3,pale,2)
  E(0,-27,53,8,ink+'65')
  if(kind==='records'){
   for(let j=0;j<3;j++)at(-29+j*28,-64,.92,()=>{
    R(-22,-30,44,72,[warm,trim,gold][j],4,ink,2)
    O(0,-15,18,ink);O(0,-15,7,cream);O(0,-15,2,ink)
   },(j-1)*10)
  }else if(kind==='studio'){
   for(let j=0;j<2;j++)at(-22+j*44,-66,1,()=>{
    R(-21,-30,42,61,cream,2,trim,2)
    R(-17,-26,34,41,j?warm:near)
    O(7,-17,6,'#fff2b7')
    P('M-17 4l11 -14l9 11l8 -5l6 11v8h-34Z',trim)
   },(j-.5)*13)
  }else if(kind==='cafe'){
   at(-9,-54,1,()=>{
    O(29,-6,15,null,pale,7);R(-25,-19,53,42,pale,10,ink,3)
    E(1,-15,22,6,'#804943')
    for(let j=0;j<2;j++)L('M'+[-6+15*j,-26]+'q'+[sin(5*t)*6,-8,-1,-15]+'t3 -14','#fff5d9b8',3)
   })
  }else if(kind==='books'){
   for(let i=-4;i<=4;i++){
    const h=34+rand(i+370)*33
    R(i*11-5,-32-h,10,h,[trim,warm,gold,cream][(i+4)%4],1,ink,1.2)
    R(i*11-4,-42,8,2,ink+'ac')
   }
  }else if(kind==='florist'){
   for(let i=0;i<3;i++)A.pot(36*i-36,-29,i===1?.81:.55,[warm,gold,trim][i],i===1?cream:warm,i)
  }else{
   P('M-57 -115Q-51 -65 -17 -67Q-36 -55 -32 -25H-57Z M57 -115Q51 -65 17 -67Q36 -55 32 -25H57Z',warm)
   R(-2,-116,4,92,pale)
   R(-57,-83,114,3,pale)
   E(27,-35,19,8,ink+'55')
   A.pot(23,-27,.52,gold,warm,2)
  }
  R(-58,-23,116,5,trim)
  P('M-57 -115H-9L-57 -52Z M32 -115H55L-12 -24H-36Z','#ffeaba21')
 }
 function shop(){
  const kind=s.frontage||'home'
  at(x,363,1,()=>{
   R(-128,-316,256,317,wall,2,ink,4)
   for(let i=0;i<20;i++){
    const y=-310+i*15
    l(-126,y,126,y,ink+'35',1.5)
    if(paper||!sea&&!neon)
     for(let j=-3;j<3;j++)l(j*39+(i%2)*18,y,j*39+(i%2)*18,y+14,pale+'37',1.7)
   }
   for(let a of [-119,119])R(a-5,-311,10,309,pale,2,ink,2)
   R(-137,-326,274,18,trim,3,ink,4)
   R(-136,-326,272,5,snow?cream:gold,2)
   if(sea){
    for(let a of [-56,56]){
     for(let d of [-1,1]){
      R(a+41*d-11,-280,22,74,trim,3,ink,2)
      for(let j=0;j<7;j++)R(a+41*d-7,-272+8*j,14,3,'#79b9b2',1)
     }
     windowBox(a,-201,48,85)
    }
    R(-128,-187,256,10,pale,2,ink,3)
   }else{
    for(let a of [-70,0,70])windowBox(a,-208,48,86)
    R(-122,-193,244,11,trim,2,ink,2)
    for(let j=-5;j<=5;j++)R(j*21-3,-222,6,29,ink,2)
    R(-117,-224,234,5,gold,2,ink,1.8)
   }
   const door=-dir*77
   R(door-30,-141,60,140,trim,4,ink,4)
   R(door-21,-126,42,77,glass,4,pale,2)
   R(door-21,-39,42,29,null,2,pale,2)
   O(door+dir*19,-49,4,gold,ink,1.4)
   at(37*dir,-1,1,()=>display(kind))
   if(neon){
    R(-130,-173,260,33,ink,7,gold,3)
    for(let i=-8;i<=8;i++){
     const h=4+13*(.5+.5*sin(i*1.2-5*t))
     R(i*13-4,-156-h*.5,8,h,i%3?gold:'#fb84c1',2)
    }
    for(let a of [-107,107]){l(a,-306,a,-198,'#f186cd',5);glow(a,-270,31,'#fa5cce59')}
   }else{
    for(let i=0;i<10;i++){
     const x=-130+i*26, color=i%2?pale:paper?'#762e3d':sea?'#4c9d99':warm
     D('M'+[x+6,-167]+'h25l-4 38q-14 14 -26 0Z',color,2,ink)
    }
    if(snow)R(-131,-173,267,10,'#fffcee',4)
   }
   R(-132,-5,264,10,trim,2,ink,3)
   const mount=114*dir
   l(mount,-280,mount+dir*51,-280,ink,5)
   L('M'+[mount,-256]+'q'+[dir*27,0,dir*35,-24],ink,3)
   at(mount+dir*42,-277,1,()=>{
    l(0,0,0,24,ink,3)
    O(0,37,22,trim,gold,3)
    if(kind==='studio'||kind==='records'){
     O(0,37,13,ink,cream,2);O(0,37,6,warm)
    }else if(kind==='florist'||sea)A.flower(0,37,12,pale)
    else star(0,37,13,pale,ink,1,10)
   },wind*3.4)
  })
  if(!s.compact){
   if(sea||kind==='florist')A.pot(x+dir*89,382,1.06,trim,cream,sea?0:1)
   else if(paper||kind==='studio'){
    at(x+dir*99,383,1,()=>{
     l(-16,-56,-26,0,ink,5);l(17,-56,25,0,ink,5)
     R(-23,-63,46,57,trim,2,pale,5)
     O(0,-44,9,gold);l(-10,-24,11,-24,pale,2);l(-7,-17,7,-17,pale,2)
    },dir*4)
   }
  }
 }
 return {roofs,shop}
}
