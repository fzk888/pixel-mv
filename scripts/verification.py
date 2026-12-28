"""Check lossy encodes and create an indexed shot-by-shot visual review."""
import hashlib
import json
import subprocess

import numpy as np

from song import decode, RATE


def digest(path):
    sha = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1 << 20), b""):
            sha.update(chunk)
    return sha.hexdigest()


def source_record(path):
    return {"file": str(path), "bytes": path.stat().st_size, "sha256": digest(path)}


def opening_windows(duration):
    for start, stop, focus in [(0, 2, "主体和第一处变化"), (1, 3, "变化后的回应"),
                               (3, 5, "结果与悬念"), (5, 8, "下一拍的承接")]:
        if start < duration:
            yield start, min(stop, duration), focus


def opening_notes(info, folder):
    """Keep review windows separate from editing decisions, including very short excerpts."""
    rows = []
    if info["cues"]:
        first = info["cues"][0]
        times = first.get("times") or first.get("estimatedWordTimes")
        source = "字时" if first.get("times") else "估时" if times else "行起点"
        rows.append(f'首句{source} {(times[0][0] if times else first["start"]):.3f}s')
    if (folder/"opening-choice.json").is_file():
        rows.append("选版依据另存于 [opening.md](opening.md)。正式导出查看 opening-check.json。")
    else:
        rows.append("新歌先用 scripts/opening.py 实做两版。静音小屏看动作，再带声看落点，判断另存。局部修改按原范围。")
    for start, end, focus in opening_windows(info["duration"]):
        cuts = [f'{s["start"]:.3f}s' for s in info["shots"][1:] if start <= s["start"] < end]
        rows.append(f'- {start}–{end:g} 秒 · {focus} · 切点 ' + ("、".join(cuts) or "无"))
    return rows


def compare_audio(source, output, start, end):
    """Positive lag means the movie plays late. Skip silence, don't claim a hash match."""
    # Decode in timeline order. Independent seeks into AAC can snap each
    # comparison window to a different packet boundary.
    rate = RATE
    span = end-start
    width = min(2., span)
    original, rendered = decode(source), decode(output)
    def read(data, offset):
        begin = round(offset*rate)
        return data[begin:begin+round(width*rate)].astype(float)

    checks = []
    for t in sorted({0., (span-width)/2, span-width}):
        a, b = read(original, start+t), read(rendered, t)
        n = min(len(a), len(b))
        item = {"songTime": round(start+t, 4)}
        checks.append(item)
        if n < rate*.08:
            item["status"] = "tooShort"
            continue
        a, b = a[:n]-a[:n].mean(), b[:n]-b[:n].mean()
        quiet = np.array([np.std(a), np.std(b)]) < .0002
        if quiet.any():
            item["status"] = "silent" if quiet.all() else "review"
            continue
        # Zero padding prevents a clipped syllable wrapping around to the beginning.
        size = 1 << (2*n-1).bit_length()
        cross = np.fft.irfft(np.fft.rfft(b, size) * np.fft.rfft(a, size).conj(), size)
        limit = min(rate//4, n//4)
        lags = np.arange(-limit, limit+1)
        corr = cross[lags] / (np.linalg.norm(a)*np.linalg.norm(b))
        peak = int(corr.argmax())
        lag = float(lags[peak])/rate
        item.update(offsetMs=round(lag*1000, 2), correlation=round(float(corr[peak]), 4),
                    status="review" if abs(lag) > .02 or corr[peak] < .9 else "ok")
    return checks


def storyboard(video, folder, shots, start, end, fps, frame_count):
    """Index a representative image for every visible shot."""
    pages = {}
    marks = []
    for i, shot in enumerate(shots, 1):
        a = max(0, int(np.ceil((shot["start"]-start)*fps-1e-7)))
        b = min(frame_count, int(np.ceil((min(shot["end"],end)-start)*fps-1e-7)))
        if b <= a:
            continue
        marks.append((i, a+(b-a)//2))
    # Keep command lines bounded on Windows and avoid decoding from time zero on each page.
    for pos in range(0, len(marks), 24):
        page = marks[pos:pos+24]
        name = f"storyboard-{pos//24+1:03}.jpg"
        pages[name] = [dict(shot=i, frame=n, songTime=round(start+n/fps, 5)) for i,n in page]
        first = page[0][1]
        expr = "+".join(f"eq(n,{n-first})" for _,n in page)
        rows = (len(page)+2)//3
        subprocess.run(["ffmpeg", "-v", "error", "-n", "-ss", str(max(0,first-.4)/fps), "-i", str(video),
                        "-t", str((page[-1][1]-first+1)/fps),
                        "-an", "-vf", f"select='{expr}',scale=384:216:flags=area,tile=3x{rows}:padding=2",
                        "-frames:v", "1", "-q:v", "2", str(folder/name)], check=True)
    (folder/"storyboard.json").write_text(json.dumps(pages, indent=2), encoding="utf-8")
    return list(pages)
