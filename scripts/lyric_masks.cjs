// Isolate the ink added by each character with the same drawing code as the
// film. Only the packaged renderer runs here. No user project JS is evaluated.
const fs = require('node:fs');
const path = require('node:path');

async function main() {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  const browser = await require('./browser.cjs')();
  try {
    const page = await browser.newPage();
    const flags = input.width===1920 ? '?export=1&studio2x=1' : '?export=1';
    await page.goto('data:text/html,%3Cmain%3E%3C/main%3E'+flags);
    const scripts = input.stage && !input.phrases ? ['stage/ink.js','stage/cast.js','stage/reel.js'] : ['pixel-mv.js'];
    for (const file of scripts) await page.addScriptTag({path:path.join(__dirname,'../assets',file)});
    const rows = await page.evaluate(async ({texts,width,stage,phrases,fps})=>{
      const canvas = document.createElement('canvas');
      canvas.width=width; canvas.height=width*9/16;
      const g=canvas.getContext('2d',{willReadFrequently:true});
      if(phrases){
        // Emit a new mask only when the glyph moves. Never ask the renderer for
        // expected colour progress: that is measured from the encoded movie.
        const scale=width/960, top=canvas.height*4/5;
        const frame=t=>Math.ceil(t*fps-1e-7);
        g.textAlign='center';g.textBaseline='middle';
        return phrases.map(cue=>{
          const tracks=Array.from(cue.text,()=>[]), prev=[];
          const first=frame(cue.start);
          const stop=cue.lift?.length?frame(cue.end):first+1;
          for(let f=first;f<Math.max(first+1,stop);f++){
            const {cells,size}=PixelMV.phraseLayout(g,cue,f/fps);
            for(const [i,{ch,x,y,w,zoom}] of cells.entries()){
              if(!ch.trim()||prev[i]===y)continue;
              prev[i]=y;
              const l=Math.floor((x-w*.5)*scale)-3, u=Math.floor((y-size)*scale);
              const dx=Math.ceil(w*scale)+6,dy=Math.ceil(size*2*scale);
              g.clearRect(l,u,dx,dy);
              g.save();g.translate(x*scale,y*scale);g.scale(zoom*scale,zoom*scale);
              g.fillText(ch,0,0);g.restore();
              const rgba=g.getImageData(l,u,dx,dy).data, indices=[];
              for(let j=0;j<dx*dy;j++){
                if(rgba[4*j+3]>225)indices.push((Math.floor(j/dx)+u-top)*width+l+j%dx);
              }
              tracks[i].push([f,indices])
            }
          }
          return tracks
        })
      }
      const style={base:'#000000',outline:'#000000',progress:'#ffffff'};
      let duration=0;
      const lyrics=texts.map(text=>{
        const start=duration;
        const times=Array.from(text,(_,i)=>[start+2*i+.25,start+2*i+1.25]);
        duration+=2*times.length+1;
        return {start,text,times,end:duration};
      });
      const mv=stage ? direct(canvas,p=>({shots:[{start:0,draw:()=>p.rect(0,0,960,540,'#000')}]}),
        {duration,lyrics,color:style.progress,base:style.base,outline:style.outline,paperTexture:false}) : null;
      if(mv)await mv.ready;
      if(canvas.width!==width)throw Error('Unexpected caption resolution');
      const height=canvas.height/5;
      return lyrics.map(cue=>{
        const previous=new Uint8Array(width*height);
        return cue.times.map(([,end])=>{
          if(mv)mv.render(end+.25);
          else{
            g.clearRect(0,0,width,canvas.height);
            PixelMV.karaoke(g,cue,end+.25,width,canvas.height,style);
          }
          const rgba=g.getImageData(0,height*4,width,height).data, indices=[];
          for(let i=0;i<previous.length;i++){
            if(!previous[i] && rgba[i*4]>215 && rgba[i*4+3]>215){
              previous[i]=1;
              indices.push(i);
            }
          }
          return indices;
        });
      });
    },input);
    process.stdout.write(JSON.stringify(rows));
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
