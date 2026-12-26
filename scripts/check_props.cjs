// Exercise the exact casts and brushes embedded in the offline rehearsal page.
// Hand measurements come from the renderer. Python uses the film inspector.
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

function sample({id, fps, index}) {
  const c=document.createElement('canvas'), board=document.createElement('canvas');
  c.width=960; c.height=540;
  const g=c.getContext('2d'), b=board.getContext('2d');
  const col=246, row=177, header=90, inset=116, times=[.7,1.1,2.1];
  const actions=Object.keys(acts),roles=['boy','girl'];
  board.width=inset+6*col; board.height=header+actions.length*row;
  b.fillStyle='#173743'; b.fillRect(0,0,board.width,board.height);
  function text(label,x,y,size,color='#fff3d4'){
    b.font='bold '+size+'px system-ui, sans-serif';
    b.textAlign='center'; b.fillStyle=color; b.fillText(label,x,y);
  }
  text(HDData.rigs.props[id].label+'   /   '+id,board.width/2,29,24);
  for(let k=0;k<6;k++)text((k<3?'男生':'女生')+'    '+['准备','落点','结果'][k%3]+'   '+times[k%3].toFixed(1)+'s',
                          inset+(k+.5)*col,68,18,'#aee9d3');
  const shots=[], trace=[];
  for(const [j,act] of actions.entries()){
    const y=header+j*row;
    text(acts[act],inset/2,y+row*.5,18);
    for(const [side,role] of roles.entries()){
      const layers=structuredClone(HDData.takes[role+act].layers);
      layers[0].prop=id;
      const n=index*roles.length*actions.length+shots.length, start=n*26/10;
      const shot={start,end:(n+1)*26/10,move:'push',focus:.5,action:act,size:'中景',hd:{origin:start,layers}};
      shots.push(shot);
      for(let i=0;i<2.6*fps;i++){
        g.fillStyle='#d6e6e1';g.fillRect(0,0,960,540);
        const marks=PixelHD.render(g,shot,start+i/fps);
        trace.push(marks);
        const k=times.indexOf(i/fps);
        if(k<0)continue;
        const m=marks[0].marks;
        const support=m.palm||m.leftPalm||m.rightPalm||m.prop;
        const x=inset+(side*3+k)*col;
        const cx=.34*support[0]+.66*m.prop[0],cy=.34*support[1]+.66*m.prop[1];
        const w=Math.max(172,...[m.prop,support,m.leftPalm,m.rightPalm].filter(Boolean)
          .map(([a,v])=>Math.max(Math.abs(cx-a),Math.abs(cy-v)*col/row)*2+117));
        const h=w*row/col;
        b.drawImage(c,Math.max(0,Math.min(960-w,cx-w/2)),Math.max(0,Math.min(540-h,cy-h/2)),
                    w,h,x+3,y+2,col-6,row-4);
      }
    }
  }
  return {shots,trace,image:board.toDataURL('image/jpeg',.94).split(',')[1]};
}

async function run(){
  const [pageFile,request,dir]=process.argv.slice(2);
  const {models,fps,chrome}=JSON.parse(fs.readFileSync(request,'utf8'));
  const browser=await require('./browser.cjs')(chrome,['--disable-accelerated-2d-canvas']);
  try{
    const page=await browser.newPage();
    let failure;
    page.on('pageerror',e=>{failure=e});
    await page.goto(pathToFileURL(pageFile).href+'?export=1#studio');
    await page.evaluate(()=>window.mv.ready);
    for(const [index,id] of models.entries()){
      const {shots,trace,image}=await page.evaluate(sample,{id,index,fps});
      if(failure)throw failure;
      fs.writeFileSync(path.join(dir,'grip-'+id+'.jpg'),Buffer.from(image,'base64'),{flag:'wx'});
      fs.writeFileSync(path.join(path.dirname(request),index+'.json'),JSON.stringify({shots,trace}),{flag:'wx'});
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
