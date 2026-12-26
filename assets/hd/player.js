// A shot owns its composition. Only the gallery uses the complete demo scenes.
window.PixelHD = (() => {
  const poses = {
    walk:'双人/01-牵手同行', dog:'配角/06-柯基-奔跑', spin:'单人/女生-08-转圈',
    winter:'双人/冬装击掌', selfie:'双人/04-自拍', together:'双人/07-并肩依偎'
  };
  const sprites = Object.create(null);
  async function load(layers, catalog, url) {
    const names = new Set(layers.map(item => {
      const name = item.sprite || poses[item.motion];
      if (!Object.hasOwn(catalog, name)) throw Error('未知高清素材 '+JSON.stringify(item));
      return name;
    }));
    await Promise.all(Array.from(names, async name => {
      const im = new Image();
      im.src = url(catalog[name]);
      await im.decode();
      sprites[name] = im;
    }));
  }
  const actors = () => Object.fromEntries(Object.entries(poses).map(([k,v]) =>
    [k==='together'?'lean':k, sprites[v]]));
  function render(g, shot, time, bands, beat) {
    const hd = shot.hd;
    const age = time - (hd.origin ?? shot.start);
    const images = actors(), art = HDSceneKit(g, images, time);
    const params = {g, shot, time, age, art, bands, beat, sprites};
    g.save();
    g.imageSmoothingEnabled = true;
    g.lineJoin = g.lineCap = 'round';
    if (hd.background) art.sky(...hd.background, 540);
    window.customActions[shot.action]?.(params);
    for (const item of hd.layers) {
      const t = age - (item.at ?? 0);
      if (t < 0 || age >= (item.until ?? Infinity)) continue;
      const local = t * (item.speed ?? 1);
      const [x,y,scale,angle] = [1,2,3,4].map((col) =>
        HDMotion.track(t, ...item.keys.flatMap(k => [k[0], k[col] ?? 0])));
      art.at(x,y,scale,() => {
        if (item.sprite) {
          const im = sprites[item.sprite];
          g.drawImage(im,-im.width/2,-im.height);
        } else if (item.motion === 'together') {
          g.translate(-512,-730);
          HDTogether(g,images,art,local);
        } else {
          HDMotion.animate(g,images,local,art).actor(item.motion,0,0,1);
        }
      },angle);
    }
    if (hd.front) window.customActions[hd.front](params);
    g.restore();
  }
  async function init(shots) {
    const catalog = await (await fetch('hd/catalog.json')).json();
    await load(shots.flatMap(s=>s.hd?.layers || []),catalog,key=>'hd/art/'+key+'.webp');
  }
  // Offline gallery only. The five examples never enter the song planner.
  function demo(g,style,t) {
    const images = {...actors(), bunny:sprites['配角/07-白兔-熟睡'], hug:sprites['双人/06-拥抱']};
    const motion = HDMotion.animate(g, images, t, HDSceneKit(g,images,t));
    HDSceneKit(g,images,t,Path2D,motion).render(style);
  }
  return {load, init, render, demo, poses, sprites};
})();
