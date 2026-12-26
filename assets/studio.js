// All choreography is evaluated from song time. Seeking needs no cached frames.
(() => {
  const canvas = document.querySelector('#video'), W = canvas.width, H = canvas.height;
  const density=new URLSearchParams(location.search).get('studio2x')==='1'?2:1;
  canvas.width=W*density;canvas.height=H*density;
  const images = {}, PI = Math.PI, sin = Math.sin, cos = Math.cos, round = Math.round;
  const clamp = x => Math.max(0, Math.min(1, x)), ease = x => clamp(x)**2*(3-2*clamp(x));
  const random = n => ((Math.sin(n*311.7+97.1)*43758.5453)%1+1)%1;
  const frames = {part:3,detail:3,frost:3,save:3,music:3,gift:3,camera:3,chess:3,ticket:3,
    leaf:3,snow:3,rain:3,argue:3,candle:4,boy:4,girl:4,alone:1,reach:1};
  const scale = {'远景':.52,'全景':.7,'中景':.92,'近景':1.12,'特写':1.33};
  let film, render, spectrum, scenePack, outgoing, metrics;
  function bandsAt(t) {
    const {center, step, levels}=spectrum;
    const at=clamp((t-center)/step/Math.max(1,levels.length-1))*(levels.length-1);
    const i=Math.floor(at), next=levels[i+1] || levels[i];
    return levels[i].map((level,j)=>(level+(next[j]-level)*(at-i))*.01);
  }
  function title(g, text, t, duration, aboveCast) {
    const u = t/duration;
    const coast = film.style === 'coast';
    g.save();
    const quick=film.shots[0].pace==='beat';
    g.translate(480, coast ? 89 : aboveCast ? 71 : quick ? 114 : 226 - ease((u-.78)*5)*115);
    if(coast)g.scale(.66,.66);
    else if(aboveCast)g.scale(.46,.46);
    else if(quick)g.scale(.77,.77);
    g.globalAlpha = clamp((1-u)*6);
    g.rotate(-.065);
    const size = Math.min(194, 750/Math.max(1, Array.from(text).length));
    // Rasterise the glyphs on a coarse grid, stagger their entrance and extrude the silhouette.
    const layer = document.createElement('canvas');
    layer.width = 320; layer.height = 100;
    const f = layer.getContext('2d');
    f.font = '900 '+round(size/3)+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    f.textAlign = 'center'; f.textBaseline = 'middle'; f.lineJoin = 'round';
    for (const [dy,width,color] of coast ? [[4,6,'#394352'],[0,5,'#425e61'],[0,2,'#fff9eb']] : [[5,7,'#321c46'],[3,5,'#9d304a'],[0,4,'#481c48'],[0,2,'#fff2b4']]) {
      f.lineWidth = width; f.strokeStyle = color; f.strokeText(text,160,49+dy,291);
    }
    const grad = f.createLinearGradient(0,49-size/6,0,49+size/6);
    if(coast){grad.addColorStop(0,'#fffef2');grad.addColorStop(1,'#fce4bc');}
    else {grad.addColorStop(0,'#ffffcb'); grad.addColorStop(.4,'#ffcd53'); grad.addColorStop(1,'#fd5940');}
    f.fillStyle = grad; f.fillText(text,160,49,291);
    for(let i=0;i<32;i++) {
      const p = ease((u-.11*random(i))*4.2);
      g.drawImage(layer,i*10,0,10,100,i*30-480,-150-round((1-p)*380),30,300);
    }
    g.restore();
  }

  function draw(g, s, progress, elapsed, t) {
    const u = clamp(progress), a = s.action, z = scale[s.size], v = s.variation;
    const bands = bandsAt(t);
    const energy = film.energy[Math.floor(t/film.energyStep)] || 0;
    const pulse = 1 + .04*energy;
    const beats = s.pace==='beat' ? film.rhythm.grid : film.beats;
    const beat = Math.max(0,...beats.filter(b=>b<=t && b>t-.22).map(b=>1-(t-b)/.22));
    if (s.hd) {
      const trace=PixelHD.render(g,s,t,bands,beat,false,images);
      if(t>=s.end)outgoing=trace;
      else metrics=trace;
      if(film.title && t<film.titleDuration){
        g.save();g.globalAlpha=clamp((film.titleDuration-t)*4);
        PixelHD.logo(g,film.title,480,68,452,71,film.style,t/film.titleDuration);
        g.restore();
      }
      return;
    }
    const box = (x,y,w,h,c) => { g.fillStyle=c; g.fillRect(round(x),round(y),round(w),round(h)); };
    function sprite(id,x,y,w,angle=0,frame=0,cols=1,h=0) {
      const im = images[id], sw = im.width/cols;
      h = h || im.height*w/sw;
      g.save(); g.translate(round(x), round(y)); g.rotate(angle);
      g.drawImage(im,frame*sw,0,sw,im.height,-round(w/2),-round(h/2),round(w),round(h)); g.restore();
    }
    function star(x,y,r,c='#fff4ac') {
      const w = Math.max(2,round(r/3));
      box(x-w/2,y-r,w,r*2,c); box(x-r,y-w/2,r*2,w,c); box(x-1,y-1,3,3,'#fff');
    }
    function glow(x,y,r,c='#ffd477') {
      const f=g.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,c+'bb'); f.addColorStop(1,c+'00');
      g.save();g.globalCompositeOperation='screen';box(x-r,y-r,r*2,r*2,f);g.restore();
    }
    function heart(x,y,k,breakup) {
      const pattern=['01100110','12211221','13222221','12222221','01222210','00122100','00011000'];
      for(let side of [-1,1]) {
        g.save();g.translate(x+side*breakup*k*1.25,y+breakup*k);g.rotate(side*.28*breakup);
        pattern.forEach((row,j)=>[...row].forEach((p,i)=>{
          const edge = [4,4,3,4,3,4,4][j];
          if(p==='0'||(i<edge?-1:1)!==side)return;
          box((i-4)*k,(j-3)*k,k,k,['','#4b153c','#ff4965','#ffeff8'][p]);
        })); g.restore();
      }
    }
    function actor(id, x, base, w, phase=u) {
      const cols=frames[id]||1, aspect=images[id].height*cols/images[id].width;
      const f = Math.min(cols-1,Math.floor(ease(.05+.88*phase)*cols));
      w=Math.min(w,(base-10)/(.89*aspect));
      const y = base - w*aspect*.43 - 3*sin(t*4);
      g.fillStyle='#26133368';g.beginPath();g.ellipse(x,base-3,w*.29,10,0,0,PI*2);g.fill();
      sprite(id,x,y,w,0,f,cols);
      return y;
    }
    function border(x,y,w,h,c) {
      box(x-6,y-6,w+12,h+12,'#351934');box(x-3,y-3,w+6,h+6,'#fff5c5');box(x,y,w,h,c);
    }
    if (scenePack) {
      const fn=window.customActions[a] || scenePack.draw;
      fn({film,g,s,u,t,elapsed,beat,energy,bands,images,sprite,box,star,heart,glow});
      if(film.title && t<film.titleDuration && !['disc','groove','title'].includes(film.shots[0].action)){
        title(g,film.title,t,film.titleDuration,true);
      }
      return;
    }
    if (film.style === 'coast') {
      const action=window.customActions[a];
      window.drawCoast(g,s,u,t,images,action && (tools =>
        action({g,s,u,t,elapsed,sprite,star,heart,glow,box,beat,energy,bands,images,...tools})));
      return;
    }
    const q = s.move==='pull'?1-u:u;
    const camera = s.move==='left'?1-u:s.move==='right'?u:.5;
    const x = W*s.focus + (camera-.5)*48;
    const zoom = 1.06 + .095*q + (s.hero?.035:0);
    g.save();
    g.translate(480+(camera-.5)*52,270);g.scale(zoom,zoom);g.translate(-480,-270);
    sprite(s.bg,480,270,W,0,0,1,H);
    g.restore();
    if (s.bg.includes('rain') || a==='rain' || a==='storm' || s.bg==='storm') {
      if(a==='storm') {
        sprite('cloud',480, -135+ease(u)*225,1160);
        box(0,0,960,540,'rgba(23,18,65,'+u*.43+')');
        if(u>.68&&u<.72)box(0,0,960,540,'#fff9e05b');
      }
      for(let i=0;i<165;i++) {
        const y=(random(i)*550+t*(380+random(i+7)*400))%550;
        const px=(random(i+4)*1100-y*.2+1000)%1100;
        box(px,y,2,10,'#c6e7ff98');box(px-2,y+10,2,7,'#c6e7ff78');
        if(y>488)box(px-6,450+i%67,14,3,'#cae5ffb0');
      }
    }
    if(a==='aurora'||a==='sky'||a==='pair.stars') {
      g.save();g.globalCompositeOperation='screen';
      for(let i=0;i<960;i+=6) {
        const y=84+sin(i*.009+t*1.3)*42+sin(i*.021-t)*16;
        const grad=g.createLinearGradient(i,y-130,i,y+45);
        grad.addColorStop(0,'#3252fe00');grad.addColorStop(.77,'#35ffca90');grad.addColorStop(1,'#9464ff00');
        box(i,y-130,6,175,grad);
      }
      g.restore();
      const px=1080-1320*u;
      for(let i=0;i<34;i++)box(px+i*6,26+(1080-px)*.22-i*1.32,7,5-i*.13,'#fff4ab');
      star(px,26+(1080-px)*.22,13);
    }
    PixelStage.depth(g,s,u,t,images,false);
    const base=s.ground??452, w=402*z*(1+.06*q);
    if(window.customActions[a]) window.customActions[a]({g,s,u,t,elapsed,sprite,actor,star,heart,glow,box,beat,energy,bands,images});
    else if(PixelCast.clips.has(a)){
      const c=PixelCast.clips.get(a), moving=/\.(walk|run|rush)$/.test(a);
      const cycles=Math.max(1,round((s.end-s.start)/c.seconds));
      const limit=film.title && s.start<film.titleDuration?302:398;
      const h=Math.min(Math.min(base-10,limit)/(a.endsWith('.jump')?1.19:moving?1.03:1),s.castHeight ? s.castHeight*H : 355*z*(1+.04*q));
      const margin=c.width*h/c.height/2+10;
      const dx=moving?(s.flip?-1:1)*(u-.5)*230:0;
      const cx=Math.max(margin,Math.min(W-margin,x+dx));
      g.fillStyle='#24123659';g.beginPath();g.ellipse(cx,base-2,margin*.77,10,0,0,PI*2);g.fill();
      PixelCast.draw(g,a,moving?(u*cycles)%1:u,cx,base,h,{flip:s.flip});
    }
    else if(a==='phone'||a==='battery') {
      const ring=s.missed?0:sin(u*PI*5)*(1-u);
      const px=x+12*ring, py=217+25*(1-ease(2*u));
      box(0,0,W,H,'#190c365e');
      border(px-111,py-181,222,376,'#252039');
      box(px-94,py-137,188,277,'#403862');
      box(px-30,py-164,60,8,'#ad91a5');
      box(px-14,py+157,28,18,'#fae4af');
      if(a==='phone') {
        sprite(v%2?'boy':'girl',px,py-42,116,0,Math.min(3,Math.floor(u*4)),4,134);
        if(s.missed) {
          box(px-60,py+72,120,35,'#f35a73');
          for(let k=-2;k<=2;k++)for(const dir of [-1,1])box(px+5*k,py+86+dir*5*k,6,6,'#fff1bc');
          box(px-94,py-137,188,277,'rgba(19,10,38,'+ease(u)*.84+')');
        } else for(const dir of [-1,1]) {
          box(px+dir*44-27,py+75,54,36,dir<0?'#ff5967':'#47e5b4');
          for(let k=0;k<3;k++) {
            const dx=px+dir*(140+21*k+9*ring);
            box(dx,py-42-k*12,9,55+k*24,k<=Math.floor(4*u)?'#ffe598':'#ac768a');
          }
        }
      } else {
        border(px-68,py-37,132,72,'#130e30');
        box(px+69,py-18,10,34,'#ffeac7');
        for(let i=0;i<5;i++)box(px-60+i*24,py-29,19,56,
          i<5-Math.floor(6*u)?(u>.52?'#ff555d':'#62f0bb'):'#4d3556');
        if(u>.67){box(px-6,py-112,12,37,'#ff6548');box(px-6,py-68,12,12,'#ff6548');}
      }
    } else if(a==='pin') {
      const y=278+34*sin(v*2), f=ease(u*1.7);
      for(let k=0;k<24*f;k++) {
        const p=k/24;
        box(x-360+360*p,y+80*(1-p)+32*sin(p*PI*3),12,9,'#fff3c1');
      }
      const ty=y-18-176*(1-f);
      if(f>.85)glow(x,y,40+120*u);
      for(let i=0;i<9;i++)box(x-i*8,ty-8*i,8+16*i,10,'#ff485a');
      box(x-64,ty-120,136,59,'#ff485a');box(x-48,ty-136,104,17,'#ff485a');
      box(x-24,ty-112,56,44,'#fff1b9');star(x-40,ty-118,11);
    } else if(a==='erase') {
      box(0,0,W,H,'#20153875');
      for(let k=0;k<3;k++){
        const f=ease(u*2-.35*k), px=x+(k-1)*202*(1-f), py=99+f*219;
        g.save();g.translate(px,py);g.scale(1-.84*f,1-.84*f);
        border(-83,-58,166,144,'#fff2d8');
        sprite(['river-park','rooftops','winter-cafe'][(v+k)%3],0,6,148,0,0,1,108);
        g.restore();
      }
      border(x-89,293,178,121,'#be435f');
      for(let k=-1;k<=1;k++)box(x+k*42-7,310,14,90,'#702845');
      const lid=270-34*sin(u*PI);
      box(x-108,lid,216,22,'#ff8c79');box(x-34,lid-14,68,16,'#ffebbb');
    } else if(a==='counter') {
      const value=s.keyword||'0', digits=Array.from(value);
      const cell=Math.min(122,718/digits.length);
      const left=Math.max(16,Math.min(W-16-cell*digits.length,x-cell*digits.length/2));
      box(0,0,W,H,'#160c2a7d');
      g.font='900 '+round(cell*.77)+'px "Microsoft YaHei",sans-serif';
      g.textAlign='center';g.textBaseline='middle';
      digits.forEach((ch,k)=>{
        const px=left+cell*k, f=ease(2*u-.55*k/digits.length);
        border(px+8,139,cell-16,173,'#241932');
        g.fillStyle='#ffe7a1';g.fillText(ch,px+cell/2,225-35*(1-f),cell*.83);
        box(px+5,221,cell-10,4,'#54223c45');
        if(f>.78)star(px+cell-10,141,14*(1-u));
      });
    } else if(a==='aurora') {
      sprite('roof',480,318,1000);
      const id=['back1','back2','back3','back4'][u<.19?0:u<.42?1:u<.78||v%2===0?2:3];
      sprite(id,x,base-w*.48,w);
    } else if(a==='hug') {
      sprite(u<.36?'near':'hug',x,base-w*.39,w);
      if(u>.34)heart(x+w*.3,base-w*.72-45*(u-.34),round(6*pulse),0);
    } else if(a==='storm') {
      actor('alone',x,base,290*z);
    } else if(frames[a]) {
      const k = ['girl','boy','candle'].includes(a)?.75:a==='reach'?.68:a==='detail'?.85:1;
      const actorWidth=s.castHeight && ['boy','girl','alone'].includes(a)
        ? s.castHeight*H*images[a].width/(frames[a]*images[a].height) : w*k;
      const y=actor(a,x,base+(a==='detail'?44:0),actorWidth);
      if(a==='reach') {
        const f=ease((u-.25)*1.5);sprite('drop',x-w*.061,y-w*.067+f*w*.36,17+6*f);
      }
      if(a==='argue') {
        const right=u>.56, xx=x+(right?1:-1)*w*.35, yy=Math.max(54,y-w*.42);
        border(xx-49,yy-29,98,58,right?'#ffd1af':'#eff6ff');
        g.fillStyle='#701d37';g.font='bold 34px monospace';g.textAlign='center';g.fillText(right?'#@!':'?!',xx,yy+12);
        if(right) for(let j=0;j<4;j++){g.save();g.translate(xx+62,yy+45);g.rotate(j*PI/2);
          box(3,5,12,6,'#ff3344');box(5,3,6,12,'#ff3344');g.restore();}
      }
      if(a==='alone') {
        g.strokeStyle='#ffe6ad';g.lineWidth=4;g.beginPath();g.ellipse(x+actorWidth*.34,base-10,37,11,0,0,u*PI*2);g.stroke();
      }
      if(a==='camera'&&u>.57&&u<.65) box(0,0,W,H,'rgba(255,250,222,'+(.65-u)*10+')');
      if(a==='snow') {
        const f=ease((u-.26)*2.3);glow(x+w*(.31-.61*f),y-115*sin(f*PI),21,'#baf1ff');
        box(x+w*(.31-.61*f)-8,y-115*sin(f*PI)-8,16,16,'white');
      }
      if(a==='frost') for(let i=0;i<120*u;i++) {
        const r=i*1.6, theta=(i%6)*PI/3;star(x-w*.18+r*cos(theta),y+r*sin(theta),6,'#9ceaff');
      }
      if(a==='candle')glow(x,y+10,125*pulse+16*sin(t*16));
      if(a==='music'||a==='gift'||a==='ticket'||a==='leaf') {
        if(u>.45)star(x+sin(6*u)*22,y-95*(u-.45),10+beat*7);
      }
    } else if(a==='train'||a==='boat') {
      const train=a==='train', px=train?-490+1960*u:-270+1500*u;
      if(train) {
        box(0,416,W,8,'#462346');box(0,424,W,4,'#ffbb72');
        sprite('train',px,314,850);
        for(let i=0;i<9;i++)glow(px+320-i*48,245-i*17,36+i*4,'#ffddb9');
        sprite('trees',480-240*u,575,1650);
      } else {
        sprite('boat',px,332,510);
        for(let i=0;i<22;i++) box(px-180-250*random(i),391+i*2,45*random(i+7),3,'#e3fbff99');
        sprite('frame',480,270,1060,0,0,1,560);
      }
    } else if(a==='project'||a==='album') {
      const photo=a==='project', px=photo?480:x, py=photo?218:245;
      if(!photo)g.save(),g.translate(px,py),g.rotate(-.16+.23*u),g.translate(-px,-py);
      const width=photo?490:510*z;
      border(px-width/2,py-width*.268,width,width*.536, '#472144');
      sprite(['river-park','windy-terrace','balcony-close'][v%3],px,py,width,0,0,1,width*.536);
      actor(['part','music','leaf'][v%3],px,py+width*.235,width*.5);
      if(photo) {
        g.fillStyle='rgba(255,229,148,'+(.18+.07*sin(t*22))+')';g.beginPath();g.moveTo(239,395);
        g.lineTo(235,87);g.lineTo(725,87);g.lineTo(725,347);g.fill();
        sprite('projector',132,418,372);glow(237,390,68);
      }else g.restore();
    } else if(a==='journey'||a==='arcade') {
      const game=a==='arcade';
      if(game)box(0,0,W,H,'#20143970');
      const points=game?[[94,382],[236,382],[236,250],[385,250],[526,250],[526,115],[715,115],[842,115]]:
        [[127,338],[280,259],[356,361],[481,304],[544,194],[674,258],[813,161]];
      if(v%2)points.reverse();
      const p=ease(.03+u*.96)*(points.length-1), step=Math.floor(p), f=p-step;
      points.forEach(([xx,yy],i)=>{
        if(i) {
          const [ox,oy]=points[i-1];
          for(let n=1;n<12;n++)box(ox+(xx-ox)*n/12,oy+(yy-oy)*n/12,7,6,i-1+n/12<=p?'#fff188':'#523856');
        }
        if(game)border(xx-30,yy,60,14,i<=step?'#36daaa':'#9c79d3');
        if(i>step)star(xx,yy-23,10+sin(6*t+i)*3);
      });
      const [ax,ay]=points[step], [bx,by]=points[Math.min(points.length-1,step+1)];
      const pos=ax+(bx-ax)*f, ground=ay+(by-ay)*f-46*sin(f*PI);
      actor(v%2?'girl':'boy',pos,ground,92,f);
      if(game)for(let i=0;i<points.length;i++)box(28+i*39,31,33,19,i<=step?'#ffbd43':'#39284a');
      if(u>.83)heart(bx,by-87,8,0);
    } else if(a==='clock'||a==='disc') {
      const clock=a==='clock', size=Math.min(505,407*z);
      box(0,0,W,H,'#1c0c373d');
      if(clock) {
        sprite('watch',x,249,size);
        for(let j=0;j<12;j++) {
          const rad=j*PI/6;box(x+cos(rad)*size*.292-4,273+sin(rad)*size*.292-4,8,8,'#8f4b34');
        }
        for(const [speed,length] of [[.7,.26],[.08,.18]]) {
          g.save();g.translate(x,273);g.rotate(PI*2*u*speed+v);box(-5,-size*length,10,size*length+10,'#542243');g.restore();
        }
      } else {
        sprite('record',x,249,size*1.55,t*1.9);
        for(let j=0;j<32;j++) {
          const h=12+Math.abs(sin(t*3+j*.9))*energy*83;
          box(85+j*25,450-h,17,h,j%2?'#ffdc70':'#ff7f68');
        }
      }
    } else if(a==='letter') {
      const px=x+(u-.5)*220,py=370-155*ease(u);
      sprite('mail',px,py,430*z,-.28+.46*u);
      if(u>.35) {
        const r=ease((u-.35)*2);border(px-125,py-170*r,250,133*r,'#ffefc7');
        if(r>.3)heart(px,py-109*r,round(11*r),0);
      }
    } else if(a==='chime') {
      for(let i=0;i<3;i++) {
        const angle=sin(t*3+i)*.26;
        g.save();g.translate(x-282+i*282,-20);g.rotate(angle);
        sprite('chime',0,174+i%2*42,185+i%2*42);g.restore();
      }
    } else if(a==='carousel') {
      for(let i=0;i<5;i++) {
        const theta=PI*(u+i*.4);
        const xx=480+427*cos(theta), yy=285+60*sin(theta)+35*sin(2*theta);
        box(xx,0,9,yy,'#ffd475');sprite('wheel',xx,yy,260+100*sin(theta));
      }
    } else if(a==='drop') {
      const f=ease(u/.56);
      if(u<.56)sprite('drop',x,25+296*f,107,0);
      else {
        const r=(u-.56)/.44;
        for(let j=0;j<3;j++) {
          g.beginPath();g.strokeStyle=['#8de7ff','#ffe6a6','#ffa3b8'][j];g.lineWidth=5;
          g.ellipse(x,341,r*(436-j*95),r*(110-j*22),0,0,PI*2);g.stroke();
        }
        for(let i=0;i<42;i++)box(x+(random(i)-.5)*470*r,338-random(i+3)*220*sin(PI*r),8,8,'#89ecff');
        heart(x,319-137*r,round(15*r+1),0);glow(x,342,171*r);
      }
    } else if(a==='heart') {
      box(0,0,W,H,'#15093c50');
      const broken=s.broken??false;
      heart(x,215,round((32+beat*2)*z),broken?ease((u-.24)*2):1-ease(u*2));
      if(broken&&u>.43)for(let i=0;i<31;i++) {
        const f=(u-.43)*2;
        box(x+(random(i)-.5)*460*f,222+320*f*f-122*f*random(i+4),11,10,'#ff867e');
      }
    } else if(a!=='sky') throw Error('Unknown action: '+a);
    if(a==='sky'||s.hero||a==='aurora')for(let j=0;j<42;j++)
      star(random(j)*960,random(j+30)*360,1+5*Math.max(0,sin(4*t+j)));
    if(['save','snow','frost'].includes(a))for(let i=0;i<87;i++)
      box((random(i)*1024+sin(i+t)*22)%980,(560*random(i+65)+t*(35+random(i)*65))%560,5,5,'#efffffdb');
    if(['leaf','chime','alone','reach','part'].includes(a)||s.petals) {
      sprite('branch',900-52*u,52,392);
      for(let j=0;j<11;j++)sprite('token',(random(j)*1050+t*55)%1050-48,
        (random(j+24)*620+t*(60+j*4))%620-50,46+j*3,t*1.5+j);
    }
    PixelStage.depth(g,s,u,t,images,true);
    if(s.foreground)sprite(s.foreground,480+(camera-.5)*87,270,1060,0,0,1,560);
    if(t<film.titleDuration && film.title) {
      box(0,0,W,H,'rgba(21,10,54,'+.34*clamp((film.titleDuration-t)*3)+')');
      title(g,film.title,t,film.titleDuration,PixelCast.clips.has(a));
    }
  }

  function transition(type) {
    if(type==='cut')return undefined;
    return (g,old,next,p)=>{
      const r=ease(p);
      g.scale(density,density);
      const frame=(image,x=0)=>g.drawImage(image,x,0,W,H);
      if(type==='cloud'){
        frame(old);g.globalAlpha=r;frame(next);return;
      }
      if(type==='shutter') {
        frame(p<.35?old:next);
        g.fillStyle='rgba(255,253,227,'+sin(PI*p)+')';
        g.fillRect(0,0,W,H);return;
      }
      if(type==='whip') {
        const dx=round(W*r);frame(old,-dx);frame(next,W-dx);return;
      }
      frame(old);g.beginPath();
      if(type==='fan'||type==='fold'){
        PixelHD.wipe(g,type,outgoing,r);
      }else if(type==='match'){
        // The outgoing hand, phone or seal is still moving during the overlap.
        const item=outgoing?.find(row=>row.marks.prop || row.marks.phone || row.marks.star || row.marks.seal) || outgoing?.[0];
        const m=item?.marks||{};
        const [x,y]=m.prop||m.phone||m.star||m.seal||m.leftPalm||m.focus||[480,270];
        const far=Math.hypot(Math.max(Math.abs(x),Math.abs(W-x)),Math.max(Math.abs(y),Math.abs(H-y)));
        const radius=far*r;
        const phone=m.phone||item?.model==='phone';
        if(m.prop&&['record','ball','balloon','bubble','ring','apple','shell','heart'].includes(item.model)){
          g.arc(x,y,radius,0,2*PI);
        }else if((m.prop||phone||m.seal)&&item?.model!=='star'){
          const w=radius*(phone?1:1.28),h=radius*(phone?1.55:1);
          g.roundRect(x-w,y-h,w*2,h*2,radius*.2);
        }else if(m.star||item?.model==='star'){
          for(let i=0;i<10;i++){
            const a=i*PI/5-PI/2+p*.39, d=radius*(i%2?1.12:2.4);
            g.lineTo(x+cos(a)*d,y+sin(a)*d);
          }
          g.closePath();
        }else g.arc(x,y,radius,0,2*PI);
      }
      else if(type==='iris')g.arc(480,270,560*r,0,2*PI);
      else if(type==='spark')g.arc(480,282,650*p,0,2*PI);
      else if(type==='lantern')for(let j=0;j<30;j++)g.rect(j*32,H-(p*805-178*random(j)),32,850);
      else if(type==='petal')for(let y=0;y<H;y+=6)g.rect(0,y,Math.max(0,(p*1.45-.22+sin(y*.028)*.06+y/4200)*W),6);
      else if(type==='door')g.rect(480-480*r,0,960*r,H);
      else if(type==='page')for(let y=0;y<H;y+=6)g.rect(0,y,Math.max(0,1160*r-y*.31),6);
      else if(type==='paper')for(let i=0;i<H;i+=10)g.rect(0,i,Math.max(0,1050*r-random(i)*89),10);
      else if(type==='tiles')for(let i=0;i<16;i++)for(let j=0;j<9;j++){
        const k=30*clamp(2*r-(i+j)/23);g.rect(i*60+30-k,j*60+30-k,2*k,2*k);
      } else throw Error('Unknown transition: '+type);
      g.clip();frame(next);
    };
  }
  // Portrait art is composed from the original plate and a complete pose.
  async function cover() {
    if(film.castPack==='hd')
      return PixelHD.cover(film,bandsAt(film.cover.at),images);
    if(scenePack)return scenePack.cover(film);
    const portrait = document.createElement('canvas');
    portrait.width=1080; portrait.height=1440;
    const g=portrait.getContext('2d'), coast=film.style==='coast';
    const {action,bg,frame,artist}=film.cover;
    await PixelCast.load([action]);
    const clip=PixelCast.clips.get(action), pose=clip?.frames[frame];
    if(!pose) throw Error('Check cover action and frame in timeline.json');
    const plate=coast ? Number(/^summer(\d+)$/.exec(bg)?.[1]) : 0;
    const im=images[coast?'board'+(plate>>2):bg];
    if(!im || !(plate>=0 && plate<16)) throw Error('Check cover background in timeline.json');
    const w=im.width/(coast?2:1), h=im.height/(coast?2:1);
    const sh=Math.min(h-20,(w-20)*4/3), sw=sh*.75;
    g.imageSmoothingEnabled=false;
    g.drawImage(im,plate%2*w+(w-sw)/2,Math.floor(plate%4/2)*h+(h-sh)/2,sw,sh,0,0,1080,1440);
    const shade=g.createLinearGradient(0,0,0,1440);
    shade.addColorStop(0,coast?'#234b6055':'#34184388');
    shade.addColorStop(.45,'#fceab600');
    shade.addColorStop(1,'#24233466');
    g.fillStyle=shade;g.fillRect(0,0,1080,1440);
    const ratio=clip.base ? Math.min(798/clip.height,992/clip.width) : Math.min(798/pose.h,992/pose.w);
    const base=1262;
    g.fillStyle='#20243955';g.beginPath();g.ellipse(540,base,pose.w*ratio*.48,31,0,0,PI*2);g.fill();
    PixelCast.draw(g,action,0,clip.base?540:540+(pose.anchor-pose.w/2)*ratio,base,clip.height*ratio,{frame,still:true});
    g.save();
    const zoom=coast?1.61:1.06;
    g.translate(540,235);g.scale(zoom,zoom);
    g.translate(-480,coast?-89:film.shots[0].pace==='beat'?-114:-226);
    title(g,film.title,.55,1,false);g.restore();
    if(artist){
      g.font='bold 48px "Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';
      const length=Math.min(900,g.measureText(artist).width+92);
      g.fillStyle=coast?'#314c58':'#432540';g.fillRect(540-length/2,364,length,78);
      g.fillStyle='#fff9e6';g.fillText(artist,540,404,length-42);
    }
    return portrait;
  }

  async function start() {
    film=await (await fetch('timeline.json')).json();
    spectrum=await (await fetch('spectrum.json')).json();
    if (film.shots.some(s=>s.hd)) await PixelHD.init(film.shots);
    scenePack={winter:window.Winter,album:window.Album,y2k:window.Y2K}[film.style];
    if(film.castPack!=='hd'){
      if(film.style==='winter')await WinterCast.init(film.winter);
      else await PixelCast.load(film.castPack==='coast' || film.style==='album' ? undefined : film.shots.map(s=>s.action));
      if (film.style==='y2k')Y2K.tint(film.wardrobe);
    }
    await Promise.all(Object.entries(film.art).map(async ([id,path])=>{
      const img=images[id]=new Image();img.src=path;
      try{await img.decode();}catch{throw Error('Missing image '+path);}
    }));
    const shots=film.shots.map(s=>({...s,draw:(g,u,e,t)=>{
      g.save();g.scale(density,density);
      draw(g,s,u,e,t);
      PixelStage.events(g,s.events,t);
      g.restore();
    },
      enter:transition(s.transition),blend:Math.min(.34,(s.end-s.start)*.3)}));
    function scaledTitle(g,t){
      g.save();g.scale(density,density);
      title(g,film.title,t,film.titleDuration,true);g.restore();
    }
    let opening;
    const paint=PixelMV.create(canvas,{duration:film.duration,shots,cues:film.cues,
      caption:(g,cue,t,w,h)=>{
        if(film.castPack!=='hd' && film.style==='coast' && film.title && t<film.titleDuration)
          scaledTitle(g,t);
        // Composite the opening before captions so the current lyric never jumps back.
        if(opening){
          const left=film.duration-t, span=Math.min(.4,film.duration*.18);
          if(left<span){
            const p=clamp((span-left)/(span*.88));
            g.save();g.beginPath();g.arc(w/2,h/2,Math.hypot(w,h)*.51*ease(p),0,2*PI);
            g.clip();g.drawImage(opening,0,0);g.restore();
          }
        }
        PixelMV.karaoke(g,cue,t,w,h,film.caption);
      }});
    if(film.visualLoop && shots.at(-1).action!=='rewind'){
      const first=document.createElement('canvas');
      first.width=canvas.width;first.height=canvas.height;
      const ctx=first.getContext('2d');ctx.imageSmoothingEnabled=false;
      shots[0].draw(ctx,0,0,0);
      if(film.castPack!=='hd' && film.style==='coast' && film.title && film.titleDuration)
        scaledTitle(ctx,0);
      opening=first;
    }
    render=paint;
    window.mv.duration=film.duration;
    if(!new URLSearchParams(location.search).has('export')){
      const audio=document.querySelector('audio');audio.src='/track';
      const tick=()=>{render(Math.min(film.duration-.00001,audio.currentTime));requestAnimationFrame(tick);};
      tick();
    }
  }
  window.mv={cover,ready:start().catch(e=>{document.querySelector('#status').textContent=e;throw e;}),
    render:t=>{metrics=null;outgoing=null;render(t)},get trace(){return metrics}};
})();
