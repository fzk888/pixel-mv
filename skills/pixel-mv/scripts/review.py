"""Probe an export and make indexed contact sheets for overview or transition review."""
import argparse
import json
import math
import subprocess
from pathlib import Path


def run(*args):
    return subprocess.run(args, check=True, capture_output=True, encoding="utf-8", errors="replace")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("folder", type=Path, help="New or empty directory for review files")
    parser.add_argument("--start", type=float, default=0)
    parser.add_argument("--end", type=float)
    parser.add_argument("--step", type=float, default=5, help="Seconds between samples")
    parser.add_argument("--decode", action="store_true", help="Also check full video and audio decode")
    args = parser.parse_args()
    probe = run("ffprobe", "-v", "error", "-show_entries",
                "stream=codec_type,codec_name,width,height,r_frame_rate,start_time,duration,nb_frames:format=duration",
                "-of", "json", str(args.video.resolve()))
    meta = json.loads(probe.stdout)
    video = next(s for s in meta["streams"] if s["codec_type"] == "video")
    duration = float(video.get("duration", meta["format"]["duration"]))
    end = duration if args.end is None else args.end
    if not (0 <= args.start < end <= duration and 0 < args.step < math.inf):
        parser.error("Check start, end, step and video duration")
    if args.folder.exists() and any(args.folder.iterdir()):
        parser.error("Use an empty review directory")
    args.folder.mkdir(parents=True, exist_ok=True)
    print(json.dumps(meta, ensure_ascii=False))
    if args.decode:
        subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(args.video.resolve()),
                        "-map", "0:v:0", "-map", "0:a:0?", "-f", "null", "-"], check=True)
    if any(s["codec_type"] == "audio" for s in meta["streams"]):
        intro = run("ffmpeg", "-v", "info", "-nostats", "-i", str(args.video.resolve()), "-t", "10",
                    "-vn", "-af", "silencedetect=n=-50dB:d=0.15", "-f", "null", "-")
        meta["intro_silence_log"] = [x.split("] ")[-1] for x in intro.stderr.splitlines() if "silence_" in x]
        print("First 10 s, silence candidates:", meta["intro_silence_log"])
    else:
        print("No audio stream")
    cols, rows = (4, 4) if video["width"] >= video["height"] else (5, 2)
    size = "320:-2" if cols == 4 else "216:-2"
    span = end - args.start
    filters = (f"trim=duration={span},setpts=PTS-STARTPTS,fps=1/{args.step}:round=up,"
               f"scale={size}:flags=neighbor,tile={cols}x{rows}:padding=3:margin=3")
    subprocess.run(["ffmpeg", "-v", "error", "-n", "-ss", str(args.start), "-i", str(args.video.resolve()),
                    "-an", "-vf", filters, "-fps_mode", "vfr", "-q:v", "2",
                    str(args.folder / "sheet-%03d.jpg")], check=True)
    sheets = sorted(args.folder.glob("sheet-*.jpg"))
    if not sheets:
        raise RuntimeError("No images decoded")
    meta["sample_seconds_by_sheet"] = {}
    for i, sheet in enumerate(sheets):
        times = [args.start + (i * cols * rows + j) * args.step for j in range(cols * rows)]
        meta["sample_seconds_by_sheet"][sheet.name] = [round(t, 4) for t in times if t < end - 1e-8]
    (args.folder / "index.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    print(len(sheets), "sheets in", args.folder)


if __name__ == "__main__":
    main()
