// A deterministic, seekable scene list. A hand-off can paint over both sides of a cut.
function direct(canvas,film,{duration,lyrics=[],color='#ff665e',base='#fffef7',outline='#2d1e35',caption,paperTexture=true,originals}={}) {
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),p=pen(c);
  const {sat,sm,lin,lerp,rnd,fade,rect,vert,text,isolate,typeface}=p;
  const q=new URLSearchParams(location.search);
  const view=q.get('view')||'', playback=!q.has('export');
  if(!(duration>0)||!Number.isFinite(duration))throw Error('Expected a positive duration');
  // Use the stage grid during audio playback. Pause and export keep the full raster.
  let scale;
  function resize(next){
    if(scale===next)return;
    scale=next;canvas.width=960*scale;canvas.height=540*scale;
    c.lineJoin='round';c.lineCap='round';
  }
  resize(q.has('studio2x')||playback?2:1);
  let traces=[];
  function bounds(x,y,w,h){
    const m=c.getTransform(),corners=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([i,j])=>m.transformPoint(new DOMPoint(i,j)));
    const xs=corners.map(a=>a.x/scale),ys=corners.map(a=>a.y/scale);
    return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
  }
  function record(name,label,x,y,w,h,pose){
    traces.push({layer:traces.length,name,pose,model:label,bounds:bounds(x,y,w,h)})
  }
  p.record=record;
  if(originals)p.portraits=bindCast(p,originals);
  const marks={},contacts=[],zones=new Map(),captionRisks=[],armSpans={};
  // The QA player reads the actual draw transforms, not the story's target values.
  if(q.has('measure')||q.has('export')){
    p.avoidCaption=(name,x,y,w,h)=>{if(!p.outline)zones.set(name,bounds(x,y,w,h))};
    p.contact=(label,a,b,limit=1)=>{if(!p.outline)contacts.push([label,a,b,limit])};
    p.armSpan=(id,length)=>{if(!p.outline)armSpans[id]=Math.max(armSpans[id]||0,length)};
    p.tag=(name,x=0,y=0,local=null)=>{
      if(p.outline)return;
      const pos=c.getTransform().transformPoint(new DOMPoint(x,y));
      const pt=local?local.transformPoint(pos):{x:pos.x/scale,y:pos.y/scale};
      marks[name]=[pt.x,pt.y]
    }
  }
  const filmObj=film(p,ensemble(p)),{shots,overlay,bridges=[],cover}=filmObj;
  if(!shots?.length||shots[0].start!==0)throw Error('Start the scene list at t=0');
  for(let i=0;i<shots.length;i++){
    const s=shots[i],end=shots[i+1]?.start??duration;
    if(!(s.start<end)||typeof s.draw!=='function')throw Error('Invalid shot '+(i+1));s.end=end
  }
  for(const r of lyrics){
    if(!r.text||!r.times||Array.from(r.text).length!==r.times.length||!(r.start>=0&&r.start<r.end&&r.end<=duration)||r.times.some(([a,b],i)=>!(a>=r.start&&a<b&&b<=r.end)||i&&a<r.times[i-1][1]-1e-6))throw Error('Check lyric times: '+r.text)
  }
  let pattern;
  if(paperTexture){
    const a=document.createElement('canvas');a.width=320;a.height=320;
    const g=a.getContext('2d',{willReadFrequently:true}),d=g.createImageData(320,320);
    for(let k=0;k<d.data.length;k+=4){
      let v=rnd(k+.7);
      d.data[k]=d.data[k+1]=d.data[k+2]=v>.54?255:30;d.data[k+3]=Math.round(Math.abs(v-.54)*15)
    }
    g.putImageData(d,0,0);pattern=c.createPattern(a,'repeat')
  }
  function print(){
    if(pattern)isolate(()=>{
      const vignette=c.createRadialGradient(482,224,191,480,246,630);
      vignette.addColorStop(0,'#ffdfaf08');vignette.addColorStop(.67,'#92384c06');vignette.addColorStop(1,'#45133c44');
      rect(0,0,960,540,vignette);c.resetTransform();rect(0,0,canvas.width,canvas.height,pattern)
    })
  }
  function karaoke(t) {
    const r=lyrics.find(row=>row.start<=t&&t<row.end);
    if(!r)return;
    if(caption?.layout==='phrases'){
      const seen=new Set();
      PixelMV.karaoke(c,r,t,960,540,caption,(x,y,w,h)=>{
        for(const [name,[left,top,right,bottom]] of zones){
          if(right>x-w/2-4 && left<x+w/2+4 && top<y+h/2+4 && bottom>y-h/2-4)seen.add(name)
        }
      });
      captionRisks.push(...seen);
      return
    }
    let size=34;
    const letters=Array.from(r.text);
    c.font='900 '+size+'px '+typeface;
    let width=letters.reduce((v,a)=>v+c.measureText(a).width,0);
    if(width>884)size*=884/width;
    c.font='900 '+size+'px '+typeface;
    const widths=letters.map(a=>c.measureText(a).width);
    let x=480-widths.reduce((a,b)=>a+b,0)/2,y=496;
    // Use the actual line width, not a fixed full-width no-go strip.
    for(const [name,[l,top,right,bottom]] of zones){
      if(right>x-4 && l<964-x && top<y+size/2+4 && bottom>y-size/2-4)captionRisks.push(name)
    }
    let progress=x;
    for(let i=0;i<letters.length;i++)progress+=lin(t,...r.times[i])*widths[i];
    const layer=(fill,stroke,lw,dy=0)=>{
      let sx=x;
      letters.forEach((s,i)=>{text(s,sx+widths[i]/2,y+dy,size,fill,stroke,lw);sx+=widths[i]})
    };
    rect(0,443,960,97,vert(443,540,'#28142800','#26132a38'));
    layer(null,'#180f22a8',7.6,2.5);
    layer(base,outline,6.8);layer(base,base,.92);
    if(progress>x)isolate(()=>{c.beginPath();c.rect(x-5,y-31,progress-x+5,62);c.clip();layer(color,color,1.14)})
  }
  function render(t){
    t=Math.max(0,Math.min(t,duration-1e-6));
    c.setTransform(scale,0,0,scale,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
    rect(0,0,960,540,'#fff0db');
    const i=shots.findLastIndex(s=>s.start<=t),s=shots[i];
    for(const id in marks)delete marks[id];contacts.length=0;
    for(const id in armSpans)delete armSpans[id];
    zones.clear();captionRisks.length=0;
    traces=[];isolate(()=>s.draw(t,t-s.start,(t-s.start)/(s.end-s.start),s));
    for(let b of bridges)if(t>=b[0]&&t<b[1])isolate(()=>b[2]((t-b[0])/(b[1]-b[0]),t));
    print();
    if(overlay&&!view.includes('clean'))isolate(()=>overlay(t,i,s));
    if(!view.includes('clean')&&!view.includes('mute'))isolate(()=>karaoke(t));
    if(view.includes('lines')){
      c.strokeStyle='#b0237e';c.lineWidth=1;
      for(const {bounds:[l,top,r,b]} of traces)c.strokeRect(l,top,r-l,b-top)
    }
    return canvas
  }
  const ready=Promise.all([document.fonts.ready,p.portraits?.available,filmObj.ready]).then(()=>render(0));
  if(playback){
    const player=document.querySelector('audio');
    if(player){
      let frame;
      const sync=()=>{
        cancelAnimationFrame(frame);
        const live=!player.paused&&!player.ended;
        resize(live&&!q.has('studio2x')?1:2);
        render(player.currentTime);
        if(live)frame=requestAnimationFrame(sync)
      };
      for(let ev of ['play','pause','seeked','seeking','ended'])player.addEventListener(ev,sync);
      function toggle(){player.paused?player.play():player.pause()}
      canvas.onclick=toggle;
      document.addEventListener('keydown',e=>{
        if(e.target===player)return;
        if(e.code==='Space'){e.preventDefault();toggle()}
        if(e.code==='ArrowLeft'||e.code==='ArrowRight'){player.pause();player.currentTime=Math.max(0,Math.min(duration,player.currentTime+(e.code==='ArrowLeft'?-1:1)/30))}
      })
    }
  }
  return {ready,render,duration,shots,cover,marks,get trace(){return traces},get audit(){
    const cast=traces.filter(({name,bounds:[l,t,r,b]})=>name!=='object'&&r>0&&b>0&&l<960&&t<540)
      .map(({name,model})=>[name,model||'']);
    return {marks,contacts,captionRisks,cast,armSpans}
  }}
}
