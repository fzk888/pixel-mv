# 3.3 逐镜自绘

需要沿用内置高清男女主的脸，按歌新画衣服、手势、视角或前景转场时选这个入口。使用五套现成画风、排练页保存的分镜或旧版自绘动作时，沿用[高清编排](hd.md)。两个入口共用高清原图、表情与步态脚本、歌曲分析、视频导出和实片检查。逐镜自绘的空间、服装、机位、剪辑和封面由本曲的代码决定。

## 从歌曲建工程

在[工作区](studio.md)运行，SKILL 代表安装目录。已有逐字稿时给第一条命令加 `--lyrics 字时.json`，纯音乐用 `--instrumental`。歌词分析方法与普通工程相同。

```sh
python SKILL/scripts/mv.py --project song --audio recording.m4a --title 歌名 --stage --plan-only
python SKILL/scripts/mv.py --project song --resume --preview
python SKILL/scripts/mv.py --project song --resume --framing --out song/frames
python SKILL/scripts/mv.py --project song --resume --from 0 --to 5 --out song/open.mp4
python SKILL/scripts/mv.py --project song --resume --out song/full.mp4
python SKILL/scripts/mv.py --project song --resume --cover --out song/cover.png
```

新建时只选 `--stage` 这一种编排方式。用 `--resume` 保留手写镜头。每次另取新的输出名。`web/score.js` 是时间轴的派生文件，改完 JSON 用 `--resume --plan-only` 同步。默认用本地预览服务读音频，需离线双击 HTML 时可把授权音频放在工程的 web 目录，将相对文件名写入时间轴的 `track`，渲染仍从 `source.json` 所指原声取音。播放中的工作画布为 960 × 540，暂停与默认视频导出为 1920 × 1080。

## 替换试镜

先看 `web/timeline.json` 的 `cues`、`beats` 与 `accents`。无歌词时也为开场和尾奏排镜头。`shots` 第一镜起点为 0 秒，后续按绝对秒递增。每镜的结束时刻自动取下一镜起点，末镜持续到原声结束。镜头跨越多句或一句拆镜均可。按实际镜头写 `size`、`label`，需要导出高光帧的镜头标 `hero`。切点用 `pace: "beat"` 时，导出会多查切点前后的变化。

```json
[
  {"start":0,"scene":"exchange","label":"递出","size":"全景","origin":0},
  {"start":1.75,"scene":"detail","label":"手掌合拢","size":"特写","origin":0,"hero":true}
]
```

编辑 [web/story.js 的起始示例](../assets/stage/story.js)。`compose(p,cast,stage,score)` 返回 `{scenes,overlay,bridges,cover}`，其中 scenes 必填。把每个 `scene` 注册为函数，实片交付前检查 `review.md` 中的试镜占位已换完。用同一演员动作钟演两次，第二次换机位，避免切近时手又回到初始位置。

```js
function exchange(t,elapsed,progress,shot){
  const age=t-shot.origin;
  // 用 age 驱动共享表演，elapsed 和 progress 只控制本镜机位。
  rehearse(age,elapsed,progress);
}
function detail(t,u,k,shot){
  p.camera(480,298,1.75+.12*k,0,()=>exchange(t,u,k,shot));
}
return {scenes:{exchange,detail},cover};
```

`rehearse` 演示接触，正式制作将其内容换为本曲表演。函数接收全曲秒、镜内秒、镜内进度、镜头数据。所有运动以传入时间驱动，便于拖动、重放和分段导出。外部预加载资源用返回对象的 `ready` Promise 等待。

## 角色、道具与空间

- `cast.boy(o,t)`、`cast.girl(o,t)` 的 `x,y` 是脚底中心。`s` 等比缩放，`lean,tilt,turn` 为弧度，依次控制躯干、头部、整体。手 `L,R` 按屏幕左右，坐标相对脚底，肘部用 `le,re`。`front:1` 将右手画在头发前，`behind:-1` 将左臂置于躯干后。发卡和下颌随完整头部移动。换动作时检查下巴、衣领、发梢和近侧手掌。
- `facing:'front'` 取正面原图，`mood` 可选 soft、joy、shy、wink、oops、wow、think、flat、sulk、mad、panic、sad、hold、tear、cry、bittersweet。失落 sad 与忍泪 hold 分开。默认四分之三侧面可用 `faceKeys:[[0,'平静'],[1.2,'失落']]`、`blinks:[.8]` 和 `gaze`。正侧面 profile 和背面 back 使用定稿视角原图，用肩线与停顿表达情绪。转身示例为 `cast.actor(stage.turn({style:'girl',x:600,y:430},k),t)`，k 从 0 到 1，第三参 true 反向。
- 用 `stage.walk('boy',x,y,.34,age,{run:true,dir:1,face:'期待'})` 行进。内部已按步态推进，不要再给 x 叠加同步横移。dir 为 1 或 -1。`p.portraits.pair(x,y,s,angle)` 使用完整拥抱图。松手、抬手与触碰要另画，并对照接点。
- 用 `stage.action(t,预备秒,握住秒,释放秒,收回秒)` 得到预备、伸手权重 reach 和反馈进度。先到达握点再提起物件，接收者握稳后让递出者松开。`stage.carry(obj,people,contacts,t)` 一起绘制角色和物体，`obj.draw(p,t)` 在物件中心绘制，`bounds` 为 [左,上,宽,高]，`angle` 为弧度。每个接触写 `{i:0,hand:'R',at:[-18,5],weight:1}`，i 是演员索引，at 是物件局部握点。手指应被物件遮住时设 `over:false`。同类型多人用不同 `id` 区分。示例已演示双人递接。
- `stage.planes({x,y,z},[[.2,远景],[1,中景],[1.6,前景]])` 按深度分配相机位移和推拉，预留画外区域。`stage.air(t,{count:15,vx:12,vy:-8},(i,r,d)=>p.ball(0,0,2,'#ffce73'))` 给各粒子独立相位。环境变化要配合动作，例如窗帘掀动时让投影一起动。
- 转场填入 `bridges` 数组，可写 `[起始秒,结束秒,(k,t)=>{}]`，也可用 `stage.pass(切点秒,时长秒,(p,k,t)=>{…},方向)`，在切点中心穿过一个自行绘制的前景。想完全遮挡切口时，主体在正中央至少盖满画布，检查前后各三帧。镜内图形和文字放进 `overlay(t,i,shot)`，逐字进度由 `caption.progress` 控制，底字和描边由 base 与 outline 控制。
- 封面独立实现 `cover()` 返回 1080 × 1440 画布，允许异步。先看成片高光，再决定竖屏机位、标题与手势。

## 复核

看 `成片名.review/performance.json` 的 sourceFrames、contacts、feet 与 review。物件在完全握住时才计入握点检查。默认允许 1 个场地单位，可按物件半径设 `obj.tolerance`。自绘交互在各自绘制坐标系下调用 `p.tag?.('目标名',x,y)`，再用 `p.contact?.('标签','boy/right','目标名',容差)` 对照。脚底用支撑区间内相对场地的偏移，镜头切换或有意改变原点时需结合画面判断。只登记真实绘制过的对象，坐标重合不能证明遮挡、眼神与动作自然。

看开场、逐镜取景、实片抽帧和音画检查。逐字时间来自估计时，复听快读、拖音和停顿并修正。重唱安排新的镜内事件与机位，不将试镜演示当作歌曲场景。
