// All spatial helpers operate before the camera, with the stage in 960 × 540 units.
function blocking(p,cast){
  const {group,loc,sm,lin,lerp,rnd,fade,jump,sin,cos,pi,tau}=p;
  // Change angle with a shoulder dip. No interpolation of eye or jaw geometry.
  function turn(o,k,reverse=false){
    const u=reverse?1-k:k,angle=sm(u,0,1),dip=sin(pi*angle);
    const facing=u<.16?'front':u<.45?'side':u<.74?'profile':'back';
    const dir=o.style==='girl'?-1:1;
    return {...o,facing,back:facing==='back',look:dir*angle,
      tilt:(o.tilt||0)+.045*dir*dip,nod:(o.nod||0)+6*dip,dx:(o.dx||0)+dir*4*dip,
      dy:(o.dy||0)+3*dip,behind:facing==='profile'?dir:o.behind}
  }
  // The pose origin and the stride clock advance together. Keep t continuous across cuts.
  function walk(role,x,y,scale,t,{run=false,dir=role==='girl'?-1:1,face='微笑',phase=0}={}){
    const kind=run?'sprint':'stride';
    const dx=HDKinetics.travel(kind,t)-HDKinetics.travel(kind,0);
    const at=x+dir*scale*dx;
    p.portraits.move(kind,role==='girl',at,y,scale,t+phase,face,dir);
    return at
  }
  function point(obj,[u,v]){
    const a=obj.angle||0,z=obj.s??1;
    return [obj.x+z*(u*cos(a)-v*sin(a)),obj.y+z*(u*sin(a)+v*cos(a))]
  }
  // One or more contacts, including a shared grip while transferring ownership.
  // First solve each hand. Then draw the object and its contact marks independently.
  function carry(obj,people,contacts,t){
    const actors=people.map(o=>({...o}));
    for(const {i,hand,at,weight=1} of contacts){
      const o=actors[i],a=cast.pose(o,t);
      const g=a.local(point(obj,at)),u=Math.max(0,Math.min(1,weight));
      o[hand]=g.map((v,j)=>lerp(a[hand][j],v,u));
    }
    const poses=actors.map(o=>cast.actor(o,t));
    group(obj.x,obj.y,obj.s??1,()=>{
      if(obj.bounds)p.record?.('object',obj.id,...obj.bounds);
      obj.draw(p,t);
      for(const [n,{i,hand,at,weight=1}] of contacts.entries()){
        if(weight<1)continue;
        const role=actors[i].id||actors[i].style;
        const id=role+(hand==='L'?'/left':'/right');
        const key=obj.id+'/'+n;
        p.tag?.(key,...at);p.contact?.(obj.id+' '+id,key,id,obj.tolerance??1)
      }
    },obj.angle||0);
    for(const {i,hand,weight=1,over=true} of contacts){
      if(!over||weight<=0)continue;
      const o=actors[i],a=poses[i],h=a[hand];
      loc(a.x,a.y,a.turn,a.z*(o.wide||1),a.z*(o.high||1),()=>{
        cast.paw(o,hand==='L'?-1:1,h[0],h[1],h[2]??0,h[3]||1)
      })
    }
    return poses
  }
  // A contact can be a catch, a refusal or a release. Give each beat an explicit time.
  function action(t,prepare,hit,release,end){
    return {wind:jump(t,prepare,hit),reach:sm(t,prepare,hit)*(1-sm(t,release,end)),
      impact:jump(t,hit,Math.min(end,hit+.24)),after:sm(t,hit,end),release:sm(t,release,end)}
  }
  function planes({x=0,y=0,z=1,focus=[480,270]},layers){
    for(const [depth,draw] of layers){
      group(focus[0]-x*depth,focus[1]-y*depth,1+(z-1)*depth,()=>{
        p.c.translate(-focus[0],-focus[1]);draw()
      })
    }
  }
  // Wind-driven particles are functions of song time. Rewinding never re-rolls a position.
  function air(t,{count=24,vx=0,vy=20,wave=7,seed=0,span=[-25,-25,1010,590]}={},draw){
    const [x,y,w,h]=span,wrap=(n,s)=>(n%s+s)%s;
    for(let i=0;i<count;i++){
      const k=seed+i*7.31,d=.42+rnd(k+1)*.84,r=t*.9+rnd(k+2)*tau;
      const u=x+wrap(w*rnd(k+3)+vx*d*t+wave*sin(r),w);
      const v=y+wrap(h*rnd(k+4)+vy*d*t+wave*cos(r*.76),h);
      group(u,v,d,()=>draw(i,r,d),r*.45)
    }
  }
  // Paint a moving foreground prop on BOTH sides of the cut with the same clock.
  function pass(time,seconds,paint,dir=1){
    const h=seconds/2;
    return [time-h,time+h,(k,t)=>{
      const dx=(sm(k,0,1)-.5)*dir;
      group(480+dx*2400,270,1,()=>paint(p,k,t))
    }]
  }
  return {turn,walk,point,carry,action,planes,air,pass}
}
