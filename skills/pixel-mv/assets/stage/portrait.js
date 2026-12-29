// Bind approved sprite landmarks to the stage. Source pixels remain untouched.
function bindCast(p,originals) {
  const {c,group,path,box,ball,oval,clip,isolate,vert,glow,line,shine}=p;
  const faces={soft:'微笑',smile:'安心',rest:'安心',hug:'安心',shy:'害羞',wink:'眨眼',squeeze:'安心',ouch:'慌张',panic:'慌张',oops:'惊讶',wow:'期待',joy:'大笑',laugh:'大笑',star:'期待',love:'期待',oh:'惊讶',blow:'惊讶',kiss:'安心',still:'平静',sad:'失落',worry:'失落',flat:'无语',think:'疑惑',mad:'生气',sulk:'赌气',hold:'忍泪',tear:'落泪',cry:'痛哭',bittersweet:'含泪微笑'};
  const A={
    at:(x,y,s,f,a=0,sy=s)=>p.loc(x,y,a*Math.PI/180,s,sy,f),
    E:(x,y,a,b,col,st,w=3,r=0)=>group(x,y,1,()=>oval(0,0,a,b,col,st,w),r),
    R:(x,y,w,h,f,r=0,k,n=3)=>box(x,y,w,h,r,f,k,n),
    P:path,D:(d,f,w=4,col='#2d1724')=>path(d,f,col,w),O:ball,L:(d,k,w)=>path(d,null,k,w),l:(x,y,u,v,k,w)=>line([x,y,u,v],k,w),
    clip,grad:vert,glow:(x,y,r,col)=>glow(x,y,r,r,col),sparkle:shine
  };
  const data={
    blue:{id:'4-052',x:272,y:236,scale:.409,lip:[326,337],mask:'M0 0H512V379H303L256 375L221 369H0Z'},
    gold:{id:'4-040',x:229,y:240,scale:.418,lip:[202,342],
      front:'M25 66H443V345L361 355L301 348Q277 377 220 378Q169 380 132 346H25Z',
      mask:'M0 0H512V578H380L363 480L328 432L286 393L264 374L236 366L188 386L153 421L110 429L0 446Z'},
    sideGirl:{id:'2-001',x:248,y:201,scale:.458,lip:[163,297],
      mask:'M0 0H512V560H316L310 499L291 421L268 332L257 323L210 323H0Z',
      front:'M0 0H512V329H281L242 317L201 330H0Z'},
    sideBoy:{id:'2-005',x:269,y:193,scale:.422,lip:[380,300],
      mask:'M0 0H512V340H294L247 326H0Z'},
    backGirl:{id:'2-003',x:256,y:197,scale:.444,
      mask:'M0 0H512V465H387L349 486L312 510L334 479L264 536L208 493L225 526L184 502L151 483L131 451H0Z'},
    backBoy:{id:'2-007',x:255,y:185,scale:.429,
      mask:'M0 0H512V331H0Z'},
    pair:{id:'5-069',x:514,y:734,scale:1,mask:'M0 0H1024V768H0Z'}
  };
  // The frontal expressions are already registered to one another.
  const front={soft:0,smile:0,shy:2,wink:3,joy:1,laugh:1,hug:1,wow:5,star:5,oh:4,oops:4,ouch:10,think:6,flat:7,sulk:8,mad:9,worry:11,sad:11,hold:12,tear:13,cry:14,bittersweet:15,panic:10};
  for(let first of [8,24])for(let n of new Set(Object.values(front))){
    const id='3-'+String(first+n).padStart(3,'0');
    if(!originals[id])continue;
    data[id]=first===8?{id,x:201,y:177,scale:.435,female:true,lip:[201,272],
      mask:'M0 0H384V489H324L292 385L255 335L222 310L189 309L157 323L120 373L80 482H0Z',
      front:'M4 1H373V272H294Q266 315 204 312Q141 312 110 272H4Z'}:
      {id,x:206,y:183,scale:.43,lip:[208,280],mask:'M1 0H383V289H302Q287 306 254 312L221 317H177L141 310L107 280H1Z'};
  }
  const scratch=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
  function layer(img,d,outline){
    const a=scratch(img.width,img.height),ctx=a.getContext('2d',{willReadFrequently:true});
    ctx.clip(new Path2D(d));ctx.drawImage(img,0,0);
    if(!outline)return a;
    const white=scratch(img.width,img.height),u=white.getContext('2d',{willReadFrequently:true});
    for(let i=0;i<16;i++)u.drawImage(a,outline*Math.cos(i*Math.PI/8),outline*Math.sin(i*Math.PI/8));
    u.globalCompositeOperation='source-in';u.fillStyle='#fffaf0';u.fillRect(0,0,img.width,img.height);
    return white
  }
  if(originals['4-041']&&originals['4-053']){
    HDKinetics.configure({stride:{hit:1.2,cycle:[1.02,268]},sprint:{hit:1.2,cycle:[.7,444]}});
    for(const id of ['4-041','4-053'])data[id]={id,fullPose:true}
  }
  const available=Promise.all(Object.values(data).map(async v=>{
    const img=new Image();img.src=originals[v.id];await img.decode();
    if(v.fullPose){v.full=img;return}
    v.original=img;
    v.full=layer(img,v.mask,0);
    v.edge=layer(img,v.mask,v===data.pair?8:8.6);
    if(v.front)v.top=layer(img,v.front,0)
  }));
  function params(o){
    const girl=o.style==='girl';if(!girl&&o.style!=='boy')return null;
    if(o.back||o.facing==='back')return girl?data.backGirl:data.backBoy;
    if(o.facing==='profile')return girl?data.sideGirl:data.sideBoy;
    if(o.facing==='front'){
      const id='3-'+String((girl?8:24)+(front[o.mood]??0)).padStart(3,'0');
      if(data[id])return data[id]
    }
    return girl?data.gold:data.blue
  }
  function draw(o,t,back){
    const v=params(o);if(!v)return false;
    const girl=v===data.gold||v===data.sideGirl||!!v.female;
    if(back&&!girl)return true;
    if(!v.full)return true;
    group(-v.x*v.scale,-v.y*v.scale,v.scale,()=>{
      if(p.outline){
        if(!girl||back)c.drawImage(v.edge,0,0);
        return
      }
      if(back){
        if(v.female)path('M100 215H311L337 437Q245 464 71 437Z','#54222b','#2a1021',4);
        else if(v===data.sideGirl)path('M237 319L285 289L350 363L353 465Q346 504 301 525L274 512Z','#582635','#301023',6);
        else if(v===data.gold)path('M145 310Q258 252 344 316C361 369 373 416 402 442Q401 488 380 509L370 496Q277 534 183 506Q141 460 119 430Z','#522736','#290f1d',6);
        c.drawImage(v.full,0,0);
        return
      }
      c.drawImage(v.top||v.full,0,0);
      if(v.lip)p.tag?.((o.id||o.style)+'/lip',...v.lip);
      p.tag?.('source/'+v.id,v.x,v.y);
      if(v.id[0]!=='4')return true;
      const mood=o.mood??'soft',name=faces[mood]||'微笑';
      const item={face:o.faceKeys||[[0,name]],blinks:o.blinks||[],gaze:[[0,o.gaze??o.look??0]],starlit:mood==='love'||mood==='star'};
      const blink=item.blinks.some(n=>t>=n-.075&&t<n+.14);
      if(name!=='微笑'||blink||o.faceKeys||o.gaze!=null){
        HDFace.profile(c,A,'stride',girl,item,t)
      }
    });return true
  }
  function lip(o,a){
    const d=params({style:a.style,...o});
    if(d&&!d.lip)return null;
    if(d)return a.world(a.h((d.lip[0]-d.x)*d.scale,(d.lip[1]-d.y)*d.scale));
    return a.world(a.h(15*o.look,31+(o.down||0)*6))
  }
  function move(kind,girl,x,y,s,t,face='微笑',dir=girl?-1:1){
    const role=girl?'girl':'boy',layer={motion:kind,role,face:[[0,face]],gaze:[[0,girl?-.45:.45]],blinks:[]};
    const sprint=kind==='sprint';
    const poses=sprint?[data['4-053'].full,data['4-041'].full]:[data.blue.original,data.gold.original];
    const key=sprint?(girl?'4-041':'4-053'):(girl?'4-040':'4-052');
    const frame=p.tag?c.getTransform().inverse():null;
    function mark(id,u,v){
      if(id.endsWith('Foot'))p.tag?.(role+'/'+id,u,v,frame)
    }
    p.loc(x,y,0,dir*s,s,()=>{
      p.tag?.('source/'+key,0,-315);
      p.record?.(girl?'女生':'男生',sprint?'奔跑':'行走',-223,-683,452,683);
      c.translate(-HDKinetics.travel(kind,t),0);
      HDKinetics.move(c,A,poses,layer,t,mark,t);
    })
  }
  function pair(x,y,s,r=0){
    const v=data.pair;
    if(!v.full)return;
    group(x,y,s,()=>{
      p.tag?.('source/'+v.id,0,-391);p.record?.('双人','拥抱',-262,-687,526,686);c.drawImage(v.edge,-v.x,-v.y);c.drawImage(v.full,-v.x,-v.y)
    },r)
  }
  return {available,draw,lip,pair,move,sprint:(...args)=>move('sprint',...args)}
}
