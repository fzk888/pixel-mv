// Run from the project directory. Resolve Puppeteer there, outside the installed skill.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
const { pipeline } = require('node:stream/promises');
const { once } = require('node:events');
const { randomUUID } = require('node:crypto');
const { parseArgs } = require('node:util');

const keys = ['page', 'out', 'audio', 'from', 'to', 'fps', 'width', 'height', 'chrome', 'audio-mode', 'trace', 'framing'];
const { values: args } = parseArgs({ options: {
  cover: {type:'boolean'},
  ...Object.fromEntries(keys.map(key => [key, {type:'string'}]))
}});
async function main() {
  if (!args.page || !args.out || (!args.framing && !(args.cover ? /\.png$/i : /\.mp4$/i).test(args.out))) {
    throw Error('Use --page index.html --out video.mp4 [--audio local-file] [--from 0 --to 10] or --page index.html --cover --out cover.png');
  }
  const output = path.resolve(args.out);
  if (fs.existsSync(output)) throw Error('Choose a new output name: ' + output);
  const tmp = output + '.' + randomUUID() + '.part.mp4';
  const fps = Number(args.fps ?? 30);
  const width = Number(args.width ?? 1920);
  const height = Number(args.height ?? 1080);
  if (![width, height, fps].every(n => Number.isInteger(n) && n > 0) || width % 2 || height % 2) {
    throw Error('Use positive integer fps and even dimensions');
  }
  const pageUrl = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(args.page)
    ? args.page : pathToFileURL(path.resolve(args.page)).href;
  const browser = await require('./browser.cjs')(args.chrome);
  let ff;
  try {
    const page = await browser.newPage();
    let pageError;
    page.on('pageerror', error => { pageError = error; });
    const url = new URL(pageUrl);
    url.searchParams.set('export', '1');
    url.searchParams.set('fps', String(fps));
    if (!args.cover && width === 1920) url.searchParams.set('studio2x', '1');
    await page.goto(url.href, {waitUntil: 'load'});
    const duration = await page.evaluate(async () => {
      if (!window.mv || typeof window.mv.render !== 'function') throw Error('Expected window.mv.render');
      await window.mv.ready;
      await document.fonts.ready;
      return window.mv.duration;
    });
    if (args.cover) {
      const png = await page.evaluate(async () => {
        if (!window.mv.cover) throw Error('Cover requires a Pixel MV 2.3 project');
        return (await window.mv.cover()).toDataURL('image/png').split(',')[1];
      });
      fs.mkdirSync(path.dirname(output), {recursive:true});
      fs.writeFileSync(output, Buffer.from(png, 'base64'), {flag:'wx'});
      console.log(output, '1080x1440');
      return;
    }
    const start = Number(args.from ?? 0);
    const end = Number(args.to ?? duration);
    if (!Number.isFinite(duration) || !(0 <= start && start < end && end <= duration)) {
      throw Error('Invalid time range');
    }
    const frameCount = Math.ceil((end - start) * fps - 1e-7);
    if (!frameCount) throw Error('No frames');
    // Aligned clips must make the same >= cut decisions as a full render.
    // Keep an intentionally sub-frame trim at its exact requested origin.
    const first = Math.round(start * fps);
    const timeAt = Math.abs(start * fps - first) < 1e-7
      ? i => (first + i) / fps : i => start + i / fps;
    if (args.framing) {
      await require('./framing.cjs')(page, args.framing, output, start, frameCount, fps, timeAt);
      if (pageError) throw pageError;
      return;
    }
    const options = ['-v','error','-n','-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0'];
    if (args.audio) {
      const source = path.resolve(args.audio);
      if (!fs.statSync(source).isFile()) throw Error('Expected a local audio source');
      if (args['audio-mode'] === 'copy') {
        if (start !== 0 || end !== duration) throw Error('Audio copy requires the complete timeline');
        options.push('-i',source,'-map','0:v:0','-map','1:a:0','-c:a','copy');
      } else {
        // Decode from the same origin as the waveform audit. Input seeking can skip part of an AAC packet.
        options.push('-i',source,'-map','0:v:0','-map','1:a:0',
                     '-af','asetpts=N/SR/TB,atrim=start='+start+':end='+end+',asetpts=N/SR/TB',
                     '-c:a','aac','-b:a','256k');
      }
    } else options.push('-an');
    options.push('-vf','scale=' + width + ':' + height + ':flags=neighbor,setsar=1',
                 '-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',tmp);
    fs.mkdirSync(path.dirname(output), {recursive:true});
    ff = spawn('ffmpeg',options,{stdio:['pipe','ignore','inherit']});
    const done = once(ff, 'close');
    const traces = [];
    async function* frames() {
      let progressAt = 0;
      for (let i = 0; i < frameCount; i++) {
        if (pageError) throw pageError;
        const {png,trace} = await page.evaluate(async ({t, width, height, audit}) => {
          await window.mv.render(t);
          const c = document.querySelector('#video');
          if (!c || !c.width || c.width * height !== width * c.height) throw Error('Canvas missing or aspect ratio mismatch');
          return {png:c.toDataURL('image/png').split(',')[1],trace:audit?(window.mv.audit??window.mv.trace):null};
        }, {t: timeAt(i), width, height, audit:!!args.trace});
        if (args.trace) traces.push(trace);
        if (pageError) throw pageError;
        yield Buffer.from(png, 'base64');
        if (Date.now() >= progressAt || i + 1 === frameCount) {
          console.log((i + 1) + '/' + frameCount);
          progressAt = Date.now() + 15000;
        }
      }
    }
    const [, [status]] = await Promise.all([pipeline(frames(), ff.stdin), done]);
    if (status !== 0) throw Error('Encoder exit ' + status);
    if (args.trace) fs.writeFileSync(args.trace,JSON.stringify(traces),{flag:'wx'});
    fs.linkSync(tmp, output);
    console.log(output, frameCount, 'frames');
  } finally {
    if (ff && ff.exitCode === null && ff.signalCode === null && ff.pid) {
      const closed = once(ff,'close');
      ff.kill();
      await closed;
    }
    await browser.close();
    fs.rmSync(tmp, {force:true});
  }
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
