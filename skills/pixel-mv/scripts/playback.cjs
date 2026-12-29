// Play the delivered MP4 itself at 1x, without loading or modifying the song project.
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {pathToFileURL} = require('node:url');
const {parseArgs} = require('node:util');
const launch = require('./browser.cjs');

async function main() {
  const {values} = parseArgs({options:{
    video:{type:'string'}, out:{type:'string'}, chrome:{type:'string'}
  }});
  if (!/\.mp4$/i.test(values.video || '') || !/\.json$/i.test(values.out || ''))
    throw Error('Use --video final.mp4 --out playback.json [--chrome path]');
  const video = path.resolve(values.video), output = path.resolve(values.out);
  if (fs.existsSync(output)) throw Error('Choose a new report name');
  const hash = createHash('sha256');
  for await (const chunk of fs.createReadStream(video)) hash.update(chunk);
  const browser = await launch(values.chrome,['--mute-audio','--disable-accelerated-video-decode','--disable-gpu']);
  try {
    const page = await browser.newPage();
    await page.setViewport({width:375,height:812});
    await page.goto(pathToFileURL(video).href,{waitUntil:'domcontentloaded'});
    await page.evaluate(()=>{
      const v = document.querySelector('video');
      if (!v) throw Error('Chrome did not open an MP4');
      // Reuse the media document's player. Reset its autoplay before decoding
      // the first frame, then start the single measured pass from zero.
      v.pause();
      v.autoplay = v.controls = v.loop = false;
      v.muted = true;
      v.preload = 'auto';
      v.load();
    });
    await page.waitForFunction(()=>{
      const v=document.querySelector('video');
      return v.error || v.readyState>=v.HAVE_FUTURE_DATA;
    });
    const duration = await page.evaluate(async ()=>{
      const v=document.querySelector('video');
      if (v.error) throw Error(v.error.message);
      if (!v.paused || v.currentTime !== 0) throw Error('Expected a paused video at the first frame');
      window.waits = [];
      window.drops = [];
      let previous=0, lost=0;
      v.ontimeupdate = ()=>{
        const n=v.getVideoPlaybackQuality().droppedVideoFrames;
        if(n>lost)window.drops.push({start:previous,end:v.currentTime,count:n-lost});
        previous=v.currentTime;lost=n;
      };
      v.onwaiting = ()=>{if (v.currentTime>0) window.waits.push(v.currentTime)};
      await v.play();
      return v.duration;
    });
    // Keep long songs outside a single CDP evaluation timeout.
    await page.waitForFunction(()=>{
      const v = document.querySelector('video');
      return v.ended || v.error;
    },{timeout:Math.ceil(duration*1500)+30000});
    const result = await page.evaluate(()=>{
      const v = document.querySelector('video');
      if (v.error) throw Error(v.error.message);
      const q = v.getVideoPlaybackQuality();
      return {width:v.videoWidth,height:v.videoHeight,displayWidth:v.clientWidth,duration:v.duration,
        playbackRate:v.playbackRate,muted:v.muted,ended:v.ended,frames:q.totalVideoFrames,
        dropped:q.droppedVideoFrames,dropWindows:window.drops,corrupt:q.corruptedVideoFrames,waitingAt:window.waits};
    });
    const report = {file:path.basename(video),sha256:hash.digest('hex'),...result};
    fs.mkdirSync(path.dirname(output),{recursive:true});
    fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
    console.log(report);
    if (!result.frames || !result.ended || result.dropped || result.corrupt || result.waitingAt.length)
      console.warn('请复查播放报告，解码环境和本机负载也会影响结果。');
  } finally {
    await browser.close();
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
