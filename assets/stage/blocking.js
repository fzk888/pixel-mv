// All spatial helpers operate before the camera, with the stage in 960 × 540 units.
function blocking(p,cast,pictures={},models={}){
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
  // Absolute beat times. A delayed response and a camera cut can query the
  // same action independently, even if the playhead jumps backwards.
  function sequence(t,hits,{delay=0,prep=.12,settle=.24,amounts}={}){
    let count=0,advance=0,wind=0,impact=0;
    for(const [i,hit] of hits.entries()){
      const at=hit+delay;
      if(t<at){
        if(prep>0)wind=Math.max(wind,jump(t,at-prep,at));
        continue
      }
      count++;
      const k=settle>0?sm(t,at,at+settle):1;
      advance+=(amounts?.[i]??1)*k;
      impact=Math.max(impact,1-k)
    }
    return {count,advance,wind,impact}
  }
  // A short approach or recoil with the original face and freely posed arms.
  // Each sole stays at its previous landing in stage space until its own swing.
  function step(o,t,start,end,dx,dy=0,steps=2){
    if(!(end>start&&Number.isInteger(steps)&&steps>=2))throw Error('Use at least two footfalls in a positive interval');
    const u=sm(t,start,end),dir=dx<0?-1:1,s=o.s??1;
    const n=Math.min(steps-1,Math.floor(u*steps)),phase=u*steps-n;
    const swing=n%2?-dir:dir,lift=jump(phase,0,1);
    const land=i=>i<0?0:i>=steps-2?1:(i+1.4)/steps;
    const x0=o.x??0,y0=o.y??0;
    const actor={...o,x:x0+dx*u,y:y0+dy*u,dy:(o.dy||0)-5*lift,walk:false,
      planted:lift>1e-6?-swing:0};
    if(s<=0)return actor;
    const pose=cast.pose(actor,t);
    const balance=lift*Math.min(1,Math.abs(dx)/(steps*s*15));
    for(const k of [-1,1]){
      const d=k===swing?lerp(land(n-2),land(n),sm(phase,0,1)):land(n-1);
      const [x,y]=pose.local([x0+d*dx,y0+d*dy]);
      const h=k===swing?lift:0;
      // A head or torso turn during a step must not change the stance.
      const foot=k*15;
      actor[k<0?'lf':'rf']=[x+foot,y-14*h,dir*h*(.31-.59*phase)];
      actor[k<0?'lk':'rk']=[foot+.5*x+dir*8*h,-36+.54*y-10*h];
      // Counterbalance with the free arm only. A keyed hand always wins.
      const hand=k<0?'L':'R';
      if(!o[hand]&&balance)actor[hand]=[pose[hand][0]-k*swing*dir*9*balance,pose[hand][1]-4*balance]
    }
    return actor
  }
  // Aim a palm without taking over the drawing order of the other actor.
  function reach(o,hand,target,t,weight=1){
    const a=cast.pose(o,t),h=a[hand],u=p.sat(weight),[x,y]=a.local(target);
    return {...o,[hand]:[lerp(h[0],x,u),lerp(h[1],y,u),...h.slice(2)]}
  }
  // Match carry's contact coordinates to the model's unanimated grip.
  function prop(name,x,y,{s=1,angle=0,at=0,id=name}={}){
    const model=models[name];
    if(!model?.paths)throw Error('Add '+name+' to project props.json and resume');
    return {id,x,y,s,angle,draw(p,t){
      p.isolate(()=>{
        const [gx,gy]=model.grip;
        p.c.translate(-gx,-gy);
        drawMVProp(p.c,model,t-at);
        p.tag?.('prop/'+name,gx,gy)
      })
    }}
  }
  // One or more contacts, including a shared grip while transferring ownership.
  // First solve each hand. Then draw the object and its contact marks independently.
  function carry(obj,people,contacts,t){
    const actors=people.slice();
    for(const {i,hand,at,weight=1} of contacts){
      actors[i]=reach(actors[i],hand,point(obj,at),t,weight);
    }
    const poses=actors.map(o=>cast.actor(o,t));
    group(obj.x,obj.y,obj.s??1,()=>{
      if(obj.bounds)p.record?.('object',obj.id,...obj.bounds);
      obj.draw(p,t);
      for(const [n,{i,hand,at,weight=1}] of contacts.entries()){
        if(weight<1)continue;
        const role=actors[i].id||actors[i].style;
        const id=role+(hand==='L'?'/left':'/right');
        // Two actors can carry separate copies of the same prop in one frame.
        const key=obj.id+'/'+id+'/'+n;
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
  // Crop transparent gutters once. A pose change then uses the same baseline
  // and apparent height, even when the two source canvases differ in size.
  const artByKey=new Map();
  const ready=Promise.all(Object.entries(pictures).map(async ([name,{id,src}])=>{
    const im=new Image();im.src=src||originals[id];await im.decode();
    const tmp=document.createElement('canvas');tmp.width=im.width;tmp.height=im.height;
    const ctx=tmp.getContext('2d');ctx.drawImage(im,0,0);
    const rgba=ctx.getImageData(0,0,im.width,im.height).data;
    let l=im.width,r=0,u=im.height,b=0;
    for(let y=0,i=3;y<im.height;y++)for(let x=0;x<im.width;x++,i+=4){
      if(rgba[i]<70)continue;
      l=Math.min(l,x);r=Math.max(r,x+1);u=Math.min(u,y);b=y+1
    }
    const tile={name,id,im,l,u,w:r-l,h:b-u};
    artByKey.set(name,tile);artByKey.set(id,tile)
  }));
  function art(key,x,y,height,{angle=0,flip=false,alpha=1,marks={}}={}){
    if(height<=0||alpha<=0)return;
    const tile=artByKey.get(key);
    if(!tile)throw Error('Add '+key+' to stageArt in web/timeline.json and resume');
    const {im,name,id,l,u,w,h}=tile,z=height/h;
    fade(alpha,()=>loc(x,y,angle,flip?-z:z,z,()=>{
      p.c.drawImage(im,l,u,w,h,-w/2,-h,w,h);
      p.tag?.('source/'+id,0,-h/2);
      p.record?.(name,id,-w/2,-h,w,h);
      for(const [label,[a,b]] of Object.entries(marks))p.tag?.(label,(a-.5)*w,(b-1)*h)
    }))
  }
  return {turn,walk,step,sequence,point,reach,carry,prop,action,planes,air,pass,art,ready}
}
