"""Inspect rendered HD geometry, then crop the encoded frames for human review."""
import json
import math
import subprocess


def frame_strip(video, fps, frames, centers, crop, size, columns):
    """Seek just before the first requested frame, then follow the subject per frame."""
    import numpy as np
    cw,ch=crop
    w,h=size

    def axis(dim,limit,span):
        values=[max(0,min(limit-span,round(p[dim]-span/2))) for p in centers]
        return "+".join(f"{v}*eq(n,{i})" for i,v in enumerate(values))

    select="+".join(f"eq(n,{i-frames[0]})" for i in frames)
    raw=subprocess.check_output([
        "ffmpeg","-v","error","-ss",str(max(0,frames[0]-.4)/fps),"-i",str(video),"-an",
        "-vf",f"select='{select}',crop=round(iw*{cw}/960):round(ih*{ch}/540):"
              f"'round(iw*({axis(0,960,cw)})/960)':'round(ih*({axis(1,540,ch)})/540)',"
              f"scale={w}:{h}:flags=bicubic,format=rgb24",
        "-fps_mode","passthrough","-frames:v",str(len(frames)),"-f","rawvideo","-"])
    strip=np.full((h+4,(w+4)*columns,3),26,dtype=np.uint8)
    for j,tile in enumerate(np.frombuffer(raw,dtype=np.uint8).reshape(len(frames),h,w,3)):
        x=(w+4)*j+2
        strip[2:-2,x:x+w]=tile
    return strip


def save_sheet(path, rows):
    import numpy as np
    image=np.vstack(rows)
    h,w=image.shape[:2]
    subprocess.run(["ffmpeg","-v","error","-n","-f","rawvideo","-pix_fmt","rgb24",
                    "-s",f"{w}x{h}","-i","-","-frames:v","1","-q:v","2",str(path)],
                   input=image.tobytes(),check=True)


def sequence_sheets(video, folder, sequences, rigs, fps, start):
    """Follow each actor across an entire step or reaction in the encoded video."""
    records, page = [], []
    for (_,layer,name,_,_,pose), frames in sequences.items():
        rig=rigs["motions"].get(name,{})
        cycle=rig.get("cycle")
        if cycle:
            # Phase is the actor's clock, and may differ from the song's clock.
            period=cycle[0]
            lo=max(frames[0][1]["phase"],min(rig["hit"]-period/2,frames[-1][1]["phase"]-period))
            frames=[pair for pair in frames if lo<=pair[1]["phase"]<=lo+period] or frames
        count=min(8,len(frames))
        chosen=[frames[round(i*(len(frames)-1)/max(1,count-1))] for i in range(count)]
        ids=[f for f,_ in chosen]
        faces=name.startswith("表情/")
        centers=[]
        side=0
        for _,row in chosen:
            l,t,r,b=row["bounds"]
            centers.append(row["marks"]["focus"] if faces else ((l+r)/2,(t+b)/2))
            side=max(side,(b-t)*.62 if faces else max(r-l,b-t)*1.13)
        side=max(96,min(540,round(side)))
        page.append(frame_strip(video,fps,ids,centers,(side,side),(222,222),8))
        file=f"motion-{len(records)//5+1:03}.jpg"
        records.append(dict(sheet=file,row=len(page),layer=layer,motion=name,frames=ids,
                            times=[round(start+i/fps,5) for i in ids]))
        if pose:
            records[-1]["pose"]=pose
        if len(page)==5 or len(records)==len(sequences):
            save_sheet(folder/file,page)
            page.clear()
    return records


def contact_frame(row):
    marks=row["marks"]
    if row["name"] in ("handle","exchange"):
        # Keep the hands, including the withdrawing one, in the inspection
        # strip even when the camera has cut to a macro shot of a large prop.
        points=[p for name,p in marks.items() if name in
                {"prop","propTop","propBottom","fold","palm","tip","knuckle","leftKnuckle","rightKnuckle",
                 "leftTip","rightTip","leftPalm","rightPalm"}]
        if points:
            xs,ys=zip(*points)
            center=[round((min(a)+max(a))*.5,2) for a in (xs,ys)]
            margin=44
            for wrist,tip in [("leftKnuckle","leftTip"),("knuckle","tip")]:
                if wrist in marks and tip in marks:
                    margin=max(margin,math.dist(marks[wrist],marks[tip])*1.64)
            h=max(162,max(ys)-min(ys)+2*margin,(max(xs)-min(xs)+2*margin)*.8)
            return center, min(526,round(h))
    if row["name"] in ("highFive","winter") and "leftPalm" in marks and "rightPalm" in marks:
        return [round((a+b)/2,2) for a,b in zip(marks["leftPalm"],marks["rightPalm"])],162
    return next(marks[k] for k in ("fold","prop","phone","palm","leftPalm","hands","focus") if k in marks),162


def samples(video, folder, events, fps, start, trace):
    """Five consecutive, frame-indexed crops per contact. Preserve camera cuts."""
    total=len(trace)
    paths = []
    for page in range(0, len(events), 5):
        sheet = []
        file = f"contacts-{page//5+1:03}.jpg"
        for event in events[page:page+5]:
            anchor = event["frame"]
            # The actor can leave the frame just before the shot changes to a
            # different subject. Shift the strip within this continuous take.
            def active(frame):
                if not 0<=frame<total:
                    return None
                return next((row for row in (trace[frame] or ()) if row["layer"]==event["layer"] and
                             row["name"]==event["motion"] and row["origin"]==event["origin"]),None)
            first,last=anchor,anchor
            for n in range(4):
                if (first>anchor-2 or not active(last+1)) and active(first-1):
                    first-=1
                elif active(last+1):
                    last+=1
                else:
                    break
            count=last-first+1
            # Reproject at each frame. Cutting to a close-up at contact can
            # move the same hand hundreds of pixels relative to the last shot.
            centers=[]
            height=162
            for frame in range(first,last+1):
                row=active(frame)
                center,h=contact_frame(row) if row else (None,162)
                centers.append(center)
                height=max(height,h)
            crop=(round(height*302/242),height)
            event.update(sheet=file,row=len(sheet)+1,firstFrame=first,centers=centers,
                         crop=crop,
                         times=[round(start+(first+j)/fps,5) for j in range(count)])
            points=[p or event["center"] for p in centers]
            sheet.append(frame_strip(video,fps,range(first,first+count),points,crop,(302,242),5))
        save_sheet(folder/file,sheet)
        paths.append(file)
    return paths


def review_performance(video, folder, info, trace, start, fps, project, *, rigs=None):
    # Bounds are the source silhouette or a movement envelope, not a judgement
    # of anatomy. Contact distances are measured after all camera transforms.
    if rigs is None:
        rigs=json.loads((project/"web/hd/rigs.json").read_text(encoding="utf-8"))
    marks_by_shot, alerts, contacts, last = {}, {}, {}, {}
    planted, reactions = {}, {}
    sequences={}
    index = 0
    def flag(message):
        alerts.setdefault((index,message),dict(shot=index+1,at=round(t,5),reason=message))
    for frame,rows in enumerate(trace):
        t=start+frame/fps
        while index+1<len(info["shots"]) and t>=info["shots"][index]["end"]:
            index+=1
        shot=info["shots"][index]
        hd=shot["hd"]
        origin=hd.get("origin",shot["start"])
        stat=marks_by_shot.setdefault(index,dict(shot=index+1,frames=0,peakHeight=0))
        stat["frames"]+=1
        if not rows and hd["layers"]:
            flag("无可见图层，复查入场时间")
        # A subject-only cut can omit the observer completely. Look at the
        # intended layers as well as what the browser actually rendered.
        for i,observer in enumerate(hd["layers"]):
            for other,actor in enumerate((observer,observer.get("partner",{}))):
                if "gesture" not in actor:
                    continue
                at,gesture=actor["gesture"]
                target=origin+observer.get("at",0)+at
                if not start<=target<=t<target+.42:
                    continue
                girl=(observer.get("role")=="girl" or "女生" in observer.get("sprite",""))!=bool(other)
                role="girl" if girl else "boy"
                k=(origin,i,role,gesture,target)
                beat=reactions.setdefault(k,dict(shot=index+1,actor=role,gesture=gesture,at=round(target,5),visibleFrames=0))
                visible=next((r for r in rows or () if r["layer"]==i),None)
                eye=("rightEye" if girl else "leftEye") if observer.get("partner") else "focus"
                if visible and eye in visible["marks"]:
                    mx,my=visible["marks"][eye]
                    if 16<mx<944 and 15<my<445:
                        beat["visibleFrames"]+=1
            if not observer.get("companion") or not observer.get("changes"):
                continue
            target=origin+observer.get("at",0)+observer["changes"][0][0]
            if start<=target<=t<target+.42:
                k=(origin,i,observer["companion"],target)
                reaction=reactions.setdefault(k,dict(shot=index+1,actor=observer["companion"],
                                                     at=round(target,5),visibleFrames=0))
                visible=next((r for r in rows or () if r["layer"]==i),None)
                if visible:
                    l,top,r,b=visible["bounds"]
                    if l>=-3 and r<=963 and top>=-3 and b<=543:
                        reaction["visibleFrames"]+=1
        for row in rows or ():
            layer=hd["layers"][row["layer"]]
            row["origin"]=origin
            name=row["name"]
            pose=layer.get("pose")
            if pose:
                if row.get("pose")!=pose:
                    raise ValueError(f"镜头 {index+1} 的播放器没有执行自绘动作 {pose}，检查工程内的 hd/player.js")
                if layer.get("grip"):
                    hand=layer["grip"]
                    markers=row["marks"]
                    if hand not in markers or "handle" not in markers:
                        flag(f"{pose} 缺少 {hand} 或 handle 握点")
                    else:
                        gap=math.dist(markers[hand],markers["handle"])
                        stat["gripFrames"]=stat.get("gripFrames",0)+1
                        stat["maxGripGap"]=max(stat.get("maxGripGap",0),round(gap,2))
                        if gap>3:
                            flag(f"{pose} 自绘道具握点与掌心分离")
            if name.startswith("陈设/") and not pose:
                continue
            left,top,right,bottom=row["bounds"]
            height=(bottom-top)/540
            m=row["marks"]
            # Keep the first point of a continuous stance. Small per-frame
            # errors can add up to a visible slide by the end of a step.
            for foot,pos in row.get("feet",{}).items():
                k=(origin,row["layer"],name,layer.get("at",0),foot)
                previous,anchor=planted.get(k,(-1,pos))
                if previous+1!=frame:
                    anchor=pos
                planted[k]=(frame,anchor)
                drift=round(math.dist(pos,anchor),2)
                stat["maxFootDrift"]=max(stat.get("maxFootDrift",0),drift)
                if drift>2.5:
                    flag(f"{name} 支撑脚在地面滑动，检查位移与步幅")
            follow=hd.get("follow")
            if layer.get("companion"):
                for subject in rows:
                    if subject["layer"]>=row["layer"]:
                        continue
                    for label,(x,y) in subject["marks"].items():
                        if label=="focus" or label=="prop" or label.endswith("Eye"):
                            if left-8<=x<=right+8 and top-8<=y<=bottom+8 and 0<=x<=960 and 0<=y<=540:
                                flag("配角可能挡住主角表情或道具，检查整段运动范围")
            if follow and row["layer"]!=hd.get("followLayer",0):
                # Non-subjects may leave a planned insert.
                continue
            key="focus"
            if follow=="prop":
                key="prop"
            elif follow and name=="exchange":
                key="rightEye" if (layer["role"]=="girl")!=(follow=="partner") else "leftEye"
            x,y=m[key]
            if not (0<=x<=960 and 0<=y<=540):
                flag(f"{name} 焦点出画")
            if y>=448 and any(c["start"]<=t<c["end"] for c in info["cues"]):
                flag(f"{name} 焦点进入字幕区")
            if follow in ("face","partner"):
                for label,(mx,my) in m.items():
                    if label.endswith(("Crown","Temple","Eye")) and not (-1<=mx<=961 and -1<=my<=541):
                        flag(f"{name} 反应镜头没有收全双方头脸")
                if "prop" in m and ("fold" in m or name=="exchange") and m["prop"][1]>=433:
                    flag(f"{name} 手持道具与字幕接近")
            if not follow and (left < -3 or top < -3 or right > 963 or (bottom>543 and not name.startswith("表情/"))):
                flag(f"{name} 轮廓可能裁切")
            stat["peakHeight"]=max(stat["peakHeight"],round(height,3))
            if height>.74 and shot["size"] in ("全景","远景","中景"):
                flag(f"{name} 占高偏大，检查环境取景")
            key=(origin,row["layer"],name,layer.get("at",0))
            if pose or layer.get("face") or rigs["motions"].get(name,{}).get("sprites"):
                # A long conversation gets separate rows instead of losing
                # several reactions between widely spaced samples.
                block=int(row["phase"]//3.6) if not layer.get("motion") else 0
                sequences.setdefault((*key,block,pose),[]).append((frame,row))
            if not layer.get("motion"):
                continue
            prev=last.get(key)
            if prev and prev[0]+1==frame and row["phase"]<prev[1]:
                flag(f"{name} 跨镜时间倒退")
            last[key]=(frame,row["phase"])
            gap=None
            act=layer.get("act")
            if name=="handle":
                past=row["phase"]>=rigs["motions"][name]["hit"]
                required=(act in {"hold","show"} or (act in {"pickup","catch"} and past) or (act in {"drop","release"} and not past))
                if abs(row["phase"]-rigs["motions"][name]["hit"])>.001 and required!=("fold" in m):
                    flag(f"{act} 道具归属与动作阶段不符")
                if "fold" in m:
                    gap=math.dist(m["fold"],m["palm"])
                    if gap>3:
                        flag(f"{act} 握点与掌心分离")
                if "floor" in m and ("tip" in m and m["tip"][1]>m["floor"][1]+3):
                    flag(f"{act} 手指低于脚底")
                if "floor" in m and "propBottom" in m and m["propBottom"][1]>m["floor"][1]+3:
                    flag(f"{act} 道具穿过地面，核实握点和底缘")
            if name=="exchange":
                if not ("leftPalm" in m or "rightPalm" in m):
                    flag("交接时两手同时脱离道具")
                if act=="refuse" and ("rightPalm" if layer["role"]=="boy" else "leftPalm") in m:
                    flag("拒收方不应拿走道具")
                for side in ("left","right"):
                    if side+"Palm" in m:
                        gap=max(gap or 0,math.dist(m[side+"Palm"],m[side+"Edge"]))
                if gap is not None and gap>3:
                    flag(f"{act} 掌心和承托处不重合")
                if "leftPalm" in m and "rightPalm" in m and "leftKnuckle" in m and "rightKnuckle" in m:
                    # A shared support point can be correct even when both
                    # silhouettes occupy the same pixels. Compare two palm
                    # envelopes in screen space, allowing stacked grips.
                    x,y=m["leftKnuckle"]
                    u,v=m["rightKnuckle"]
                    width=sum(math.dist(m[p+"Knuckle"],m[p+"Tip"]) for p in ("left","right"))
                    if math.hypot(x-u,1.5*(y-v))<width*.92:
                        flag("交接时双手轮廓可能重叠，放大检查指尖")
            if name not in ("handle","exchange","handoff","highFive","winter","shoulder","lean","together","message","selfie","walk","jewel","catch","wave","reach"):
                continue
            rig=rigs["motions"][name]
            error=abs(row["phase"]-rig["hit"])
            # Only show a contact if its time actually occurs within this export.
            target=origin+layer.get("at",0)
            if "duration" in layer:
                target+=layer.get("hit",layer["duration"]*rig["hit"]/rig["duration"])
            else:
                target+=(rig["hit"]-layer.get("offset",0))/layer.get("speed",1)
            if not start<=target<start+len(trace)/fps:
                continue
            record=contacts.setdefault(key,dict(motion=name,layer=row["layer"],origin=origin,error=math.inf,target=round(target,5)))
            if act:
                record.update(act=act,prop=layer.get("prop"),actor=layer.get("role"))
                if gap is not None:
                    record["maxGripGap"]=round(max(gap,record.get("maxGripGap",0)),2)
                if name=="exchange":
                    owners=tuple(side for side in ("left","right") if side+"Palm" in m)
                    owners=[("boy" if side=="left" else "girl") for side in owners]
                    history=record.setdefault("support",[])
                    if not history or history[-1]["by"]!=owners:
                        history.append({"at":round(t,5),"by":owners})
            if error<record["error"]:
                record.update(frame=frame,shot=index+1,center=contact_frame(row)[0],error=error,at=round(t,5))
            if name=="catch" and "fold" in m:
                gap=math.dist(m["fold"],m["palm"])
                record["maxGripGap"]=round(max(gap,record.get("maxGripGap",0)),2)
                if gap>3:
                    flag("接稳后道具离开掌心")
            if name=="handoff":
                if not ("leftPalm" in m or "rightPalm" in m):
                    flag("交接时两手同时脱离道具")
                for side in ("left","right"):
                    if side+"Palm" not in m:
                        continue
                    gap=math.dist(m[side+"Palm"],m[side+"Edge"])
                    record["maxGripGap"]=round(max(gap,record.get("maxGripGap",0)),2)
                    if gap>4:
                        flag("手掌与道具边缘分离")
            if name in ("highFive","winter") and "leftPalm" in m and "rightPalm" in m:
                gap=math.dist(m["leftPalm"],m["rightPalm"])
                record["minGap"]=round(min(gap,record.get("minGap",math.inf)),2)
    events=[]
    for reaction in reactions.values():
        if "gesture" in reaction:
            if reaction["visibleFrames"]>=max(1,round(.15*fps)):
                continue
            reason=f'{reaction["actor"]} 头部动作 {reaction["gesture"]} 露出不足，检查切点和机位'
        elif not reaction["visibleFrames"]:
            reason=f'配角 {reaction["actor"]} 回应时没有完整入画，检查机位和时间'
        else:
            continue
        alerts[(reaction["shot"]-1,reason)]=dict(shot=reaction["shot"],at=reaction["at"],reason=reason)
    for item in contacts.values():
        item.pop("error")
        if abs(item["target"]-item["at"])>1/fps+.0001:
            alerts[(item["shot"]-1,item["motion"])]=dict(shot=item["shot"],at=item["target"],reason="切口漏掉动作落点")
        elif item.get("minGap",0)>3:
            alerts[(item["shot"]-1,item["motion"])]=dict(shot=item["shot"],at=item["target"],reason="击掌未合拢")
        events.append(item)
    sheets=samples(video,folder,events,fps,start,trace) if video else []
    motion=sequence_sheets(video,folder,sequences,rigs,fps,start) if video else []
    report=dict(frames=len(trace),fps=fps,songStart=start,shots=list(marks_by_shot.values()),
                contacts=events,reactions=list(reactions.values()),sheets=sheets,sequences=motion,review=list(alerts.values()))
    (folder/"performance.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    if video:
        grips=sum(shot.get("gripFrames",0) for shot in report["shots"])
        print("HD:",len(events),"contact events,",grips,"custom grip samples,",len(alerts),"review markers:",folder/"performance.json")
    return report
