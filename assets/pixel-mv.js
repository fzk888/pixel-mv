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

  function karaoke(g, cue, t, width, height, style = {}) {
    if (!cue) return;
    g.save();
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
  return {create, karaoke};
})();
