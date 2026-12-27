// Replace the rehearsal in your project. Each scene receives (song time, shot time, progress, shot).
function compose(p,cast,stage,score){
  const {rect,box,grad,ball,jump,sm,cos,sin,star,shine,text}=p;
  const {turn,carry,planes,air,action,step,sequence}=stage;
  function rehearse(t,u,k){
    // Continuous across lyric boundaries. Change only the elapsed origin to restart.
    const a=t%6,pose=action(a,.18,.81,1.96,2.64);
    const receive=action(a,1.23,1.78,4.35,4.96);
    const guide=sm(a,2.12,2.7),putDown=sm(a,3.55,4.23),lift=sm(a,.85,1.5);
    const table=412;
    planes({x:26*sin(t*.5),z:1+.02*cos(t*.5)},[
      [.2,()=>{
        rect(-64,-50,1088,640,grad(0,0,960,540,'#365673','#a48a96','#e6ae83'));
        for(let i=0;i<9;i++)box(i*139-98,64,116,286,60,'#fff1d32a');
        air(t,{vy:-11,count:39},(i,r)=>ball(0,0,1.7+sin(r),'#fff3ce8c'));
        rect(-64,354,1088,246,'#f4d9b9')
      }],
      [1,()=>{
        const face=sm(a,4.13,4.94)*(1-sm(a,5.01,5.83));
        const reaction=sequence(a,[.81,1.78,4.23],{delay:.12});
        const boy=turn({style:'boy',x:355,y:440,s:1.25,coat:'teal',
          lean:.1*pose.reach,blinks:[t-a+1.87],mood:a<1.5?'soft':a<2.42?'wow':'shy'},.26+.74*face);
        const girl=turn({style:'girl',x:605,y:440,s:1.25,coat:'coral',skirt:true,look:-1,nod:-6*reaction.impact,
          lean:-.085*receive.reach,mood:a<1.39?'think':a<2.13?'oops':a<3.62?'joy':'soft'},.26+.74*sm(a,4.26,5.02)*(1-sm(a,5.1,5.96)));
        const token={id:'sample',x:435+45*lift+45*guide-90*sm(a,5.12,5.86),y:table-40-74*(lift-putDown)-7*jump(a,5.12,5.86),
          angle:.23*sin(t*3)*(lift-putDown)-p.tau*sm(a,5.12,5.86),bounds:[-43,-43,86,86],
          draw(){star(0,0,5,44,24,'#ffca62',p.ink,3);shine(-7,-10,8)}};
        const approach=a<4.96 ? step({...girl,x:642},a,.95,1.75,-37) : step(girl,a,4.96,5.92,37);
        carry(token,[boy,approach],[
          {i:0,hand:'R',at:[-22,8],weight:pose.reach},
          {i:1,hand:'L',at:[22,8],weight:receive.reach}
        ],t)
      }],
      [1.65,()=>{box(388,table-5,184,22,7,'#976051',p.ink,3);rect(401,table+18,158,82,'#bd846b')}]
    ]);
    text('角色试镜',480,44,23,p.paper,p.ink,5)
  }
  // Replace the portrait composition at the same time as the song's stage art.
  async function cover(){
    const c=document.createElement('canvas');c.width=1080;c.height=1440;
    const art=pen(c.getContext('2d'));
    art.portraits=bindCast(art,originals);await art.portraits.available;
    const pair=ensemble(art);
    art.rect(0,0,1080,1440,art.vert(0,1440,'#365673','#a48a96','#ffcc83'));
    art.text(score.title,540,298,Math.min(159,910/Math.max(1,[...score.title].length)),art.paper,art.ink,15);
    pair.boy({x:300,y:1235,s:2.72,coat:'teal'},0);
    pair.girl({x:780,y:1235,s:2.72,coat:'coral'},0);
    return c
  }
  return {scenes:{rehearse},cover}
}
