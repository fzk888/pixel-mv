"""Build an offline player for aligned video exports and/or portrait covers. No media copies."""
import argparse
import html
import json
import os
import math
import subprocess
from pathlib import Path
from urllib.parse import quote


def stills(out, videos, times):
    """One column per export and one row per requested time, without audio."""
    import numpy as np
    from hd_review import save_sheet

    width, height = 512, 288
    rows = []
    for t in times:
        strip = np.full((height+4, (width+4)*len(videos), 3), 26, dtype=np.uint8)
        for index, video in enumerate(videos):
            data = subprocess.check_output([
                "ffmpeg", "-v", "error", "-ss", str(t), "-i", str(video), "-an",
                "-frames:v", "1", "-vf", f"scale={width}:{height}:flags=area:force_original_aspect_ratio=decrease,"
                f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2,format=rgb24", "-f", "rawvideo", "-"])
            if not data:
                raise SystemExit(f"{video.name} 在 {t:g} 秒没有可用帧，请检查两版的共同片长")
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
    p.add_argument('--at', nargs='+', type=float, metavar='SECONDS', help='Compare MP4 frames at these clip times in a new JPG')
    p.add_argument('--motion', nargs='+', type=Path, metavar='TIMELINE',
                   help='One timeline.json per aligned MP4. Locate quiet shots in the last edit')
    args = p.parse_args()
    out = args.out.resolve()
    if args.at:
        if out.exists() or out.suffix.lower() not in ('.jpg','.jpeg') or args.range or args.motion:
            p.error('Use --at with a new .jpg file and no --range or --motion')
        if any(not math.isfinite(t) or t<0 for t in args.at):
            p.error('Use nonnegative seconds for --at')
        if any(not v.is_file() or v.suffix.lower()!='.mp4' for v in args.media):
            p.error('Use local MP4 files for --at')
        return stills(out,args.media,args.at)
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
    def add_range(label,a,b):
        if not videos or not 0 <= a < b or not math.isfinite(b):
            p.error('Use --range NAME START END within the shared video duration')
        buttons.append(f'<button data-start="{a}" data-end="{b}">{html.escape(label)}</button>')

    for label,a,b in args.range:
        try:
            add_range(label,float(a),float(b))
        except ValueError:
            p.error('Use seconds for --range NAME START END')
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
    page = page.replace('<!--motion-->',motion_note)
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open('x', encoding='utf-8') as f:
        f.write(page.replace('<!--ranges-->', ''.join(buttons)).replace('<!--videos-->', ''.join(videos))
                .replace('<!--covers-->', ''.join(covers)))
    print(out)


if __name__ == '__main__':
    main()
