"""Find passages to watch, after removing common camera motion and cuts."""
from fractions import Fraction
from statistics import median
import json
import math
import subprocess

import numpy as np

try:
    import cv2 as cv
except ImportError:
    cv = None


def displacement(a, b):
    # Avoid subtitles and unreliable edges. Keep reversible tracks only.
    mask = np.zeros_like(a)
    mask[24:226,21:459] = 255
    u = cv.goodFeaturesToTrack(a,550,.013,6,mask=mask,blockSize=5)
    if u is None or len(u)<22:
        return None
    settings = dict(winSize=(19,19), maxLevel=3,
                    criteria=(cv.TERM_CRITERIA_EPS|cv.TERM_CRITERIA_COUNT,17,.031))
    v, forward, err = cv.calcOpticalFlowPyrLK(a,b,u,None,**settings)
    back, reverse, _ = cv.calcOpticalFlowPyrLK(b,a,v,None,**settings)
    good = (forward * reverse).ravel().astype(bool) & (err.ravel()<33)
    good &= np.linalg.norm((u-back)[:,0,:],axis=1)<1.35
    u,v = u[good,0],v[good,0]
    if len(u)<20:
        return None
    camera,_ = cv.estimateAffinePartial2D(u,v,method=cv.RANSAC,ransacReprojThreshold=1.6,maxIters=500)
    if camera is None:
        return None
    diff = np.linalg.norm(v-(u@camera[:,:2].T+camera[:,2]),axis=1)
    return dict(points=len(u), moving=round(float((diff>2).mean()),4))


def samples(video, step, cuts):
    cmd = ['ffmpeg','-nostdin','-v','error','-xerror','-threads','4','-i',video,
           '-map','0:v:0','-an','-vf',rf'select=not(mod(n\,{step})),scale=480:270:flags=area,format=gray',
           '-fps_mode','passthrough','-f','rawvideo','-']
    data, prev, n = {}, None, 0
    with subprocess.Popen(cmd,stdout=subprocess.PIPE) as movie:
        while chunk := movie.stdout.read(480*270):
            if len(chunk)!=480*270:
                raise ValueError("动态检查解码不完整")
            current = np.frombuffer(chunk,np.uint8).reshape(270,480)
            if prev is not None and not cuts.intersection(range(n-step+1,n+1)):
                result = displacement(prev,current)
                if result:
                    data[n-step] = result
            prev = current
            n += step
        if movie.wait():
            raise ValueError("动态检查解码失败")
    return data


def analyse(videos, timelines):
    if cv is None:
        raise ValueError("镜内动态分析需要 OpenCV，请在当前工作区运行 python -m pip install opencv-python-headless")
    cv.setNumThreads(2)
    scores = [json.loads(path.read_text(encoding='utf-8-sig')) for path in timelines]
    formats = set()
    for movie,plan in zip(videos,scores):
        meta = json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
            '-show_entries','stream=avg_frame_rate,duration,nb_frames,width,height','-of','json',movie]))
        v = meta['streams'][0]
        rate, frames = Fraction(v['avg_frame_rate']), int(v['nb_frames'])
        formats.add((rate,frames))
        if (v['width']*9 != v['height']*16 or
                abs(float(v['duration'])-plan['duration']) > 1/float(rate)+.001):
            raise ValueError("请给每个横屏成片配对从零开始、等长的时间轴")
    if len(formats)!=1:
        raise ValueError("先对齐两版的帧率、帧数和音频起点")
    fps = float(rate)
    step = max(1,round(fps*.2))
    boundary = lambda t: math.ceil(t*fps-1e-7)
    cuts = {boundary(s['start']) for score in scores for s in score['shots']}
    tracks = [samples(movie,step,cuts) for movie in videos]
    shared = sorted(set.intersection(*(set(row) for row in tracks)))

    def summary(keys):
        return dict(samples=len(keys), medianMoving=[
            round(median(row[j]['moving'] for j in keys),5) for row in tracks
        ] if keys else [])

    shots = []
    plan = scores[-1]
    for i, shot in enumerate(plan['shots']):
        end = plan['shots'][i+1]['start'] if i+1<len(plan['shots']) else plan['duration']
        keys = [j for j in shared if boundary(shot['start'])<=j<boundary(end)]
        shots.append(dict(shot=i+1,label=shot.get('label',''),start=shot['start'],end=end,**summary(keys)))
    # The last film is the edit to review. Skip very short/poorly tracked shots
    # in the shortlist, retain their actual counts in the report.
    ranked = sorted((s for s in shots if s['samples']>=2), key=lambda s:s['medianMoving'][-1])
    focus = [s['shot'] for s in ranked[:5]]
    return dict(fps=fps,step=step,frames=frames,**summary(shared),shots=shots,focus=focus,
                observations=[dict(frame=n,tracks=[r[n] for r in tracks]) for n in shared])


def delivery(video, timeline, folder):
    """Find one contiguous passage to watch. A cut never counts as local motion."""
    if cv is None:
        print("缺少可选 OpenCV，跳过局部运动对照，请手动连看变化最少的三镜。")
        return {"status":"no-opencv"}
    from hd_review import frame_strip, save_sheet
    report=analyse([video],[timeline])
    del report["observations"]
    shots=report["shots"]
    count=min(len(shots),3)
    windows=(shots[j:j+count] for j in range(len(shots)-count+1))
    valid=(group for group in windows if all(s["samples"]>=2 for s in group))
    group=min(valid,key=lambda g:sum(s["medianMoving"][0] for s in g),default=None)
    report["underSampled"]=[s["shot"] for s in shots if s["samples"]<2]
    if not group:
        print("连续镜头的同镜跟踪样本不足，请原速复看短镜和运动较少处。")
        return {**report,"status":"insufficient"}
    fps=report["fps"]
    rows=[]
    for s in group:
        a=math.ceil(s["start"]*fps-1e-7)
        b=min(report["frames"],math.ceil(s["end"]*fps-1e-7))
        frames=sorted({a+(b-a)*(2*i+1)//8 for i in range(4)})
        s["stripFrames"]=frames
        rows.append(frame_strip(video,fps,frames,[(480,225)]*len(frames),(960,450),(320,150),4))
    save_sheet(folder/"passage.jpg",rows)
    print(f'局部变化较少的连续镜头 {group[0]["start"]:.2f}–{group[-1]["end"]:.2f}s · passage.jpg，请原速复看主体与回应。')
    report.update(status="sampled",passage=[s["shot"] for s in group])
    return report
