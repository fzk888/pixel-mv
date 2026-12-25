"""Build an offline player for aligned video exports and/or portrait covers. No media copies."""
import argparse
import html
import os
import math
from pathlib import Path
from urllib.parse import quote


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('out', type=Path)
    p.add_argument('media', type=Path, nargs='+', help='MP4 files followed by optional covers. Last MP4 is the reference clock.')
    p.add_argument('--range', nargs=3, action='append', default=[], metavar=('NAME','START','END'))
    args = p.parse_args()
    out = args.out.resolve()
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
