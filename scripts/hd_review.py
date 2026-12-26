"""Inspect rendered HD geometry, then crop the encoded frames for human review."""
import json
import math
import subprocess


def contact_point(row):
    marks=row["marks"]
    if row["name"] in ("highFive","winter") and "leftPalm" in marks and "rightPalm" in marks:
        return [round((a+b)/2,2) for a,b in zip(marks["leftPalm"],marks["rightPalm"])]
    return next(marks[k] for k in ("prop","phone","palm","leftPalm","focus") if k in marks)


def samples(video, folder, events, fps, start, trace):
    """Five consecutive, frame-indexed crops per contact. Preserve camera cuts."""
    import numpy as np

    # Seek before the first frame, then select on the decoded frame counter.
    # Each call decodes just one short interval, even for a long song.
    total=len(trace)
    paths = []
    for page in range(0, len(events), 5):
        sheet = []
        file = f"contacts-{page//5+1:03}.jpg"
        for event in events[page:page+5]:
            anchor = event["frame"]
            first = min(max(0,anchor-2),max(0,total-5))
            count = min(5,total-first)
            # Reproject at each frame. Cutting to a close-up at contact can
            # move the same hand hundreds of pixels relative to the last shot.
            centers=[]
            for rows in trace[first:first+count]:
                row=next((r for r in rows if r["name"]==event["motion"] and r["layer"]==event["layer"]),None)
                centers.append(contact_point(row) if row else None)
            def axis(dim, limit, half):
                values=[max(0,min(limit-2*half,round((p or event["center"])[dim])-half)) for p in centers]
                return "+".join(f"{v}*eq(n,{i})" for i,v in enumerate(values))
            x,y=axis(0,960,101),axis(1,540,81)
            event.update(sheet=file,row=len(sheet)+1,firstFrame=first,centers=centers,
                         times=[round(start+(first+j)/fps,5) for j in range(count)])
            raw = subprocess.check_output([
                "ffmpeg","-v","error","-ss",str(max(0,first-.4)/fps),"-i",str(video),"-an",
                "-vf",f"crop=round(iw*202/960):round(ih*162/540):'round(iw*({x})/960)':'round(ih*({y})/540)',"
                      "scale=302:242:flags=bicubic,format=rgb24",
                "-frames:v",str(count),"-f","rawvideo","-"])
            tiles=np.frombuffer(raw,dtype=np.uint8).reshape(count,242,302,3)
            strip=np.full((246,1530,3),26,dtype=np.uint8)
            for j,tile in enumerate(tiles):
                strip[2:-2,306*j+2:306*j+304]=tile
            sheet.append(strip)
        subprocess.run(["ffmpeg","-v","error","-n","-f","rawvideo","-pix_fmt","rgb24",
                        "-s",f"1530x{246*len(sheet)}","-i","-","-frames:v","1","-q:v","2",
                        str(folder/file)], input=np.vstack(sheet).tobytes(),check=True)
        paths.append(file)
    return paths


def review_performance(video, folder, info, trace, start, fps, project):
    # Bounds are the source silhouette or a movement envelope, not a judgement
    # of anatomy. Contact distances are measured after all camera transforms.
    rigs=json.loads((project/"web/hd/rigs.json").read_text(encoding="utf-8"))
    marks_by_shot, alerts, contacts, last = {}, {}, {}, {}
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
        for row in rows or ():
            layer=hd["layers"][row["layer"]]
            name=row["name"]
            if name.startswith("陈设/"):
                continue
            left,top,right,bottom=row["bounds"]
            height=(bottom-top)/540
            m=row["marks"]
            x,y=m["focus"]
            if not (0<=x<=960 and 0<=y<=540):
                flag(f"{name} 焦点出画")
            if y>=448 and any(c["start"]<=t<c["end"] for c in info["cues"]):
                flag(f"{name} 焦点进入字幕区")
            if left < -3 or top < -3 or right > 963 or (bottom>543 and not name.startswith("表情/")):
                flag(f"{name} 轮廓可能裁切")
            stat["peakHeight"]=max(stat["peakHeight"],round(height,3))
            if height>.74 and shot["size"] in ("全景","远景","中景"):
                flag(f"{name} 占高偏大，检查环境取景")
            if not layer.get("motion"):
                continue
            key=(origin,row["layer"],name,layer.get("at",0))
            prev=last.get(key)
            if prev and prev[0]+1==frame and row["phase"]<prev[1]:
                flag(f"{name} 跨镜时间倒退")
            last[key]=(frame,row["phase"])
            if name not in ("handoff","highFive","winter","shoulder","together","message","selfie","walk","jewel"):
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
            record=contacts.setdefault(key,dict(motion=name,layer=row["layer"],error=math.inf,target=round(target,5)))
            if error<record["error"]:
                record.update(frame=frame,shot=index+1,center=contact_point(row),error=error,at=round(t,5))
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
    for item in contacts.values():
        item.pop("error")
        if abs(item["target"]-item["at"])>1/fps+.0001:
            alerts[(item["shot"]-1,item["motion"])]=dict(shot=item["shot"],at=item["target"],reason="切口漏掉动作落点")
        elif item.get("minGap",0)>3:
            alerts[(item["shot"]-1,item["motion"])]=dict(shot=item["shot"],at=item["target"],reason="击掌未合拢")
        events.append(item)
    sheets=samples(video,folder,events,fps,start,trace)
    report=dict(frames=len(trace),fps=fps,songStart=start,shots=list(marks_by_shot.values()),
                contacts=events,sheets=sheets,review=list(alerts.values()))
    (folder/"performance.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    print("HD:",len(events),"contacts,",len(alerts),"review markers:",folder/"performance.json")
