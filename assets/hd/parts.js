// The body stays in grip coordinates. Animate only named groups of paths.
// Evaluate from elapsed seconds on every seek, including reverse and cut-ins.
window.drawMVProp = function(g, model, elapsed) {
  function pose(part) {
    const k=part.keys, end=k.at(-1)[0];
    const t=part.loop ? Math.max(0,elapsed)%end : Math.max(0,elapsed);
    const i=k.findIndex(row=>row[0]>t);
    if(i<0)return k.at(-1);
    const a=k[i-1], b=k[i], u=(t-a[0])/(b[0]-a[0]);
    const f=u*u*(3-2*u);
    return a.map((x,j)=>x+(b[j]-x)*f)
  }
  const states=new Map();
  for(const [d,fill,stroke,width=3.6,id] of model.paths){
    if(id){
      const part=model.parts[id], [x,y]=part.pivot;
      if(!states.has(id))states.set(id,pose(part));
      const [,dx,dy,angle,scale,alpha]=states.get(id);
      if(!alpha)continue;
      g.save();
      g.translate(x+dx,y+dy);
      g.rotate(angle*Math.PI/180);
      g.scale(scale,scale);
      g.translate(-x,-y);
      g.globalAlpha*=alpha
    }
    const path=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(path)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(path)}
    if(id)g.restore()
  }
}
