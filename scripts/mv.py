"""Pixel MV 3.8: build an editable project, preview, export and inspect it."""
import argparse
from collections import Counter
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import numpy as np
import subprocess
import sys
import tempfile
import threading
import webbrowser

from check_lyrics import uses_estimates
from director import plan
import acting
import design
import hd
import stage
import y2k
import winter
from verification import compare_audio, digest, opening_notes, source_record, storyboard
from rhythm import check_rhythm
from song import align, analyse, decode, lyrics, recognize, transcript

ROOT = Path(__file__).resolve().parents[1]
PHRASE_KEYS = ("phraseBreaks", "lift", "tailFade")


def save(file, data):
    file.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def prepare(args, folder, source):
    if folder.exists() and any(folder.iterdir()):
        raise SystemExit("Use an empty project folder or --resume")
    audio = decode(source)
    info = analyse(audio)
    raw = None
    if args.instrumental:
        cues, method = [], "instrumental"
    elif args.lyrics:
        cues, method = lyrics(args.lyrics, info["duration"]), args.lyrics.suffix.lower()
        if args.align:
            raw = recognize(audio, args.model, args.language)
            align(cues, raw)
            method += " + ASR " + args.model
    else:
        if args.asr_json:
            raw = json.loads(args.asr_json.read_text(encoding="utf-8-sig"))
            method = "transcript"
        else:
            print("Local speech recognition:", args.model, flush=True)
            raw = recognize(audio, args.model, args.language)
            method = "ASR "+args.model
        cues = transcript(raw, info["duration"])
        if not cues:
            raise SystemExit("No lyrics detected. Check the audio, supply --lyrics, or select --instrumental.")
    title = args.title if args.title is not None else source.stem
    if args.stage:
        info.update(title=title, method=method, cues=cues)
        return stage.create(folder, source, info, raw)
    style = args.style or "classic"
    shots = direct(args, info, cues, title, style)
    intro = max(1.2, shots[0]["end"]) if shots[0]["pace"] == "beat" else shots[0]["end"]
    info.update(title=title, titleDuration=min(2.9, intro, info["duration"]*.7),
                method=method, cues=cues, shots=shots)
    info["visualLoop"] = bool(args.loop)
    return make_project(folder, source, info, style, raw, legacy=args.legacy)


def direct(args, info, cues, title, style, locked=False):
    options = dict(style=style, locked=locked)
    if not args.legacy:
        options["environment"] = args.environment
        if args.direction:
            info["direction"]=json.loads(args.direction.read_text(encoding="utf-8-sig"))
        elif not locked or not info.get("direction"):
            info["direction"]={"cues":{}, "props":{}}
    else:
        info.pop("direction",None)
    return (plan if args.legacy else hd.plan)(
        info, cues, title, args.mode or "auto", args.bpm, args.offset or 0, **options)


def make_project(folder, source, info, style, raw=None, *, legacy=False):
    web = folder/"web"
    web.mkdir(parents=True, exist_ok=True)
    assets = ROOT/"assets"
    cast = "coast" if style in ("coast", "y2k") else "classic"
    pack = assets/"coast" if cast == "coast" else assets
    for name in ["pixel-mv.js", "custom.js", "stage.js", "studio.js"]:
        shutil.copy2(assets/name, web/name)
    html = (assets/"index.html").read_text(encoding="utf-8")
    info.update(version="3.8", style=style, castPack=cast if legacy else "hd")
    if legacy:
        if any(k in cue for cue in info["cues"] for k in PHRASE_KEYS):
            print("原版像素沿用固定字幕。新工程保留字时，省略词组间距、轻抬和淡出。")
            for cue in info["cues"]:
                for k in PHRASE_KEYS:
                    cue.pop(k, None)
        shutil.copy2(assets/"actors.js", web/"actors.js")
        shutil.copytree(pack/"motion", web/"motion")
    else:
        shutil.copytree(assets/"hd", web/"hd", ignore=shutil.ignore_patterns("gallery.html","lab.html"))
        notes=info["direction"]
        save(folder/"direction.json",{"props":notes.get("props",{}),"cues":{
             str(i):notes.get("cues",{}).get(str(i),{}) for i in range(1,len(info["cues"])+1)}})
        if notes.get("props"):
            save(web/"hd"/"rigs.json",{**hd.RIGS,"props":{**hd.RIGS["props"],**notes["props"]}})
        tags = ''.join(f'<script src="hd/{name}.js"></script>'
                       for name in hd.SCRIPTS)
        html = html.replace('<script src="actors.js"></script>', tags)
    spectrum = info.pop("spectrum", None)
    if spectrum is None:
        spectrum = analyse(decode(source))["spectrum"]
    (web/"spectrum.json").write_text(json.dumps(spectrum, separators=(",", ":")), encoding="utf-8")
    info["cover"] = dict(frame=2, artist=info.get("cover", {}).get("artist", ""))
    if legacy and style in ("winter", "y2k", "album"):
        for script in (["winter-cast", "winter"] if style == "winter" else [style]):
            shutil.copy2(assets/(script+".js"), web/(script+".js"))
            html = html.replace('<script src="custom.js">', f'<script src="{script}.js"></script><script src="custom.js">')
    if legacy and style == "classic":
        shutil.copy2(assets/"gestures.js", web/"gestures.js")
        html = html.replace('<script src="actors.js">', '<script src="gestures.js"></script><script src="actors.js">')
    if style != "winter" or not legacy:
        info.pop("winter", None)
    if not legacy:
        info["art"] = {}
        info["caption"] = dict(layout="phrases", base="#fffaf1", progress="#ff6558", outline="#231d39")
        info["cover"] = dict(at=hd.cover_time(info["shots"]), artist=info["cover"]["artist"])
        info.pop("wardrobe", None)
    elif style == "winter":
        info["art"] = {}
        info["caption"] = dict(base="#fffdfa", progress="#ff694f", outline="#10233a")
        info["winter"] = dict(winter.props(info["cues"]), hat=True)
        info["cover"].update(action="pair.blush", scene="station" if info["winter"]["station"] else "peaks")
    elif style == "y2k":
        info["art"] = {}
        info["caption"] = dict(base="#fffce9", outline="#271438", progress="#ff609a")
        info["cover"].update(action="pair.hands", bg="y2k/skyline", framing="close", earbuds=True)
        info["wardrobe"] = dict(shirt="#b9d6ff", dress="#ff8cbb")
        shots = info["shots"]
        if (info.get("visualLoop") and len(shots)>1 and shots[0]["action"]=="disc"
                and shots[-1]["cue"] is None and shots[-1]["end"]-shots[-1]["start"] <= 1.25):
            shots[-1].update(action="rewind", bg="y2k/rewind", size=y2k.SIZES["rewind"], keyword="")
    elif style == "album":
        info["art"] = {}
        info["caption"] = dict(base="#fff9ee", outline="#261d29", progress="#ff6558")
        info["cover"].update(action="pair.blush", future=any(
            s["action"] in ("future", "old", "grey") for s in info["shots"]))
    elif style == "coast":
        info["cover"].update(action="pair.bouquet", bg="summer0")
        shutil.copytree(pack/"scenery", web/"scenery")
        shutil.copy2(pack/"coast.js", web/"coast.js")
        html = html.replace('<script src="studio.js">', '<script src="coast.js"></script><script src="studio.js">')
        info["art"] = {f"board{i}":f"scenery/{i}.png" for i in range(4)}
        info["caption"] = dict(base="#fff9eb", progress="#ff8177", outline="#33333c")
    else:
        info["cover"].update(action="pair.hug", bg="golden-bridge")
        shutil.copytree(assets/"art", web/"art")
        info["art"] = {p.stem:"art/"+p.name for p in sorted((web/"art").glob("*.webp"))}
        info.pop("caption", None)
    if style != "y2k":
        info.pop("wardrobe", None)
    (web/"index.html").write_text(html, encoding="utf-8")
    save(folder/"source.json", source_record(source))
    if raw is not None:
        save(folder/"asr.json", raw)
    save(web/"timeline.json", info)
    return info


def validate_phrasing(cue, i):
    n = len(cue["text"])
    gaps = cue.get("phraseBreaks", [])
    if (not isinstance(gaps, list) or any(type(x) is not int or not 1 <= x < n for x in gaps)
            or gaps != sorted(set(gaps))):
        raise ValueError(f"第 {i} 句 phraseBreaks 需按升序填写句内分隔前的字序，从 1 开始")
    spans = cue.get("lift", [])
    if not isinstance(spans, list):
        raise ValueError(f"第 {i} 句 lift 需要字序区间列表")
    last = 0
    for pair in spans:
        if (not isinstance(pair, list) or len(pair) != 2 or any(type(x) is not int for x in pair)
                or not last < pair[0] <= pair[1] <= n):
            raise ValueError(f"第 {i} 句 lift 按首尾字序填写，从 1 开始，区间递增且不重叠")
        last = pair[1]
    fade = cue.get("tailFade", 0)
    if type(fade) not in (int, float) or not 0 <= fade <= cue["end"]-cue["start"]:
        raise ValueError(f"第 {i} 句 tailFade 应为不超过本句时长的秒数")
    if (spans or fade) and not (cue.get("times") or cue.get("estimatedWordTimes")):
        raise ValueError(f"第 {i} 句的重音或收尾需要逐字时间")


def validate_cues(info):
    cues = info["cues"]
    previous = 0
    for i, cue in enumerate(cues, 1):
        a, b = cue["start"], cue["end"]
        if not (previous <= a < b <= info["duration"]+1e-6) or not cue["text"]:
            raise ValueError(f"第 {i} 句为空、越界或时间重叠")
        previous = b
        if any(k in cue for k in PHRASE_KEYS):
            if info.get("caption", {}).get("layout") != "phrases":
                raise ValueError(f"第 {i} 句的动效需要使用 3.5 起新建的高清或逐镜自绘工程")
            validate_phrasing(cue, i)
        spans = cue.get("times", cue.get("estimatedWordTimes"))
        if spans is None:
            continue
        if len(spans) != len(cue["text"]):
            raise ValueError(f"第 {i} 句有 {len(cue['text'])} 字和 {len(spans)} 个时间段，改词后请重校逐字时间")
        for j, (left, right) in enumerate(spans, 1):
            if not a <= left < right <= b+1e-6:
                raise ValueError(f"第 {i} 句第 {j} 字时间越界或重叠")
            a = right


def inspect(info, folder, fps=30):
    validate_cues(info)
    shots, cues = info["shots"], info["cues"]
    issues = []
    stats = check_rhythm(info, fps)
    save(folder/"rhythm.json", stats)
    if stats.get("offGrid"):
        issues.append(f'卡点切口偏离网格超过一帧（秒） {stats["offGrid"]}')
    if stats.get("longHolds"):
        issues.append(f'快切中停留超过 1.25 秒，确认有意留白（秒） {stats["longHolds"]}')
    if stats["mode"] == "narrative" and info.get("rhythm",{}).get("requested") in ("beat","mixed"):
        issues.append("未找到可用节拍，回退叙事。核实拍速后可指定 --bpm 和 --offset 重排。")
    timings = []
    last = 0
    assigned={s.get("cue") for s in shots}
    low_confidence=0
    for i, c in enumerate(cues):
        if c["start"] - last >= 8:
            issues.append(f'{last:.2f}–{c["start"]:.2f}s 核实是间奏还是漏识别')
        if ("+ ASR" in info["method"] and c.get("estimatedWordTimes")
                and c.get("timingSource") != "syllables" and c.get("matchedChars", 0)<len(c["text"])*.5):
            issues.append(f'{c["start"]:.2f}s 第 {i+1} 句字级锚点不足一半')
        if c.get("confidence", 1) < .65:
            low_confidence+=1
            issues.append(f'{c["start"]:.2f}s 第 {i+1} 句识别置信度低')
        if i not in assigned:
            issues.append(f'{c["start"]:.2f}s 第 {i+1} 句没有独立绑定镜头，复看跨句表演和字幕')
        if c.get("uncertain"):
            issues.append(f'{c["start"]:.2f}s 第 {i+1} 句待听校 {c["uncertain"]}')
        if uses_estimates(info, c):
            timings.append(i+1)
        elif not c.get("times"):
            issues.append(f'{c["start"]:.2f}s 缺字级进度')
        last = c["end"]
    if info["method"]!="instrumental" and info["duration"]-last >= 8:
        issues.append(f'{last:.2f}s 至结尾核实人声')
    sizes = Counter(s["size"] for s in shots)
    heroes = [round(float(s["start"]),2) for s in shots if s["hero"]]
    if len(sizes)<4 or len(heroes)<3:
        issues.append("检查景别和高光数量是否满足片长要求")
    used = {}
    first = "未检测到" if info["firstSound"] is None else f'{info["firstSound"]}s'
    rows = ["# 分镜复核", "", f'时长 {info["duration"]:.3f}s · 首个超过阈值的音频窗口 {first} · 估计 BPM {info["bpmEstimate"] or "未知"}',
            f'{len(shots)} 镜 · {len(set(s["action"] for s in shots))} 种动作 · {dict(sizes)}',
            f'高光候选（秒） {heroes}', f'字幕来源 {info["method"]} · {len(cues)} 句 · {len(timings)} 句含估时',
            f'模式 {stats["mode"]} · 每秒 {stats["shotsPerSecond"]} 镜 · 卡点 {stats["beatShots"]} 镜 · 硬切 {stats["hardCuts"]} 次']
    rows.extend(opening_notes(info, folder))
    if stats.get("beatCuts"):
        peaks = "未检测到重音峰值" if stats["nearAccent"] is None else f'距音频峰值 65 ms 内 {stats["nearAccent"]}/{stats["beatCuts"]} 次'
        rows.append(f'最大网格偏差 {stats["maxGridErrorMs"]} ms · {peaks}')
    style = info.get("style", "项目自定义")
    if style == "coast" and all(s["bg"].lower().startswith("y2k/") for s in shots):
        style = "y2k (自定义)"
    rows.append(f'美术 {style} · 人物 {info.get("castPack", info.get("style", "自定义"))} · 时间轴 {info.get("version","旧版")}')
    event_count = sum(len(s.get("events", ())) for s in shots)
    use_hd = info.get("castPack")=="hd"
    if use_hd:
        stage=folder/"web/hd"
        rigs=json.loads((stage/"rigs.json").read_text(encoding="utf-8"))
        for name,model in rigs["props"].items():
            if "parts" in model:
                if not (stage/"parts.js").is_file():
                    raise ValueError(f"{name} 使用动态部件，请在 3.6 或更新版本新建的工程中载入")
                acting.check_model(name,model)
        catalog=json.loads((stage/"catalog.json").read_text(encoding="utf-8"))
        seen=set()
        issues.extend(hd.review_direction(info))
        actions={(s["hd"].get("origin",s["start"]),i,v.get("motion"),v.get("pose")) for s in shots if "hd" in s
                 for i,v in enumerate(s["hd"]["layers"]) if "motion" in v or "pose" in v}
        changes={(s["hd"].get("origin",s["start"]),i,at,name) for s in shots if "hd" in s
                 for i,v in enumerate(s["hd"]["layers"]) for at,name,*_ in v.get("changes",[])+v.get("face",[])[1:]}
        changes.update((s["hd"].get("origin",s["start"]),i,"partner",at,name)
                       for s in shots if "hd" in s for i,v in enumerate(s["hd"]["layers"])
                       for at,name,*_ in v.get("partner",{}).get("face",[])[1:])
        rows.append(f'高清连续动作 {len(actions)} 段 · 表情与整姿变化 {len(changes)} 次 · 切镜复用的动作只计一次')
    if event_count:
        rows.append(f'镜内反馈 {event_count} 个，单独计算，不增加切镜数')
    if timings:
        rows.append("含插值或估时的句序 " + ", ".join(map(str, timings)))
    unassigned=len(set(range(len(cues)))-assigned)
    pending=sum(bool(s.get("needsDirection")) for s in shots)
    if low_confidence or pending or unassigned:
        rows.append(f'先复核 {low_confidence} 句低置信度、{unassigned} 句未单独绑定、{pending} 镜待设计')
        if low_confidence:
            rows.append("有核对稿时先用 check_lyrics.py --project 工程目录 --text 核对稿.txt 比对，再按录音修正字时和画面。")
    rows += ["", "## 待看与待听", ""]
    table = ["", "## 镜头表", "", "|秒|节奏|歌词|意象|动作|场景|景别|运镜|衔接|", "|---|---|---|---|---|---|---|---|---|"]
    for i,s in enumerate(shots):
        if use_hd and not s.get("hd"):
            raise ValueError(f'{s["start"]}s 缺高清编排，自绘全屏镜头可用 hd.layers 空数组')
        if "hd" in s:
            if not (folder/"web/hd/player.js").is_file():
                raise ValueError("高清镜头需要用 --hd 建立工程")
            for item in s["hd"]["layers"]:
                keys = item["keys"]
                if (not keys or bool(item.get("sprite")) == bool(item.get("motion"))
                        or any(len(k) not in (4,5) or k[3] <= 0 for k in keys)
                        or any(b[0] <= a[0] for a,b in zip(keys,keys[1:]))):
                    raise ValueError(f"检查 {s['start']}s 的高清素材和关键帧")
            if use_hd:
                hd.inspect_shot(s,rigs,catalog,stage,seen)
        if "castHeight" in s and not 0 < s["castHeight"] <= 1:
            raise ValueError(f"Invalid castHeight at {s['start']}s")
        for event in s.get("events", []):
            if (not s["start"] <= event["at"] < s["end"] or event["kind"] not in ("pulse", "meter")
                    or event.get("duration", .38) <= 0 or not {"x", "y"} <= event.keys()):
                raise ValueError(f"Invalid event at {s['start']}s")
        if s.get("replacedTransition"):
            issues.append(f'{s["start"]:.2f}s 自定义转场 {s["replacedTransition"]} 暂用直切，按新画风重设')
        # Album and winter scenes own their framing. A different generic focus is still the same composition.
        key = (s["action"],) if style in ("album", "winter") else (s["action"],s["bg"],s["size"],s["focus"],s.get("castHeight"))
        if use_hd:
            key = hd.signature(s)
        if key in used:
            issues.append(f'{s["start"]:.2f}s 与 {used[key]:.2f}s 构图相似，重画或换机位')
        used[key] = s["start"]
        continued = use_hd and i and s["hd"].get("origin",s["start"])==shots[i-1]["hd"].get("origin",shots[i-1]["start"])
        if s.get("needsDirection") and not (continued and shots[i-1].get("needsDirection") and
                                            shots[i-1].get("directionIssue")==s.get("directionIssue")):
            issues.append(f'{s["start"]:.2f}s 待设计，'+s.get("directionIssue","依据歌词或相邻动作安排"))
        if (i and not continued and s["action"]==shots[i-1]["action"] and s["action"] not in ("instrumental","environment")
                and (not use_hd or [v.get("motion") for v in s["hd"]["layers"]]==
                     [v.get("motion") for v in shots[i-1]["hd"]["layers"]])):
            issues.append(f'{s["start"]:.2f}s 连续同动作，检查是否真的推进')
        line = cues[s["cue"]]["text"].replace("|","／") if s["cue"] is not None else "—"
        word = s.get("keyword", "")
        if word and word not in line:
            issues.append(f'{s["start"]:.2f}s 意象与现有歌词不符，检查绑定')
        action=s["action"]
        if use_hd:
            layers=s["hd"]["layers"]
            actors=[]
            changes=[]
            for layer in layers:
                name=layer.get("pose") or layer.get("act",layer.get("motion",layer.get("sprite")))
                if layer.get("prop"):
                    name+=f'/{layer["prop"]}'
                role={"girl":"女","boy":"男"}.get(layer.get("role"),"")
                if layer.get("face"):
                    if name.startswith("表情/"):
                        name=name.split("/")[1].split("-")[0]
                    name+=" "+"→".join(k[1] for k in layer["face"])
                    if layer.get("partner",{}).get("face"):
                        name+=" / 对方 "+"→".join(k[1] for k in layer["partner"]["face"])
                    for who,actor in ((role or name.split()[0],layer),("对方",layer.get("partner",{}))):
                        if "gesture" in actor:
                            at,gesture=actor["gesture"]
                            at+=s["hd"].get("origin",s["start"])+layer.get("at",0)
                            if s["start"]<=at<s["end"]:
                                changes.append((at,f"{at:.2f}s {who} {gesture}"))
                actors.append(role+name)
            shot_view=s["hd"].get("view","")
            stage_info=s["hd"].get("stage",{})
            if stage_info.get("frontage"):
                shot_view+=" "+stage_info["frontage"]
            for prop in ("climate","lighting"):
                for at,value in stage_info.get(prop,{}).get("changes",[]):
                    if s["start"]<=at<s["end"]:
                        changes.append((at,f"{at:.2f}s {value or '转晴'}"))
            action=("续演 " if continued else "")+("、".join(actors) or action)+" "+shot_view
            if changes:
                action+=" · "+"、".join(label for _,label in sorted(changes))
        table.append(f'|{s["start"]:.2f}–{s["end"]:.2f}|{s.get("pace","—")}|{line}|{word}|{action}|{s["bg"]}|{s["size"]}|{s["move"]}|{s["transition"]}|')
    art=design.summary(info,rigs["props"],rigs["motions"]) if use_hd else design.summary(info,{})
    rows += ["- "+m for m in issues]+art+table
    (folder/"review.md").write_text("\n".join(rows)+"\n", encoding="utf-8")
    print("\n".join(rows[2:rows.index("## 待看与待听")-1]), flush=True)
    print("Review:", folder/"review.md", flush=True)


def can_copy(source, duration):
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries",
        "stream=codec_name,start_time,duration:format=format_name", "-of", "json", str(source)])
    meta = json.loads(probe)
    stream = meta["streams"][0]
    return ("mp4" in meta["format"]["format_name"].split(",") and stream["codec_name"] == "aac"
            and float(stream.get("start_time", -1)) == 0
            and abs(float(stream.get("duration", -1))-duration) < .001)


def pcm_hash(path):
    return subprocess.check_output([
        "ffmpeg", "-v", "error", "-xerror", "-i", str(path), "-map", "0:a:0",
        "-c:a", "pcm_f32le", "-f", "hash", "-hash", "sha256", "-"]).decode().strip()


def audit_video(output, review, info, start, end, fps, source, copy):
    meta = json.loads((review/"index.json").read_text(encoding="utf-8"))
    durations = {s["codec_type"]:float(s["duration"]) for s in meta["streams"] if s["codec_type"] in ("video","audio")}
    if len(durations)!=2 or any(abs(d-(end-start)) > 1/fps+.05 for d in durations.values()):
        raise ValueError(f"Check A/V durations {durations} against {end-start}s")
    starts = {s["codec_type"]:float(s["start_time"]) for s in meta["streams"] if s["codec_type"] in durations}
    if any(abs(pos) > .001 for pos in starts.values()):
        raise ValueError(f"Check nonzero A/V starts {starts}")
    audio = {"mode":"copy" if copy else "aac"}
    if copy:
        audio["decodedHash"] = pcm_hash(output)
        if audio["decodedHash"] != pcm_hash(source):
            raise ValueError("Decoded audio differs from the source after stream copy")
    else:
        audio["checks"] = compare_audio(source, output, start, end)
        if any(c["status"] != "ok" for c in audio["checks"]):
            print("Review audio checks:", audio["checks"])
    video = next(s for s in meta["streams"] if s["codec_type"]=="video")
    count = int(video["nb_frames"])
    pages = storyboard(output, review, info["shots"], start, end, fps, count)
    loop = info.get("visualLoop") and not start and end == info["duration"]
    # Ignore the bottom caption band. Low variation is a review signal, never an aesthetic score.
    rapid = any(s.get("pace")=="beat" and s["start"]<end and s["end"]>start for s in info["shots"])
    hz = fps if rapid or loop else 5
    samples = subprocess.check_output(["ffmpeg", "-v","error","-i",str(output),"-an","-vf",
        f"fps={hz},scale=96:54:flags=area,crop=96:44:0:0,format=gray","-f","rawvideo","-"])
    frames = np.frombuffer(samples, dtype=np.uint8).reshape(-1,44,96).astype(np.int16)
    still, highlights, weak = [], [], []
    for i,s in enumerate(info["shots"]):
        left, right = max(start,s["start"]), min(end,s["end"])
        if left >= right:
            continue
        first, limit = (int(np.ceil((v-start)*hz-1e-7)) for v in (left,right))
        fast = s.get("pace")=="beat"
        if fast and 0 < first < len(frames) and s["transition"]=="cut":
            if np.abs(frames[first]-frames[first-1]).mean() < 6:
                weak.append(round(left, 3))
        chunk = frames[first if fast else first+round(.35*hz):limit]
        if len(chunk)>=(2 if fast else hz) and np.abs(np.diff(chunk,axis=0)).mean()<1:
            still.append(round(float(left),2))
        if s["hero"] and right-left>=(2/fps if fast else .45):
            at = left+(right-left)*.63
            hd=s.get("hd")
            if hd and hd["layers"]:
                layer=hd["layers"][0]
                impact=hd.get("origin",s["start"])+layer.get("at",0)+layer.get("hit",0)
                if layer.get("act") and left+.18<=impact<right-.08:
                    at=impact+.07
            subprocess.run(["ffmpeg","-v","error","-ss",str(at-start),"-i",str(output),
                "-frames:v","1","-update","1",str(review/f"hero-{i+1}.png")],check=True)
            highlights.append(round(float(at),2))
    boundary = round(float(np.abs(frames[0]-frames[-1]).mean()), 3) if loop else None
    if boundary is not None and boundary > 6:
        print("Review final-to-first picture change:", boundary)
    save(review/"audit.json", dict(storyboards=pages, loopPictureDelta=boundary, songStart=start, songEnd=end, streams=durations, starts=starts, audio=audio,
                                   lowMotionSeconds=still, weakCutSeconds=weak, heroSeconds=highlights))
    print("Low motion candidates (song seconds):",still,"Hero stills:", highlights)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--project", required=True, type=Path)
    p.add_argument("--final", action="store_true",help="Check unresolved shot flags before a full delivery export")
    p.add_argument("--opening-proof", action="store_true", help=argparse.SUPPRESS)
    p.add_argument("--audio", type=Path)
    p.add_argument("--title")
    p.add_argument("--direction", type=Path, help="Per-lyric acting and prop design JSON for a new HD project")
    p.add_argument("--mode", choices=["auto","narrative","beat","mixed"], help="New projects default to auto")
    p.add_argument("--bpm", type=float, help="Override the cutting grid tempo")
    p.add_argument("--offset", type=float, help="Time of a main beat in seconds, with --bpm")
    p.add_argument("--language", help="Whisper language code, e.g. zh or en. Default: detect")
    p.add_argument("--align", action="store_true", help="Anchor line estimates to matching local ASR words")
    p.add_argument("--model", default="base", help="faster-whisper size or local model directory")
    group = p.add_mutually_exclusive_group()
    group.add_argument("--lyrics", type=Path, help="LRC or timed JSON array")
    group.add_argument("--asr-json", type=Path, help="Reuse a local segments/words transcript")
    group.add_argument("--instrumental", action="store_true")
    p.add_argument("--style", choices=["classic","coast","y2k","album","winter"], help="Art and wardrobe for a new project")
    p.add_argument("--loop", action="store_true", help="Match the final picture to the opening without touching audio")
    action = p.add_mutually_exclusive_group()
    action.add_argument("--restyle-from", type=Path, help="Rebuild visuals in a new folder, keeping cues and cuts")
    action.add_argument("--resume", action="store_true", help="Read the edited timeline without regenerating it")
    mode = p.add_mutually_exclusive_group()
    mode.add_argument("--plan-only", action="store_true")
    mode.add_argument("--preview", action="store_true")
    mode.add_argument("--framing", action="store_true", help="Sample three moments per shot into a new --out directory, without encoding video")
    mode.add_argument("--cover", action="store_true", help="Compose a standalone portrait cover for a 2.3+ project")
    p.add_argument("--out", type=Path)
    p.add_argument("--chrome")
    p.add_argument("--from", dest="start", type=float, default=0)
    p.add_argument("--to", type=float)
    p.add_argument("--environment", action="store_true", help="Wider HD or classic framing in a new project")
    cast = p.add_mutually_exclusive_group()
    cast.add_argument("--stage", action="store_true", help="New editable Canvas story with the HD actor kit")
    cast.add_argument("--hd", action="store_true", help="Use HD direction and cast (default for new projects)")
    cast.add_argument("--legacy", action="store_true", help="Use the original pixel cast and 2.x direction")
    p.add_argument("--width", type=int, choices=[480,960,1280,1920], default=1920)
    p.add_argument("--fps", type=int, default=30)
    args = p.parse_args()
    if args.final and (args.cover or args.framing or args.preview or args.start or args.to is not None):
        p.error("--final 用于全片检查或完整导出，局部预览和封面请省略")
    if args.fps <= 0 or (args.bpm is not None and not 20 <= args.bpm <= 300):
        p.error("Use positive fps and a tempo between 20 and 300 BPM")
    if args.offset is not None and (not args.bpm or not np.isfinite(args.offset)):
        p.error("--offset requires --bpm and a finite time")
    if args.align and not args.lyrics:
        p.error("--align requires --lyrics")
    folder = args.project.resolve()
    if args.stage and any((args.style, args.direction, args.environment, args.mode, args.loop,
                           args.bpm, args.restyle_from, args.resume)):
        p.error("Use --stage to start a custom project. Set cuts, lighting and actions in web/. Use --resume alone afterwards.")
    if (args.hd or args.legacy) and args.resume:
        p.error("Resume preserves the project renderer. Use --restyle-from for a new project.")
    web = folder/"web"
    output = args.out.resolve() if args.out else folder/("framing" if args.framing else "cover.png" if args.cover else "draft.mp4")
    review = output.with_suffix(".review")
    if args.cover and (args.to is not None or args.start or output.suffix.lower() != ".png"):
        p.error("Use --cover with a PNG output and no clip range")
    if not args.plan_only and not args.preview and (output.exists() or (not args.cover and not args.framing and review.exists())):
        p.error("Use a new --out filename")
    if args.environment and (args.resume or (args.legacy and args.style not in (None,"classic"))):
        p.error("--environment supports new HD projects and --legacy --style classic.")
    if args.direction and (args.resume or args.legacy):
        p.error("--direction builds HD shots. Use a new --project, optionally with --restyle-from.")
    if args.resume and args.loop:
        p.error("Edit visualLoop in the project timeline when resuming.")
    if args.resume and args.style:
        p.error("Use --restyle-from with a new --project to change style")
    if args.restyle_from:
        if not args.style:
            p.error("--restyle-from requires --style")
        if folder.exists() and any(folder.iterdir()):
            p.error("Restyle into a new empty project")
    if args.resume or args.restyle_from:
        base = args.restyle_from.resolve() if args.restyle_from else folder
        if args.title is not None or args.lyrics or args.asr_json or args.instrumental or args.mode or args.bpm:
            p.error("Reuse the source timeline without analysis options.")
        source_info = json.loads((base/"source.json").read_text(encoding="utf-8"))
        source = (args.audio or Path(source_info["file"])).resolve()
        if not (args.resume and (args.cover or args.framing)):
            if source.stat().st_size != source_info["bytes"] or (
                    source_info.get("sha256") and digest(source) != source_info["sha256"]):
                p.error("音源内容与建工程时不同。请用原文件，换录音需另建工程。")
        info = json.loads((base/"web/timeline.json").read_text(encoding="utf-8-sig"))
        if args.restyle_from and info.get("castPack") == "stage":
            p.error("Custom scene functions live in story.js. Start a new stage project or edit the scene art.")
        if args.restyle_from:
            info["shots"] = direct(args, info, info["cues"], info["title"], args.style, locked=True)
            info.pop("cast", None)
            info["visualLoop"] = bool(args.loop or info.get("visualLoop"))
            if info["title"] and not info["titleDuration"]:
                info["titleDuration"] = min(1.5, info["duration"]*.7)
            make_project(folder, source, info, args.style, legacy=args.legacy)
            if (base/"asr.json").is_file():
                shutil.copy2(base/"asr.json", folder/"asr.json")
    else:
        if not args.audio:
            p.error("Provide --audio for a new project")
        source = args.audio.resolve(strict=True)
        info = prepare(args, folder, source)
    if args.environment and args.legacy:
        for shot in info["shots"]:
            action = shot["action"]
            if action.startswith(("pair.", "girl.", "boy.")) or action in ("boy", "girl", "alone"):
                shot["castHeight"] = (.31 if action.startswith("pair.") and shot["size"] != "远景"
                                      else {"远景": .17, "全景": .22, "中景": .25, "近景": .33, "特写": .48}[shot["size"]])
        save(web/"timeline.json", info)
    custom = info.get("castPack") == "stage"
    if custom:
        validate_cues(info)
        stage.sync(info, folder)
    else:
        inspect(info, folder, args.fps)
    if args.final and (pending:=design.pending(info["shots"])):
        p.error(f"镜头 {pending} 仍有试镜或待设计标记。先看 review.md，完成编排和复验后再交付。试排、导出草稿可省略 --final")
    if args.plan_only:
        return
    class Handler(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def translate_path(self, path):
            if args.preview and path == "/track":
                return str(source)
            return super().translate_path(path)

    # Browsers request all scene plates together. Allow a burst at startup.
    class PreviewServer(ThreadingHTTPServer):
        request_queue_size = 64

    server = PreviewServer(("127.0.0.1", 0), partial(Handler, directory=str(web)))
    url = f"http://127.0.0.1:{server.server_port}/index.html"
    with server:
        if args.preview:
            print(url, "Press Ctrl+C to stop", flush=True)
            webbrowser.open(url)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
            return
        end = args.to if args.to is not None else info["duration"]
        command = ["node", str(ROOT/"scripts"/"render.cjs"), "--page", url, "--out", str(output)]
        if args.cover:
            command.append("--cover")
        else:
            command += ["--width", str(args.width), "--height", str(args.width*9//16),
                        "--from", str(args.start), "--to", str(end), "--fps", str(args.fps)]
            if args.framing:
                command += ["--framing", str(web/"timeline.json")]
            else:
                command += ["--audio", str(source)]
                copy = args.start == 0 and end == info["duration"] and can_copy(source, end)
                if copy:
                    command += ["--audio-mode", "copy"]
        if args.chrome:
            command += ["--chrome",args.chrome]
        trace = None
        proof = None
        with tempfile.TemporaryDirectory(dir=folder) as scratch:
            frames = Path(scratch)/"frames.json"
            stamps = Path(scratch)/"stamps.json"
            if args.opening_proof or (args.final and (folder/"opening-choice.json").exists()):
                command += ["--stamps",str(stamps),"--probe-timeline",str(web/"timeline.json")]
            if info.get("castPack") in ("hd", "stage") and not (args.cover or args.framing):
                command += ["--trace",str(frames)]
            threading.Thread(target=server.serve_forever, daemon=True).start()
            try:
                subprocess.run(command, cwd=folder, check=True)
                if frames.is_file():
                    trace=json.loads(frames.read_text(encoding="utf-8"))
                if stamps.is_file():
                    proof=json.loads(stamps.read_text(encoding="utf-8"))
            finally:
                server.shutdown()
    if args.cover or args.framing:
        return
    rapid = any(s.get("pace")=="beat" and s["start"]<end and s["end"]>args.start for s in info["shots"])
    step = ("0.2" if rapid else "0.5") if end-args.start <= 25 else ("0.5" if rapid else "3")
    subprocess.run([sys.executable, str(ROOT/"scripts"/"review.py"), str(output), str(review),
                    "--step", step, "--decode"], check=True)
    audit_video(output,review,info,args.start,end,args.fps,source,copy)
    if proof is not None:
        if args.opening_proof:
            save(review/"opening.json", proof)
        else:
            from opening import check_final
            check_final(folder, review, info, source, proof)
    if custom and trace is not None:
        stage.review(review,trace,args.start,args.fps,info.get("expectedContacts", ()),video=output)
    elif trace is not None:
        from hd_review import review_performance
        review_performance(output,review,info,trace,args.start,args.fps,folder)
    if args.final:
        import motion_review
        save(review/"motion.json",motion_review.delivery(output,web/"timeline.json",review))


if __name__ == "__main__":
    main()
