"""Editable, song-specific Canvas direction backed by the original HD library."""
import base64
import json
import math
from pathlib import Path
import shutil

ASSETS = Path(__file__).resolve().parents[1]/"assets"
# Keyed to masks in portrait.js, not to project-local copies of the actors.
IDS = ([f"2-{i:03}" for i in (1, 3, 5, 7)] +
       [f"3-{i:03}" for i in range(8, 40)] +
       ["4-040", "4-041", "4-052", "4-053", "5-069"])


def save(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")


def create(folder, source, info, raw):
    web = folder/"web"
    kit = web/"kit"
    kit.mkdir(parents=True, exist_ok=False)
    for name in ("index.html", "story.js"):
        shutil.copyfile(ASSETS/"stage"/name, web/name)
    for name in ("ink", "cast", "portrait", "reel", "blocking"):
        shutil.copyfile(ASSETS/"stage"/(name+".js"), kit/(name+".js"))
    hd = ASSETS/"hd"
    for name in ("expression", "motion", "kinetics"):
        shutil.copyfile(hd/(name+".js"), kit/(name+".js"))
    # Local file playback also works offline. No audio is copied into the skill.
    art = {key: "data:image/webp;base64," +
           base64.b64encode((hd/"art"/(key+".webp")).read_bytes()).decode("ascii") for key in IDS}
    (kit/"sprites.js").write_text("const originals="+json.dumps(art)+";\n", encoding="utf-8")
    (web/"spectrum.json").write_text(json.dumps(info.pop("spectrum"), separators=(",", ":")), encoding="utf-8")
    if raw is not None:
        save(folder/"asr.json", raw)
    save(folder/"source.json", {"file": str(source), "bytes": source.stat().st_size})
    info.update(version="3.3", castPack="stage", style="stage", visualLoop=False, titleDuration=0,
                caption={"base": "#fffef7", "progress": "#ff665e", "outline": "#2d1e35"})
    # A timed rehearsal, deliberately free of locations or narrative from previous songs.
    cues = info["cues"]
    info["shots"] = [dict(start=t, scene="rehearse", label="角色试镜", size="中景")
                     for t in ([0]+[c["start"] for c in cues[1:]])]
    return info


def sync(info, folder):
    """The JSON owns the edit. Regenerate only the derived script, never story.js."""
    web = folder/"web"
    shots = info["shots"]
    if not shots or shots[0]["start"] != 0:
        raise ValueError("第一镜从 0 秒开始")
    for i, shot in enumerate(shots):
        end = shots[i+1]["start"] if i+1 < len(shots) else info["duration"]
        if not shot["start"] < end or not shot.get("scene"):
            raise ValueError(f"第 {i+1} 镜需要场景名和递增的起点")
        shot["end"] = end
        shot.setdefault("label", shot["scene"])
        shot.setdefault("size", "中景")
        shot.setdefault("hero", False)
        shot.setdefault("transition", "cut")
    save(web/"timeline.json", info)
    (web/"score.js").write_text("const score="+json.dumps(info, ensure_ascii=False)+";\n", encoding="utf-8")
    pending = [i+1 for i,s in enumerate(shots) if s["scene"] == "rehearse"]
    rows = [f'# {info["title"]} · {len(shots)} 镜 · {info["duration"]:.3f} 秒', ""]
    if pending:
        rows.append(f"试镜占位 {len(pending)} 镜。用 web/story.js 编排本曲动作，在 web/timeline.json 更换 scene。")
        print(rows[-1])
    for i, s in enumerate(shots):
        rows.append(f'- {i+1}　{s["start"]:.3f}–{s["end"]:.3f}　{s["size"]}　{s["label"]}　{s["scene"]}')
    (folder/"review.md").write_text("\n".join(rows)+"\n", encoding="utf-8")


def review(folder, trace, start, fps):
    """Compare actual, independently drawn marks in the same coordinate space."""
    sources, holds, errors, feet = {}, {}, [], {}
    for frame, row in enumerate(trace):
        marks = row["marks"]
        for name, point in marks.items():
            if name.startswith("source/"):
                key = name[7:]
                sources[key] = sources.get(key, 0)+1
            if name.endswith("Foot"):
                spans = feet.setdefault(name, [])
                if not spans or spans[-1]["last"]+1 != frame:
                    spans.append(dict(first=frame, last=frame, origin=point, drift=0))
                span = spans[-1]
                span.update(last=frame, drift=max(span["drift"], round(math.dist(span["origin"], point), 3)))
        for label, a, b, limit in row["contacts"]:
            gap = math.dist(marks[a], marks[b]) if a in marks and b in marks else None
            group = holds.setdefault(label, dict(checked=0, missing=0, worst=0))
            if gap is None:
                group["missing"] += 1
            else:
                group["checked"] += 1
                if gap > group["worst"]:
                    group.update(worst=round(gap, 3), frame=frame)
            if gap is None or gap > limit:
                errors.append(dict(frame=frame, time=round(start+frame/fps, 4), label=label,
                                   gap=None if gap is None else round(gap, 3), limit=limit))
    save(folder/"performance.json", dict(stage=[960,540], frames=len(trace), songStart=start, fps=fps,
         sourceFrames=sources, contacts=holds, feet=feet, review=errors))
    print(f"角色原图 {len(sources)} 张，接触检查 {len(holds)} 组，需复看 {len(errors)} 处。见 performance.json")
