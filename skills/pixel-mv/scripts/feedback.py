"""Review a local CSV of comparable posts. No account connection, uploads or automatic scoring."""
import argparse
import csv
import math
from pathlib import Path
from statistics import mean

SECONDS = (1, 2, 3, 5, 10)
UNKNOWN = "未验证"


def record(row, index):
    def number(field):
        value = (row.get(field) or "").strip().rstrip("%％").replace(",", "")
        if value.lower() in ("", "-", "--", "—", "na", "n/a", "null", "未提供"):
            return None
        n = float(value)
        if not math.isfinite(n) or n < 0 or ("%" in field and n > 100):
            raise ValueError(f"第 {index} 条的 {field} 超出范围")
        return n

    duration, plays = number("时长（秒）"), number("播放量")
    result = dict(index=index, plays=plays, comments=number("评论量"), shares=number("分享量"),
                  cover=number("封面点击率（%）"), bounce=number("2s跳出率（%）") if plays != 0 else None)
    for field in ("留存", "同类"):
        for s in SECONDS:
            valid = plays != 0 and (duration is None or duration >= s)
            result[field,s] = number(f"{s}秒{field}（%）") if valid else None
        a,b = result[field,1],result[field,2]
        result[field,0] = a-b if None not in (a,b) else None
    return result


def rate(rows, key):
    # A missing comment/share count also removes its views from that denominator.
    pairs = [(r[key],r["plays"]) for r in rows if r["plays"] and r[key] is not None]
    if not pairs:
        return UNKNOWN
    total, plays = map(sum,zip(*pairs))
    return f"{1000*total/plays:.3f}（{total:g}/{plays:g}）"


def average(values, unit):
    values = [x for x in values if x is not None]
    return f"{mean(values):.3f}{unit}（{len(values)} 条）" if values else UNKNOWN


def section(title, rows):
    lines = [f"## {title}", "", "数据序号 " + "、".join(str(r["index"]) for r in rows), "",
             "| 观察点 | 本组可用值 | 有同类时的配对差距 |", "| --- | --- | --- |"]
    for s in (0, *SECONDS):
        label = f"第 {s} 秒留存" if s else "第 1→2 秒降幅"
        values = [r["留存",s] for r in rows]
        gaps = []
        for r in rows:
            own, peer = r["留存",s], r["同类",s]
            if None not in (own,peer):
                gaps.append(peer-own if s else own-peer)
        gap = average(gaps," 个百分点")
        if not s and gaps:
            gap += f"，其中 {sum(g>0 for g in gaps)}/{len(gaps)} 条降幅较大"
        lines.append(f'| {label} | {average(values, "%" if s else " 个百分点")} | {gap} |')
    lines.extend(["", "- 平台 2 秒跳出率 " + average([r["bounce"] for r in rows],"%"),
                  "- 每千次播放评论数 " + rate(rows,"comments"),
                  "- 每千次播放分享数 " + rate(rows,"shares"),
                  "- 封面点击率 " + average([r["cover"] for r in rows],"%"), ""])
    return lines


def review(args):
    with args.csv.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        if not set(reader.fieldnames or ()) & {"1秒留存（%）","2秒留存（%）","3秒留存（%）",
                                              "5秒留存（%）","10秒留存（%）","2s跳出率（%）",
                                              "评论量","分享量","封面点击率（%）"}:
            raise ValueError("没有识别到指标，请核对 CSV 表头与单位")
        data = list(reader)
    ids = args.rows or list(range(1,len(data)+1))
    if not ids or len(set(ids)) != len(ids) or any(i<1 or i>len(data) for i in ids):
        raise ValueError("按表头之后的数据顺序，从 1 开始选取不重复的作品序号")
    if args.focus is not None and args.focus not in ids:
        raise ValueError("--focus 需在本次选取的作品内")
    rows = [record(data[i-1],i) for i in ids]
    lines = ["# 发布后复看 · 仅本地", "", f"采集时窗与口径　{args.window}", "",
             f"本轮检验　{args.idea}", "", f"来源　{args.csv.name}", ""]
    if args.focus is not None:
        lines += section("本次作品", [r for r in rows if r["index"] == args.focus])
        rows = [r for r in rows if r["index"] != args.focus]
    if rows:
        lines += section("所选对照组" if args.focus else "本批作品", rows)
    lines += ["百分比按作品等权平均。差距只用指标齐全的配对，正值表示比同类流失更多或留存更低。",
              "互动按有完整计数的播放量汇总。缺项独立标记，评论条数不代表人数。",
              "复核曝光来源、激励和发布时间差异，再决定下一首要试的一处改动。不同歌曲的差距不能证明镜头效果。"]
    return "\n".join(lines)+"\n"


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("csv", type=Path)
    p.add_argument("--out", type=Path, help="显式另存到新文件。默认只显示结果")
    p.add_argument("--window", required=True, help="实际采集时窗、口径和可比条件")
    p.add_argument("--idea", required=True, help="从本次选版记录中取一项要检验的改动")
    p.add_argument("--rows", nargs="+", type=int, help="可比作品的序号，含本次作品，从 1 开始")
    p.add_argument("--focus", type=int, help="将该序号单列，与其余作品对照")
    args = p.parse_args()
    try:
        report = review(args)
        if args.out is None:
            print(report, end="")
            return
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with args.out.open("x",encoding="utf-8") as f:
            f.write(report)
        print(args.out)
    except (ValueError, OSError) as exc:
        p.error(str(exc))


if __name__ == "__main__":
    main()
