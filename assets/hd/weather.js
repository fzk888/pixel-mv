// Seekable weather, in absolute song seconds. A second event starts from
// whatever was visible on that frame, even if the first is still building.
window.HDWeather=(()=>{
 const {sin,cos,PI}=Math,{ramp}=HDMotion
 function sunX(s,side){
  const offset=s.place==='street'||s.place==='garden'?328:203
  return side>0?offset:960-offset
 }
 function tint(a,b,k){
  if(k<=0)return a
  if(k>=1)return b
  return '#'+a.slice(1).replace(/../g,(c,i)=>{
   const n=parseInt(c,16),m=parseInt(b.slice(i+1,i+3),16)
   return Math.round(n+(m-n)*k).toString(16).padStart(2,'0')
  })
 }
 function sample(s,t,age){
  const climate=s.climate||{start:s.weather,changes:[]}
  function amount(name){
   let n=+(climate.start===name)
   if(!s.climate&&name==='cloud')n*=ramp(age-(s.accent??0),0,.6)
   for(const [at,state] of climate.changes){
    if(t<=at)break
    const w=ramp(t,at,at+(state==='cloud'?.96:state===''?.91:.65))
    n+=(+(name===state)-n)*w
   }
   return n
  }
  const rain=amount('rain'),snow=amount('snow'),leaves=amount('leaves')
  const cover=Math.min(1,amount('cloud')+rain)
  const gust=s.impulse!=null?sin(PI*ramp(t-s.impulse,0,1.23)):0
  const wind=(s.wind??1)*(1+gust*.83+rain*.35)
  const phase={day:0,dusk:1,night:2}
  let level=phase[s.lighting?.start??s.light]??0
  for(const [at,state] of s.lighting?.changes||[]){
   if(t<=at)break
   level+=(phase[state]-level)*ramp(t,at,at+1.6)
  }
  return {rain,snow,leaves,cover,gust,wind,night:Math.max(0,level-1),evening:Math.min(1,level)}
 }
 function paint(g,A,t,s,rand,life,wx,side){
  const {D,P,L,E,l,O,R,at,grad,glow}=A
  const {rain,cover,wind,gust}=wx,night=wx.night>.5
  const source=sunX(s,side)
  function opacity(f,draw){
   if(f<.001)return
   g.save();g.globalAlpha*=Math.min(1,f);draw();g.restore()
  }
  function glass(x,y,w,h){
   opacity(rain,()=>A.clip('M'+[x,y]+'h'+w+'v'+h+'h'+(-w)+'Z',()=>{
    for(let j=0;j<49;j++){
     const u=(t*(.11+rand(980+j)*.42)+rand(592+j)*3)%1
     const px=x+rand(410+j)*w+3*sin(8*u+j),py=y-2+(h+12)*u
     const k=.4+rand(j+401)*.9
     at(px,py,k,()=>{
      l(0,0,2,-15-33*rand(205+j),'#e7ffff40',1.8)
      E(0,0,2.5,4.2,'#d7f8ff94','#5a789d75',1)
      O(-.8,-1,1.1,'#fff')
     })
    }
   }))
  }
  function pavement(){
   opacity(rain,()=>{
    R(0,367,960,181,grad(367,540,'#15244c64','#497b986d','#22254f54'))
    for(let j=0;j<6;j++){
     const x=j*181+44+rand(j+839)*61
     for(let i=0;i<12;i++){
      const dx=4*sin(4*t+j+i),width=5+rand(800+j*90+i)*43
      R(x+dx-width/2,384+i*12,width,3.6,night||s.style==='y2k'?(j%2?'#ffce8185':'#81f4ff6a'):'#d4efff63',2)
     }
    }
   })
   opacity(life.includes('ripples')?1:rain,()=>{
    for(let i=0;i<37;i++){
     const x=rand(i+68)*940+10,y=384+rand(i+80)*149
     const age=(rand(i+920)+t*(.9+rand(i+670)))%1
     const r=3+age*(14+15*rand(i+48))
     opacity(1-age,()=>{
      E(x,y,r,2+age*3,null,'#e5f9ffb8',1.4)
      if(age<.28){
       for(const d of [-1,1])O(x+d*age*32,y-8*sin(age/.28*PI),1.5,'#ccedff')
      }
     })
    }
   })
  }
  function distant(){
   if(life.includes('birds'))opacity(1-cover*.8,()=>{
    for(let j=0;j<7;j++){
     const unit=(t*48+rand(16+j)*300+1000-j*54)%1290
     const x=wind>=0?unit-170:1130-unit
     const y=61+rand(38+j)*88+10*sin(t+j)-gust*(13+j*4)
     const wing=-7+sin(t*(5+rand(36+j))+j)*11
     at(x,y,.55+rand(612+j)*.88,()=>{
      P('M-17 '+wing+'Q-10 '+(wing-4)+' 0 -2Q10 '+(wing-4)+' 17 '+wing+
        'Q4 0 0 4Q-4 0 -17 '+wing+'Z',night?'#f7d897':'#314666')
     },7*sin(t*2+j))
    }
   })
  }
  function ambient(){
   if(life.includes('shafts'))opacity((1-cover)*(1-.88*wx.night),()=>{
    for(let j=0;j<5;j++){
     const x=source+39*(j-2)+sin(t*.51+j)*9
     const spread=(j-2)*36+side*(179+sin(t*.57)*13)
     const w=[16,37,65,11,26][j]
     P('M'+[x,-15]+'h'+w+'l'+[spread+27,502]+'h'+(-w-48)+'Z',
       grad(-16,481,'#ffedb600','#fffbd13d','#fff2b200'))
    }
   })
   if(life.includes('dust')){
    for(let j=0;j<32;j++){
     const x=127+rand(635+j)*701+sin(t*.8+j)*19+wind*21*sin(t*.42+j)
     const y=358-(rand(534+j)*340+t*9)%340
     const r=1.26+.65*sin(t*2.54+j*5)
     glow(x,y,4*r,'#ffec9678');O(x,y,r,'#ffefc8c7')
    }
   }
  }
  return {glass,pavement,distant,ambient,opacity}
 }
 return {sample,paint,tint,sunX}
})()
