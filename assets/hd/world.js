// A stage is built from individual brushes. Re-entering a place keeps its seed,
// while its framing, light, action and visible side may change independently.
window.HDWorld = function({g,art:A,shot,time:t,age,u,beat,bands,portrait},front) {
  const s=shot.hd.stage, {style,place,light,weather,feature,seed=0}=s;
  const {P,D,L,l,R,E,O,at,grad,glow,star,sparkle}=A;
  const {sin,cos,PI}=Math, {unit,ramp}=HDMotion;
  const wx=HDWeather.sample(s,t,age),{tint}=HDWeather;
  const shade=(a,b)=>tint(a,b,wx.night),evening=(a,b)=>tint(a,b,wx.evening);
  const night=wx.night>.5, dusk=s.autumn??(light==='dusk'), neon=style==='y2k';
  const winter=style==='winter', sea=style==='coast', paper=style==='album';
  const cool=winter||sea, side=s.side??(shot.focus>.5?1:shot.focus<.5?-1:seed%2?1:-1);
  const rand=i=>((Math.sin(i*127.1+seed*.0471)*43758.5453)%1+1)%1;
  const k=age-(s.accent??0);
  const ink=neon?'#241944':shade(paper?'#5d3436':'#463349','#203354');
  const cream='#fff6dc', apricot='#ffbd57', coral=sea?'#d96659':'#f55658', teal=neon?'#53edec':'#276e70';
  const midnight=neon?['#211747','#6848a8','#ffa2b2','#474181','#161c4c']:
    sea?['#163550','#356673','#89a992','#306373','#214953']:
    paper?['#322840','#844454','#e79862','#6c4149','#492e3c']:
    winter?['#101d42','#344c87','#c17591','#4c6087','#243859']:
           ['#152342','#345683','#de8c84','#415377','#292e56'];
  const sunset=neon?['#733f98','#f67cac','#ffdb82','#ab5b9c','#5c377e']:
    sea?['#588fa8','#aac3ba','#ffdca6','#809f9d','#567c80']:
    paper?['#954f53','#ea9259','#ffdd93','#c5784c','#97514b']:
    winter?['#4a6597','#bdabc8','#ffd49e','#818db3','#525f8c']:
                     ['#784c84','#ee8579','#ffde94','#c66753','#804761'];
  const noon=neon?['#6198e5','#9be8fa','#ffdbcf','#9884c2','#655997']:
    winter?['#568dc5','#a9dcfa','#fff6da','#96b4d7','#627ea9']:
    sea?['#71a8c0','#bad9d3','#fff1c1','#8ab7a8','#477e7f']:
    paper?['#e08a5e','#ffbe7d','#ffedbe','#d89056','#804350']:
          ['#5397b4','#ffce8e','#ffeab3','#e89858','#ad5750'];
  const [top,middle,bottom,far,near]=noon.map((c,i)=>shade(evening(c,sunset[i]),midnight[i]));
  const glowPower=neon?1:wx.evening, glowing=glowPower>.5;
  const life=s.life??({street:['walkers'],city:['traffic'],garden:night?['fireflies']:['petals'],shore:['tide']}[place]||[]);
  const atmosphere=HDWeather.paint(g,A,t,s,rand,life,wx,side)
  const wind=wx.wind*(sin(t*2.4+seed%11)+.4*sin(t*4.8))+wx.gust*wx.wind;
  const district=HDDistrict(A,s,t,{side,ink,near,far,cream,rand,shade,evening,wind,wx});
  function activity(){
    // Midground actors move in world time. Foreground details stay outside
    // the reading area. Set life:[] to keep an empty street or a quiet shore.
    if(life.includes('traffic')){
      R(0,307,960,48,ink+'ae');
      for(let i=0;i<20;i++)R(i*50,331,22,2,'#ffeda878');
      if(shot.hd.follow!=='prop')for(let j=0;j<4;j++){
        const dir=j%2?-1:1, x=((t*(92+8*j)+j*339+seed%669)%1230)-131;
        at(dir>0?x:960-x,j%2?346:323,j%2?.67:.51,()=>{
          g.scale(dir,1);
          E(0,0,68,6,'#17142e55');
          atmosphere.opacity(glowPower,()=>P('M51 -18L157 -13L165 4H46Z','#ffe19d46'));
          D('M-58 -7V-28L-39 -34L-24 -52H15L36 -32L59 -26V-7Z',[coral,teal,apricot,cream][j],3,ink);
          P('M-29 -32L-19 -47H10L25 -32Z',night?'#769bc6':'#bbe1e6',ink,2);
          l(-4,-48,-4,-33,ink,3);
          for(const d of [-1,1]){
            O(d*33,-9,11,ink);O(d*33,-9,5,cream);O(d*53,-18,5,d>0?cream:coral);
            atmosphere.opacity(glowPower,()=>glow(d*53,-18,17,d>0?'#fff481be':'#ff5458bd'))
          }
        })
      }
    }
    if(life.includes('walkers')&&shot.hd.follow!=='prop')for(let j=0;j<5;j++){
      const dir=j%2?-1:1,x=(t*(23+3*j)+rand(75+j)*1017)%1040-40;
      at(dir>0?x:960-x,356+4*j,.63+j*.045,()=>{
        const step=sin(t*7+j);
        E(0,0,16,2,ink+'54');
        for(const d of [-1,1])l(0,-20,d*8*step,-3,ink,5);
        at(0,-2*Math.abs(step),1,()=>{
          R(-9,-38,19,23,[teal,coral,apricot,near,ink][j],6,ink,2);
          O(0,-45,10,cream,ink,2);
          P('M-11 -43Q-12 -61 5 -55Q11 -53 11 -46L-4 -47L-7 -40Z',ink);
          l(0,-33,-8*step,-23,cream,4);
          if(wx.rain>.05)at(-dir*7,-59,.32*ramp(wx.rain,.05,.71),()=>HDProps(g,A,t,'umbrella'),-10);
        })
      })
    }
    if(life.includes('bunting')){
      L('M-12 17Q480 145 972 17',ink,2);
      for(let i=0;i<22;i++){
        const x=i*46,y=17+64*(1-((x-480)/492)**2);
        at(x,y,1,()=>P('M-14 0H14L0 25Z',[cream,teal,coral,apricot][i%4],ink,1.4),wind*9+sin(t*5+i)*7+14-1.25*i)
      }
    }
    if(life.includes('petals')||life.includes('fireflies')){
      const lit=life.includes('fireflies');
      for(let i=0;i<38;i++){
        const x=((rand(i+118)*1040+t*(lit?8:49)+1090+25*sin(i+t))%1040)-40;
        const y=lit?224+rand(i+174)*160+16*cos(i+t*1.7):(rand(i+173)*460+t*29)%460-24;
        if(lit){glow(x,y,12+6*sin(i+t*5),'#ffdd6bd6');O(x,y,1.7,cream)}
        else at(x,y,.4+rand(i+200)*.55,()=>P('M0 0Q-11 -6 -3 -11Q5 -8 0 0','#ffcec4'),t*120+i*39)
      }
    }
  }
  function lightSource(x,y,scale,moon){
    const radius=scale*(moon?36:49);
    glow(x,y,radius*2.6,moon?'#ffde9785':'#fff2998b');
    O(x,y,radius,moon?'#fff1c3':'#fff6bf');
    if(moon){
      for(let j=0;j<7;j++)O(x+cos(j*2)*radius*.6,y+sin(j*2)*radius*.7,1+rand(j)*radius*.14,'#f1c5825c');
    }else{
      for(let j=0;j<4;j++)R(x-radius,y+radius*.2+j*7,radius*2,1+j,'#f59b7077');
    }
  }
  function sky(){
    A.sky(top,middle,bottom,330);
    atmosphere.opacity(wx.night,()=>{
      // Star visibility must not consume the random stream that lays out houses.
      for(let j=0;j<96;j++)sparkle(2+rand(j+860)*956,5+rand(j+990)*238,
                                 (1.6+rand(j+1110)*3.4)*(.7+.52*sin(3*t+j*29)));
      for(let i=0;i<5;i++){
        const x=(900+rand(i+180)*960-t*12)%960;
        sparkle(x,32+rand(i+28)*135,4+3*sin(t*3+i),cream);
      }
    });
    if(feature==='aurora'){
      for(let x=-3;x<960;x+=4){
        const y=116+47*sin(x*.011+t)+22*sin(x*.024-t*.7);
        R(x,y-128,5,182,grad(y-128,y+54,'#4a89ff00','#32f9db8d','#b3ffcd7c','#69ffe800'));
      }
    }
    const y=93+rand(6)*51, x=HDWeather.sunX(s,side), z=place==='sky'?1.6:1.04;
    atmosphere.opacity((1-wx.cover)*(1-wx.night),()=>lightSource(x,y+wx.night*204,z,false));
    atmosphere.opacity((1-wx.cover)*wx.night,()=>lightSource(x,y+(1-wx.night)*204,z,true));
    for(let j=0;j<5;j++){
      const x=((rand(4+j)*1300+t*(j+3))%1300)-170;
      A.wisps(x,70+rand(j+23)*128,.4+rand(j+70)*.64,shade('#fffbe2b8','#98a5ed25'),shade('#fffbe256','#635b9535'));
    }
    atmosphere.distant();
    if(wx.cover){
      const progress=wx.cover;
      R(0,0,960,540,'rgba(24,35,68,'+.38*progress+')');
      for(let i=0;i<8;i++){
        const x=(i*158+30+t*9)%1240-113;
        atmosphere.opacity(progress,()=>A.wisps(x,-68+progress*(152+22*sin(i+1)),1.24+rand(i)*.72,'#4a567c','#313854'));
      }
    }
  }
  function city(horizon){
    for(let j=0;j<2;j++)for(let i=0;i<24;i++){
      const index=i+50*j, x=i*43-18+j*12, h=42+rand(index+112)*93+(1-j)*39;
      const w=31+23*rand(index+127), y=horizon-h;
      const wall=(j?near:far);
      R(x,y,w,h,wall);R(x+w*.74,y,w*.26,h,ink+'45');
      if(i%3===0){R(x+w*.1,y-8,w*.53,9,wall);l(x+w*.3,y-7,x+w*.3,y-21,wall,2)}
      for(let a=5;a<w-5;a+=10)for(let b=8;b<h-10;b+=14){
        const lit=rand(index*43+b*6+a)>.86-.26*wx.evening-.05*wx.night+.06*sin(t*.57+index*3+b)-.08*wx.cover;
        R(x+a,y+b,5,7,lit?(neon?['#ef9bfa','#67f3ff','#ffe579'][i%3]:'#ffe89c'):ink+'6e',.7);
      }
    }
  }
  function mountain(){
    for(let i=-1;i<10;i++){
      const x=i*136,y=110+rand(90+i)*96;
      P('M'+[x-193,344]+'L'+[x,y,x+198,344]+'Z',far);
      P('M'+[x,y,x+198,344,x+29,344,x-15,y+48]+'Z',near);
      P('M'+[x,y]+'l-49 61 31-12 10 9 11-16 18 21 5-8 24 8Z',night?'#b2c9ec':'#fffbec');
    }
  }
  function horizon(){
    if(winter)mountain();
    else if(neon||place==='city'||(!sea&&!paper&&(place==='street'||place==='room')))city(306);
    else A.hills(221,50,far,seed%7);
    A.hills(277,35,near,seed%13);
    if((sea||paper)&&!['sky','city'].includes(place))district.roofs(place==='street'?319:282);
    else if(!neon && place!=='sky' && place!=='city' && place!=='room')A.microHouses(-15,296,.69,36,night,shade);
    if(life.includes('haze')){
      const color=shade(evening('#dfefe8','#ffcc9b'),'#5775a3');
      R(0,71,960,277,grad(71,348,color+'00',color+'21',color+'64',color+'26'));
    }
  }
  function water(y){
    R(0,y,960,385-y,grad(y,385,shade(sea?'#418d95':'#6596af','#172b56'),shade(sea?'#90c6b5':'#faad80','#5a6297')));
    if(life.includes('reflection'))PixelStage.reflect(g,{line:y,height:367-y,opacity:.33,ripple:5},t);
    if(life.includes('tide')){
      for(let j=0;j<3;j++){
        const crest=316+j*17;
        for(let x=-8;x<969;x+=7){
          const dy=4*sin(.033*x+t*2+j)+2*cos(.07*x-t*3+j);
          R(x,crest+dy,8,2+sin(.12*x+t*3),cream+'8a')
        }
      }
    }
    A.ripple(y,376-y,[cream+'76','#fff5bd94',near+'77'],137);
    for(let j=0;j<28;j++)R((side>0?203:746)+rand(j)*72-36+sin(2*t+j)*10,y+rand(j+57)*(373-y),6+rand(j+103)*45,1+j%3,glowing?'#ffcc699e':'#fffada9e',1);
    if(sea||feature==='sea'){
      A.sail((1130+t*14+rand(77)*900)%1200-120,y+39+sin(t)*2,.78,coral);
      for(let i=0;i<3;i++)A.gull((t*31+831+i*101)%1090-50,62+34*i+12*cos(3*t+i),.7+.17*i,12-i*9);
    }
  }
  function ground(y){
    const snow=winter, grass=place==='garden'||place==='sky';
    R(0,y,960,540-y,snow?grad(y,540,'#b7d2ed','#f1fcff','#b6cfeb'):
      grass?grad(y,540,sea?'#8abd9b':'#80a463','#ddc06d'):
      sea?grad(y,540,shade('#e3c7a4','#577478'),shade('#ad8976','#274355')):
      paper?grad(y,540,shade('#e8ad6c','#795141'),shade('#a2563d','#552f3f')):
      neon?grad(y,540,'#61529a','#292049'):
      grad(y,540,tint('#ffdf9e','#6c5779',glowPower),tint('#c78461','#372848',glowPower)));
    if(snow||grass){
      for(let i=0;i<75;i++){
        const x=rand(20+i)*960,yy=y+rand(i+100)*(540-y);
        E(x,yy,1+rand(i)*21,1.6,snow?(i%3?'#398bac22':'#ffffffad'):'#fffad73b');
      }
      if(snow)P('M0 362Q140 331 313 367Q446 395 640 356Q829 332 960 367V399H0Z','#eaf6ff');
    }else{
      for(let i=-5;i<=5;i++)l(480+112*i,y,480+215*i,540,ink+'49',1.7);
      for(let h of [14,38,78,138])l(0,y+h,960,y+h,ink+'55',1.9);
    }
  }
  function tree(x,y,scl){
    if(winter){A.conifer(x,y,248*scl,!!s.festival);return}
    const crown=[shade('#41826b','#134958'),shade('#66a462','#205962'),shade('#9eb755','#286971')];
    const leaves=[shade('#c3d960','#36757c'),shade('#7fbc72','#337782'),shade('#367564','#173951')];
    at(x,y,scl,()=>{
      L('M-3 0Q15 -105 -2 -172M2 -57Q-5 -84 -57 -111M0 -99L55 -160','#573746',23);
      L('M-6 0Q7 -105 -9 -164M-7 -65L-50 -107','#95604d',8);
      for(const [a,b,r] of [[-59,-128,.78],[73,-160,.75],[0,-213,.99]]){
        const sway=wind*r*3+sin(t*4+b);
        if(!sea && (weather==='leaves'||dusk||paper))A.autumnCrown(a+sway,b,r);
        else for(let j=0;j<39;j++){
          const tt=j*2.19,rad=12*Math.sqrt(j)*r;
          O(a+cos(tt)*rad+sway,b+sin(tt)*rad*.65+sway*.24,19+rand(j)*14,
            crown[j%3]);
        }
        if(sea || (weather!=='leaves'&&!dusk&&!paper)){
          for(let j=0;j<32;j++){
            const rad=(22+rand(19+j)*52)*r,angle=j*2.41;
            const x=a+cos(angle)*rad+sway,y=b+sin(angle)*rad*.73;
            at(x,y,.5+rand(j+28)*.53,()=>{
              P('M0 0Q-6 -11 -16 -7Q-11 4 0 0Q4 -12 15 -11Q13 0 0 0',leaves[j%3]);
            },j*43+wind*6)
          }
        }
      }
    });
  }
  function outdoors(){
    sky();horizon();
    if(place!=='garden'&&place!=='street')water(place==='shore'?265:299);
    if(place==='garden'){
      for(let j=0;j<88;j++){
        const x=j*11+wind*1.4+sin(4*j),y=358+rand(32+j)*9;
        O(x,y,10+rand(90+j)*9,night?'#155763':sea?'#539068':'#788845');
        if(j%2===0)O(x-1,y-9,2.2,j%4===0?cream:apricot)
      }
    }
    ground(367);
    atmosphere.pavement();
    activity();
    if(place==='shore' || place==='sky'){
      if(place==='shore'){
        if(sea||feature==='sea')A.tower(side>0?145:815,274,.8);
        else if(winter)A.chalet(side>0?163:802,296,1.04,'#c26654');
        A.coastFence(-12,371,10);
      }
      if(place==='sky'){
        for(let i=0;i<3;i++){
          const x=1045-((age*330+373*i)%1390),y=38+i*52+(920-x)*.15;
          l(x,y,x+83,y-12,'#ffe7ae99',2);sparkle(x,y,5+sin(t*4+i),cream);
        }
      }
    }else if(place==='street'){
      if(winter&&!s.frontage){
        A.belfry(side>0?176:800,356,.87);
        for(let x of [51,283,676,902])A.chalet(x,358,.92+rand(x)*.4,x%2?'#bd635b':'#cc793d');
      }else if(neon&&feature==='music'&&!s.frontage){
        A.speaker(118,399,1.06);A.speaker(842,399,1.06);
      }else if(!sea&&!paper&&!neon&&!winter&&s.frontage==='books'){
        A.bookCafe(side>0?-33:709,363,.91);
        if(s.compact||shot.hd.layers.some(layer=>layer.companion||HDKinetics.cycles[layer.motion])){
          A.bike(side>0?67:893,348,.5);
        }else A.bike(side>0?220:738,383,.82);
      }else district.shop();
      A.lamp(side>0?880:80,386,1.15,glowPower);
    }else if(place==='garden'){
      tree(99,387,1.35);tree(871,373,1.21);
      for(let j=0;j<4;j++)A.pot(j<2?32+146*j:789+119*(j-2),423,.88+rand(45+j)*.42,teal,j%2?coral:apricot);
    }else{
      A.rail(-10,373,984);
      for(let j of [0,1])A.lamp(j?857:103,386,.88+(side===1?j:1-j)*.34,glowPower);
    }
    if(place!=='sky'&&place!=='street'&&place!=='garden'){
      for(let x of [5,939])tree(x,401,.7+rand(x)*.54);
    }
    if(!life.includes('bunting')&&(s.festival||place==='street'||place==='garden')){
      if((!sea&&(s.bulbs??glowing)) || s.festival)A.fairyLights(-8,-7,967,10,58,31,s.festival?1:glowPower);
      else A.flags(-15,-12,999,5,64,22,[cream,teal,coral,apricot]);
    }
  }
  function windowSeat(){
    // An arch is a new vantage point, with the skyline visible through glass.
    R(0,0,960,540,sea?grad(0,520,'#315768','#508b95','#dcc899'):paper?grad(0,520,'#54283a','#a95938','#db9458'):grad(0,520,'#301f42','#774150','#bb7262'));
    for(let x=0;x<960;x+=22)R(x,0,4,460,'#fff3d30c');
    const arch='M172 350V181C172 -39 788 -39 788 181V350Z';
    D(arch,'#132941',19,'#311932');
    L(arch,'#dda456',7);
    A.clip(arch,()=>{
      sky();city(355);particles(false);atmosphere.glass(172,0,616,342);
      for(let x of [316,644])R(x-6,0,12,378,ink);
      for(let x of [224,335,570,730])at(x,163,1,()=>R(-12,-259,24,578,'#fff6da19'),24);
    });
    for(let x of [45,910]){
      for(let j=0;j<4;j++){
        R(x-69+j*42,0,40,367,grad(0,368,j%2?'#6b3258':'#84384d','#351d39'));
        l(x-65+j*42,0,x-65+j*42,374,'#e5946250',2);
      }
      R(x-73,287,174,26,apricot,8,ink,4);
    }
    R(0,336,960,125,grad(330,460,'#dc9565','#9e4350','#502541'),6,ink,5);
    for(let j=0;j<23;j++)l(0,335+j*6,960,335+j*6,'#52233d29',2);
    R(0,445,960,109,'#472541');R(0,453,960,12,apricot);
    A.pot(121,407,1.64,'#479681','#f6715d');
    const X=765;
    A.clock(X-50,382,42,ink);E(X+50,411,83,11,'#27183475');
    D('M800 374Q848 364 842 393Q840 406 802 398',null,10,cream);
    R(756,353,64,56,'#e5644d',13,ink,4);E(788,356,30,7,'#6e3738',cream,4);
    for(let j=0;j<3;j++){
      const y=(t*36+33*j)%99;
      g.save();g.globalAlpha=.74*(1-y/99);
      L('M'+[784+7*j,347-y]+'q-11 -8 0 -25t2 -19',cream,3);
      g.restore();
    }
    A.fairyLights(0,5,960,3,43,28);
  }
  function split(){
    const hit=shot.hd.layers[0]?.hit??.45,answer=shot.hd.layers[1]?.hit??hit+.3;
    const sender=shot.hd.layers[0]?.keys?.[0]?.[1]>480?-1:1;
    const reply=ramp(age,hit,answer),d=sender*(38-73*reply);
    room();
    A.clip('M'+[540+d,-12,969,-12,969,551,414+d,551]+'Z',()=>{
      sky();horizon();
      R(429,0,541,540,'#4c84db2b');
      for(let j=0;j<4;j++)R(454,320+j*18,530,9,near);
      R(390,372,570,170,grad(372,520,'#7186be','#34416b'));
      for(let j=0;j<8;j++)l(532+j*79,372,400+j*130,540,'#d5eaff59',2);
      A.lamp(887,392,1.18,true);A.pot(900,434,.97,teal,apricot);
    });
    l(537+d,0,417+d,540,ink,19);l(537+d,0,417+d,540,cream,11);
    if(shot.hd.layers[0]?.reply!==false&&age>=hit&&age<=answer){
      const x=474+sender*(196*reply-98), y=207-72*sin(PI*reply);
      at(x,y,1,()=>{
        R(-22,-14,44,30,cream,4,ink,3);
        L('M-21 -12L0 3L21 -12',coral,3);O(0,4,5,coral);
      },sender*(14-32*reply));
    }
  }
  function cosmos(){
    R(0,0,960,540,grad(0,540,neon?'#23164d':'#18234a',neon?'#664194':'#384775',near));
    A.twinkles(0,0,960,496,157);
    glow(390,232,328,'#9697ff45');
    for(let j=0;j<3;j++)at(463,275,1,()=>{
      const a=382+j*139,b=62+j*46;
      E(0,0,a,b,null,'#fcd69972',1.8);
      O(a*cos(t*.81+j*4.1),b*sin(t*.81+j*4.1),7+j*3,j%2?apricot:coral,ink,2);
    },-19);
    lightSource(side>0?155:788,118,1.91);
    for(let j=0;j<7;j++){
      const x=1100-((age*(122+24*j)+rand(j)*1150)%1300),y=62+j*85-x*.17;
      l(x,y,x+67,y-14,'#87d9ff98',3);sparkle(x,y,7,cream);
    }
    for(let j=0;j<15;j++)O(81*j,572-62*rand(106+j),72+j%3*21,far);
  }
  function showcase(){
    const base=neon?'#352061':'#612347';
    R(0,0,960,540,grad(0,536,ink,base,coral));
    for(let i=0;i<22;i++){
      const x=i*46;
      R(x,0,42,363,grad(0,360,base,ink+'60'));
      L('M'+[x,0]+'V355',cream+'1a',2);
    }
    const x=shot.focus*960;
    at(x,0,1,()=>{
      P('M-35 0H35L282 397H-282Z',grad(0,408,'#ffe4a45e','#ffda6421'));
      glow(0,152,264,'#f99a6b9a');
      for(let j=0;j<3;j++)O(0,249,142+66*j+9*sin(t*4+j),null,'#ffedab66',2.6);
    });
    A.fairyLights(-7,4,973,-5,68,31);
    R(0,382,960,158,grad(382,540,base,ink));
    E(x,425,254,44,ink,apricot,5);E(x,412,252,39,base,cream,3);E(x,411,231,32,coral+'6e');
    for(let i=0;i<5;i++)for(let sign of [-1,1]){
      const xx=x+sign*(245+44*i),y=403+sin(i*7)*21;
      A.bunch(xx,y,1.2+rand(i),i%2?'#f05d76':'#ff9470',true,1);
      sparkle(xx,y-110-110*rand(i*sign+8),7+4*sin(t*5+i),cream);
    }
    A.twinkles(0,6,959,334,66);
  }
  function game(){
    R(0,0,960,540,grad(0,540,top,near,ink));
    for(let x=0;x<960;x+=30)R(x,0,1,540,'#ffffff17');
    for(let y=0;y<540;y+=30)R(0,y,960,1,'#ffffff17');
    const actor=shot.hd.layers[0], keys=actor?.keys??[];
    const path=keys.map(key=>key.slice(1,3));
    const local=age-(actor?.at??0);
    const p=keys.slice(1).reduce((progress,key,i)=>progress+ramp(local,keys[i][0],key[0]),0);
    for(let i=0;i<path.length;i++){
      const [X,Y]=path[i],on=i<=p;
      if(i){
        const[a,b]=path[i-1];
        for(let j=0;j<7;j++)O(a+(X-a)*j/7,b+(Y-b)*j/7,4,i-1+j/7<p?apricot:cream+'73');
      }
      R(X-34,Y,68,23,on?teal:near,3,ink,4);R(X-35,Y,70,7,on?apricot:cream,3);
      if(!on)star(X,Y-19,14,apricot,ink,2,18*sin(i+t*3));
    }
    // Landing on the last platform lights the route back toward the start.
    const clear=local-(keys.at(-1)?.[0]??Infinity);
    if(clear>=0 && path.length>1){
      const [x,y]=path.at(-1), ring=ramp(clear,0,.68);
      if(ring<1){
        g.save();g.globalAlpha=1-ring;
        O(x,y-43,54+126*ring,null,cream,7-4*ring);
        g.restore();
      }
      for(let i=0;i<path.length;i++){
        const [a,b]=path[path.length-1-i],pulse=sin(PI*ramp(clear,i*.048,i*.048+.42));
        if(pulse>0){
          glow(a,b-17,81*pulse,'#ffe47ab0');
          sparkle(a,b-28-53*pulse,22*pulse,cream);
        }
      }
    }
    if(!portrait)overlay(()=>{
      for(let j=0;j<path.length;j++)R(46+29*j,45,24,13,j<=p?apricot:ink,1,cream,2);
      if(clear>0)at(65+29*path.length,51,1.1*ramp(clear,0,.12),()=>{
        O(0,0,21,teal,ink,3);
        L('M-10 0L-3 7L11 -8',cream,5);
      });
    });
    A.twinkles(0,0,960,440,37);
  }
  function reactionMarks(){
    const v=shot.hd.layers.find(a=>a.sprite?.startsWith('表情/'));
    if(!v)return;
      const event=(v.at??0)+(v.face?.[1]?.[0]??v.changes?.[0]?.[0]??0);
      const X=v.keys[0][1], q=ramp(age,event,event+.21);
    const time=Math.max(k,0);
    if(q<=0)return;
    if(feature==='nerves'||feature==='fight'||feature==='shy'){
      const sign=X>510?-1:1,x=X+sign*206;
      if(feature==='nerves'){
        at(x,153+54*unit(time*1.36),q,()=>D('M0 -32Q-38 11 -15 26Q8 40 17 17Q20 4 0 -32','#7ad3ed',4,ink),sign*15);
        R(x-57,269,118,33,ink,7,cream,2);
        for(let j=0;j<8;j++)R(x-48+j*12,275,9,21,j/8<unit(time*2+.17)?(j<5?teal:coral):'#837084',2);
      }else if(feature==='fight'){
        for(let j=0;j<4;j++)at(x,157,q,()=>{
          L('M-4 -11Q-20 -10 -21 -29',ink,12);L('M-4 -11Q-20 -10 -21 -29',coral,7);
        },j*90+12*sin(9*t));
      }else{
        for(let j of [-1,1])at(X+169*j,245-47*q,q,()=>{
          D('M0 19C-40 -5 -18 -31 0 -10C18 -31 40 -5 0 19Z',coral,3,ink);
        },8*j*sin(t*5));
      }
    }
  }
  function room(){
    sky();horizon();
    const edge=neon?'#412b6b':sea?shade('#447d82','#285266'):paper?shade('#924931','#563046'):shade('#a85443','#753c48');
    const wall=neon?'#231e4e':sea?shade('#e2d5ae','#467281'):shade(paper?'#ffd794':'#d58a63','#543142');
    // A recessed bay window frames the exterior. Draw rain on the glass only.
    particles(false);
    const left=side>0?269:102, right=left+586;
    atmosphere.glass(left,0,right-left,337);
    for(let [x,w] of [[0,left],[right,960-right]]){
      R(x,0,w,370,wall);for(let p=0;p<w;p+=23)R(x+p,0,4,370,ink+'23');
    }
    for(let x of [left,left+127,right-127,right])R(x-9,0,18,344,edge,2,ink,3);
    R(left,0,right-left,34,edge);R(left,104,right-left,9,edge,1,ink,3);
    for(let i=0;i<6;i++)R(left,340+i*8,right-left,9,i%2?wall:edge);
    R(0,366,960,174,grad(366,540,wall,edge));
    for(let i=0;i<7;i++)R(0,376+i*i*6,960,3,ink+'55');
    for(let i=0;i<13;i++){
      const x=left+26+rand(i)*507;
      E(x,175+rand(i+57)*128,3+rand(i+4)*21,2,'#fff7e85e');
    }
    A.fairyLights(left,-6,right,8,47,20);
    const shelf=side>0?127:831;
    at(shelf,323,1,()=>{
      R(-111,-280,222,295,edge,4,ink,5);
      for(let row=0;row<3;row++){
        const y=4-row*91;
        R(-98,y-80,196,79,ink,1);
        for(let j=0;j<(row===1?6:11);j++){
          const x=-91+j*16.5,h=40+28*rand(13*row+j);
          R(x,y-h,15,h,[coral,teal,'#5875a3','#efab5d',cream][(j+row*3)%5],1);
          R(x+3,y-12,9,3,'#fff9d4a6');R(x+3,y-h+5,9,5,'#42293a80');
        }
        if(row===1)A.clock(50,y-34,34,edge);
      }
    });
    if(s.festival){
      A.conifer(side>0?847:106,411,315,true);
      star(side>0?847:106,100,25,apricot,ink,3);glow(side>0?847:106,100,54,'#ffdc6699');
    }else {
      const X=side>0?865:95;
      A.pot(X,392,1.77,teal,coral);
      l(X,0,X,89,ink,6);O(X,144,22,'#fffaac');
      D('M'+[X-47,136]+'l27-51h40l27 51Z',apricot,4,ink);glow(X,155,92,'#ffbe5999');
    }
    E(480,428,335,48,glowing?'#ad535e':'#e59161',cream,4);E(480,428,310,40,null,'#fff8cd7a',4);
  }
  function table(){
    const wood=paper||!cool;
    R(0,0,960,540,grad(0,540,wood?'#8d493c':'#304567',wood?'#efac70':'#6889a7',wood?'#a5503e':'#335980'));
    for(let row=0;row<8;row++){
      R(0,row*77,960,3,ink+'80');
      for(let i=0;i<18;i++){
        const x=rand(row*27+i)*998-55,y=row*77+rand(i)*75;
        L('M'+[x,y]+'q26 -4 68 0t111 0',i%3?ink+'33':'#fff4d736',1.7);
      }
    }
    if(place==='album')A.film(side>0?208:799,268,.94,side*73);
    else A.coffee(side>0?820:121,122,.82);
    const x=shot.focus*960;
    at(x,269,1,()=>{
      A.paperShadow(-258,-201,516,400,cream,5);
      if(place==='album'){
        R(-235,-181,470,326,grad(-180,137,top,middle,bottom));
        O(145,-84,54,'#fff1c5');P('M-235 145V42L-134 -36L-24 44L102 7L235 72V145Z',near);
      }else for(let i=0;i<12;i++)R(-215,-145+26*i,429,2,'#8589ae5e');
      A.tape(-12,-196,.85,-2);
    },-side*4);
    if(place==='album'||feature==='photo'){
      A.camera(side>0?841:128,100,.83,14*side);
      A.coffee(side>0?887:80,357,.82);
    }else{
      at(side>0?86:846,355,1,()=>{
        R(-13,-139,26,263,apricot,3,ink,4);R(-13,-151,26,21,coral,2,ink,4);
        D('M-13 121L0 154L13 121Z','#fbd8a7',3,ink);P('M-5 143L0 154L5 143Z',ink);
      },side*24);
    }
    for(let i=0;i<8;i++)A.flower((i%2?947:11)-side*rand(67+i)*52,rand(i)*533,13+i,cream);
  }
  function stage(){
    const x=960*shot.focus, y=244;
    R(0,0,960,540,grad(0,540,top,middle,bottom));
    if(place==='music'){
      if(neon)A.neonCity();else city(346);
      R(0,350,960,190,grad(350,518,near,ink));
      for(let i=-7;i<=7;i++)l(480+i*53,351,480+i*132,540,cream+'55',2);
      for(let h of [355,369,394,431,502])R(0,h,960,2,'#ffccaa70');
      for(let i=0;i<32;i++){
        const len=12+64*(bands[i%16]??.5);
        R(29+i*28,347-len,19,len,i%2?'#fff7b6aa':'#ffaabda2',2);
      }
      for(const x of [109,851])A.speaker(x,422,1.06+.045*beat);
      for(let i=0;i<3;i++)at(160+i*320,-8,1,()=>{
        P('M-12 0H12L104 441H-104Z',grad(0,440,'#fffa9840','#ffb0ea00'));
      },sin(2*t+i)*16);
    }else{
      for(let i=0;i<25;i++)at(x,y,1,()=>P('M-7 -10L-66 -753H72L7 -10Z',i%2?'#ffeac029':'#341b451c'),i*14.4+t*2);
      for(let i=0;i<5;i++)O(x,y,101+i*60+((t*42)%60),null,cream+'43',3);
      A.twinkles(0,4,960,451,37);
      for(let j=0;j<12;j++){
        const a=2*PI*j/12+.17*t;
        star(x+340*cos(a),y+202*sin(a),8+(j%3)*7,j%2?apricot:cream,ink,1.8,24*j+t*21);
      }
    }
    if(feature==='music'){
      for(let j=0;j<2;j++)at(j?831:114,137+10*sin(t*3+j),1,()=>A.vinyl(0,0,1.12+.063*beat,coral,!!j),t*63);
    }
  }
  function particles(nearby){
    const d=nearby?1.8:1, count=nearby?17:79;
    for(const type of ['snow','rain','leaves'])atmosphere.opacity(wx[type],()=>{
      for(let i=0;i<count;i++){
        const j=i+(nearby?814:608), y=(rand(j+381)*749+t*d*(type==='rain'?439:31+24*rand(j)))%749-74;
        const drift=wx.wind*(type==='rain'?-y*.20:32*sin(t*1.7+i)-y*.21)
        const x=(rand(j+790)*1130+2450+drift)%1130-86;
        if(type==='snow')O(x,y,d*(.65+rand(j)*1.66),'#fffdf0cd');
        else if(type==='rain')l(x,y,x-3.4*d*wx.wind,y+17*d,'#d4f1ff91',1.55*d);
        else if(i%4===0)A.maple(x,y,d*(.23+.17*rand(j)),t*53+i*77,i%3?'#f27d37':'#ffc33f');
      }
    })
  }
  function overlay(paint){
    // Status bars belong to the viewport. A close-up must not crop the HUD.
    const d=g.canvas.width/960;
    g.save();g.setTransform(d,0,0,d,0,0);paint();g.restore();
  }
  function edges(){
    if(!portrait)reactionMarks();
    if(feature==='instrumental'&&!portrait){
      // Independent band pairs, above the caption line and behind no text.
      for(let j=0;j<16;j++){
        const a=bands[j]??.15;
        for(const dir of [-1,1]){
          const x=480+dir*(238+12*j),h=7+64*a+beat*12;
          R(x-3,267-h*.5,7,h,j%2?cream:apricot,3);
        }
      }
    }
    if(feature==='power'&&!portrait)overlay(()=>{
      const layer=shot.hd.layers[0], progress=layer?.duration?ramp(age-(layer.at??0),0,layer.hit??layer.duration):u;
      const charge=s.drain?1-progress:progress;
      const x=side>0?118:682;
      R(x,141,161,72,ink,10,cream,4);R(x+162,157,9,39,cream,3);
      for(let i=0;i<6;i++)R(x+11+i*24,151,20,52,i<charge*6?(charge<.28?coral:'#6ddbbc'):'#574a66',3);
    });
    if(['shore','street','garden','city','sky'].includes(place)){
      if(!portrait && place==='shore' && life.includes('reeds')){
        // The feet of the stems follow the close bank. Keep the central
        // reading area open and use the same wind as the other vegetation.
        const lean=(u-.5)*(shot.move==='left'?1:shot.move==='right'?-1:0)*47;
        for(const d of [-1,1])for(let i=0;i<23;i++){
          const x=(d<0?0:960)-d*(5+i*7)+lean;
          const h=(66+rand(i+78)*115)*(1-i/37), bend=wind*4+7*sin(t*2.1+i*.47);
          at(x,549,1,()=>{
            P('M-5 0Q-5 '+(-h*.64)+' 1 '+(-h)+'Q9 '+(-h*.29)+' 6 0Z',
              shade(i%2?'#42775a':'#245560',i%2?'#183750':'#0e283e'));
            l(-1,0,-1,-h*.85,shade('#b6be68','#457591'),1.5);
            if(i%6===1)R(-5,-h-21,11,30,shade('#bc6d3b','#904445'),5,ink,2);
          },bend-d*(5+rand(16+i)*24));
        }
      }else if(nearbyPlants())for(let i=0;i<3;i++){
        const x=i*83-9+(u-.5)*(shot.move==='left'?1:-1)*27;
        for(let X of [x,960-x]){
          if(winter)A.sprig(X,530+sin(i*3)*9,2.16-i*.25,15*sin(i*1.76));
          else at(X,532+8*cos(i*4.2),1,()=>A.daisies(0,0,1.67-i*.29),wind*2.6);
        }
      }
      particles(true);
    }
    if(place==='room'&&feature==='time')A.clock(side>0?178:778,416,64,ink);
    if(feature==='music'&&place!=='music')for(let i=0;i<6;i++){
      const x=i%2?105+i*26:930-i*25,y=379-(t*95+31*i)%279;
      at(x,y,.88,()=>{E(0,0,13,9,cream,ink,3);l(12,0,12,-35,ink,6);L('M12 -35q13 1 17 19',ink,6)},14*sin(i+t));
    }
    function nearbyPlants(){return !portrait && place!=='city' && !neon}
  }
  if(front){edges();return}
  if(place==='window')windowSeat();
  else if(place==='cosmos')cosmos();
  else if(place==='jewel')showcase();
  else if(place==='split'&&!portrait)split();
  else if(place==='game')game();
  else if(place==='room'||place==='split')room();
  else if(place==='desk'||place==='album')table();
  else if(place==='music'||place==='burst')stage();
  else {outdoors();particles(false)}
  atmosphere.ambient();
};
