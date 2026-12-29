"""Report first threshold crossing in decoded audio. No writes or network."""
import argparse
import array
import math
import subprocess
import sys
from pathlib import Path


def measure(path, threshold):
    # Stereo preserves opposite-phase transients that might cancel in mono.
    result = subprocess.run(
        ["ffmpeg", "-nostdin", "-v", "error", "-protocol_whitelist", "file",
         "-i", str(path.resolve(strict=True)), "-map", "0:a:0", "-ac", "2",
         "-ar", "48000", "-f", "f32le", "-"], check=True, stdout=subprocess.PIPE)
    samples = array.array("f", result.stdout)
    if sys.byteorder != "little":
        samples.byteswap()
    if not samples:
        raise ValueError("没有音频样本")
    first = next((i // 2 for i, v in enumerate(samples) if abs(v) >= threshold), None)
    onset = "未过阈值" if first is None else f"{first / 48:.2f}"
    peak = max(map(abs, samples))
    db = 20 * math.log10(peak) if peak else -math.inf
    return f"{path.name}\t{len(samples) / 96:.1f}\t{onset}\t{db:.1f}"


def main():
    parser = argparse.ArgumentParser(description="检查本地短音效和配音的文件起音，不测播放延迟")
    parser.add_argument("files", nargs="+", type=Path)
    parser.add_argument("--threshold", type=float, default=0.04, help="满幅比例，默认 0.04")
    args = parser.parse_args()
    if not 0 < args.threshold <= 1:
        parser.error("阈值须大于 0 且不超过 1")
    print("文件\t时长(ms)\t起音(ms)\t采样峰值(dBFS)")
    code = 0
    for path in args.files:
        try:
            print(measure(path, args.threshold))
        except (OSError, ValueError, subprocess.CalledProcessError) as exc:
            print(f"{path.name} 读取失败，请检查文件和 FFmpeg。{exc}", file=sys.stderr)
            code = 1
    return code


if __name__ == "__main__":
    sys.exit(main())
