// Browser script. Each frame is a pure function of absolute song time in seconds.
window.PixelMV = (() => {
  const frame = 1 / (Number(new URLSearchParams(location.search).get('fps')) || 30);
  function checkRange(item, name, previousEnd, duration) {
    if (!Number.isFinite(item.start) || !Number.isFinite(item.end) ||
        item.start < previousEnd || item.start >= item.end || item.end > duration + 1e-6) {
      throw Error(name + ' has an invalid range or overlaps its predecessor');
    }
  }

  function checkCues(cues, duration) {
    let last = 0;
    for (const [i, cue] of cues.entries()) {
      checkRange(cue, 'Cue ' + i, last, duration);
      last = cue.end;
      if (!cue.text) throw Error('Empty cue ' + i);
      const times = cue.times ?? cue.estimatedWordTimes;
      if (!times) continue; // Line-only timing is shown in the base colour.
      if (times.length !== Array.from(cue.text).length) throw Error('Character count mismatch in cue ' + i);
      let end = cue.start;
      for (const [a, b] of times) {
        checkRange({start: a, end: b}, 'Character in cue ' + i, end, cue.end);
        end = b;
      }
    }
  }

  // Layout in stage coordinates. The renderer, contact checks and decoded-video
  // sampler share just the glyph geometry, never the measured colour progress.
  function phraseLayout(g, cue, t) {
    const chars=Array.from(cue.text), times=cue.times ?? cue.estimatedWordTimes;
    let size=36;
    const gap=i=>!i?0:cue.phraseBreaks?.includes(i)?6:2;
    const font=()=> '900 '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    g.font=font();
    const total=chars.reduce((w,ch,i)=>w+g.measureText(ch).width+gap(i),0);
    const fit=Math.min(1,876/total);
    size*=fit;
    g.font=font();
    const widths=chars.map(ch=>g.measureText(ch).width);
    let x=480-widths.reduce((w,v,i)=>w+v+gap(i)*fit,0)/2;
    const cells=chars.map((ch,i)=>{
      const w=widths[i];
      x+=gap(i)*fit;
      const cell={ch,x:x+w/2,y:494.5,w,zoom:1};
      x+=w;
      return cell
    });
    const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
    for(const [a,b] of cue.lift||[]){
      const end=times[b-1][1], span=end-times[a-1][0];
      // Stagger the attack. Release the word together without moving its neighbours.
      const release=Math.min(.86,span*.34,(end-times[b-1][0])*.72);
      for(let i=a-1;i<b;i++){
        const start=times[i][0];
        const attack=Math.min(.16,end-start-release);
        const rise=Math.min(5.5,span*6)*smooth((t-start)/attack)*smooth((end-t)/release);
        cells[i].y-=rise*fit;
        cells[i].zoom+=rise*.0078
      }
    }
    return {cells,size,font:g.font}
  }

  function phrases(g,cue,t,style,visit) {
    const {cells,size}=phraseLayout(g,cue,t), times=cue.times ?? cue.estimatedWordTimes;
    if(cue.tailFade && times){
      // Cue ends are exclusive. Finish on a sampled frame, never erase the
      // first fully sung frame just to make room for a fade.
      const last=Math.ceil(cue.end/frame-1e-7)-1;
      const full=Math.ceil(times.at(-1)[1]/frame-1e-7);
      if(last>full){
        const remaining=last-t/frame;
        if(remaining<=1e-7)return;
        g.globalAlpha*=Math.min(1,remaining/Math.min(cue.tailFade/frame,last-full));
      }
    }
    const shade=g.createLinearGradient(0,443,0,540);
    shade.addColorStop(0,'#28142800');shade.addColorStop(1,'#26132a38');
    g.fillStyle=shade;g.fillRect(0,443,960,97);
    g.lineJoin=g.lineCap='round';g.textBaseline='middle';g.textAlign='center';
    const stroke=(ch,color,w,dy=0)=>{
      g.strokeStyle=color;g.lineWidth=w*size/36;g.strokeText(ch,0,dy)
    };
    function fill(ch,color,w){
      stroke(ch,color,w);g.fillStyle=color;g.fillText(ch,0,0)
    }
    for(const [i,{ch,x,y,w,zoom}] of cells.entries()){
      if(!ch.trim())continue;
      if(visit)visit(x,y,w*zoom,size*zoom);
      g.save();g.translate(x,y);g.scale(zoom,zoom);
      stroke(ch,'#180e23a8',6.25,1.65);
      stroke(ch,style.outline,5.9);
      fill(ch,style.base,.74);
      if(times){
        const [a,b]=times[i];
        const progress=t+frame>=cue.end?1:(t-a)/(b-a);
        if(progress>0){
          if(progress<1){
            g.beginPath();g.rect(-w/2-2,-size,w*progress+2,2*size);g.clip()
          }
          fill(ch,style.progress,.89)
        }
      }
      g.restore()
    }
  }

  function karaoke(g, cue, t, width, height, style = {}, visit) {
    if (!cue) return;
    g.save();
    if(style.layout==='phrases'){
      g.scale(width/960,height/540);
      phrases(g,cue,t,style,visit);
      g.restore();
      return
    }
    let size = Math.round(height * 0.069);
    const font = () => { g.font = 'bold ' + size + 'px "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'; };
    font();
    while (g.measureText(cue.text).width > width * 0.86 && size > 1) { size--; font(); }
    const textWidth = g.measureText(cue.text).width;
    const left = Math.round((width - textWidth) / 2);
    const mid = Math.round(height * 0.9);
    const pad = Math.round(height * 0.024);
    const top = mid - Math.ceil(size * 0.78);
    const barHeight = 2 * (mid - top);
    const barWidth = Math.ceil(textWidth) + pad * 2;
    if (style.outline) {
      const shade = g.createLinearGradient(0, height*.78, 0, height);
      shade.addColorStop(0, '#17263400');
      shade.addColorStop(1, '#16243877');
      g.fillStyle = shade;
      g.fillRect(0, height*.78, width, height*.22);
      g.lineJoin = 'round';
      g.lineWidth = Math.max(2, size*.18);
      g.strokeStyle = style.outline;
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.strokeText(cue.text, left, mid);
    } else {
      g.fillStyle = '#43293e';
      g.fillRect(left - pad + 2, top + 3, barWidth, barHeight);
      g.fillStyle = '#fff6df';
      g.fillRect(left - pad, top, barWidth, barHeight);
      g.fillStyle = style.progress || '#c75152';
      g.fillRect(left - pad, top, barWidth, Math.max(1, Math.round(height / 160)));
    }
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillStyle = style.base || '#3b323b';
    g.fillText(cue.text, left, mid);
    const times = cue.times ?? cue.estimatedWordTimes;
    if (times) {
      const chars = Array.from(cue.text);
      let progress = 0;
      for (const [i, [start, end]] of times.entries()) {
        if (t + frame/2 <= start && t + frame < cue.end) break;
        const next = g.measureText(chars.slice(0, i + 1).join('')).width;
        const fraction = t + frame >= cue.end ? 1 : Math.min(1, (t + frame/2 - start) / (end - start));
        progress += (next - progress) * fraction;
        if (fraction < 1) break;
      }
      g.beginPath();
      g.rect(left, top, progress, barHeight);
      g.clip();
      g.fillStyle = style.progress || '#c75152';
      g.fillText(cue.text, left, mid);
    }
    g.restore();
  }

  function create(canvas, {duration, shots, cues = [], caption = karaoke}) {
    if (!Number.isFinite(duration) || duration <= 0 || !shots.length) throw Error('Missing duration or shots');
    let last = 0;
    for (const [i, shot] of shots.entries()) {
      checkRange(shot, 'Shot ' + i, last, duration);
      if (shot.start !== last || typeof shot.draw !== 'function') throw Error('Gap or missing draw at shot ' + i);
      if (shot.enter && (!i || !(shot.blend > 0 && shot.blend <= shot.end - shot.start))) {
        throw Error('Invalid transition at shot ' + i);
      }
      last = shot.end;
    }
    if (Math.abs(last - duration) > 1e-6) throw Error('Uncovered ending');
    checkCues(cues, duration);
    const {width, height} = canvas;
    const out = canvas.getContext('2d');
    out.imageSmoothingEnabled = false;
    const layers = [0, 1].map(() => {
      const layer = document.createElement('canvas');
      layer.width = width;
      layer.height = height;
      return layer.getContext('2d');
    });
    function paint(g, shot, time) {
      g.save();
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, width, height);
      const elapsed = time - shot.start;
      shot.draw(g, elapsed / (shot.end - shot.start), elapsed, time);
      g.restore();
      return g.canvas;
    }
    return function render(t) {
      if (!(t >= 0 && t < duration)) throw Error('Time outside timeline: ' + t);
      const i = shots.findIndex(shot => t < shot.end);
      const shot = shots[i];
      const current = paint(layers[0], shot, t);
      out.clearRect(0, 0, width, height);
      if (shot.enter && t < shot.start + shot.blend) {
        // Outgoing shot may continue its own motion during the overlap.
        const previous = paint(layers[1], shots[i - 1], t);
        out.save();
        shot.enter(out, previous, current, (t - shot.start) / shot.blend);
        out.restore();
      } else {
        out.drawImage(current, 0, 0);
      }
      const cue = cues.find(item => t >= item.start && t < item.end);
      caption(out, cue, t, width, height);
    };
  }
  return {create, karaoke, phraseLayout};
})();
