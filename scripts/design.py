"""Inspect the actual plan. Unknown artwork and editorial choices still need an eye."""
from collections import Counter
from itertools import groupby
import json
from pathlib import Path

import acting


def pending(shots):
    """Only explicit planning flags, never a decision based on visual density."""
    return [i for i,s in enumerate(shots,1)
            if s.get("scene")=="rehearse" or s.get("needsDirection") or s.get("directionIssue")]


def reactions(layers, origin):
    for layer in layers:
        if layer.get("companion") and layer.get("changes"):
            yield layer["companion"], origin+layer.get("at",0)+layer["changes"][0][0]


def runs(plays):
    """Consecutive independent performances, ignoring angle changes within one action."""
    spans={}
    for field,title in (("action","动作"),("face","表情顺序"),("prop","道具和演法"),("place","地点和动作")):
        for token,it in groupby(plays,key=lambda p:p[field]):
            seq=list(it)
            if token and len(seq)>=3:
                spans.setdefault((seq[0]["at"],seq[-1]["end"],len(seq)),[]).append(title)
    for (a,b,n),titles in sorted(spans.items()):
        yield f'{a:.2f}–{b:.2f}s 连续 {n} 段{"、".join(titles)}相同，核实下一拍的新结果或有意停留'


def sprite_roles(sprite):
    group,_,name=sprite.partition("/")
    if group=="双人":
        return ["男生","女生"]
    if group=="配角":
        return [name.split("-")[1] if "-" in name else name]
    if group in ("单人","视角","表情"):
        return [name.split("-")[0]]
    return []


def summary(info, models, motions=None):
    """Eight decisions for the filmmaker, populated only from visible plan data."""
    shots=info["shots"]
    stage=info.get("castPack")=="stage"
    hd=info.get("castPack")=="hd"
    def labels(values):
        return "、".join(dict.fromkeys(str(s) for s in values if s)) or "待看片确认"
    def tally(values):
        return labels(f'{k}×{n}' for k,n in Counter(x for x in values if x).items())
    places,heroes,moves,life,actors,faces,props=[],[],[],[],[],[],[]
    plays,alerts=[],[]
    for i,s in enumerate(shots,1):
        spec=s.get("hd",{})
        world=spec.get("stage",{})
        place=world.get("place") or s.get("bg") or s.get("scene")
        places.append(place)
        if s.get("hero"):
            heroes.append(f'#{i} {s["start"]:.2f}s')
        origin=spec.get("origin",s["start"])
        layers=spec.get("layers",[])
        if spec.get("follow"):
            for who,t in reactions(layers,origin):
                if s["start"]<=t<s["end"]:
                    alerts.append(f'#{i} {t:.2f}s {who} 回应落在跟拍特写，核实是否入画，必要时换双人或全景')
        life.extend(world.get("life",[]))
        life.append(world.get("weather"))
        for key in ("lighting","climate"):
            life.extend(v or "转晴" for _,v in world.get(key,{}).get("changes",[]))
        if stage:
            continue
        if hd and plays and plays[-1]["at"]==origin:
            plays[-1]["end"]=s["end"]
            continue
        expr=[]
        objects=[]
        actions=[]
        for layer in layers:
            role=layer.get("role")
            motion=layer.get("motion")
            sprite=layer.get("sprite") or ""
            if role:
                actors.append({"boy":"男生","girl":"女生"}.get(role,role))
            actors.extend(sprite_roles(sprite))
            # Some rigs have alternate sprites for a single actor. Do not
            # count both unless the rig performs a duet.
            drawings=(motions or {}).get(motion,{}).get("sprites",[])
            if len(drawings)==1 or motion in ("exchange","handoff","shoulder"):
                for drawing in drawings:
                    actors.extend(sprite_roles(drawing))
            if sprite.startswith("表情/") and not layer.get("face"):
                mood=tuple(v.rsplit("-",1)[-1] for v in [sprite]+[c[1] for c in layer.get("changes",[])])
                expr.append(mood)
                faces.extend(mood)
            for person in (layer,layer.get("partner",{})):
                if person.get("face"):
                    mood=tuple(v[1] for v in person["face"])
                    expr.append(mood)
                    faces.extend(mood)
            if not layer.get("companion"):
                actions.append(layer.get("pose") or layer.get("act") or layer.get("motion") or layer.get("sprite"))
            if layer.get("prop"):
                props.append(layer["prop"])
                objects.append(layer["prop"])
        act=tuple(actions) or s.get("action")
        moves.extend(actions or [act])
        plays.append(dict(at=origin,end=s["end"],action=act,face=tuple(expr),
                          prop=(tuple(objects),act) if objects else None,place=(place,act)))
    framing=labels(places)
    action_text=tally(moves)+" · "+labels(faces)
    cast_text=labels(actors)
    if stage:
        cast_text="自绘角色看实片与 castFrames"
        if info.get("stageArt"):
            cast_text+=" · 选用原画 "+labels(info["stageArt"])
        framing=f'{len(set(places))} 个场景函数，见镜头表'
        action_text=f'计划 {len(info.get("expectedContacts",[]))} 段接触，导出后看实片与角色记录'
    alerts.extend(runs(plays))
    todo=pending(shots)
    if stage:
        items="已载入 "+labels(m["label"] for m in models.values())+"，以导出记录为准" if models else "按 story.js 和实片核对"
    else:
        items=labels(models.get(p,{}).get("label",p) for p in props)
    if hd:
        unused=[name for name,model in models.items() if model.get("paths") and name not in props]
        if unused:
            alerts.append("自绘道具已载入但没有登记到角色或物件图层，核实用途或移除："+labels(unused))
    if stage:
        alerts.append("场景函数名只供定位，角色、表情、部件与环境按实际连帧核对。")
    rows=["", "## 本曲美术清单", "",
          "逐句对照原声，先想清楚要画什么。以下是时间轴里已有的安排，缺什么按歌补画，手工结论另存。",
          "", "| 开工与复看 | 当前记录 |", "| --- | --- |",
          "| 画面与取景 | "+tally(s.get("size") for s in shots)+" · "+framing+" |",
          "| 角色与配角 | "+cast_text+" |",
          "| 动作与表情 | "+action_text+" |",
          "| 歌词道具 | "+items+" |",
          "| 环境动画 | "+labels(life)+" |",
          "| 镜头衔接 | "+tally(s.get("transition") for s in shots[1:])+" |",
          "| 高光候选 | "+labels(heroes)+" |",
          "| 素材与表演缺口 | "+(f'待处理镜号 {", ".join(map(str,todo))}' if todo else "无显式占位，逐句对照成片")+" |",""]
    lines = [cue["text"] for cue in info["cues"]]
    title = (info.get("title") or "").strip()
    repeats = [line for line,n in Counter(lines).items() if n > 1 and line.strip()]
    if title and sum(line.count(title) for line in lines) > 1 and title not in repeats:
        repeats.insert(0,title)
    if repeats:
        rows += ["### 重唱复看", "",
                 "用 `compare.py --phrase` 看唱前、词中和唱后。每次是谁主动，谁有回应，哪一步改变了观众的理解？", ""]
        for phrase in repeats:
            groups = [str(i) for i,line in enumerate(lines,1) if phrase in line]
            rows.append(f'- 「{phrase}」第 {"、".join(groups)} 句')
        rows.append("")
    # A line can cross cuts. The basic shot table binds only one cue per shot.
    catalog=json.loads((Path(__file__).resolve().parents[1]/"assets/props/kinetic.json").read_text(encoding="utf8"))["props"]
    suggest=acting.prop_names(catalog)
    for i,cue in enumerate(info["cues"],1):
        line=cue["text"]
        group=[(j,s) for j,s in enumerate(shots,1) if s["start"]<cue["end"] and s["end"]>cue["start"]]
        at=f'第 {i} 句 {cue["start"]:.2f}s'
        verbs=acting.moments(acting.VERBS,line)
        absent=not any(s.get("object") or any(v.get("prop") for v in s.get("hd",{}).get("layers",[]))
                       for _,s in group)
        if hd and verbs and absent:
            words=labels(line[a:b] for a,b,_ in verbs)
            alerts.append(f'{at} 出现「{words}」，未登记操作物。核实是人物互动、比喻还是真有物件。缺模型时新画并排练握点')
        options=[k for _,_,k in suggest(line) if k not in models]
        if (hd or stage) and options:
            alerts.append(f'{at} 可选道具 {labels(options)}，先核词义和动作再从 kinetic.json 取用')
        if stage or any(j in todo for j,_ in group):
            indices="、".join(f"#{j}" for j,_ in group)
            rows.append(f'- {at} {indices}　{line}')
    if alerts:
        rows+=["","### 需看片判断",""]+["- "+a for a in alerts]
    return rows
