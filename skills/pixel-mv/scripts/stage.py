"""Editable, song-specific Canvas direction backed by the original HD library."""
import base64
import json
import math
from pathlib import Path
import shutil
import design
import prop_library
from verification import opening_notes, source_record

ASSETS = Path(__file__).resolve().parents[1]/"assets"
# Keyed to masks in portrait.js, not to project-local copies of the actors.
IDS = ([f"2-{i:03}" for i in (1, 3, 5, 7)] +
       [f"3-{i:03}" for i in range(8, 40)] +
       ["4-040", "4-041", "4-052", "4-053", "5-069"])


def save(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")


def data_uri(key):
    data = (ASSETS/"hd"/"art"/(key+".webp")).read_bytes()
    return "data:image/webp;base64," + base64.b64encode(data).decode("ascii")


def pictures(selection):
    if not selection:
        return {}
    catalog = json.loads((ASSETS/"hd"/"catalog.json").read_text(encoding="utf-8"))
    names = {v:k for k,v in catalog.items()}
    result = {}
    for item in selection:
        name = names.get(item, item)
        if name not in catalog:
            raise ValueError(f"stageArt 中的 {item} 不在 assets/hd/catalog.json 中")
        key = catalog[name]
        result[name] = dict(id=key, src=None if key in IDS else data_uri(key))
    return result


def create(folder, source, info, raw):
    web = folder/"web"
    kit = web/"kit"
    kit.mkdir(parents=True, exist_ok=False)
    shutil.copyfile(ASSETS/"pixel-mv.js", kit/"pixel-mv.js")
    for name in ("index.html", "story.js"):
        shutil.copyfile(ASSETS/"stage"/name, web/name)
    for name in ("ink", "cast", "portrait", "reel", "blocking"):
        shutil.copyfile(ASSETS/"stage"/(name+".js"), kit/(name+".js"))
    hd = ASSETS/"hd"
    for name in ("expression", "motion", "kinetics", "parts"):
        shutil.copyfile(hd/(name+".js"), kit/(name+".js"))
    # Local file playback also works offline. No audio is copied into the skill.
    art = {key:data_uri(key) for key in IDS}
    (kit/"sprites.js").write_text("const originals="+json.dumps(art)+";\n", encoding="utf-8")
    (web/"spectrum.json").write_text(json.dumps(info.pop("spectrum"), separators=(",", ":")), encoding="utf-8")
    if raw is not None:
        save(folder/"asr.json", raw)
    save(folder/"source.json", source_record(source))
    info.update(version="3.8", castPack="stage", style="stage", visualLoop=False, titleDuration=0,
                stageArt=[], expectedContacts=[],
                caption={"layout": "phrases", "base": "#fff9ee", "progress": "#ff796d", "outline": "#2d1e35"})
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
    for hold in info.get("expectedContacts", []):
        if not hold.get("label") or not 0 <= hold["start"] < hold["end"] <= info["duration"]:
            raise ValueError("expectedContacts 需要检查标签 label 和歌曲内的起止秒 start、end")
    extras = pictures(info.get("stageArt"))
    models = {}
    if (web/"kit/parts.js").is_file() and (folder/"props.json").is_file():
        models = prop_library.read(folder/"props.json")["props"]
        prop_library.validate(models)
    save(web/"timeline.json", info)
    js = "const score="+json.dumps(info, ensure_ascii=False)+";\n"
    if extras:
        js += "const stagePictures="+json.dumps(extras, ensure_ascii=False)+";\n"
    if models:
        js += "const stageModels="+json.dumps(models, ensure_ascii=False)+";\n"
    (web/"score.js").write_text(js, encoding="utf-8")
    pending = [i+1 for i,s in enumerate(shots) if s["scene"] == "rehearse"]
    rows = [f'# {info["title"]} · {len(shots)} 镜 · {info["duration"]:.3f} 秒', ""]
    rows.extend(opening_notes(info, folder))
    rows.append("做竖封面时另画 web/story.js 的 cover()，核对成片中的服装、道具与握法。默认试镜图仅供排版。")
    rows+=design.summary(info,models)+["","## 镜头表",""]
    if pending:
        rows.append(f"试镜占位 {len(pending)} 镜。用 web/story.js 编排本曲动作，在 web/timeline.json 更换 scene。")
        print(rows[-1])
    for i, s in enumerate(shots):
        rows.append(f'- {i+1}　{s["start"]:.3f}–{s["end"]:.3f}　{s["size"]}　{s["label"]}　{s["scene"]}')
    if info.get("expectedContacts"):
        rows.extend(["", "## 预期接触", ""])
        for hold in info["expectedContacts"]:
            rows.append(f'- {hold["start"]:.3f}–{hold["end"]:.3f}　{hold["label"]}')
    (folder/"review.md").write_text("\n".join(rows)+"\n", encoding="utf-8")


def contact_sheets(video, folder, trace, coverage, fps):
    """Inspect approach, grip and release in the encoded frames, following each camera."""
    from hd_review import frame_strip, save_sheet

    events = [row for row in coverage if row["expected"]]
    for offset in range(0,len(events),5):
        sheet = f"contacts-{offset//5+1:03}.jpg"
        rows = []
        for event in events[offset:offset+5]:
            first = event["first"]
            last = first+event["expected"]-1
            if len(trace)<7:
                frames = list(range(len(trace)))
            else:
                left = max(0,min(first-2,len(trace)-7))
                right = min(len(trace)-1,max(last+2,left+6))
                mid = max(left+3,min((first+last)//2,right-3))
                frames = [left,left+1,left+2,mid,right-2,right-1,right]
            label = event["label"]

            def pair(n):
                return next((c[1:3] for c in trace[n]["contacts"] if c[0]==label),())

            # The prop can vanish before/after the grip. Follow the hand if
            # still drawn. With no registered position, show the whole shot.
            centers = []
            for n in frames:
                keys = pair(n) or pair(min(last,max(first,n)))
                marks = trace[n]["marks"]
                points = [marks[key] for key in keys if key in marks]
                centers.append([sum(v)/len(v) for v in zip(*points)] if points else None)
            crop = (320,180) if all(centers) else (960,540)
            rows.append(frame_strip(video,fps,frames,[p or (480,270) for p in centers],crop,(256,144),7))
            event.update(sheet=sheet,row=len(rows),frames=frames)
        save_sheet(folder/sheet,rows)


def review(folder, trace, start, fps, expected=(), *, video=None):
    """Compare actual, independently drawn marks in the same coordinate space."""
    sources, holds, errors, feet, risks, props = {}, {}, [], {}, {}, {}
    cast,reach,ongoing,longest={},{},{},{}
    for frame, row in enumerate(trace):
        marks = row["marks"]
        # Do not join two appearances across a cutaway or an off-screen beat.
        visible=set(map(tuple,row.get("cast",())))
        ongoing={key:ongoing.get(key,frame) for key in visible}
        for (name,pose),first in ongoing.items():
            counts=cast.setdefault(name,{})
            counts[pose]=counts.get(pose,0)+1
            if pose and (name not in longest or frame-first+1>longest[name]["frames"]):
                longest[name]=dict(tag=pose,first=first,last=frame,frames=frame-first+1,
                                   at=round(start+first/fps,4))
        for hand,length in row.get("armSpans",{}).items():
            if hand not in reach or length>reach[hand]["span"]:
                reach[hand]=dict(span=length,frame=frame,at=round(start+frame/fps,4))
        for name in row.get("captionRisks",()):
            spans = risks.setdefault(name,[])
            if not spans or spans[-1]["last"]+1 < frame:
                spans.append(dict(first=frame,at=round(start+frame/fps,4)))
            spans[-1]["last"] = frame
        for name, point in marks.items():
            if name.startswith("prop/"):
                key=name[5:]
                props[key]=props.get(key,0)+1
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
    # Use an independent plan. A contact omitted from drawing code otherwise
    # cannot fail, even when both reference points disappear together.
    coverage = []
    # Compare in frame units with the same rounding tolerance as the sample
    # indices. Clip boundaries can differ by a few ulps after a CLI round-trip.
    epsilon = 1e-7
    for hold in expected:
        label = hold["label"]
        a, b = (hold["start"]-start)*fps, (hold["end"]-start)*fps
        if b <= epsilon or a >= len(trace)-epsilon:
            continue
        first = max(0, math.ceil(a-epsilon))
        end = min(len(trace), math.ceil(b-epsilon))
        absent = [i for i in range(first,end) if not any(c[0]==label for c in trace[i]["contacts"])]
        coverage.append(dict(label=label, first=first, expected=end-first, unregistered=len(absent)))
        if absent or first == end:
            i = absent[0] if absent else first
            errors.append(dict(label=label,frame=i,time=round(start+i/fps,4),unregistered=len(absent),
                               reason="预期接触没有登记" if absent else "接触区间没有采样帧"))
    if video and coverage:
        contact_sheets(video,folder,trace,coverage,fps)
    save(folder/"performance.json", dict(stage=[960,540], frames=len(trace), songStart=start, fps=fps,
         sourceFrames=sources, propFrames=props, castFrames=cast, longestPose=longest, longestReach=reach,
         contacts=holds, feet=feet, coverage=coverage, captionRisks=risks, review=errors))
    if risks:
        print("字幕区域可能遮挡动作，请对照 captionRisks 复看", "、".join(risks))
    if not expected:
        print("未填写 expectedContacts，仅检查绘制时登记的接触。")
    print(f"角色原图 {len(sources)} 张，接触检查 {len(holds)} 组，接触需复看 {len(errors)} 处。见 performance.json")
