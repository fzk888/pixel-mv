"""Render real opening takes, compare a single change and continue from a fresh copy."""
import argparse
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

from verification import digest, opening_windows, source_record

SCRIPTS = Path(__file__).resolve().parent
AUXILIARY = ("source.json", "props.json", "direction.json", "asr.json")


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def write(path, obj):
    with path.open("x", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)


def run(script, *args):
    stdout = subprocess.DEVNULL if script == "compare.py" else None
    subprocess.run([sys.executable, str(SCRIPTS/script), *map(str, args)], check=True, stdout=stdout)


def copy_project(folder, new):
    # Copy from the renderer's actual project, including additional JS modules and art.
    shutil.copytree(folder/"web", new/"web")
    for name in AUXILIARY:
        if (folder/name).is_file():
            shutil.copy2(folder/name, new/name)


def files(folder):
    paths = [folder/name for name in AUXILIARY]
    paths.extend((folder/"web").rglob("*"))
    return {f.relative_to(folder).as_posix(): digest(f) for f in paths if f.is_file()}


def cues(info):
    keys = ("text", "start", "end", "times", "estimatedWordTimes")
    return [{k: cue.get(k) for k in keys} for cue in info["cues"]]


def differences(a, b):
    return sorted(k for k in a.keys() | b.keys() if a.get(k) != b.get(k))


def changed_frames(a, b):
    """Return intervals of changed frames, end exclusive."""
    spans = []
    for n, (left, right) in enumerate(zip(a, b, strict=True)):
        if left != right:
            if not spans or n > spans[-1][1]:
                spans.append([n, n+1])
            else:
                spans[-1][1] += 1
    return spans


def seconds(spans, fps):
    """Show the first and last changed samples, not the next unchanged frame."""
    return "、".join(f"{a/fps:.3f}s" if b==a+1 else f"{a/fps:.3f}–{(b-1)/fps:.3f}s"
                    for a, b in spans)


def take(args, root):
    from mv import pcm_hash

    target = root/args.name
    if target.exists():
        raise ValueError(f"{target} 已存在。保留旧稿，请换版本名")
    source = read(args.project/"source.json")
    audio = (args.audio or Path(source["file"])).resolve(strict=True)
    record = source_record(audio)
    if any(source[k] != record[k] for k in ("bytes", "sha256") if k in source):
        raise ValueError("音源与原工程不一致，请使用同一份录音")
    end = min(8, read(args.project/"web/timeline.json")["duration"])
    root.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=root) as tmp:
        folder = Path(tmp)/args.name
        copy_project(args.project, folder)
        (folder/"source.json").write_text(json.dumps(record, ensure_ascii=False), encoding="utf-8")
        movie = folder/(args.name+".mp4")
        run("mv.py", "--project", folder, "--resume", "--opening-proof", "--to", end,
            "--width", args.width, "--fps", args.fps, "--out", movie,
            *(["--chrome", args.chrome] if args.chrome else []))
        review = movie.with_suffix(".review")
        proof = read(review/"opening.json")
        audit = read(review/"audit.json")
        stream = next(s for s in read(review/"index.json")["streams"] if s["codec_type"] == "video")
        count = math.ceil(end*args.fps-1e-7)
        if (proof["start"] != 0 or proof["end"] != end or audit["songStart"] != 0 or audit["songEnd"] != end
                or any(abs(t) > .001 for t in audit["starts"].values())
                or len(proof["frames"]) != count or int(stream["nb_frames"]) != count):
            raise ValueError("实片起点、终点或帧数与开场时间不符")
        if digest(audio) != record["sha256"]:
            raise ValueError("渲染期间音源发生变化")
        write(folder/"take.json", dict(files=files(folder), movie=digest(movie), pcm=pcm_hash(movie),
                                       source=record["sha256"], proof=proof))
        folder.rename(target)
    print(target/movie.name)


def load_take(root, name):
    folder = root/name
    record = read(folder/"take.json")
    diff = differences(record["files"], files(folder))
    if diff:
        raise ValueError(f"{name} 快照已变，需重拍。变动文件 " + "、".join(diff))
    movie = folder/(name+".mp4")
    if digest(movie) != record["movie"]:
        raise ValueError(f"{name} 实片已变，不能沿用上次的逐帧记录")
    return record, read(folder/"web/timeline.json"), movie


def check_pair(a, b, left, right, start, stop):
    x, y = a["proof"], b["proof"]
    if a["source"] != b["source"] or a["pcm"] != b["pcm"]:
        raise ValueError("录音或预览解码音轨不同")
    if (left["duration"] != right["duration"] or x["start"] != 0 or
            any(x[k] != y[k] for k in ("start", "end", "width", "fps"))):
        raise ValueError("时长、起点、画宽或帧率不同")
    end, fps = x["end"], x["fps"]
    if not 0 <= start < stop <= end:
        raise ValueError(f"请在 0–{end:g} 秒内指定允许改动的区间")
    if cues(left) != cues(right):
        n = next((i for i,(u,v) in enumerate(zip(cues(left),cues(right)),1) if u!=v), None)
        raise ValueError(f"第 {n} 句歌词或字时不同" if n else "两版的歌词句数不同")
    def locked(info):
        return {s["start"]:s for s in info["shots"] if s["end"] <= start or s["start"] >= stop}
    other = differences(locked(left), locked(right))
    if other:
        raise ValueError("区间外分镜已变，镜头起点 " + "、".join(f"{t:g}s" for t in other))
    probes = differences(x["probes"], y["probes"])
    if probes:
        raise ValueError("后段抽帧不同 " + "、".join(f"{int(n)/fps:.3f}s" for n in sorted(probes,key=int)))
    spans = changed_frames(x["frames"], y["frames"])
    if not spans:
        raise ValueError("两版开场逐帧相同，请核对修改是否真正入画")
    outside = [(i,j) for i,j in spans if i/fps < start or (j-1)/fps >= stop]
    if outside:
        raise ValueError("实际变化超出声明区间，涉及 " + seconds(outside,fps))
    return spans


def compare(args, root, pair):
    a, left, movie_a = load_take(root, args.a)
    b, right, movie_b = load_take(root, args.b)
    start, stop = args.change
    spans = check_pair(a, b, left, right, start, stop)
    proof = a["proof"]
    fps, end = proof["fps"], proof["end"]
    ranges = []
    for lo, hi, focus in opening_windows(end):
        ranges.extend(["--range", f"{lo}–{hi:g} 秒 · {focus}", lo, hi])
    # A quick reaction can fall entirely between two whole seconds.
    longest = sorted(spans, key=lambda span: span[1]-span[0], reverse=True)[:3]
    marks = sorted({0, *((i+j)//2 for i,j in longest),
                    *(min(len(proof["frames"]), s*fps)-1 for s in (1,2,3,5,8))})
    changed = seconds(spans, fps)
    code = differences(a["files"], b["files"])
    fields = differences(left, right)
    timing = "两版均无歌词" if not left["cues"] else "两版歌词和已提供的时间标记相同，仍需复听"
    tail = (f"后段共抽查 {len(proof['probes'])} 帧，未覆盖处仍需检查代码和接点。"
            if proof["probes"] else "本次预览已覆盖全片。")
    notes = [
        f"# {args.a} 与 {args.b} · 开场复看", "",
        f"本轮检验「{args.idea}」。允许改动 {start:g}–{stop:g} 秒。", "",
        f"- 录音及预览解码音轨一致。{timing}。",
        f"- 不同帧的采样时间（含首尾） {changed}。{tail}",
        "- 文件变动 " + ("、".join(code) or "无"),
        "- 时间轴变动 " + ("、".join(fields) or "无"), "",
        "[原速实片](compare.html) · [同秒取帧](moments.jpg)（左到右按版本顺序）",
        "", "各行秒数 " + "、".join(f"{n/fps:.3f}" for n in marks), "",
        "## 看完再记", "",
        "先静音看手机宽度，再带声原速看。哪些动作第一次就看清？哪一秒发生后果，谁回应，下一镜接住了什么？",
        "记下被遮挡的手势、表情和接点、重音与修订。画面差异本身不能证明观众读懂了。", ""]
    if pair.exists():
        raise ValueError(f"对照已保存在 {pair}，沿用它或用新的版本名返修")
    with tempfile.TemporaryDirectory(dir=root) as tmp:
        # Rename within the same parent so the player's relative MP4 paths remain valid.
        out = Path(tmp)
        run("compare.py", out/"compare.html", movie_a, movie_b, "--phone", *ranges)
        run("compare.py", out/"moments.jpg", movie_a, movie_b, "--at", *(n/fps for n in marks))
        write(out/"report.json", dict(takes={n:digest(root/n/"take.json") for n in (args.a,args.b)},
                                      idea=args.idea, change=args.change, fps=fps, changedFrames=spans,
                                      frameRanges="zero-based, end exclusive",
                                      files=code, fields=fields, marks=marks, probes=len(proof["probes"])))
        (out/"notes.md").write_text("\n".join(notes), encoding="utf-8")
        out.rename(pair)
    print("变化", changed, "· 复看", pair/"compare.html", "· 记录", pair/"notes.md")


def select(args, root, pair):
    report = read(pair/"report.json")
    if args.pick not in (args.a, args.b, "redo"):
        raise ValueError("选择被比较的版本名，或用 redo 返修")
    if bool(args.out) != (args.pick != "redo"):
        raise ValueError("选中版本请用 --out 新工程目录。两版返修时省略 --out")
    if (pair/"decision.md").exists():
        raise ValueError("已有决定，请保留原记录，返修用新的版本名")
    for name, seen in zip((args.a,args.b), args.seen):
        if report["takes"][name] != digest(root/name/"take.json"):
            raise ValueError("对照后版本已变化，请重新比较")
        rec, info, _ = load_take(root, name)
        if seen != "?" and not 0 <= float(seen) < rec["proof"]["end"]:
            raise ValueError("首次看清时间需在片内。看不清用 ?")
        if name == args.pick:
            if seen == "?":
                raise ValueError("看不清的版本需要返修")
            winner, timeline = rec, info
    result = "两版返修" if args.pick == "redo" else f"选用 {args.pick}"
    observations = "、".join(f"{n} " + ("未看清" if t=="?" else f"{t}s")
                            for n,t in zip((args.a,args.b),args.seen))
    decision = f"## {result}\n\n首次看清 {observations}。{args.why}\n"
    if args.out:
        folder = args.out.resolve()
        if folder.is_relative_to(root) or folder.is_relative_to(args.project/"web"):
            raise ValueError("选版工程请放在快照和 web 目录之外")
        if digest(Path(read(root/args.pick/"source.json")["file"])) != winner["source"]:
            raise ValueError("选版后音源已变，请恢复同一录音")
        folder.mkdir(parents=True, exist_ok=False)
        copy_project(root/args.pick, folder)
        notes = (pair/"notes.md").read_text(encoding="utf-8-sig").strip()
        # The chosen project outlives the temporary comparison media.
        notes = notes.replace("[原速实片](compare.html)", "原速实片")
        notes = notes.replace("[同秒取帧](moments.jpg)", "同秒取帧")
        (folder/"opening.md").write_text(notes+"\n\n"+decision, encoding="utf-8")
        write(folder/"opening-choice.json", dict(pick=args.pick, source=winner["source"], cues=cues(timeline),
                                                  proof=winner["proof"], experiment=report["idea"]))
        run("mv.py", "--project", folder, "--resume", "--plan-only", "--fps", report["fps"])
    (pair/"decision.md").write_text(decision, encoding="utf-8")
    print(result, args.out or pair/"decision.md")


def check_final(folder, review, info, source, proof):
    """A later edit is allowed. Surface drift for review without rewriting the decision."""
    chosen = read(folder/"opening-choice.json")
    ref = chosen["proof"]
    alerts = []
    if digest(source) != chosen["source"]:
        alerts.append("音源不同")
    if cues(info) != chosen["cues"]:
        alerts.append("歌词或字时已调整")
    if (ref["fps"],ref["width"],len(ref["frames"])) != (proof["fps"],proof["width"],len(proof["frames"])):
        alerts.append("帧率、画宽或开场帧数不同，需按相同设置复看")
    else:
        diff = changed_frames(ref["frames"],proof["frames"])
        if diff:
            alerts.append("入选开场画面有变化 " + seconds(diff,ref["fps"]))
        probes = differences(ref["probes"],proof["probes"])
        if probes:
            alerts.append("后段变动需复看 " + "、".join(f"{int(n)/ref['fps']:.3f}s" for n in sorted(probes,key=int)))
    write(review/"opening-check.json", dict(pick=chosen["pick"], alerts=alerts, frames=len(proof["frames"]),
                                            probes=len(proof["probes"])))
    print("选版后需复看 " + "、".join(alerts) if alerts else "音源、歌词时间、入选开场和后段抽帧一致")


def label(value):
    if not re.fullmatch(r"\w[\w-]*",value) or "-vs-" in value or value == "redo":
        raise argparse.ArgumentTypeError("请用简短版本名，如 A、B、A2")
    return value


def main():
    p = argparse.ArgumentParser(description=__doc__)
    commands = p.add_subparsers(dest="command", required=True)
    shoot = commands.add_parser("take", help="保存可还原的工程并导出前八秒或更短片段")
    match = commands.add_parser("compare", help="核对同源、字时、改动范围，生成小屏实片对照")
    choose = commands.add_parser("select", help="记录选版或返修理由，入选版另存为可续作的新工程")
    for cmd in (shoot, match, choose):
        cmd.add_argument("project", type=Path)
    shoot.add_argument("name", type=label)
    shoot.add_argument("--width", type=int, choices=[480,960,1280,1920], default=1920)
    shoot.add_argument("--fps", type=int, default=30)
    shoot.add_argument("--chrome")
    shoot.add_argument("--audio", type=Path, help="同一录音移动后的路径")
    for cmd in (match, choose):
        cmd.add_argument("a", type=label)
        cmd.add_argument("b", type=label)
    match.add_argument("--change", type=float, nargs=2, required=True, metavar=("START","STOP"))
    match.add_argument("--idea", required=True, help="本轮只想检验的一个改动")
    choose.add_argument("--pick", required=True, help="版本名，或 redo")
    choose.add_argument("--seen", required=True, nargs=2, help="按版本顺序写首次看清的秒数，未看清用 ?")
    choose.add_argument("--why", required=True, help="实际看到的动作、回应、带声复看结论与选择理由")
    choose.add_argument("--out", type=Path, help="入选版的新工程目录")
    args = p.parse_args()
    try:
        args.project = args.project.resolve(strict=True)
        root = args.project/".openings"
        if args.command == "take":
            take(args, root)
        else:
            pair = root/f"{args.a}-vs-{args.b}"
            if args.command == "compare":
                compare(args, root, pair)
            else:
                select(args, root, pair)
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as exc:
        p.error(str(exc))


if __name__ == "__main__":
    main()
