"""Copy selected reusable drawings without inheriting the song or its shot list."""
import argparse
import json
from pathlib import Path

import acting
from hd import RIGS

FIELDS = {"label","aliases","grip","bottom","scale","span","physics","grasp","directional","paths","parts"}


def read(file, *, destination=False):
    data=json.loads(file.read_text(encoding="utf-8-sig"))
    if destination and isinstance(data,dict):
        if set(data)-{"cues","props"} or not isinstance(data.get("cues",{}),dict):
            raise ValueError("合并目标只接受本曲分镜或道具包")
        data.setdefault("props",{})
    if not isinstance(data,dict) or not isinstance(data.get("props"),dict):
        raise ValueError(f"{file.name} 需要 props 对象")
    return data


def validate(models):
    acting.check_notes({"props":models},[],RIGS["props"])
    acting.prop_names(models)


def transfer(source, names, target=None):
    models=read(source)["props"]
    dest=read(target,destination=True) if target else {"props":{}}
    selected=dict.fromkeys(names)
    for name in selected:
        if name not in models or name in RIGS["props"]:
            raise ValueError(f"{name} 不在此文件的自绘道具中")
        if name in dest["props"]:
            raise ValueError(f"目标已有 {name}，保留原模型，请另选标识")
        dest["props"][name]=models[name]
    validate(dest["props"])
    for name in selected:
        # Pick drawing data only. Never take source cues, notes or file paths.
        model={k:v for k,v in models[name].items() if k in FIELDS}
        if isinstance(model.get("parts"),dict):
            model["parts"]={k:{a:b for a,b in v.items() if a in ("pivot","keys","loop")}
                            for k,v in model["parts"].items()}
        dest["props"][name]=model
    return dest


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--source",type=Path,required=True,help="direction.json, web/hd/rigs.json or an asset pack")
    p.add_argument("--prop",action="append",required=True,help="Selected custom model ID. Repeat for more.")
    p.add_argument("--into",type=Path,help="Keep this destination's direction, including its own cues")
    p.add_argument("--out",type=Path,required=True,help="New JSON file")
    args=p.parse_args()
    if args.out.suffix.lower()!=".json" or args.out.exists():
        p.error("请指定新的 JSON 文件，不覆盖源分镜、原包或工作稿")
    try:
        result=transfer(args.source,args.prop,args.into)
    except ValueError as exc:
        p.error(str(exc))
    args.out.parent.mkdir(parents=True,exist_ok=True)
    with args.out.open("x",encoding="utf-8") as f:
        json.dump(result,f,ensure_ascii=False,indent=2)
        f.write("\n")
    print(args.out,"·",", ".join(result["props"]))


if __name__=="__main__":
    main()
