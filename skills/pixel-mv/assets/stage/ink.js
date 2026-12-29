// Shared shapes and time functions for a 960 × 540 stage. Context may be any size.
function pen(c) {
  const pi=Math.PI, tau=pi*2, {sin,cos,sqrt,pow,abs,max,min,hypot,atan2}=Math;
  const sat=t=>min(1,max(0,t)), lerp=(a,b,u)=>a+(b-a)*u, rnd=n=>{let r=sin(n*19.3723+2.232)*6631.047;return r-Math.floor(r)};
  const lin=(t,a=0,b=1)=>sat((t-a)/(b-a)), sm=(t,a,b)=>{let k=lin(t,a,b);return k*k*(3-2*k)};
  const out=(t,a,b)=>1-pow(1-lin(t,a,b),3), pop=(t,a,b)=>{let k=lin(t,a,b)-1;return 1+k*k*(2.65*k+1.65)};
  const jump=(t,a,b)=>{let k=lin(t,a,b);return 4*k*(1-k)}, win=(t,a,b,l=.1,r=l)=>sm(t,a,a+l)*(1-sm(t,b-r,b));
  const beat=(t,ts,len=.26)=>ts.reduce((v,k)=>v+jump(t,k,k+len),0);
  const at=(t,k)=>{let i=1;while(i<k.length && t>k[i][0])i++;if(i===k.length)return k[i-1][1];let [a,x]=k[i-1],[b,y,e=sm]=k[i];return lerp(x,y,e(t,a,b))};
  const pt=(t,k)=>k[0].slice(1).map((_,j)=>at(t,k.map(p=>[p[0],p[j+1]])));
  const defaultLine='#38253e', paper='#fffaf0';
  c.lineJoin='round';c.lineCap='round';
  let halo=0;
  function isolate(f){c.save();f();c.restore()}
  function loc(x,y,r,sx,sy,draw){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);draw();c.restore()}
  function group(x,y,s,draw,r=0){loc(x,y,r,s,s,draw)}
  function fade(a,f){if(a>0){const old=c.globalAlpha;c.globalAlpha*=sat(a);f();c.globalAlpha=old}}
  let edged=false;
  function edge(w,draw){
    if(edged||!w){draw();return}
    edged=true;halo=w;draw();halo=0;draw();edged=false
  }
  function colorStop(g,p){p.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(p.length-1),s));return g}
  const grad=(x,y,u,v,...p)=>colorStop(c.createLinearGradient(x,y,u,v),p);
  const vert=(y,v,...p)=>grad(0,y,0,v,...p);
  function draw(path,fill,stroke,w=2){
    if(halo){
      if(!stroke || stroke==='none')return;
      c.strokeStyle=paper;c.lineWidth=w+2*halo;c.stroke(path);
      if(fill){c.fillStyle=paper;c.fill(path)}return
    }
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(stroke&&w>0){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path)}
  }
  function path(d,...p){draw(typeof d==='string'?new Path2D(d):d,...p)}
  function box(x,y,w,h,r,...p){let b=new Path2D();b.roundRect(x,y,w,h,r);draw(b,...p)}
  function rect(x,y,w,h,fill){if(!halo){c.fillStyle=fill;c.fillRect(x,y,w,h)}}
  function oval(x,y,w,h,...p){if(w<=0||h<=0)return;const b=new Path2D();b.ellipse(x,y,w,h,0,0,tau);draw(b,...p)}
  function ball(x,y,r,...p){oval(x,y,r,r,...p)}
  function poly(v,...p){let b=new Path2D();b.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)b.lineTo(v[i],v[i+1]);b.closePath();draw(b,...p)}
  function line(v,color=defaultLine,w=2){if(halo)return;let b=new Path2D();b.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)b.lineTo(v[i],v[i+1]);draw(b,null,color,w)}
  function curve(v,color=defaultLine,w=2){if(halo)return;let b=new Path2D();b.moveTo(v[0],v[1]);if(v.length===6)b.quadraticCurveTo(...v.slice(2));else b.bezierCurveTo(...v.slice(2));draw(b,null,color,w)}
  function clip(d,f){if(!halo)isolate(()=>{c.clip(typeof d==='string'?new Path2D(d):d);f()})}
  function glow(x,y,rx,ry,col,strong=1){
    if(halo||rx<=0||ry<=0)return;
    fade(strong,()=>loc(x,y,0,rx,ry,()=>{let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(-1,-1,2,2,g)}))
  }
  const typeface='"PingFang SC","Microsoft Yahei","Noto Sans CJK SC",sans-serif';
  function text(v,x,y,size,fill,stroke,w=2,style='900',family=typeface,align='center'){
    if(halo)return;c.font=style+' '+size+'px '+family;c.textAlign=align;c.textBaseline='middle';
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.strokeText(v,x,y)}
    if(fill){c.fillStyle=fill;c.fillText(v,x,y)}
  }
  function heart(x,y,s,fill='#ff6686',stroke=defaultLine,w=2,r=0){
    if(s>0)group(x,y,s/20,()=>path('M0 17Q-5 14 -16 2C-28 -14 -10 -24 0 -12C10 -24 28 -14 16 2Q6 14 0 17Z',fill,stroke,20*w/s),r)
  }
  function star(x,y,n,ro,ri,...p){let v=[];for(let i=0;i<n*2;i++){let r=i%2?ri:ro;v.push(x+r*sin(i*pi/n),y-r*cos(i*pi/n))}poly(v,...p)}
  function shine(x,y,s,fill='#fffdf2',r=0){
    if(s>0)group(x,y,s/12,()=>path('M0 -14Q1 -2 11 0Q1 2 0 14Q-1 2 -11 0Q-1 -2 0 -14Z',fill),r)
  }
  function shadow(x,y,w,h,a=.19,col='#63394e'){fade(a,()=>oval(x,y,w,h,col))}
  function camera(x,y,z,r,draw){loc(480,270,r,z,z,()=>{c.translate(-x,-y);draw()})}
  return {c,pi,tau,sin,cos,sqrt,pow,abs,max,min,hypot,atan2,sat,lerp,rnd,lin,sm,out,pop,jump,win,at,pt,beat,ink:defaultLine,paper,edge,get outline(){return halo},
    loc,group,isolate,fade,path,box,rect,oval,ball,poly,line,curve,clip,grad,vert,glow,text,typeface,heart,star,shine,shadow,camera}
}
