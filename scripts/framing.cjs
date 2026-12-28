// Read the same renderer, camera and trace as the movie. Never infer that
// unmarked scenery is empty, or that a foreground object is a person.
const fs = require('node:fs');
const path = require('node:path');

// Keep both edits on the same clock. Sample only frames inside the requested cut.
async function openingSheet(page, shots, output, count, fps, file, windows) {
  const frames=[];
  for(const [start,end] of windows){
    const a=Math.ceil(start*fps), b=Math.min(count,Math.ceil(end*fps));
    if(b<=a)continue;
    frames.push(...new Set([a,Math.floor((a+b)/2),b-1]));
  }
  if(!frames.length)return;
  const samples=frames.map(frame=>{
    const time=frame/fps;
    const index=shots.findLastIndex(s=>s.start<=time);
    return {frame,songTime:+time.toFixed(6),shot:index+1,size:shots[index]?.size};
  });
  const jpg=await page.evaluate(async ({samples,fps})=>{
    const c=document.createElement('canvas'), ctx=c.getContext('2d');
    const video=document.querySelector('#video');
    c.width=3*387;c.height=Math.ceil(samples.length/3)*243;
    ctx.fillStyle='#10232a';ctx.fillRect(0,0,c.width,c.height);
    ctx.imageSmoothingQuality='high';ctx.font='15px "Microsoft YaHei",sans-serif';
    for(const [i,{frame,shot,size}] of samples.entries()){
      await window.mv.render(frame/fps);
      const x=i%3*387,y=Math.floor(i/3)*243;
      ctx.drawImage(video,x,y,384,216);
      ctx.fillStyle='#ffde97';ctx.fillText((frame/fps).toFixed(2)+' s',x+9,y+235);
      ctx.fillStyle='#ceede9';ctx.fillText('#'+shot+'  '+(size||''),x+98,y+235);
    }
    return c.toDataURL('image/jpeg',.94).split(',')[1];
  },{samples,fps});
  fs.writeFileSync(path.join(output,file),Buffer.from(jpg,'base64'),{flag:'wx'});
  return {file,samples};
}

module.exports = async function framing(page, timeline, output, start, frameCount, fps, timeAt) {
  const {shots} = JSON.parse(fs.readFileSync(timeline, 'utf8').replace(/^\uFEFF/, ''));
  const samples = [];
  const boundary = t => Math.ceil((t - start) * fps - 1e-7);
  for (const [i, shot] of shots.entries()) {
    const first = Math.max(0, boundary(shot.start));
    const end = Math.min(frameCount, boundary(shot.end));
    if (end <= first) continue;
    // The incoming blend lasts at most 30% of a shot. Leave the last column
    // on the last actual frame, where a push-in can clip a face or a prop.
    const frames = [...new Set([first + Math.floor((end-first)*.32), first + Math.floor((end-first)/2), end-1])];
    samples.push({shot:i+1, size:shot.size, frames, times:frames.map(timeAt), follow:shot.hd?.follow,
      layers:shot.hd?.layers.map(({companion,pose})=>({support:!!companion,pose})) || []});
  }
  if (!samples.length) throw Error('所选区间内没有可取样的镜头');
  fs.mkdirSync(path.dirname(output), {recursive:true});
  fs.mkdirSync(output);
  let opening,followThrough;
  if(start===0){
    opening=await openingSheet(page,shots,output,frameCount,fps,'opening.jpg',[[0,.3],[.3,.8],[.8,2]]);
    followThrough=await openingSheet(page,shots,output,frameCount,fps,'follow-through.jpg',[[2,3.5],[3.5,5],[5,8]]);
  }
  const report = [];
  for (let offset=0; offset<samples.length; offset+=6) {
    const file = 'framing-'+String(offset/6+1).padStart(3,'0')+'.jpg';
    const {jpg,rows} = await page.evaluate(async ({list,file}) => {
      const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
      const video = document.querySelector('#video');
      // Redraw each carried object by itself, using the actual grip, rotation
      // and camera. A layer can include two people as well as the object.
      const mask=new OffscreenCanvas(480,270), ink=mask.getContext('2d',{willReadFrequently:true});
      window.mv.measureProp=(source,t,label,turn,context)=>{
        ink.resetTransform();
        ink.clearRect(0,0,480,270);
        const m=source.getTransform(), k=480/source.canvas.width;
        ink.setTransform(m.a*k,m.b*k,m.c*k,m.d*k,m.e*k,m.f*k);
        ink.lineJoin=ink.lineCap='round';
        HDProps(ink,HDSceneKit(ink,{},t),t,label,turn,context);
        const rgba=ink.getImageData(0,0,480,270).data;
        let l=480,r=0,a=270,b=0;
        for(let y=0,i=3;y<270;y++)for(let x=0;x<480;x++,i+=4){
          if(rgba[i]<64)continue;
          l=Math.min(l,x);a=Math.min(a,y);r=Math.max(r,x+1);b=y+1;
        }
        if(r>l)return {label,bounds:[l*2,a*2,r*2,b*2]};
      };
      const W=384, H=216, bar=27;
      canvas.width=3*(W+3); canvas.height=list.length*(H+bar);
      g.fillStyle='#10232a'; g.fillRect(0,0,canvas.width,canvas.height);
      g.imageSmoothingQuality='high';
      g.font='14px "Microsoft YaHei",sans-serif';
      const rows=[];
      for (const [i,s] of list.entries()) {
        const row = {shot:s.shot, size:s.size, file, row:i+1, samples:[]};
        rows.push(row);
        for (const [j,frame] of s.frames.entries()) {
          const time=s.times[j];
          await window.mv.render(time);
          const trace=window.mv.trace || [];
          const boxes=[];
          function add(role,label,bounds) {
            const [l,t,r,b]=bounds;
            const width=Math.max(0,Math.min(960,r)-Math.max(0,l))/960;
            const height=Math.max(0,Math.min(540,b)-Math.max(0,t))/540;
            if(width && height) boxes.push({role,label,width:+width.toFixed(3),height:+height.toFixed(3)});
          }
          for(const {layer,name,pose,bounds,model} of trace) {
            if(s.layers[layer]?.pose!==pose)throw Error('镜头 '+s.shot+' 的自绘动作未执行，请检查工程播放器');
            if(name==='object' && trace.measured?.some(box=>box.label===model))continue;
            const prop=/^(陈设\/|object$|letter$|star$|jewel$)/.test(name);
            const extra=s.layers[layer]?.support || name.startsWith('配角/') || name==='dog';
            if(s.follow==='prop' && !prop && !extra) continue;
            add(prop?'prop':extra?'support':'lead',pose||name,bounds);
          }
          for(const box of trace.measured||[]) add('prop',box.label,box.bounds);
          const captionRisks=window.mv.audit?.captionRisks?.slice();
          row.samples.push({frame,songTime:+time.toFixed(6),boxes,captionRisks});
          const pct=v=>Math.round(v*100)+'%';
          const tags=[s.follow==='prop'?'跟物':''];
          if(captionRisks?.length)tags.push('查字幕遮挡');
          for(const [role,caption] of [['lead','主体高'],['support','配角高'],['prop','物宽']]) {
            const values=boxes.filter(b=>b.role===role).map(b=>role==='prop'?b.width:b.height);
            if(values.length) tags.push(caption+pct(Math.max(...values)));
          }
          const x=j*(W+3),y=i*(H+bar);
          g.drawImage(video,x,y,W,H);
          g.fillStyle='#ffde97';
          g.fillText('#'+s.shot+'  '+s.size+'  '+time.toFixed(2)+'s',x+6,y+H+18);
          g.fillStyle=captionRisks?.length?'#ff9980':'#ceede9';
          g.fillText(tags.filter(Boolean).join('   '),x+149,y+H+18,W-154);
        }
      }
      return {jpg:canvas.toDataURL('image/jpeg',.94).split(',')[1],rows};
    }, {list:samples.slice(offset,offset+6),file});
    fs.writeFileSync(path.join(output,file),Buffer.from(jpg,'base64'),{flag:'wx'});
    report.push(...rows);
  }
  fs.writeFileSync(path.join(output,'framing.json'),JSON.stringify({fps,songStart:start,opening,followThrough,shots:report},null,2),{flag:'wx'});
  console.log(samples.length,'shots ·',Math.ceil(samples.length/6),'sheets ·',output);
};
