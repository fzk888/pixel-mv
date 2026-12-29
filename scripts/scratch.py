"""Run a disposable check in a new directory, never in the supplied parent."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只检查工作盘可用空间")
    parser.add_argument("--min-free-mib", type=int, default=0, help="本轮预计需要的可用空间，单位 MiB")
    parser.add_argument("parent", type=Path, help="已有工作目录，保留其中的全部现有文件")
    parser.add_argument("command", nargs=argparse.REMAINDER, help="-- 程序绝对路径及参数")
    args = parser.parse_args()
    if not args.parent.is_dir() or args.min_free_mib < 0:
        parser.error("请选择已有目录，所需空间不能为负数")
    if args.check and args.command:
        parser.error("--check 只检查空间，不执行命令")
    if not args.check and not args.command:
        parser.error("请提供验证命令，或用 --check 检查空间")
    parent = args.parent.resolve()
    before = shutil.disk_usage(parent).free
    mib = 1024 * 1024
    print(f"{parent} 可用 {before / mib:.1f} MiB", file=sys.stderr)
    if before < args.min_free_mib * mib:
        parser.error(f"可用空间低于本轮预计需要的 {args.min_free_mib} MiB")
    if args.check:
        return 0
    with tempfile.TemporaryDirectory(prefix="pixel-mv-", dir=parent) as work:
        env = dict(os.environ, TEMP=work, TMP=work, TMPDIR=work, PYTHONDONTWRITEBYTECODE="1")
        result = subprocess.run(args.command, cwd=work, env=env)
    after = shutil.disk_usage(parent).free
    print(f"临时目录已清理，磁盘可用空间变化 {(after - before) / mib:+.1f} MiB", file=sys.stderr)
    return result.returncode


if __name__ == "__main__":
    raise SystemExit(main())
