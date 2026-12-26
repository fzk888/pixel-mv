// One absolute song clock drives camera, pose, prop contacts and expression cues.
window.PixelHD = (() => {
  const sprites = Object.create(null);
  let rigs;
  async function load(layers, catalog, url, data) {
    rigs = data;
    const names = new Set(layers.flatMap(item => item.motion ? rigs.motions[item.motion].sprites :
      [item.sprite, ...(item.changes || []).map(pair => pair[1])]));
    await Promise.all(Array.from(names, async name => {
      if (!Object.hasOwn(catalog,name)) throw Error('未知高清素材 '+name);
      if (sprites[name]) return;
      const im = new Image();
      im.src = url(catalog[name]);
      await im.decode();
      sprites[name] = im;
    }));
  }
  const actors = () => Object.fromEntries(['walk','dog','winter','selfie','spin','together'].map(k =>
    [k==='together'?'lean':k, sprites[rigs.motions[k].sprites[0]]]));
  const {track,unit,ramp}=HDMotion;
  // Warp the preparation and the follow-through separately. Hit time is relative
  // to the layer entrance, independent of later framing cuts.
  function phase(item, rig, t) {
    if (!item.duration) return (item.offset || 0)+t*(item.speed ?? 1);
    const k=item.hit ?? item.duration*rig.hit/rig.duration;
    return t<k ? t*rig.hit/k : rig.hit+(t-k)*(rig.duration-rig.hit)/(item.duration-k);
  }
  function pose(params, item, name, t, mark) {
    const {g,art}=params, meta=rigs.sprites[name];
    const [x,y]=item.anchor || meta.base;
    const [l,top,r,b]=meta.bounds;
    const face=name.startsWith('表情/');
    const pulse=item.changes?.reduce((value,[at])=>Math.max(value,Math.sin(Math.PI*unit((t-at+.08)/.40))),0) || 0;
    if(item.shadow)art.E(0,-2,(r-l)*.44,Math.min(20,(r-l)*.046),'#1d15353b');
    // Use a complete bust for every change. Rotation is about the chest,
    // never a replacement face pasted over a differently oriented head.
    if(face || item.changes) {
      const k=face ? 1 : .48;
      g.rotate((.017*Math.sin(4*t)+pulse*.067)*k*(item.flip?-1:1));
      if(face)g.translate(0,-14*pulse+5*Math.sin(t*4.2));
    }
    g.translate(-x,-y);
    g.drawImage(sprites[name],0,0);
    const [fx,fy]=meta.focus;
    mark('focus',fx,fy);
    if(!face)return;
    const girl=name.includes('女生');
    if(name.endsWith('害羞')){
      for(const px of [147,262])art.glow(px,girl?268:273,42+6*Math.sin(t*7),'#ff5b747a');
    }
    if(/期待|惊讶/.test(name)){
      for(const px of [144,239])art.sparkle(px,220,6+5*Math.sin(t*11),'#fffac4');
    }
    if(/落泪|忍泪/.test(name)){
      const d=(t-(item.changes?.find(c=>c[1]===name)?.[0]||0))%1.1;
      const p=ramp(d,0,1.1);
      if(p>0)art.E(girl?258:158,261+35*p,5*(1-p),9*(1-p),'#a1dcf5ee','#fff8',1.4);
    }
  }
  function render(g,shot,time,bands=[],beat=0,portrait=false,imagesById={}) {
    const hd=shot.hd, age=time-(hd.origin ?? shot.start);
    const images=actors(), art=HDSceneKit(g,images,time,Path2D,null,hd.stage?.seed);
    const u=unit((time-shot.start)/(shot.end-shot.start || 1));
    const params={g,shot,time,age,art,bands,beat,sprites,u,portrait,images:imagesById};
    const trace=[];
    const point=(x,y)=>{
      const m=g.getTransform(), d=g.canvas.width/960;
      return [m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f].map(v=>Math.round(v/d*100)/100);
    };
    g.save();
    g.imageSmoothingEnabled=true;
    g.lineJoin=g.lineCap='round';
    if(hd.camera&&!portrait){
      const [x,y,z]=hd.camera;
      const cx=Math.max(480/z,Math.min(960-480/z,x));
      const cy=Math.max(270/z,Math.min(540-270/z,y));
      g.translate(480,270);g.scale(z,z);g.translate(-cx,-cy);
    }
    if(hd.background)art.sky(...hd.background,540);
    if(hd.stage){
      const pan=shot.move==='left'?1:shot.move==='right'?-1:0;
      const zoom=portrait?1:pan?1.055:1+.062*(shot.move==='pull'?1-u:u);
      g.translate(480+(portrait?0:pan*(u-.5)*43),270);
      g.scale(zoom,zoom); g.translate(-480,-270);
      HDWorld(params,false);
    }
    window.customActions[shot.action]?.(params);
    for(const [i,item] of hd.layers.entries()){
      if(hd.subject!=null && i!==hd.subject)continue;
      const t=age-(item.at ?? 0);
      if(t < -1e-7 || age >= (item.until ?? Infinity))continue;
      const name=item.changes?.findLast(([at])=>t>=at)?.[1]||item.sprite;
      const rig=item.motion ? rigs.motions[item.motion] : rigs.sprites[name];
      const local=item.motion ? phase(item,rig,t) : t;
      const [x,y,scale,angle]=[1,2,3,4].map(col=>track(t,...item.keys.flatMap(k=>[k[0],k[col]??0])));
      art.at(x,y,scale,()=>{
        if(item.flip)g.scale(-1,1);
        const marks={},mark=(key,X,Y)=>{marks[key]=point(X,Y)};
        const [ox,oy]=item.anchor || rig.base || [0,0];
        const [l,top,r,b]=rig.bounds;
        const dx=item.motion==='walk'?(local/.92-1.82)*208:item.motion==='dog'?(local-1.67)*392:
          item.motion==='stride'?(local-1.2)*198/.94:item.motion==='sprint'?(local-1.2)*316/.62:0;
        const corners=[point(l-ox+dx,top-oy),point(r-ox+dx,top-oy),point(l-ox+dx,b-oy),point(r-ox+dx,b-oy)];
        const bounds=[Math.min(...corners.map(p=>p[0])),Math.min(...corners.map(p=>p[1])),
                      Math.max(...corners.map(p=>p[0])),Math.max(...corners.map(p=>p[1]))];
        mark('focus',rig.focus[0]-ox+dx,rig.focus[1]-oy);
        if(name)pose(params,item,name,t,mark);
        else if(item.motion==='together'){
          g.translate(-512,-730);HDTogether(g,images,art,local);
        }else if(!HDMotion.animate(g,images,local,art,mark).actor(item.motion,0,0,1)){
          HDPerformance(g,art,rig.sprites.map(key=>sprites[key]),item,local,mark,hd.stage);
        }
        trace.push({layer:i,name:name||item.motion,bounds,marks,phase:Math.round(local*1000)/1000});
      },angle+t*(item.spin||0));
    }
    if(hd.stage)HDWorld(params,true);
    if(hd.front)window.customActions[hd.front](params);
    g.restore();
    return trace;
  }
  async function init(shots) {
    const [catalog,data]=await Promise.all(['catalog','rigs'].map(async name=>(await fetch('hd/'+name+'.json')).json()));
    await load(shots.flatMap(s=>s.hd?.layers||[]),catalog,key=>'hd/art/'+key+'.webp',data);
  }
  function demo(g,style,t) {
    const images={...actors(), bunny:sprites['配角/07-白兔-熟睡'], hug:sprites['双人/06-拥抱']};
    const motion=HDMotion.animate(g,images,t,HDSceneKit(g,images,t));
    HDSceneKit(g,images,t,Path2D,motion).render(style);
  }
  // Recompose the selected instant without karaoke, transitions or re-casting.
  // Measure live actors in scene units first. Move them as one group to keep
  // all hand / prop offsets, including the moving origins of walk and dog.
  function cover(film,bands,images){
    const {at:time,artist,title=film.title}=film.cover;
    const shot=film.shots.find(s=>s.start<=time&&time<s.end);
    if(!shot?.hd)throw Error('cover.at 必须在高清镜头内');
    const c=document.createElement('canvas');
    c.width=960;c.height=540;
    const g=c.getContext('2d');
    const layers=shot.hd.layers;
    const live=render(g,shot,time,bands,0,true,images);
    if(!live.length)throw Error('封面时刻没有可见的高清人物或道具');
    const left=Math.min(...live.map(m=>m.bounds[0])),right=Math.max(...live.map(m=>m.bounds[2]));
    const top=Math.min(...live.map(m=>m.bounds[1])),bottom=Math.max(...live.map(m=>m.bounds[3]));
    const face=live.some(m=>m.name.startsWith('表情/'));
    const room=face?392:title?288:368;
    const scale=Math.min((face?413:358)/(right-left),room/(bottom-top));
    const x=480-scale*(left+right)/2;
    const y=(face?551:442)-scale*bottom;
    const actors=layers.map(item=>({...item,keys:item.keys.map(([t,a,b,z,angle=0])=>[t,x+a*scale,y+b*scale,z*scale,angle])}));
    c.width=1080;c.height=1440;
    g.scale(8/3,8/3);g.translate(-277.5,0);
    render(g,{...shot,focus:.5,hd:{...shot.hd,layers:actors}},time,bands,0,true,images);
    const art=HDSceneKit(g,{},time);
    const {R,grad,star,sparkle}=art;
    const edge=film.style==='coast'?'#235864':film.style==='winter'?'#243358':'#422540';
    R(277,0,406,540,grad(0,540,edge+'a0',edge+'00',edge+'00',edge+'45'));
    if(title){
      logo(g,title,480,78,348,80,film.style,1);
      if(artist){
        g.textAlign='center';g.textBaseline='middle';g.font='bold 18px "Microsoft YaHei",sans-serif';
        const w=Math.min(291,g.measureText(artist).width);
        R(480-w/2-21,127,w+42,31,edge,15,'#ffe7a4',1.6);
        g.fillStyle='#fffada';g.fillText(artist,480,142,w);
      }
    }
    if(!face){
      for(let j=0;j<5;j++)for(let sign of [-1,1]){
        const X=480+sign*(144+j*9),Y=462+21*Math.sin(j*4.1+sign);
        if(film.style==='winter')art.sprig(X,Y+23,1+j*.27,sign*(9+j*11));
        else art.flower(X,Y+37,16+j*2,j%2?'#ffba53':'#fff8e1');
      }
    }
    for(const dx of [-1,1]){
      sparkle(480+dx*173,183,8,'#fff9ce');
      star(480+dx*154,171,9,'#ffdb63',edge,1.5,dx*14);
    }
    return c;
  }
  function logo(g,text,x,y,maxW,maxH,style,progress) {
    if(!text)return;
    const [edge,shade,fill]={
      winter:['#142349','#bd4852','#fff097'],classic:['#492438','#d45036','#ffaf49'],
      y2k:['#301746','#af3987','#6cffff'],coast:['#194955','#408985','#ffdf97'],
      album:['#492533','#a55342','#ffce80']
    }[style];
    g.save();g.translate(x,y);g.rotate(-.046);g.lineJoin='round';
    g.textBaseline='middle';g.textAlign='center';
    const font='900 '+maxH+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    g.font=font;
    const width=Math.max(1,g.measureText(text).width);
    const k=Math.min(1,maxW/width);
    g.scale(k,k);
    let pen=-width/2;
    const chars=Array.from(text), letters=chars.map((ch,i)=>{
      const w=g.measureText(ch).width, u=unit(progress*2.45-i/chars.length*.87);
      const x=pen+w/2, z=-maxH*1.43*(1-u)**3+.062*maxH*sinPI(u*2);
      pen+=w;
      return {ch,x,z};
    });
    const grad=g.createLinearGradient(0,-maxH*.46,0,maxH*.38);
    grad.addColorStop(0,'#fffef4');grad.addColorStop(.5,'#fff8c9');grad.addColorStop(1,fill);
    for(const [dy,w,color] of [[.091,.235,edge],[.067,.165,shade],[0,.13,edge],[0,.035,grad]]){
      g.strokeStyle=color;g.lineWidth=maxH*w;
      for(const {ch,x,z} of letters)g.strokeText(ch,x,z+dy*maxH);
    }
    g.fillStyle=grad;
    for(const {ch,x,z} of letters)g.fillText(ch,x,z);
    g.restore();
    function sinPI(v){return Math.sin(v*Math.PI)}
  }
  return {load,init,render,demo,sprites,cover,logo,get rigs(){return rigs}};
})();
