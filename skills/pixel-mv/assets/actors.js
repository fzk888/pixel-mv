// A whole drawing is the smallest movable object. Never re-project a face.
(function(root){
'use strict';
const data=root.PixelCastData;
const catalog=data?Promise.resolve(data.catalog):fetch('motion/catalog.json').then(r=>r.json());
const cache=new Map(), clips=new Map();
function stage(w,h){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;return canvas;
}
// Key only light matte regions. Enclosed small white areas (eyes, shoes,
// shirt highlights) stay opaque. This is done once at load, not during playback.
function key(ctx,w,h,{sheet,matte}){
  const coast=matte==='coast';
  const threshold=coast?239:218;
  const frame=ctx.getImageData(0,0,w,h), rgba=frame.data, n=w*h;
  const flags=new Uint8Array(n), queue=new Int32Array(n);
  for(let i=0;i<n;i++){
    const k=i*4;
    if(Math.min(rgba[k],rgba[k+1],rgba[k+2])>threshold)flags[i]=1;
  }
  let len=0;
  function push(at){if(flags[at]===1){flags[at]=2;queue[len++]=at;}}
  for(let i=0;i<n;i++){
    if(flags[i]!==1)continue;
    len=0;push(i);
    for(let j=0;j<len;j++){
      const p=queue[j];if(p%w)push(p-1);if(p%w!==w-1)push(p+1);push(p-w);push(p+w);
    }
    // White gaps trapped between two actors and below the umbrella canopy.
    const mid=queue[len>>1], x=(mid%w)*3/w%1, y=mid/w/h;
    const gap=coast ?
      (sheet<2 && len>650) || (sheet===1 && y>.69 && y<.85 && x>.32 && x<.70 && len>100) :
      (sheet<2 && len>950) ||
      (sheet===2 && y>.7 && y<.82 && x>.44 && x<.60 && len>110);
    if(!gap && len<5800 && i>w && i<n-w)continue;
    for(let j=0;j<len;j++)rgba[queue[j]*4+3]=0;
  }
  for(let i=w;i<n-w;i++){
    const k=i*4;
    if(!rgba[k+3]||rgba[k]<65||rgba[k+2]<65)continue;
    if(!rgba[k-1]||!rgba[k+7]||!rgba[k-w*4+3]||!rgba[k+w*4+3]){
      const alpha=1-Math.min(rgba[k],rgba[k+1],rgba[k+2])/255;
      for(let j=k;j<k+3;j++)rgba[j]=(rgba[j]-255*(1-alpha))/alpha;
      rgba[k+3]=255*alpha;
    }
  }
  ctx.putImageData(frame,0,0);
  return rgba;
}
function separate(img,rows){
  const w=img.naturalWidth,h=img.naturalHeight;
  const board=stage(w,h),g=board.getContext('2d',{willReadFrequently:true});
  g.drawImage(img,0,0);
  const px=rows[0].matte==='alpha'?g.getImageData(0,0,w,h).data:key(g,w,h,rows[0]);
  function boundaries(length,a,b,alongX){
    const count=new Int32Array(length);
    for(let j=a;j<b;j++)for(let i=0;i<length;i++){
      const k=4*(alongX?j*w+i:i*w+j);
      if(px[k+3]>100&&px[k]<204)count[i]++;
    }
    return [0,...[1,2].map(t=>{
      const center=Math.round(length*t/3),radius=Math.round(length*.075);
      let best=center;
      for(let i=center-radius;i<=center+radius;i++){
        if(count[i]*length+Math.abs(i-center)<count[best]*length+Math.abs(best-center))best=i;
      }
      return best;
    }),length];
  }
  const ys=boundaries(h,0,w,false);
  for(const row of rows){
    const a=ys[row.row],b=ys[row.row+1],xs=boundaries(w,a,b,true);
    const frames=xs.slice(0,3).map((start,i)=>{
      const stop=xs[i+1];
      let left=stop,right=start,top=b,bottom=a;
      for(let y=a;y<b;y++)for(let x=start;x<stop;x++){
        if(px[4*(y*w+x)+3]<128)continue;
        left=Math.min(x,left);right=Math.max(x,right);
        top=Math.min(top,y);bottom=Math.max(bottom,y);
      }
      if(right<=left||bottom<=top)throw Error('Empty pose '+row.id);
      // Keep standing feet planted when a hand or a sound mark extends sideways.
      let anchor=(left+right)/2;
      if(row.anchor==='feet'||/^(boy|girl)\.(wave|reach|cry|call|sing|listen|shy|letter)$/.test(row.id)){
        let lo=right,hi=left;
        for(let y=bottom-12;y<=bottom;y++)for(let x=left;x<=right;x++){
          if(px[4*(y*w+x)+3]>128){lo=Math.min(x,lo);hi=Math.max(x,hi)}
        }
        anchor=(lo+hi)/2;
      }
      return {x:left,y:top,w:right-left+1,h:bottom-top+1,anchor:anchor-left};
    });
    const height=Math.max(...frames.map(f=>f.h));
    const width=Math.max(...frames.map(f=>f.w));
    clips.set(row.id,{...row,board,frames,height,width});
  }
}
async function load(ids){
  const rows=await catalog;
  const extras = window.PixelGestures?.clips || [];
  const active = extras.filter(c => !ids || ids.includes(c.id));
  const sheets=new Set(rows.filter(r=>!ids||ids.includes(r.id)||active.some(c=>c.base===r.id)).map(r=>r.sheet));
  await Promise.all([...sheets].map(i=>{
    if(!cache.has(i)){
      const img=new Image();img.src=data?data.sheets[i]:'motion/'+i+'.png';
      cache.set(i,img.decode().then(()=>separate(img,rows.filter(r=>r.sheet===i))));
    }
    return cache.get(i);
  }));
  for(const c of active){
    const base=clips.get(c.base);
    clips.set(c.id,{...c,height:base.height,width:base.width,frames:base.frames});
  }
  return rows.concat(extras);
}
function at(id,u){
  const type=id.split('.')[1];
  if(['walk','run','rush'].includes(type))return [0,1,2,1][Math.min(3,Math.floor(u*4))];
  if(type==='jump')return u<.21?0:u<.78?1:2;
  if(type==='five')return u<.32?0:u<.53?1:2;
  return u<.29?0:u<.64?1:2;
}
function draw(g,id,phase,x,ground,height,options={}){
  const c=clips.get(id);if(!c)throw Error('Missing motion '+id);
  const u=Math.max(0,Math.min(1,phase)),i=options.frame??at(id,u);
  if(c.base){
    g.save();g.translate(Math.round(x),Math.round(ground));
    if(options.flip)g.scale(-1,1);
    try { PixelGestures.draw(g,c,options.frame==null?u:[.05,.45,.95][i],height); }
    finally { g.restore(); }
    return i;
  }
  const f=c.frames[i];
  const ratio=height/c.height;
  let lift=0;
  if(!options.still){
    if(id.endsWith('.jump'))lift=Math.max(0,Math.sin((u-.19)*Math.PI/.62))*.19;
    if(/\.(run|rush|walk)$/.test(id))lift=Math.abs(Math.sin(u*2*Math.PI))*.028;
  }
  const w=Math.round(f.w*ratio),h=Math.round(f.h*ratio);
  g.save();g.translate(Math.round(x),Math.round(ground-height*lift));
  if(options.flip)g.scale(-1,1);
  const m=g.getTransform();
  g.imageSmoothingEnabled=ratio*Math.hypot(m.a,m.b)<1;
  g.imageSmoothingQuality='high';
  g.drawImage(c.board,f.x,f.y,f.w,f.h,-Math.round(f.anchor*ratio),-h,w,h);
  g.restore();
  return i;
}
// A local frame at a pose landmark. Offsets and prop size use 100 units per actor height.
function attach(g,x,ground,height,anchor,paint,{flip=false,angle=0}={}){
  g.save();
  g.translate(Math.round(x),Math.round(ground));
  g.rotate(angle);
  g.scale((flip?-1:1)*height/100,height/100);
  g.translate(anchor[0],anchor[1]);
  try { paint(g); } finally { g.restore(); }
}
root.PixelCast={load,draw,at,clips,catalog,attach};
})(window);
