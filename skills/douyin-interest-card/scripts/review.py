"""Read a private CLI review receipt, never log links or submit anything."""
import argparse
from datetime import datetime, timezone, timedelta
import json
import sys

BEIJING = timezone(timedelta(hours=8))


def seconds(value):
    if not value or value == "0":
        return None
    n = int(value)
    if not 0 < n < 10**11:
        raise ValueError("需要秒级时间戳")
    return n


def stamp(t):
    return datetime.fromtimestamp(t, BEIJING).strftime("%Y-%m-%d %H:%M:%S")


def describe(data, version, now):
    versions = data["versions"]
    if not version and (len(versions) != 1 or data.get("total", 1) != 1):
        raise ValueError("没有唯一记录，请指定 --version 并确认该版本在回执内")
    matches = [v for v in versions if not version or v["codeVersion"] == version]
    if len(matches) != 1:
        raise ValueError("目标版本缺失或不唯一")
    target = matches[0]
    online = data.get("onlineVersion") or {}
    print("核算时点（北京时间）", stamp(now))
    print("目标", target["codeVersion"], target["status"], "线上",
          online.get("codeVersion", "未知"), online.get("status", "未知"))
    print("在途", data.get("inFlight"), "允许分享", (data.get("share") or {}).get("shareable"),
          "线上异常", "未报告" if data.get("onlineIssue") is None else "请查看原回执")
    finish = seconds(target.get("publishFinishTime"))
    if finish:
        print("目标发布流程结束", stamp(finish))
    for step in target.get("steps") or []:
        start, end = seconds(step.get("beginAt")), seconds(step.get("endAt"))
        state = step.get("status", "未知")
        elapsed = "时长未知"
        active = state == "running" and data.get("inFlight") is True
        until = end or (now if active else None)
        if start and until and start <= until <= now:
            h, rest = divmod(until - start, 3600)
            m, s = divmod(rest, 60)
            elapsed = ("已用" if end else "已等待") + f" {h}小时{m}分{s}秒"
        print(step.get("subStepCode") or step.get("stepCode"), state,
              stamp(start) if start else "起点未知", elapsed)
    print("卡片审核记录不包含活动视频投稿结果。")


def main():
    parser = argparse.ArgumentParser(description="解析 interest-card-cli review status --json 回执")
    parser.add_argument("--project", required=True, help="预期的项目 ID")
    parser.add_argument("--version", help="目标 codeVersion，例如 V2")
    parser.add_argument("--at", type=int, help="历史回执的采集时刻，Unix 秒。默认现在，仅用于刚查到的回执")
    args = parser.parse_args()
    try:
        receipt = json.load(sys.stdin)
        if args.at is not None and args.at <= 0:
            raise ValueError("无效的采集时间")
        if receipt.get("ok") is not True or receipt.get("command") != "card-review-status":
            raise ValueError("审核查询未成功或回执类型不匹配")
        data = receipt["data"]
        if data["projectId"] != args.project:
            raise ValueError("项目不匹配")
        describe(data, args.version, seconds(args.at) if args.at is not None else int(datetime.now(BEIJING).timestamp()))
    except (ValueError, TypeError, AttributeError, KeyError, OSError, OverflowError) as exc:
        parser.error(f"无法核实审核状态。{exc}")


if __name__ == "__main__":
    main()
