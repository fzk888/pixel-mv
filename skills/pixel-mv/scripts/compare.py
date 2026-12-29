"""Build an offline player for aligned video exports and/or portrait covers. No media copies."""
import argparse
import html
import json
import os
import math
import subprocess
from pathlib import Path
from urllib.parse import quote


def phrase_hits(info, phrase):
    """Preserve the character indices of the supplied captions, including punctuation."""
    from check_lyrics import uses_estimates

    if not phrase.strip():
        raise ValueError("请指定要复看的词句")
    hits = []
    for n, cue in enumerate(info['cues'], 1):
        text = cue['text']
        i = text.find(phrase)
        if i < 0:
            continue
        times = cue.get('times') or cue.get('estimatedWordTimes')
        if not times or len(times) != len(text):
            raise ValueError(f"第 {n} 句缺少对应字时，请先校对或用 --range 手动指定片段")
        while i >= 0:
            a, b = times[i][0], times[i+len(phrase)-1][1]
            if not 0 <= a < b <= info['duration']:
                raise ValueError(f"第 {n} 句的字时超出时间轴")
            label = f"{phrase} · {len(hits)+1}"
            following = info['cues'][n] if n < len(info['cues']) else cue
            hits.append((label, a, b, cue['start'], following['end'], uses_estimates(info,cue)))
            i = text.find(phrase, i+len(phrase))
    if not hits:
        raise ValueError("同一句内没有找到连续匹配的文字。跨句或同义表达请用 --range 手动指定")
    return hits


def stills(out, grid):
    """Render a grid of (video, second) cells from the encoded files."""
    import numpy as np
    from hd_review import save_sheet

    width, height = 512, 288
    rows = []
    for row in grid:
        strip = np.full((height+4, (width+4)*len(row), 3), 26, dtype=np.uint8)
        for index, (video, t) in enumerate(row):
            data = subprocess.check_output([
                "ffmpeg", "-v", "error", "-ss", str(t), "-i", str(video), "-an",
                "-frames:v", "1", "-vf", f"scale={width}:{height}:flags=area:force_original_aspect_ratio=decrease,"
                f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2,format=rgb24", "-f", "rawvideo", "-"])
            if not data:
                raise SystemExit(f"{video.name} 在 {t:g} 秒没有可用帧，请检查片长")
            x = 2+index*(width+4)
            strip[2:-2,x:x+width] = np.frombuffer(data, dtype=np.uint8).reshape(height,width,3)
        rows.append(strip)
    out.parent.mkdir(parents=True,exist_ok=True)
    save_sheet(out,rows)
    print(out)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('out', type=Path)
    p.add_argument('media', type=Path, nargs='+', help='MP4 files followed by optional covers. Last MP4 is the reference clock.')
    p.add_argument('--range', nargs=3, action='append', default=[], metavar=('NAME','START','END'))
    p.add_argument('--phone', action='store_true', help='Start the HTML player muted at up to 375px per video')
    p.add_argument('--post', type=Path, metavar='CAPTION', help='Review one MP4, its 3:4 cover and a UTF-8 post together')
    mode = p.add_mutually_exclusive_group()
    mode.add_argument('--at', nargs='+', type=float, metavar='SECONDS', help='Compare MP4 frames at these clip times in a new JPG')
    mode.add_argument('--phrase', nargs=2, metavar=('TIMELINE','TEXT'),
                      help='Review each occurrence of a lyric in full MP4 exports. HTML loops or JPG before/during/after rows')
    p.add_argument('--motion', nargs='+', type=Path, metavar='TIMELINE',
                   help='One timeline.json per aligned MP4. Locate quiet shots in the last edit')
    args = p.parse_args()
    out = args.out.resolve()
    jpg = out.suffix.lower() in ('.jpg','.jpeg')
    caption = ''
    if args.post:
        if (out.suffix.lower() != '.html' or args.at or args.phrase or args.motion or len(args.media)!=2
                or args.media[0].suffix.lower()!='.mp4' or args.media[1].suffix.lower() not in ('.png','.jpg','.jpeg','.webp')):
            p.error('使用 新文件.html 成片.mp4 封面.png --post 文案.txt')
        caption = args.post.read_text(encoding='utf-8-sig').strip()
        if not caption:
            p.error('发布文案为空')
        size = json.loads(subprocess.check_output([
            'ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height',
            '-of','json',str(args.media[1].resolve(strict=True))]))['streams'][0]
        if size['width']*4 != size['height']*3:
            p.error(f"请检查 3:4 封面，当前 {size['width']}×{size['height']}")
        args.phone = True
    if args.at or args.phrase:
        if any(not v.is_file() or v.suffix.lower()!='.mp4' for v in args.media):
            p.error('Use local MP4 files for --at or --phrase')
        if jpg and (out.exists() or args.range or args.motion):
            p.error('Use a new JPG file and no --range or --motion')
    if args.at:
        if not jpg:
            p.error('Use --at with a new .jpg file')
        if any(not math.isfinite(t) or t<0 for t in args.at):
            p.error('Use nonnegative seconds for --at')
        return stills(out, ([(v,t) for v in args.media] for t in args.at))
    phrase_loops = []
    timing_note = ''
    if args.phrase:
        from check_lyrics import movie_clock
        timeline, phrase = args.phrase
        try:
            info = json.loads(Path(timeline).read_text(encoding='utf-8-sig'))
            hits = phrase_hits(info, phrase)
            clocks = [movie_clock(info,v) for v in args.media]
        except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
            p.error(str(error))
        limit = min(float(s['duration']) for s,_ in clocks)
        last = max(0, min(float(s['duration'])-1/fps for s,fps in clocks))
        grid = []
        for label, a, b, lead, response, estimated in hits:
            print(label, f"{a:.3f}–{b:.3f} s", '（本句含估时）' if estimated else '')
            if jpg:
                times = (max(0,a-.4), (a+b)/2, b+.4)
                grid.extend([(v,min(last,t)) for t in times] for v in args.media)
            else:
                if estimated:
                    timing_note = '<small>≈ 表示本句含估时</small>'
                label += f" · {'≈' if estimated else ''}{a:.2f} s"
                start, end = max(0,a-.6), min(limit,b+.8)
                wide = (max(0,min(start,lead)), min(limit,max(end,response+.8)))
                phrase_loops.append((label,start,end,wide))
        if jpg:
            return stills(out,grid)
    if out.exists() or out.suffix.lower() != '.html':
        p.error('Choose a new .html file')
    videos, covers, buttons = [], [], []
    for path in args.media:
        file = path.resolve(strict=True)
        if not file.is_file():
            p.error(f'Expected a file: {path}')
        try:
            url = quote(Path(os.path.relpath(file, out.parent)).as_posix())
        except ValueError:  # Windows volumes
            url = file.as_uri()
        title = html.escape(file.stem)
        if file.suffix.lower() == '.mp4':
            element = f'<video playsinline muted preload="auto" src="{url}"></video>'
            group = videos
        elif file.suffix.lower() in ('.png','.jpg','.jpeg','.webp'):
            element = f'<a href="{url}"><img alt="{title}" src="{url}"></a>'
            group = covers
        else:
            p.error(f'Unsupported file: {path}')
        group.append(f'<figure>{element}<figcaption>{title}</figcaption></figure>')
    def add_range(label,a,b,wide=None):
        if not videos or not 0 <= a < b or not math.isfinite(b):
            p.error('Use --range NAME START END within the shared video duration')
        context = f' data-lead="{wide[0]}" data-response="{wide[1]}"' if wide else ''
        buttons.append(f'<button data-start="{a}" data-end="{b}"{context}>{html.escape(label)}</button>')

    for label,a,b in args.range:
        try:
            add_range(label,float(a),float(b))
        except ValueError:
            p.error('Use seconds for --range NAME START END')
    for loop in phrase_loops:
        add_range(*loop)
    motion_note = ''
    if args.motion:
        sidecar = out.with_suffix('.motion.json')
        if covers or len(videos)!=len(args.motion) or len(videos)>2 or sidecar.exists():
            p.error('Use a new output name, one or two MP4 files, then --motion and their timeline files in order')
        from motion_review import analyse
        try:
            report = analyse(args.media,args.motion)
        except ValueError as error:
            p.error(str(error))
        out.parent.mkdir(parents=True,exist_ok=True)
        with sidecar.open('x', encoding='utf-8') as f:
            json.dump(report,f,ensure_ascii=False,indent=2)
        print(sidecar, report['samples'], 'intervals', report['medianMoving'])
        for idx in report['focus']:
            s = report['shots'][idx-1]
            add_range(f"第 {idx} 镜 · {s['start']:.2f} s",max(0,s['start']-.25),
                      min(report['frames']/report['fps'],s['end']+.25))
        tip = '按最后一版列出局部运动较少的镜头，点选后连看前后动作。' if report['focus'] else '可跟踪的同镜样本不足。'
        motion_note = f"<p>镜内比较了 {report['samples']} 个时间段。{tip}</p>"
    page = (Path(__file__).resolve().parents[1]/'assets'/'compare.html').read_text(encoding='utf-8')
    page = page.replace('<!--phone-->', 'class="phone"' if args.phone else '')
    if args.post:
        page = page.replace('版本对照', '发布预览')
        covers.append('<p class="post">'+html.escape(caption)+'</p>')
    page = page.replace('<!--motion-->',motion_note).replace('<!--timing-->',timing_note)
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open('x', encoding='utf-8') as f:
        f.write(page.replace('<!--ranges-->', ''.join(buttons)).replace('<!--videos-->', ''.join(videos))
                .replace('<!--covers-->', ''.join(covers)))
    print(out)


if __name__ == '__main__':
    main()
