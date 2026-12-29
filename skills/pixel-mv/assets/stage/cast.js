// Local space: soles at y=0. Left and right refer to the screen.
// The same anchors drive the path of a sleeve, its hand and any object in it.
function ensemble(p) {
  const {c,pi,tau,sin,cos,abs,min,max,atan2,hypot,sat,lerp,sm,lin,win,beat,loc,group,fade,edge,path,box,rect,oval,ball,poly,line,curve,clip,grad,vert,glow,text,heart,star,shine,shadow,paper,ink}=p;
  const skin='#ffead5',shade='#ffcbad',rim='#432a41',light='#fff1dd';
  const wigs={
    boy:['#34233c','#533654','#77506a','#946277'],
    girl:['#642e38','#a94c40','#d57154','#f19565'],
    chestnut:['#63383c','#99544b','#b96e56','#dc926b'],
    coffee:['#432639','#6f3f49','#9c5b53','#b76d59'],
    night:['#252540','#3a3b5a','#605679','#777094'],
    grey:['#6c5869','#ae99a0','#cbb4ab','#ffe3c6'],
    honey:['#934827','#e28a46','#ffae5e','#ffd979']
  };
  const cloth={
    teal:['#096f7c','#064453','#31939a','#fff1da','#4c2b44','#66425d'],
    coral:['#f96a56','#bb4853','#ff8976','#fff0d6','#512d4a','#73465e'],
    lake:['#428dd0','#285295','#93dcfa','#fff4db','#33365a','#51456b'],
    sun:['#ffb52e','#dd7334','#ffe38a','#fff6da','#6b3d53','#8c5356'],
    rose:['#f2696b','#b43c55','#ffa48b','#fff1d6','#523351','#79495b'],
    iris:['#8377c5','#5e508c','#c5c4fb','#fff0dd','#474164','#68629a'],
    mint:['#46baa9','#227378','#95e7cb','#fff1dd','#3b3a59','#4c587c'],
    milk:['#fff3cc','#daa68c','#fffdf1','#ff736e','#37386a','#5e5781'],
    pink:['#fd99ac','#ce5b78','#ffd3c9','#fff6de','#58415d','#874760'],
    marine:['#34518a','#253566','#5882b8','#fff7d8','#683b4b','#9f5c53'],
    moss:['#91c16b','#528764','#c3ec95','#fff7d8','#59485c','#766278'],
    peach:['#ff9357','#dc5a49','#ffcc79','#fffce0','#364860','#516381']
  };
  function wig(id){return Array.isArray(id)?id:wigs[id]||wigs.coffee}
  function outfit(id){return Array.isArray(id)?id:cloth[id]||cloth.lake}
  function hairBack(o,w) {
    const [d,m,b]=w;
    if(o.style==='bob'){
      box(-63,-48,126,120,40,vert(-55,75,m,d),rim,2.6);return
    }
    if(o.style==='buns'){
      for(let i of [-1,1])group(i*44,-44,1,()=>{
        ball(0,0,24,m,rim,2.4);curve([-14,1,-15,-14,4,-14],b,4);box(-16,12,33,10,5,'#f68d60',rim,1.8)
      },i*.63);return
    }
  }
  function fringe(o,w) {
    const [d,m,h]=w;
    let a=o.style;
    {
      if(a==='bob'||a==='buns'){
        path('M-56 26C-79 -22 -47 -69 0 -66Q67 -67 56 25Q47 15 46 -6L29 -5L23 -18L22 -5L-24 -5L-26 -14L-31 -5L-44 -5Q-46 14 -56 26Z',m,rim,2.7)
      }else if(a==='curl'){
        path('M-52 20Q-74 5 -62 -16Q-71 -42 -48 -44Q-44 -69 -19 -61Q-2 -77 14 -62Q37 -69 41 -54Q66 -53 60 -29Q73 -10 52 19L43 -6Q27 -1 22 -12Q9 -5 -4 -14Q-23 -4 -35 -10L-45 -3Z',m,rim,2.6)
      }else{
        path('M-52 21Q-68 -2 -53 -36Q-46 -64 -4 -61Q19 -68 39 -52Q68 -40 53 21L43 -8L34 -18Q15 -8 0 -8L13 -20Q-9 -8 -41 -8Z',m,rim,2.8)
      }
      curve([-38,-35,-29,-44,-15,-44],h,6);line([-6,-45,-2,-45],h,5)
    }
  }

  function eye(o,x,y,k,mood,lids,girl) {
    group(x,y,1,()=>{
      const wink=mood==='wink' && k>0, brow=['oops','shy','ouch','cold','worry','sad'].includes(mood);
      const hurts=mood==='ouch'||mood==='squeeze';
      const grin=wink||['laugh','smile','rest','kiss','joy','hug','sigh'].includes(mood);
      if(o.brow!==false&&!hurts){
        const amt=mood==='oops'||mood==='wow'?6:mood==='think'&&k===-1?5:0;
        const by=max(k<0?-11.8:-17,(grin?-13:-14)-amt+(o.browLift||0));
        curve([-6,by-k*(brow?2:0),0,by-3,6,by+k*(brow?2:0)],o.browColor||'#6a3d42',2.4)
      }
      if(hurts){line([6*k,-7,-5*k,0,6*k,5],rim,4.2);return}
      if(mood==='love'){heart(0,-1,11,'#ff5b79',rim,1.6,-k*.18);oval(-4,-5,2.5,2,paper);return}
      if(mood==='star'){star(0,0,5,11,6,'#ffbc2d',rim,2.1);return}
      if(grin||lids>.92){
        const v=!grin?1.1:['rest','sigh','kiss','hug'].includes(mood)?7:-11;
        curve([-8,0,-3,v,4,v,8,0],rim,3.8);
        return
      }
      if(mood==='flat'){line([-6,0,6,0],rim,3.8);return}
      const tall=(mood==='wow'||mood==='oops')?1.16:mood==='shy'?.88:1;
      loc(0,0,0,1,(1-lids)*tall,()=>{
        if(mood==='oops'){oval(0,0,6.6,9,'#fffefd',rim,2.5);oval((o.gaze||0)*1.6,0,3.1,4.2,ink);return}
        oval(0,0,6,10.2,rim);
        oval(0,5,4.1,3.8,girl?'#b26b5a':'#886282');
        oval(0,-1,5.2,7.5,'#32213b');ball(-1.7,-4,2.7,'#fffefa');ball(2.1,2.1,1.45,'#fffef6');
        if(girl)curve([k*3,-7,k*7,-6,k*8,-10],rim,2.6);
        if(mood==='sad'){oval(0,8,6,2.3,'#bef7ff','#689db5',1.2);ball(5,12,2.6,'#c2f5fc','#789eb4',1)}
      })
    })
  }
  function face(o,time){
    const mood=o.mood||'soft',look=o.look||0,gaze=o.gaze==null?look:o.gaze,girl=o.style==='girl'||o.style==='buns'||o.style==='bob';
    const lids=o.lids??beat(time,o.blinks||[],.115);
    const y=(o.down||0)*6,space=o.small?18:20;
    group(look*12,y,1,()=>{
      for(let k of [-1,1]){
        const x=k*(space+13),a=o.blush??(['shy','love','hug','joy','kiss','wow'].includes(mood)?1:.64);
        glow(x,28,16,9,'#ff8279',a*.9);oval(x,28,8,3.6,'#ff998359');
        if(a>.8)for(let i=-1;i<=1;i++)line([x+4*i,26,x+4*i-1.7,29.3],'#f0726d',1.35);
        eye(o,k*space+gaze*2.2,14+(o.eyeY||0),k,mood,lids,girl);
        if(o.glasses)oval(k*space,14,17.3,15,'#e4faff23',rim,2.3)
      }
      if(o.glasses)curve([-4,12,0,10,4,12],rim,2.2);
      const x=look*3,open=o.open??(['laugh','joy','wow','star'].includes(mood)?1:['oops','oh','sigh','cold'].includes(mood)?.62:0);
      group(x,31,o.small?.82:1,()=>{
        if(mood==='kiss'||mood==='blow'){path('M-3 -3Q7 -5 1 0Q7 5 -3 4',null,rim,2.8)}
        else if(open>0){
          if(['wow','oh','oops','sigh','cold','think'].includes(mood)){oval(0,0,3.8,3.7+3*open,'#90404a',rim,2.3);oval(0,2,2.1,1.4,'#ff9984')}
          else loc(0,0,0,1,.42+.58*open,()=>{
            const lip='M-8 -2Q0 0 8 -2C7 12 -7 12 -8 -2Z';
            path(lip,'#8c3146',rim,2.5);clip(lip,()=>oval(0,7,5.8,4,'#ff8a80'))
          })
        }else if(mood==='flat')line([-4,1,4,1],rim,2.6);
        else if(mood==='ouch'||mood==='squeeze')line([-6,1,-3,-2,1,1,4,-2,7,0],rim,2.3);
        else if(['worry','sad','cold'].includes(mood))curve([-5,2,0,-4,5,2],rim,2.5);
        else if(o.mouth!==false)curve([-5,0,0,mood==='shy'?2.7:5.4,5,0],rim,2.5);
        if(o.moustache)path('M0 -1Q-7 -11 -21 3Q-9 9 0 4Q14 10 21 3Q7 -9 0 -1Z','#7e5261',ink,2)
      })
    })
  }
  function head(o,time,w) {
    const [d,m,h,b]=w;
    if(o.back){box(-59,-65,118,117,50,vert(-65,56,m,d),rim,2.7);curve([-41,-34,-26,-50,-7,-48],h,5);return}
    for(const k of [-1,1]){
      oval(k*52,20,11,12,skin,rim,2.5);oval(k*54,20,5,6,'#f7b29d')
    }
    const f='M-54 -2Q-54 -54 0 -54Q54 -53 54 -2L53 19C51 50 30 57 0 57C-30 57 -51 49 -53 19Z';
    path(f,vert(-5,55,'#ffd3af',[.27,skin],[.85,'#fff0d9'],'#ffdbbf'),rim,2.8);
    if(!p.outline)face(o,time);
    fringe(o,w);
    if(o.hat){
      const [a,b,h]=outfit(o.hat==='chef'?'milk':o.hat);
      if(o.hat==='chef'){
        path('M-47 -47L-47 -69C-82 -86 -51 -110 -31 -96Q0 -126 28 -96C51 -110 80 -79 47 -70L44 -44Z','#fffcec',ink,2.7);
        box(-52,-65,104,19,7,'#fff6db',ink,2.4);line([-26,-67,-29,-81],'#e4c6b8',2);line([24,-67,27,-82],'#e4c6b8',2)
      }else if(o.cap){
        path('M-57 -28Q-54 -86 0 -80Q52 -79 60 -27Z',a,rim,2.5);
        box(-69,-41,126,17,8,b,rim,2.4);ball(0,-79,6,h,rim,2);star(0,-57,5,11,5,paper)
      }else{
        ball(11,-86,17,paper,rim,2.4);
        path('M-56 -41Q-48 -84 10 -79Q50 -76 59 -36Z',vert(-80,-32,h,a),rim,2.6);
        for(let j=-2;j<=2;j++)curve([j*7+7,-74,j*19+3,-68,j*22,-42],b,1.6);
        box(-64,-47,128,22,10,a,rim,2.5);
        for(let j=-7;j<=7;j++)line([8*j,-42,8*j,-30],h,2.1);
        box(26,-45,20,17,3,paper,rim,1.4);heart(36,-37,6,b,null)
      }
    }
    if(o.detail&&!p.outline)o.detail(p,time)
  }
  const spin=(x,y,r)=>[x*cos(r)-y*sin(r),y*cos(r)+x*sin(r)];
  function torso(o,col) {
    const [a,b,h,tee]=col,skirt=o.skirt,apron=o.apron;
    if(skirt){
      path('M-29 -72L29 -72L40 -43Q4 -36 -40 -43Z',col[4],rim,2.8);
      for(let k=-2;k<=2;k++)line([k*12,-62,k*15,-45],col[5],2)
    }
    const coat='M-36 -60L-32 -107Q-32 -125 -15 -129L15 -129Q33 -125 33 -107L37 -60Q4 -54 -36 -60Z';
    path(coat,vert(-122,-57,h,[.32,a],a),rim,2.9);
    clip(coat,()=>{
      path('M-34 -103L-23 -80Q-12 -61 39 -69L41 -53L-39 -51Z',b+'77');
      line([-35,-66,0,-64,35,-66],h,2);
      if(o.facing==='profile'){
        const d=o.style==='girl'?-1:1;
        if(o.jacket!==false)path('M'+(19*d)+' -121L'+(25*d)+' -56H'+(37*d)+'V-124Z',tee,rim,2.2);
        line([15*d,-93,17*d,-64],h,2.1);
      }else if(!o.back){
        if(o.jacket!==false&&!apron) {
          path('M-15 -125L13 -127L9 -55L-11 -55Z',tee,rim,2.15);
          line([-19,-117,-15,-63],h,1.8);line([17,-116,14,-64],h,1.9);
          for(let k of [-1,1]){line([22*k,-78,29*k,-72],rim,2);line([21*k,-76,27*k,-71],h,2)}
          if(o.badge!==false)star(-23,-97,5,6,3,tee,rim,1.2)
        }else if(!apron){
          if(o.print==='stripe')for(let j=0;j<4;j++)line([-36,-105+12*j,36,-105+12*j],tee,5);
          else{box(-29,-107,58,25,2,tee);for(let j=-2;j<=2;j++)poly([j*10,-102,j*10+5,-95,j*10,-88,j*10-5,-95],b)}
        }else{
          line([-17,-123,-17,-90,17,-90,17,-123],tee,7);box(-25,-104,50,59,7,tee,rim,2.2);
          path('M-16 -84L16 -84Q18 -69 0 -69Q-15 -69 -16 -84Z',a,rim,1.8);heart(1,-95,6,b,null)
        }
      }
    });
    if(o.scarf){
      const [sa,sb,sh]=outfit(o.scarf);
      group(-18,-116,1,()=>{
        box(-9,-2,19,45,5,sa,rim,2.4);for(let i=0;i<3;i++)line([-5+5*i,43,-5+5*i,49],sb,2.6);
        rect(-8,30,17,6,sh)
      },.26+.025*(o.sway||0));
      box(-35,-135,70,25,11,sa,rim,2.6);
      curve([-28,-122,-4,-111,29,-121],sb,2.3);curve([-22,-126,11,-118,24,-124],sh,1.8)
    }else{
      path('M-33 -119Q-40 -131 -29 -136Q0 -144 30 -136Q42 -128 32 -119Q5 -112 -33 -119Z',o.hood===false?tee:h,rim,2.6);
      if(o.hood!==false&&!o.back&&o.facing!=='profile')for(let k of [-1,1]){line([5*k,-118,6*k,-107],rim,2.6);ball(6*k,-107,1.7,tee)}
    }
  }
  function leg(o,col,k,start,dest,knee) {
    const [a,b,h,tee,d,m]=col,[sx,sy]=start,[x,y,r=0]=dest;
    const mx=knee?knee[0]:(x+sx)/2,my=knee?knee[1]:(y-10+sy)/2;
    const shape=new Path2D();shape.moveTo(sx,sy);shape.lineTo(mx,my);shape.lineTo(x,y-10);
    path(shape,null,rim,24);path(shape,null,d,18.7);
    line([sx-4,sy,mx-4,my,x-4,y-15],m,3.1);
    group(x,y-9,1,()=>{
      const shoe=(o.id||o.style)+(k<0?'/leftFoot':'/rightFoot');
      box(-10,-12,20,9,2,m,rim,2);
      if(o.back){
        p.avoidCaption?.(shoe,-12,-6,24,16);
        box(-11,-5,22,14,6,paper,rim,2.5);line([-9,5,9,5],'#bf8581',1.8);
        box(-5,-4,10,5,2,b);return
      }
      const dir=o.facing==='profile'?(o.style==='girl'?-1:1):(abs(o.look||0)>.67?Math.sign(o.look):k);
      loc(0,0,0,dir,1,()=>{
        p.avoidCaption?.(shoe,-13,-10,33,20);
        path('M-12 6L-11 -5Q-4 -11 5 -8Q19 -7 19 3Q18 10 -5 9Q-13 9 -12 6Z',paper,rim,2.7);
        curve([-10,4,1,8,17,3],'#bf8581',1.7);line([4,-6,0,-2,6,-3],b,2.4)
      })
    },r)
  }
  function paw(o,k,x,y,a=0,sz=1) {
    group(x,y,sz,()=>{
      p.avoidCaption?.((o.id||o.style)+(k<0?'/left':'/right'),-13,-13,26,26);
      if(o.id||o.style==='boy'||o.style==='girl')p.tag?.((o.id||o.style)+(k===-1?'/left':'/right'));
      const mc=o.mitten?outfit(o.mitten):null;
      if(o.point===k) {
        path('M-9 -3Q-8 -11 2 -10L16 -11Q24 -10 20 -5L11 -2Q16 11 1 11Q-10 10 -9 -3Z',skin,rim,2.6)
      }else if(mc){
        path('M-8 -7Q-8 -17 -1 -13L3 -10C17 -13 16 12 3 12Q-8 11 -9 4Z',mc[0],rim,2.6);star(3,1,5,6,3,mc[2])
      }else{
        oval(0,0,11.6,11.2,vert(-10,11,'#fff4df',skin,shade),rim,2.65);
        if(o.thumb===k||o.thumb===true)curve([-6,-5,-2,-12,3,-7,2,-3],rim,1.9)
      }
    },a)
  }
  function arm(o,col,k,root,dest,joint,hand=true) {
    const [a,b,h,tee]=col,[sx,sy]=root,[x,y]=dest;
    let dx=x-sx,dy=y-sy,l=max(1,hypot(dx,dy));
    if(o.id||o.style)p.armSpan?.((o.id||o.style)+(k<0?'/left':'/right'),l);
    let mx=joint?joint[0]:(sx+x)/2-k*dy/l*min(12,600/l);
    let my=joint?joint[1]:(sy+y)/2+k*dx/l*min(15,620/l);
    let r=atan2(y-my,x-mx);
    const tube=new Path2D();tube.moveTo(sx,sy);tube.quadraticCurveTo(mx,my,x-4*cos(r),y-4*sin(r));
    path(tube,null,rim,25);path(tube,null,a,19.5);
    if(!p.outline){
      curve([sx-3,sy-4,mx-3,my-4,x-cos(r)*9-3,y-sin(r)*9-4],h,2.5);
      if(o.stripe)curve([sx,sy,mx,my,x-cos(r)*12,y-sin(r)*12],tee,3.4)
    }
    group(x,y,1,()=>{
      box(-19,-10.5,11,21,3,o.cuff||h,rim,2.25);line([-15,-8,-15,8],b,1.4)
    },r);
    if(hand)paw(o,k,x,y,dest[2]??r,dest[3]||1)
  }
  function pose(o,time=0) {
    let z=o.s??1,x=o.x??0,y=o.y??0,turn=o.turn||0,walk=o.walk,run=o.run||0;
    let phase=o.phase??time*(run?16:10),swing=walk?sin(phase):0,lift=walk?abs(cos(phase))*(run?12:5):0;
    let lean=o.lean||0,root=[(o.dx||0),-62+(o.dy||0)-lift-(o.breathe??1)*1.4*cos(time*4+(o.seed||0))];
    function body(x,y){let [u,v]=spin(x,y+62,lean);return [u+root[0],v+root[1]]}
    let [nx,ny]=body(0,-130), headRot=lean+(o.tilt||0);
    let headP=spin(0,-56,headRot);headP[0]+=nx+(o.nodX||0);headP[1]+=ny+(o.nod||0);
    const dir=o.look<0?-1:1,hand=k=>[k*46-swing*k*(run?41:25)*dir,-64-lift-abs(swing)*(run?35:11)+(o.dy||0)];
    const foot=k=>[k*15+k*swing*dir*(run?38:21),-max(0,k*cos(phase))*(walk?(run?28:14):0),walk?-.24*cos(phase)*k*dir:0];
    const profile=o.facing==='profile',d=o.style==='girl'?-1:1;
    const palm=k=>profile&&!walk?[k===d?d*31:-d*2,-63]:hand(k);
    const sole=k=>profile&&!walk?[k*7,0]:foot(k);
    const L=o.L||palm(-1),R=o.R||palm(1),flat={L,R,lf:o.lf||sole(-1),rf:o.rf||sole(1)};
    function world(v){let [u,w]=spin(v[0]*(o.wide||1),v[1]*(o.high||1),turn);return [x+u*z,y+w*z]}
    function local(v){let [u,w]=spin(v[0]-x,v[1]-y,-turn);return [u/z/(o.wide||1),w/z/(o.high||1)]}
    const h=(a,b)=>{let [u,v]=spin(a,b,headRot);return [headP[0]+u,headP[1]+v]};
    return {style:o.style,x,y,z,turn,lean,root,body,headRot,headP,h,world,local,...flat,left:world(L),right:world(R),eye:world(h(12*(o.look||0),14)),top:world(h(0,-72))}
  }
  function actor(o,time=0){
    if(o.facing==='back'&&!o.back)o={...o,back:true};
    if(o.facing==='profile'&&o.behind===undefined)o={...o,behind:o.style==='girl'?-1:1};
    const a=pose(o,time),female=o.style==='girl'||o.style==='bob'||o.style==='buns';
    const w=wig(o.wig||o.style),col=outfit(o.coat||(female?'sun':'lake'));
    const {x,y,z,turn,root,body,headRot,headP,L,R,lf,rf}=a,atHead=f=>group(...headP,1,f,headRot);
    if(z<=0)return a;
    const lead=o.style==='girl'||o.style==='boy';
    if(lead&&!p.portraits)throw Error('主角需要定稿精灵及相应朝向，请检查人物素材');
    if(o.shadow!==false)shadow(x,y+3,54*z,8*z,o.shade??.18);
    const floor=p.tag&&o.planted!=null&&!o.hideLegs?c.getTransform().inverse():null;
    loc(x,y,turn,z*(o.wide||1),z*(o.high||1),()=>{
      if(floor){
        if(o.planted<=0)p.tag((o.id||o.style)+'/leftFoot',lf[0],lf[1],floor);
        if(o.planted>=0)p.tag((o.id||o.style)+'/rightFoot',rf[0],rf[1],floor)
      }
      const limb=(k,draw=true)=>arm(o,col,k,body((o.facing==='profile'?7:29)*k,-107),k===-1?L:R,k===-1?o.le:o.re,draw);
      edge(o.edge??4,()=>{
        if(!p.outline&&p.record){
          const half=lead?76:61,top=headP[1]-(lead?82:o.hat?91:69),bottom=o.hideLegs?root[1]+10:Math.max(lf[1],rf[1]);
          const left=Math.min(headP[0]-half,-39,L[0]-11,R[0]-11),right=Math.max(headP[0]+half,39,L[0]+11,R[0]+11);
          p.record(o.role||(o.style==='boy'?'男生':o.style==='girl'?'女生':'配角/'+o.style),o.mood,left,top,right-left,bottom-top)
        }
        if(o.under)o.under(p,a);
        if(!o.back)atHead(()=>{if(lead)p.portraits.draw(o,time,true);else hairBack(o,w)});
        for(let k of [-1,1])if(o.behind===k)limb(k);
        if(!o.hideLegs){
          leg(o,col,-1,body(-14,-61),lf,o.lk);
          leg(o,col,1,body(14,-61),rf,o.rk)
        }
        group(...root,1,()=>{c.translate(0,62);if(o.facing==='profile')c.scale(.74,1);torso(o,col)},a.lean);
        for(let k of [-1,1])if(o.behind!==k && o.front!==k && o.front!==true && o.hide!==k)limb(k,o.grip!==k&&o.grip!==true);
        atHead(()=>{if(lead)p.portraits.draw(o,time,false);else{if(o.back)hairBack(o,w);head(o,time,w)}});
        if(o.chest)o.chest(p,a);
        for(let k of [-1,1])if((o.front===k||o.front===true)&&o.hide!==k)limb(k,o.grip!==k&&o.grip!==true);
        if(o.held)o.held(p,a);
        if(o.grip)for(let k of [-1,1])if(o.grip===k||o.grip===true){
          let h=k===1?R:L;paw(o,k,h[0],h[1],h[2]||0,h[3]||1)
        }
      })
    });
    return a
  }
  // Solve a shared grip from stage coordinates. Use left/right hands explicitly
  // so a pose can also be aimed at a moving prop or another character's palm.
  function together(left,right,where,t,amount=1,spacing=6){
    let a=pose(left,t),b=pose(right,t);
    const reach=(o,side,from,end)=>({...o,[side]:end.map((v,i)=>lerp(from[i],v,amount))});
    return [reach(left,'R',a.R,a.local([where[0]-a.z*spacing,where[1]])),
            reach(right,'L',b.L,b.local([where[0]+b.z*spacing,where[1]]))]
  }
  function boy(o,time=0){return actor({style:'boy',look:.68,coat:'lake',...o},time)}
  function girl(o,time=0){return actor({style:'girl',look:-.68,coat:'sun',skirt:true,...o},time)}
  return {skin,shade,rim,wigs,cloth,wig,outfit,pose,together,actor,boy,girl,arm,paw,torso,head,hairBack}
}
