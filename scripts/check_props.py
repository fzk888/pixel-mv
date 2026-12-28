"""Rehearse a new prop with both actors before spending time on a full export."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile

import gallery
import hd_review


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out",type=Path,required=True,help="New directory for the contact sheets and report")
    parser.add_argument("--direction",type=Path,help="Include models from a song's direction file")
    parser.add_argument("--prop",action="append",help="One prop ID, repeatable. Default: custom props if present, otherwise all")
    parser.add_argument("--fps",type=int,choices=(10,20,30),default=10)
    parser.add_argument("--chrome")
    args=parser.parse_args()
    root=args.out.resolve()
    if root.exists():
        parser.error("请指定新的检查目录")
    root.parent.mkdir(parents=True,exist_ok=True)
    shots,frames=[],[]
    with tempfile.TemporaryDirectory(dir=root.parent) as tmp:
        temp=Path(tmp)
        page=temp/"studio.html"
        rigs=gallery.build(page,"studio",args.direction)
        props=rigs["props"]
        new=[p for p in props if p not in gallery.RIGS["props"]]
        models=list(dict.fromkeys(args.prop or new or props))
        unknown=set(models)-props.keys()
        if unknown:
            parser.error("未知道具 "+", ".join(sorted(unknown)))
        request=temp/"request.json"
        request.write_text(json.dumps(dict(models=models,fps=args.fps,chrome=args.chrome)),encoding="utf-8")
        # Generate outside the skill directory. Only publish the final folder
        # once all models have rendered and the measurements are available.
        result=temp/"review"
        result.mkdir()
        subprocess.run(["node",Path(__file__).resolve().with_suffix(".cjs"),page,request,result],cwd=root.parent,check=True)
        for index in range(len(models)):
            data=json.loads((temp/f"{index}.json").read_bytes())
            shots.extend(data["shots"])
            frames.extend(data["trace"])
        report=hd_review.review_performance(None,result,dict(shots=shots,cues=[]),frames,0,args.fps,None,rigs=rigs)
        issues=report["review"]
        lines=["# 道具双向排练","",
               f"{len(models)} 件道具 · {len(shots)} 组动作 · 每秒取样 {args.fps} 帧 · 共 {len(frames)} 帧",
               "","左侧男生发起，右侧女生发起。每边三格分别取准备、动作点和结果。检查手指、袖口、物件朝向和重量感。",
               "","## 需复看",""]
        if not issues:
            lines.append("本轮采样没有触发几何报警。请看实际构图与动作，确认每件物品的演法合适。")
        for warning in issues:
            shot=shots[warning["shot"]-1]
            layer=shot["hd"]["layers"][0]
            lines.append(f'- {layer["prop"]} · {layer["role"]} · {layer["act"]} · '
                         f'{warning["at"]-shot["start"]:.2f}s　{warning["reason"]}')
        lines.extend(["","## 连帧",""])
        for model in models:
            lines.append(f"- [{model}](grip-{model}.jpg)")
            if props[model].get("parts"):
                lines.append(f"  - [部件动画](parts-{model}.jpg) · 固定握点，按部件关键帧与中间帧抽看，最多 24 格")
        (result/"review.md").write_text("\n".join(lines)+"\n",encoding="utf-8")
        result.rename(root)
    print(root/"review.md")
    print(f"{len(models)} props, {len(shots)} takes, {len(frames)} frames, {len(issues)} alerts")


if __name__=="__main__":
    main()
