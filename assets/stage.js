// Shot-local scenery and timed feedback. All positions use the 960 x 540 studio grid.
window.PixelStage = (() => {
  const pool = document.createElement('canvas');
  const round = Math.round;
  function reflect(g, {line, height, opacity=.38, ripple=4}, t) {
    // Mirror the current composited shoreline. Snapshot once before breaking into strips.
    const k=g.canvas.width/960, w=g.canvas.width, h=round(height*k);
    if(pool.width!==w || pool.height!==h){pool.width=w;pool.height=h}
    const m=pool.getContext('2d');
    m.setTransform(1,0,0,-1,0,h);
    m.clearRect(0,0,w,h);
    m.drawImage(g.canvas,0,round(line*k)-h,w,h,0,0,w,h);
    g.save();
    g.globalAlpha*=opacity;
    for(let y=0;y<height;y+=2){
      const dx=round(ripple*(.3+.7*y/height)*Math.sin(3*t+y*1.7)+ripple*.4*Math.sin(y*5+t));
      const strip=Math.min(2,height-y);
      g.drawImage(pool,0,y*k,w,strip*k,dx,line+y,960,strip);
    }
    g.restore();
  }

  function depth(g,s,u,t,images,front) {
    for(const layer of s.layers||[]){
      if(!!layer.front!==front)continue;
      const {image,travel=0,x=0,y=0,width=960,height=540}=layer;
      const distance=travel*(s.move==='left'?1-u:u);
      g.drawImage(images[image],round(x-distance),y,width,height);
    }
    if(s.reflection && !!s.reflection.front===front) reflect(g,s.reflection,t);
  }

  // Events use absolute time. Replaying a shot or seeking into a transition is deterministic.
  function events(g,list,t) {
    for(const event of list||[]){
      const {kind,at,x,y,color='#ffdb72',duration=.38}=event;
      const p=(t-at)/duration;
      if(p<0 || (p>=1 && kind==='pulse'))continue;
      g.save();
      g.fillStyle=color;
      if(kind==='pulse'){
        g.globalAlpha*=1-p;
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4, r=(event.radius??52)*(.22+.78*p);
          g.fillRect(round(x+r*Math.cos(a))-3,round(y+r*Math.sin(a))-3,6,6);
        }
      }else if(kind==='meter'){
        const {from=0,to=1,steps=10}=event;
        const value=from+(to-from)*Math.min(1,p);
        g.fillStyle='#11172cef';g.fillRect(x-6,y-6,steps*16+10,26);
        for(let j=0;j<steps;j++){
          g.fillStyle=j<round(steps*value)?color:'#39405a';
          g.fillRect(x+j*16,y,14,14);
        }
      }
      g.restore();
    }
  }
  return {depth,reflect,events};
})();
