# 3.8 逐镜自绘

新歌按[开场实测](opening.md)连同本曲脚本一起留档。把依赖的画笔、动作与图片放在 `web/`，用歌曲时间和固定种子驱动变化。不要用系统时间或每次重绘都不同的随机数。改了共用函数还要查后段使用它的镜头。

建工程前做[八项美术设计](creation.md)。3.6 起可把已经验证的单件模型带入逐镜自绘。见[道具包与握点](creation.md#parts)。正式导出前逐镜替换试镜，在 `review.md` 对照唱句所覆盖的镜头，按[实片复核](creation.md#final)检查。

需要沿用内置高清男女主的脸，按歌新画衣服、手势、视角或前景转场时选这个入口。使用五套现成画风、排练页保存的分镜或旧版自绘动作时，沿用[高清编排](hd.md)。两个入口共用高清原图、表情与步态脚本、歌曲分析、视频导出和实片检查。逐镜自绘的空间、服装、机位、剪辑和封面由本曲的代码决定。

## 从歌曲建工程

在[工作区](studio.md)运行，SKILL 代表安装目录。已有逐字稿时给第一条命令加 `--lyrics 字时.json`，纯音乐用 `--instrumental`。歌词分析方法与普通工程相同。

```sh
python SKILL/scripts/mv.py --project song --audio recording.m4a --title 歌名 --stage --plan-only
python SKILL/scripts/mv.py --project song --resume --preview
python SKILL/scripts/mv.py --project song --resume --framing --out song/frames
python SKILL/scripts/mv.py --project song --resume --from 0 --to 5 --out song/open.mp4
python SKILL/scripts/mv.py --project song --resume --final --plan-only
python SKILL/scripts/mv.py --project song --resume --final --out song/full.mp4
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
- 封面独立实现 `cover()` 返回 1080 × 1440 画布，允许异步。默认试镜函数只有两位演员，不会自动带入自绘场景。用成片秒数找出动作、道具位置和光色，复用本曲画笔单独安排竖屏机位、握点和标题。缩到列表宽度和原片并看，缺少关键道具或手势已变就重画。见[发布预览](art-direction.md#post)。

## 一拍接一拍的表演

先想清这句的最后一个动作。重音重复时，可以让两个人的距离逐次缩短、让同一物件逐步打开，也可以先交替再合拍。每拍留下的结果会改变下一拍。景别切近时延续动作时间，配角要先看见变化才反应。安静的一拍可以留给等不到回应的人。换歌时重选动作、场地和道具。

下面三种能力既能各自调用，也可以在 `compose` 里组合使用。示例的秒数和距离用于试演。正式排镜按当前录音的重音与手势重定。

### 重音与回应

```js
// t 是全曲秒。在相邻镜头中复用这组时间，主角和配角各用自己的反应延时。
const hits = [0.32, 0.79, 1.28, 1.76];
const lead = stage.sequence(t, hits, {amounts:[8, 14, 20, 28]});
const echo = stage.sequence(t, hits, {delay:0.14});
p.ball(356 + lead.advance, 282 - 7*lead.impact, 16, '#fbb656', p.ink, 3);
cast.girl({x:603, y:415, nod:4*echo.wind - 7*echo.impact,
  mood:echo.count >= 4 ? 'joy' : 'think'}, t);
```

`hits` 是选好的重音绝对秒数组。已有逐字时间时可直接取 `score.cues[i].times[j][0]`，先听清声母和节拍。不要把每一个字强制变成切镜。`advance` 将每次变化累加，允许负数，未指定时每拍加 1。`count` 记录已到的拍数。`wind` 在拍前蓄力，`impact` 在落点达到 1 再回到 0。`prep`、`settle` 默认 0.12、0.24 秒，`delay` 延后整套动作。函数只依赖传入的时间，拖动、切镜或分段无需重放前段。

### 靠近、接稳与松手

```js
// 在同一相机空间内，角色从初始位置迈两步，右手跟住旋转目标。
const tile = {x:474 + 6*p.sin(4*t), y:333, angle:.12*p.sin(7*t), s:1};
let boy = stage.step({style:'boy', x:358, y:421, s:1, front:true}, t, .7, 1.6, 42);
const at = [-15, 0];
const grip = stage.action(t, 1.32, 1.68, 2.12, 2.46);
boy = stage.reach(boy, 'R', stage.point(tile, at), t, grip.reach);
cast.actor(boy,t);
p.group(tile.x, tile.y, tile.s, ()=>{
  p.box(-18,-14,36,28,5,'#ffca62',p.ink,3);
  p.tag?.('物件左沿',...at);
}, tile.angle);
if(grip.reach===1) p.contact?.('掌心接稳','boy/right','物件左沿',1);
```

- `step(o,t,start,end,dx,dy=0,steps=2)` 从初始站位迈到指定偏移，最后一步收脚。负 `dx` 向左。移动时支撑脚留在原地，空手随步伐反向轻摆。给 `L` 或 `R` 指定位置可独立控制这一侧手臂。每次传初始站位，别再叠加一次位移。距离较远时增加步数或用 `walk`。腿部坐标由该函数接管。
- `reach` 返回新姿态，不立即绘制。目标可以来自另一人的 `cast.pose(other,t).left` 或某个局部锚点。在相机变换外求位置，进入同一个相机后再画。双人共持一个物件优先用 `carry`。给有独立身份的配角设置唯一 `id`。坐在移动物体上时检查脚或身体相对支撑面的落点。
- 在画动作前先把预期接触写进 `web/timeline.json` 的顶层 `expectedContacts`。上例对应 `[{"label":"掌心接稳","start":1.68,"end":2.12}]`。标签与 `p.contact` 的第一项一致。`carry` 自动标签是物件 id、空格、角色 id 与手名，例如 `token boy/right`。时段含起点，不含终点，只写应当接触的区间，落空或放开另看连续帧。
- 左右分屏分别画同名物件时，3.7 新建的自绘工程按角色和左右手区分握点。给同类演员分别设 `id`。道具各有归属或需要单独追踪时，也给物件不同的 `id`。旧工程保留自己的画笔，遇到跨画面的大距离误报先检查是否共用标记。不要调宽容差掩盖问题。
- 分段复看沿用全曲时间，紧贴片段外侧的前后动作不计入区间。片内有计划却完全落在两帧之间时仍会提示。检查落点和帧率，必要时让观众能多看一拍。
- 导出的 `performance.json` 用 `coverage` 报告每个时段的应检帧和漏登记帧。漏登记、登记后找不到锚点、锚点距离超限都会进入 `review`。片段导出只算片段覆盖的部分。省略清单时只核已登记项。确认锚点在可见边缘上，数值对齐仍可能遮脸或隔空。

### 按需调用原图库

查看 [素材名与编号](../assets/hd/catalog.json)，把所需名字或编号写进 `web/timeline.json` 顶层。例如 `"stageArt":["配角/08-麻雀-展翅","6-091","陈设/街灯"]`。运行 `--resume --plan-only` 更新派生文件。只把本次选中的额外原画放进工程，基础角色包里的原图直接共用。画面首次绘制前会等待解码。

```js
stage.art('陈设/街灯', 188, 426, 318);
stage.art(echo.impact > .2 ? '6-090' : '6-091', 267, 303-14*echo.impact,
  56, {flip:true, angle:.07*echo.wind, marks:{爪尖:[.5,.97]}});
```

`art(key,x,y,height,options)` 用可见部分的底边中心定位，按高度等比缩放，透明留白不参与。可调 `alpha`、`flip` 和弧度制 `angle`。标记点 `marks` 用可见矩形的相对坐标，左上为 [0,0]，右下为 [1,1]。换姿势要按各张图重新找爪尖或握点。通过 `--framing` 检查配角与道具的占比、动作轮廓、歌词和脸的遮挡。

这些绘制接口从 3.4 起随新建的自绘工程交付。`--resume` 会保留旧工程自己的画笔。旧工程若需要新接口，先在新目录建自绘工程，再迁移手排镜头与必要的本地素材，保留旧工程作为对照。

## 复核

从 3.4 起新建的自绘工程在 `--framing` 取样时标出「查字幕遮挡」。检查手掌、鞋尖与当行字幕的范围是否交叠。给自绘的关键物件也可在画它的位置调用 `p.avoidCaption?.('指针',x,y,w,h)`，矩形使用当前局部坐标。导出时逐帧检查，`performance.json` 的 `captionRisks` 按部位合并连续区间，`at` 是全曲秒，`first` 与 `last` 是从零起算的片内帧号。这里用包围框提示，先看实片再决定是否移机位。标签与 `--glyphs` 的变色检查互相独立。

3.5 起新建工程使用[词组排版](hd.md#phrases)，每个字以固定横向位置独立变色。`p.avoidCaption` 依据当前字的高度与缩放计算交叠。若只在上浮时短暂挡住手势，先改重音范围或动作轨迹。取景抽样之外还要看导出报告里的实际时刻。

对 `expectedContacts` 里落在片内的时段，导出时从实际视频生成 `contacts-*.jpg`。按 `coverage` 的 `sheet`、`row`、`frames` 找到对应行。每行最多七帧，分别取接触前后、中段与松手附近。片头片尾按可见帧调整，切镜后重新找位置。缺少定位时看整幅画面。连续走跑与反应按原速、半速复看，自绘工程不自动生成常规高清编排的 `motion-*.jpg`。

看 `成片名.review/performance.json` 的 sourceFrames、contacts、feet 与 review。物件在完全握住时才计入握点检查。默认允许 1 个场地单位，可按物件半径设 `obj.tolerance`。自绘交互在各自绘制坐标系下调用 `p.tag?.('目标名',x,y)`，再用 `p.contact?.('标签','boy/right','目标名',容差)` 对照。脚底用支撑区间内相对场地的偏移，镜头切换或有意改变原点时需结合画面判断。只登记真实绘制过的对象，坐标重合不能证明遮挡、眼神与动作自然。

看开场、逐镜取景、实片抽帧和音画检查。逐字时间来自估计时，复听快读、拖音和停顿并修正。重唱安排新的镜内事件与机位，不将试镜演示当作歌曲场景。

从 3.6 起，新画笔在 `performance.json` 额外记录以下几项，旧工程缺记录时直接看原片。

- `castFrames` 按角色统计与画面相交的姿态或表情标签。`longestPose` 找到每个角色连续使用同一标签最久的一段，记录起点秒数、首末帧和帧数。对照这段的视线、重心和嘴形，确认情绪有推进，或有意保留停顿。出画后重新计时。标签相同仍可能有动作，取景框相交也不能证明脸部可见。
- `propFrames` 统计通过 `stage.prop` 登记的模型绘制帧数。对照画面看它是否被挡住。
- `longestReach` 定位每只手离肩膀最远的一帧，全曲秒数见 `at`。肩手距离采用角色局部单位，便于比较特写和全景。握点对上后再看手臂有无拉长、两只手是否重叠。必要时先走近，再伸手。
