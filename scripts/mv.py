"""Pixel MV 2.0: build an editable project, preview, export and inspect it."""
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
import threading
import webbrowser

from director import plan
from song import align, analyse, decode, lyrics, recognize, transcript

ROOT = Path(__file__).resolve().parents[1]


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
    shots = plan(info, cues, title)
    folder.mkdir(parents=True, exist_ok=True)
    web = folder/"web"
    web.mkdir()
    for name in ["index.html", "pixel-mv.js", "custom.js", "studio.js"]:
        shutil.copy2(ROOT/"assets"/name, web/name)
    shutil.copytree(ROOT/"assets"/"art", web/"art")
    info.update(version="2.0", title=title, titleDuration=min(2.9, shots[0]["end"], info["duration"]*.7),
                method=method, cues=cues, shots=shots, art={p.stem:"art/"+p.name for p in sorted((web/"art").glob("*.webp"))})
    save(folder/"source.json", {"file":str(source), "bytes":source.stat().st_size})
    if raw is not None:
        save(folder/"asr.json", raw)
    save(web/"timeline.json", info)
    return info


def inspect(info, folder):
    shots, cues = info["shots"], info["cues"]
    issues = []
    timings = []
    last = 0
    for i, c in enumerate(cues):
        if c["start"] - last >= 8:
            issues.append(f'{last:.2f}–{c["start"]:.2f}s 核实是间奏还是漏识别')
        if "+ ASR" in info["method"] and c.get("estimatedWordTimes") and c.get("matchedChars", 0)<len(c["text"])*.5:
            issues.append(f'{c["start"]:.2f}s 第 {i+1} 句字级锚点不足一半')
        if c.get("confidence", 1) < .65:
            issues.append(f'{c["start"]:.2f}s 第 {i+1} 句识别置信度低')
        if c.get("estimatedWordTimes"):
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
    rows = ["# 分镜复核", "", f'时长 {info["duration"]:.3f}s · 首个超过阈值的音频窗口 {info["firstSound"]}s · 估计 BPM {info["bpmEstimate"]}',
            f'{len(shots)} 镜 · {len(set(s["action"] for s in shots))} 种动作 · {dict(sizes)}',
            f'高光候选（秒） {heroes}', f'字幕来源 {info["method"]} · {len(cues)} 句 · {len(timings)} 句含估时',
            "", "## 待看与待听", ""]
    table = ["", "## 镜头表", "", "|秒|歌词|动作|场景|景别|运镜|衔接|", "|---|---|---|---|---|---|---|"]
    for i,s in enumerate(shots):
        if s.get("needsDirection"):
            issues.append(f'{s["start"]:.2f}s 未命中具体意象，按歌词重排动作')
        key = (s["action"],s["bg"],s["size"],s["focus"])
        if key in used:
            issues.append(f'{s["start"]:.2f}s 与 {used[key]:.2f}s 构图相似，重画或换机位')
        used[key] = s["start"]
        if i and s["action"]==shots[i-1]["action"]:
            issues.append(f'{s["start"]:.2f}s 连续同动作，检查是否真的推进')
        line = cues[s["cue"]]["text"].replace("|","／") if s["cue"] is not None else "—"
        table.append(f'|{s["start"]:.2f}–{s["end"]:.2f}|{line}|{s["action"]}|{s["bg"]}|{s["size"]}|{s["move"]}|{s["transition"]}|')
    rows += ["- "+m for m in issues]+table
    (folder/"review.md").write_text("\n".join(rows)+"\n", encoding="utf-8")
    print("\n".join(rows[2:6]), flush=True)
    print("Review:", folder/"review.md", flush=True)


def audit_video(output, review, info, start, end, fps):
    meta = json.loads((review/"index.json").read_text(encoding="utf-8"))
    durations = {s["codec_type"]:float(s["duration"]) for s in meta["streams"] if s["codec_type"] in ("video","audio")}
    if len(durations)!=2 or any(abs(d-(end-start)) > 1/fps+.05 for d in durations.values()):
        raise ValueError(f"Check A/V durations {durations} against {end-start}s")
    # Ignore the bottom caption band. Low variation is a review signal, never an aesthetic score.
    samples = subprocess.check_output(["ffmpeg", "-v","error","-i",str(output),"-an","-vf",
        "fps=5,scale=96:54:flags=area,crop=96:44:0:0,format=gray","-f","rawvideo","-"])
    frames = np.frombuffer(samples, dtype=np.uint8).reshape(-1,44,96).astype(np.int16)
    still, highlights = [], []
    for i,s in enumerate(info["shots"]):
        left, right = max(start,s["start"]), min(end,s["end"])
        if left >= right:
            continue
        chunk = frames[round((left-start+.35)*5):round((right-start)*5)]
        if len(chunk)>4 and np.abs(np.diff(chunk,axis=0)).mean()<1:
            still.append(round(float(left),2))
        if s["hero"] and right-left>.45:
            at = left+(right-left)*.63
            subprocess.run(["ffmpeg","-v","error","-ss",str(at-start),"-i",str(output),
                "-frames:v","1","-update","1",str(review/f"hero-{i+1}.png")],check=True)
            highlights.append(round(float(at),2))
    save(review/"audit.json", dict(songStart=start, songEnd=end, streams=durations,
                                   lowMotionSeconds=still, heroSeconds=highlights))
    print("Low motion candidates (song seconds):",still,"Hero stills:", highlights)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--project", required=True, type=Path)
    p.add_argument("--audio", type=Path)
    p.add_argument("--title")
    p.add_argument("--language", help="Whisper language code, e.g. zh or en. Default: detect")
    p.add_argument("--align", action="store_true", help="Anchor line estimates to matching local ASR words")
    p.add_argument("--model", default="base", help="faster-whisper size or local model directory")
    group = p.add_mutually_exclusive_group()
    group.add_argument("--lyrics", type=Path, help="LRC or timed JSON array")
    group.add_argument("--asr-json", type=Path, help="Reuse a local segments/words transcript")
    group.add_argument("--instrumental", action="store_true")
    p.add_argument("--resume", action="store_true", help="Read the edited timeline without regenerating it")
    mode = p.add_mutually_exclusive_group()
    mode.add_argument("--plan-only", action="store_true")
    mode.add_argument("--preview", action="store_true")
    p.add_argument("--out", type=Path)
    p.add_argument("--chrome")
    p.add_argument("--from", dest="start", type=float, default=0)
    p.add_argument("--to", type=float)
    p.add_argument("--width", type=int, choices=[480,960,1280,1920], default=1920)
    p.add_argument("--fps", type=int, default=30)
    args = p.parse_args()
    if args.align and not args.lyrics:
        p.error("--align requires --lyrics")
    folder = args.project.resolve()
    web = folder/"web"
    output = args.out.resolve() if args.out else folder/"draft.mp4"
    review = output.with_suffix(".review")
    if not args.plan_only and not args.preview and (output.exists() or review.exists()):
        p.error("Use a new --out filename")
    if args.resume:
        if args.title is not None or args.lyrics or args.asr_json or args.instrumental:
            p.error("Edit web/timeline.json on resume. For a new analysis use a new folder.")
        source_info = json.loads((folder/"source.json").read_text(encoding="utf-8"))
        source = (args.audio or Path(source_info["file"])).resolve()
        if source.stat().st_size != source_info["bytes"]:
            p.error("Audio size changed. Use the same recording or start a new project.")
        info = json.loads((web/"timeline.json").read_text(encoding="utf-8-sig"))
    else:
        if not args.audio:
            p.error("Provide --audio for a new project")
        source = args.audio.resolve(strict=True)
        info = prepare(args, folder, source)
    inspect(info, folder)
    if args.plan_only:
        return
    class Handler(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def translate_path(self, path):
            if args.preview and path == "/track":
                return str(source)
            return super().translate_path(path)

    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(web)))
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
        command = ["node", str(ROOT/"scripts"/"render.cjs"), "--page", url, "--audio", str(source),
                   "--out", str(output), "--width", str(args.width), "--height", str(args.width*9//16),
                   "--from", str(args.start), "--to", str(end), "--fps", str(args.fps)]
        if args.chrome:
            command += ["--chrome",args.chrome]
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            subprocess.run(command, cwd=folder, check=True)
        finally:
            server.shutdown()
    subprocess.run([sys.executable, str(ROOT/"scripts"/"review.py"), str(output), str(review),
                    "--step", "0.5" if end-args.start <= 25 else "3", "--decode"], check=True)
    audit_video(output,review,info,args.start,end,args.fps)


if __name__ == "__main__":
    main()
