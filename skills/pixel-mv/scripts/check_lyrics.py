"""Check reference wording and the actual subtitle wipe in a full-length MV."""
import argparse
from difflib import SequenceMatcher
from fractions import Fraction
import json
import math
from pathlib import Path
import subprocess
import unicodedata


def uses_estimates(info, cue):
    source = cue.get("timingSource")
    return bool((not cue.get("times") and cue.get("estimatedWordTimes"))
                or source in ("syllables", "estimated", "mixed")
                or ("估时" in info.get("method", "") and not source))


def compare_text(cues, text):
    def clean(s):
        return ''.join(c for c in unicodedata.normalize('NFKC', s).casefold() if c.isalnum())

    expected = clean(text)
    actual, owners = [], []
    for i, cue in enumerate(cues):
        line = clean(cue["text"])
        actual.append(line)
        owners.extend([i]*len(line))
    actual = ''.join(actual)
    if not expected or not actual:
        raise ValueError("核对稿或工程字幕没有可比文字")
    diffs = []
    for op, a, b, x, y in SequenceMatcher(None, expected, actual, autojunk=False).get_opcodes():
        if op != 'equal':
            i = owners[min(x,len(owners)-1)]
            diffs.append(dict(nearCue=i+1, at=cues[i]["start"], reference=expected[a:b],
                              current=actual[x:y], context=expected[max(0,a-5):b+5]))
    return diffs


def inspect_band(frames, base, fill, border):
    import numpy as np

    # Track the same pixels throughout a line. Both endpoints must resemble the
    # configured colours, and the interiors must stay near the colour segment.
    colors = frames.astype(np.float32)
    step = fill-base
    weights = (colors-base) @ step / (step @ step)
    residual = colors-base-weights.clip(0,1)[:,:,None]*step
    stable = ((residual**2).sum(axis=2) < 65**2).mean(axis=0) > .88
    mask = stable & (weights[0]<.4) & (weights[-1]>.6)
    if mask.sum() < 20:
        return dict(status="review", reason="变色像素不足，检查字幕位置、配色或进度")
    curve = (weights[:,mask]>.5).mean(axis=1)
    drop = float(np.max(np.maximum.accumulate(curve)-curve))
    # Use stable base-coloured strokes to detect a missing tail. Background
    # colours can resemble text, so this is a review signal only.
    # Snow and paper also touch the outside of the dark outline. Require
    # opposite edges across an unchanged stroke, not just a dark neighbour.
    edge = np.all(((colors[[0,-1]]-border)**2).sum(axis=2)<65**2,axis=0).reshape(36,640)
    near = np.zeros_like(edge)
    for axis in (0,1):
        pad = [(0,0),(0,0)]
        pad[axis] = (4,4)
        window = np.lib.stride_tricks.sliding_window_view(np.pad(edge,pad),9,axis=axis)
        near |= window[...,:4].any(axis=-1) & window[...,5:].any(axis=-1)
    remaining = stable & near.ravel() & (weights[0]<.3) & (weights[-1]<.3)
    converted = int((mask & near.ravel()).sum())
    ratio = float(converted/max(1,converted+remaining.sum()))
    # One last character is easily lost in a whole-line percentage.
    columns = np.flatnonzero(mask.reshape(36,640).sum(axis=0)>=2)
    right = int(columns[-1]+2) if columns.size else 640
    tail = int(remaining.reshape(36,640)[:,right:right+28].sum())
    return dict(status="review" if drop>.08 or ratio<.82 or tail>=24 else "ok",
                maxDrop=round(drop,3), changedShare=round(ratio,3), pixels=int(mask.sum()), tailPixels=tail)


def movie_clock(info, path):
    probe = subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
        '-show_entries','stream=avg_frame_rate,start_time,duration,width,height','-of','json',str(path)])
    stream = json.loads(probe)['streams'][0]
    fps = float(Fraction(stream['avg_frame_rate']))
    if abs(float(stream.get('start_time',0))) > 1/fps or abs(float(stream['duration'])-info['duration']) > 1/fps+.005:
        raise ValueError("需要从 0 秒开始、与工程等长的完整视频")
    return stream,fps


def movie_settings(info, path):
    import numpy as np

    def color(s):
        return np.array(list(bytes.fromhex(s.removeprefix('#'))),dtype=np.float32)
    style = info.get('caption', {})
    base,fill = color(style.get('base','#3b323b')),color(style.get('progress','#c75152'))
    border = color(style.get('outline') or '#fff6df')
    if base.shape != (3,) or fill.shape != (3,) or np.array_equal(base,fill):
        raise ValueError("使用两种不同的 #RRGGBB 字幕颜色")
    stream,fps = movie_clock(info, path)
    return stream,fps,base,fill,border


def wipe_end(cue, fps):
    """Check through the fully sung line, stopping before an intentional fade."""
    times = cue.get('times') or cue.get('estimatedWordTimes')
    if cue.get('tailFade') and times:
        last = math.ceil(cue['end']*fps-1e-7)-1
        full = math.ceil(times[-1][1]*fps-1e-7)
        # Stop at the first dimmed frame. Always include the fully sung glyph.
        first_dim = max(full, math.floor(last-cue['tailFade']*fps+1e-7))+1
        return min(cue['end'], first_dim/fps)
    return cue['end']


def inspect_movie(info, path):
    import numpy as np

    _,fps,base,fill,border = movie_settings(info,path)
    cmd = ['ffmpeg','-v','error','-xerror','-i',str(path),'-an','-vf',
           'scale=640:360:flags=area,crop=640:36:0:306','-pix_fmt','rgb24','-f','rawvideo','-']
    rows = []
    size = 640*36*3
    def frame(t):
        return math.ceil(t*fps-1e-7)
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as movie:
        pos = 0
        for i,cue in enumerate(info['cues'],1):
            a,b = frame(cue['start']),frame(cue['end'])
            if a < pos or b-a < 1:
                raise ValueError(f"第 {i} 句重叠或没有可显示的帧")
            for _ in range(a-pos):
                movie.stdout.read(size)
            # Limit memory use even for a long held line.
            until = frame(wipe_end(cue, fps))
            indices = set(np.linspace(a,until-1,min(until-a,120),dtype=int))
            data = []
            for n in range(a,b):
                raw = movie.stdout.read(size)
                if len(raw)!=size:
                    raise ValueError(f"视频提前结束于第 {n} 帧")
                if n in indices:
                    data.append(np.frombuffer(raw,np.uint8).reshape(-1,3))
            pos = b
            rows.append(dict(cue=i, start=cue['start'], samples=len(data),
                             **inspect_band(np.stack(data),base,fill,border)))
        while movie.stdout.read(size):
            pass
        if movie.wait():
            raise ValueError('视频解码失败')
    return rows


def inspect_glyphs(info, path, workspace):
    """Follow each visible letter through the whole line, including later cuts."""
    import numpy as np

    stream,fps,base,fill,_ = movie_settings(info,path)
    if stream['width']*9!=stream['height']*16:
        raise ValueError("逐字复核支持内置 16:9 字幕")
    width = 1920 if stream['width']==1920 else 960
    height = width*9//16
    band = height//5
    cues = info['cues']
    job = dict(stage=info.get('castPack')=='stage',width=width,texts=[c['text'] for c in cues])
    moving = info.get('caption', {}).get('layout') == 'phrases'
    if moving:
        job.update(phrases=cues, fps=fps)
    masks = json.loads(subprocess.check_output(
        ['node',Path(__file__).resolve().with_name('lyric_masks.cjs')],cwd=workspace,
        input=json.dumps(job).encode('utf-8')))
    cmd = ['ffmpeg','-nostdin','-v','error','-xerror','-i',str(path),'-an','-vf',
           f'scale={width}:{height}:flags=neighbor,crop={width}:{band}:0:{height-band}',
           '-pix_fmt','rgb24','-f','rawvideo','-']
    step = fill-base
    size = width*band*3
    ceil = lambda t: math.ceil(t*fps-1e-7)
    result = []
    frame = 0
    with subprocess.Popen(cmd,stdout=subprocess.PIPE) as movie:
        for i,(line,letters) in enumerate(zip(cues,masks),1):
            spans = line.get('times') or line.get('estimatedWordTimes')
            if not spans or len(spans)!=len(line['text']):
                raise ValueError(f"第 {i} 句缺少逐字时间")
            first,last = ceil(line['start']),ceil(wipe_end(line,fps))-1
            glyphs, groups, changes = [], [], {}
            for j,(ch,(a,b),track) in enumerate(zip(line['text'],spans,letters),1):
                if ch.isspace():
                    continue
                indices = track[0][1] if moving else track
                item = dict(cue=i,index=j,char=ch,start=a,end=b,pixels=len(indices),status='review')
                result.append(item)
                if (min(last,ceil(b))<=max(first,math.floor(a*fps)-1) or len(indices)<6
                        or (moving and any(len(pixels)<6 for _,pixels in track))):
                    item['reason'] = '字形或可见帧不足'
                    continue
                if moving:
                    for f,pixels in track[1:]:
                        changes.setdefault(f,[]).append((len(groups),pixels))
                glyphs.append(item)
                groups.append(np.asarray(indices,dtype=np.int32))
            if not groups:
                continue
            # One gather per frame. Keep watching completed letters until the
            # line disappears, even across a cut or a long instrumental pause.
            shares, visibility = [], []
            while frame<=last:
                raw = movie.stdout.read(size)
                if len(raw)!=size:
                    raise ValueError(f"视频提前结束于第 {frame} 帧")
                if frame>=first:
                    if frame==first or frame in changes:
                        for k,pixels in changes.get(frame,()):
                            groups[k] = np.asarray(pixels,dtype=np.int32)
                        mask = np.concatenate(groups)
                        sizes = np.array([len(g) for g in groups])
                        offsets = np.cumsum(sizes)-sizes
                    diff = np.frombuffer(raw,np.uint8).reshape(-1,3)[mask]-base
                    weights = (diff@step)/(step@step)
                    residual = diff-weights.clip(0,1)[:,None]*step
                    seen = (residual**2).sum(axis=1)<85**2
                    visible = np.add.reduceat(seen,offsets)
                    changed = np.add.reduceat(seen & (weights>.5),offsets)
                    shares.append(changed/np.maximum(1,visible))
                    visibility.append(visible/sizes)
                frame+=1
            for item,curve,seen in zip(glyphs,np.array(shares).T,np.array(visibility).T):
                left = max(0,math.floor(item['start']*fps)-1-first)
                right = min(last,ceil(item['end']))-first
                drops = np.maximum.accumulate(curve)-curve
                half = np.flatnonzero(curve>=.5)
                pivot = (first+int(half[0]))/fps if half.size else None
                duration = item['end']-item['start']
                # Narrow glyphs, line endings and frame quantisation affect the
                # midpoint. Treat flags as review hints rather than retiming.
                affected = []
                if seen.min()<.5: affected.append('字形或配色不符')
                if curve[:left+1].max()>.4: affected.append('提前变色')
                if curve[right]<.83: affected.append('尾笔未完成')
                if drops.max()>.1:
                    affected.append('进度倒退')
                    item['dropAt'] = round((first+int(drops.argmax()))/fps,4)
                if pivot is not None and abs(pivot-item['start']-.5*duration)>.33*duration+1/fps:
                    affected.append('变色时机偏离')
                item.update(finalShare=round(float(curve[right]),4),maxDrop=round(float(drops.max()),4),
                            midpoint=None if pivot is None else round(pivot,4),
                            status='review' if affected else 'ok')
                if affected:
                    item['reason']='、'.join(affected)
        while movie.stdout.read(size):
            pass
        if movie.wait():
            raise ValueError("视频解码失败")
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project',type=Path,required=True)
    parser.add_argument('--text',type=Path,help='User-supplied plain lyrics in sung order')
    parser.add_argument('--video',type=Path,help='Full constant-frame-rate project export')
    parser.add_argument('--glyphs',action='store_true',help='Check each timed character against the built-in subtitle renderer')
    parser.add_argument('--out',type=Path,help='Optional new report path outside the project')
    args = parser.parse_args()
    if args.glyphs and not args.video:
        parser.error("--glyphs needs --video")
    if args.out and args.out.exists():
        parser.error("Choose a new --out report name")
    if not (args.text or args.video):
        parser.error("Provide --text and/or --video")
    info = json.loads((args.project/'web/timeline.json').read_text(encoding='utf-8-sig'))
    cues = info['cues']
    if not cues:
        parser.error("工程无字幕")
    report = dict(cues=len(cues))
    if args.text:
        report['differences'] = compare_text(cues,args.text.read_text(encoding='utf-8-sig'))
        print('文字差异段数',len(report['differences']))
    if args.video:
        report['wipe'] = inspect_movie(info,args.video)
        print('变色待复核句序',[r['cue'] for r in report['wipe'] if r['status']!='ok'])
    if args.glyphs:
        report['glyphs'] = inspect_glyphs(info,args.video,args.project)
        flags = [r for r in report['glyphs'] if r['status']!='ok']
        print('已核字数',len(report['glyphs']),'需复看',len(flags))
        for r in flags[:20]:
            at = r.get('dropAt',r['start'])
            print(f"第 {r['cue']} 句第 {r['index']} 字 · {at:.3f} s · {r['reason']}")
    output = args.out or args.project/'lyrics-check.json'
    if args.out:
        output.parent.mkdir(parents=True,exist_ok=True)
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2),encoding='utf-8')
    print(output)


if __name__ == '__main__':
    main()
