"""Build an offline player for aligned video exports and/or portrait covers. No media copies."""
import argparse
import html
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
    args = p.parse_args()
    out = args.out.resolve()
    if args.at:
        if out.exists() or out.suffix.lower() not in ('.jpg','.jpeg') or args.range:
            p.error('Use --at with a new .jpg file and no --range')
        if any(not math.isfinite(t) or t<0 for t in args.at):
            p.error('Use nonnegative seconds for --at')
        if any(not v.is_file() or v.suffix.lower()!='.mp4' for v in args.media):
            p.error('Use local MP4 files for --at')
        return stills(out,args.media,args.at)
    if out.suffix.lower() != '.html':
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
    for label,a,b in args.range:
        if not videos or not 0 <= float(a) < float(b) or not math.isfinite(float(b)):
            p.error('Use --range NAME START END within the shared video duration')
        buttons.append(f'<button data-start="{float(a)}" data-end="{float(b)}">{html.escape(label)}</button>')
    page = (Path(__file__).resolve().parents[1]/'assets'/'compare.html').read_text(encoding='utf-8')
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open('x', encoding='utf-8') as f:
        f.write(page.replace('<!--ranges-->', ''.join(buttons)).replace('<!--videos-->', ''.join(videos))
                .replace('<!--covers-->', ''.join(covers)))
    print(out)


if __name__ == '__main__':
    main()
