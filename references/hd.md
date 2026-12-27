# 3.4 · 高清表演与歌词复核

先记下参考片里的人物占高、光源、视线与动作顺序。每句确定谁在做什么、对方何时回应、什么变化引出下一镜。按这首歌重做场景，复用角色和画笔。

## 看图鉴和建工程

使用已装好依赖的工作区 Python，在技能根目录运行。音频和输出放在技能目录外。

```powershell
python scripts/gallery.py ../mv-work/高清图鉴.html --style hd
python scripts/mv.py --audio ../mv-work/song.m4a --project ../mv-work/demo --style winter --lyrics ../mv-work/anchors.json --plan-only
```

图鉴是独立 HTML。切换演示、拖动时间或点“看接触点”，点卡片可保存透明素材。高清包包括 8 张视角、32 张表情、24 张单人整姿、13 张双人整姿、24 张配角与动物道具、20 张陈设。原画来自生成后精修的素材。按[名称索引](../assets/hd/catalog.json)选图，程序使用[锚点和动作时刻](../assets/hd/rigs.json)控制完整轮廓与局部动作。

新建默认高清，`--hd` 仍可显式指定。五套画风均支持 `--environment` 拉开人物与背景的距离。要用原版像素人物和 2.x 专用场面，加 `--legacy`。已存工程用 `--resume`，保留原网页与时间轴。用 `--restyle-from 原工程 --project 空目录 --style 目标画风` 保留切点和唱词，按新画风重排，手工动作和脚本需另迁。

<a id="lab"></a>
## 表演排练

用 `python scripts/gallery.py ../mv-work/自由排练.html --style studio` 导出独立排练页。加 `--direction ../mv-work/direction.json` 还能带入本曲自绘物件。切换主动方、动作、道具、表情、头部动作、配角、环境和机位。选街角可换橱窗。暂停后能在同一帧对照五种画风。捧住、捡起、举起、滑落可搭配对方挥手、伸手或看手机。保存分镜生成单句 `direction.json`，按[分镜指引](acting.md)合入本曲。画风由全片的 `--style` 指定。试演固定 2.6 秒，实际切点、表演时长和构图按本曲重新计算。

`python scripts/gallery.py ../mv-work/动态表演.html --style lab` 导出独立图鉴。按短片、表情、动作、道具、环境切换，支持选段、连播、变速和逐帧。要找原始整姿或下载透明图仍用 `--style hd`。可用 `node scripts/render.cjs --page ../mv-work/动态表演.html --out ../mv-work/试演.mp4` 导出无声短片，需先安装运行手册的导出依赖。

### 正面表情

把下面的图层放入 `hd.layers`。同一个头部轮廓内画眉眼、脸红、嘴型与眼泪。先转眼看向左边，再从忍泪过渡到含泪微笑。时间从图层入场算起，换机位保留 `origin`。

```json
{
  "sprite":"表情/女生-01-微笑", "keys":[[0,480,552,1.09]],
  "face":[[0,"失落"],[0.75,"忍泪",0.35],[1.58,"落泪"],[2.54,"含泪微笑",0.44]],
  "gaze":[[0,0],[0.38,-1],[1.56,-0.6]], "blinks":[0.27],
  "mouth":[[0,0],[0.42,0.28],[0.57,0]]
}
```

- 正面用男女主的 `01-微笑` 底图。全身动作 `stride sprint wave reach message handle exchange` 各用适配本姿势的五官区域。它们共用表情名和时间格式，`exchange` 的回应方单独填 `partner.face`。保留头型、发卡和发丝。其他整姿用 `changes`，同层不能与 `face` 混用。
- `face` 从 0 秒开始，每项为到达秒、名称和可选过渡秒，默认提前 0.23 秒开始过渡。可选平静、微笑、大笑、害羞、眨眼、惊讶、期待、疑惑、无语、赌气、生气、慌张、失落、忍泪、落泪、痛哭、含泪微笑、安心。
- `眨眼` 是单眼俏皮表情。`blinks` 是双眼闭合时刻的列表，空数组可关闭自然眨眼。`gaze` 和 `mouth` 都是时间与数值对，按秒递增。视线从 −1 到 1 表示画面左至右。开口幅度从 0 到 1，取它和表情本身开口程度的较大值。对话动作只模拟说话，精确口型要按实录手调。
- 分清眼泪出现的原因。`忍泪` 只在下眼睑积水，`落泪` 让一颗泪珠沿脸颊滑落，`含泪微笑` 闭眼后仅留眼角反光。需要明显哭泣才选 `痛哭`。单看闭眼前后三五帧，留意瞳孔残片、穿过睫毛的泪痕和过早出现的笑容。

### 道具、环境与切镜

- `motion:"object"` 独立画物件，`handle` 单人操作，`exchange` 双人交接。三者的 `prop` 共用[26 件道具和自绘模型](acting.md#props)。用 `keys` 排独立物件的行进曲线。自绘时调用 `HDProps(g, art, age, "mug")` 在原点绘制单件。
- 新编排用 `act:"catch"`、`"miss"` 区分接住和接空。手调图层用 `motion:"handle"` 加 `act`、`prop`、`role`、`duration` 和 `hit`。旧图鉴的专用 `motion:"catch"` 仅支持 plane、bubble 和被风吹走的 `gust:true`，仍可播放。
- `wave`、`reach`、`message` 复核意图后再设 `role` 和 `face`。手机消息可用 `reply:false` 表现没有回复，检查是否残留庆祝光点，气泡和图标不得挡眼。
- `stage.life` 选[环境活动](acting.md#weather)，空数组关闭这一层。天气 `stage.climate` 和光线 `stage.lighting` 按全曲秒过渡。手调时跨镜保持相同的 `start` 和 `changes`，同步更新 `stage.light`、`stage.weather` 和 `climate.end`。同场保留 `seed` 和 `side`，风向可正可负。
- 同一场地抛接时，`flight` 让两层共用同一个抛出点、接收点和切口。检查跨切口的两帧，道具应只出现一件，方向和图案保持连贯。改接触时间时按[编排表演](acting.md)重建这两段。相机用 `follow` 指定脸或物件，`followLayer` 按图层序号取景。
- `transition` 填在下一镜。前镜有旋转物件时可用 `fan` 从道具中心转开。由左向右飞行的物件可用 `fold` 沿物件高度展开纸折形切口。物件与手即将相遇时优先硬切，复看切点两侧，防止遮住落点或回放接住动作。

## 初稿需要看哪里

[分镜脚本](../scripts/hd.py)按歌词短语、字时和节奏初选动作。一个动作可跨几个镜头，同一句有两个明确动作时可拆分。无唱词时跟随音乐做图形或道具表演。未识别的歌词以转身占位并写入 `review.md`。读完每一行后执行下面的检查。

1. 核实动词、否定、代词和对象。比如“她把礼物递给我”要由女生先握住，不能只翻转左右。检查 `keyword`、`hd.layers`、`needsDirection`，处理完占位再清标记。歌词改字后同步更新道具和落点。
2. 比较两次副歌和相邻快切。已有完整动作可换景别、切到回应方或揭示后果。按实际重音决定切镜，避免重复播放同一段表演。抽象词不擅自补地点或恋爱情节。
3. 导出有难点的片段及两侧接点。原速看表演能否读懂，停在接触帧看手和受力，缩到手机大小检查脸、道具、光源和歌词层。逐项修复后再铺开全曲。

## 在镜头上排表演

保留 `web/timeline.json` 里每镜的起止、cue 和节奏等字段。下例适用于从全曲 8 秒起、演 2.8 秒的递信动作。女生在 9.25 秒把信交到另一只手上，旁边的小狗稍晚反应。

```json
{
  "action": "giveLetter",
  "focus": 0.5,
  "hd": {
    "origin": 8,
    "stage": {"style":"classic","place":"garden","light":"dusk","seed":73},
    "layers": [
      {"motion":"handoff","role":"girl","prop":"letter","keys":[[0,480,418,0.41]],"duration":2.8,"hit":1.25},
      {"sprite":"配角/06-柯基-歪头","changes":[[1.46,"配角/06-柯基-奔跑"]],
       "shadow":true,"keys":[[0,768,426,0.19],[1.46,768,426,0.19],[1.72,703,383,0.19,-6],[2.02,656,426,0.19]]}
    ]
  }
}
```

- **空间**　逻辑画布 960×540。按由远到近排列图层。每个 `keys` 关键帧依次是入场后秒、x、y、等比缩放和可省略的角度，时间严格递增。静态图的 `base` 通常落在可见脚底，可用 `anchor:[x,y]` 改支点。`changes` 按相对入场秒切换完整表情或整姿。保留头形，避免换脸拼接。用 `flip` 镜像前检查发卡和文字。
- **时间**　`origin` 是这组表演开始的全曲秒数，省略时为本镜起点。`at` 和 `until` 是相对 origin 的入退场秒。`duration` 控制整段动作，`hit` 是入场到接触之间的秒数，取值在 0 与 duration 之间。接物、击掌等动作分开调整准备与回收阶段，实际落点为 `origin + at + hit`。走跑使用连续步频。要播放原动作的一部分，改用 `offset` 和 `speed`，不能与 duration 混用。背景反馈用 `stage.accent`，单位为相对 origin 的秒。
- **跨镜**　例中若 9.0 秒切近景，下镜保留原 `origin: 8`、相同图层序号及动作时间。可用 `hd.camera: [480,294,1.18]` 设置取景中心与倍率。双人分屏切向回应者时用 `hd.subject: 1` 单独显示第二层，同时选对应背景。用 `transition: "cut"` 做卡点硬切，或在下一镜填 `"match"` 从上一镜的手机、信封、星星、手或焦点展开。歌词由同一个全曲时钟绘制。
- **选景**　`stage.style` 选 classic、coast、y2k、album、winter。可用的 `place` 包括 city、street、garden、shore、sky、room、window、split、desk、album、burst、music、cosmos、game、jewel。light 选 day、dusk、night，weather 可选 snow、rain、leaves、cloud。重返同一地点可沿用 seed，改机位和事件。手工构图时同步更新 `bg`、`size` 和 `focus`，便于复查。

### 连续动作

| `motion` | 表演与参数 |
|---|---|
| handle、exchange | 单人接、放、捡、持物等，以及双人递给、拒收。递出者为 role，回应方为 partner。hd.follow 可跟拍 prop、face 或 partner |
| object、wave、reach、catch | 物件独演、单人挥手、伸手和旧版接物 |
| handoff | 接近、接住、承重、松手。role 选 boy 或 girl 指定交出者，prop 可选 gift、letter、photo、ring |
| highFive、winter | 常服与冬装击掌。看两掌合拢和分开，检查脚底与头顶 |
| shoulder、lean、together | 背面抬手搭肩、已坐下时主动靠肩、从拥抱到坐下依偎 |
| message、selfie | 看手机和回复可指定 role，自拍包含举机和闪光 |
| stride、sprint、walk、dog | 单人走、跑可指定 role，另有双人牵手走和柯基奔跑。均带水平位移 |
| spin、star、letter、jewel | 转身起跳、星星回应、信封展开、开盒折光 |

走跑的 `cycle` 记录一步循环的秒数和前进距离。角色已经自行向前，`keys` 通常只设一个位置。在手调时间轴上再加一段水平平移，就可能让脚底滑过地面。短镜可只拍半步，换机位时沿用动作时间。复核时跟踪鞋底与路面同一处的相对位置，区分相机运动和脚底打滑。转身、起跳还要看哪只脚先着地、另一只脚何时收回。

只在当前歌词有依据时用。检查第一次接触、承重、松手的顺序。双方手腕跟同一个物件轨迹，容器按后沿、物件、前沿分层。已有动作不合适时在工程里新增，检查完整轮廓、受力、遮挡和转场前后的道具归属。

### 自定义画面

在 `web/custom.js` 中定义与 action 同名的函数，在舞台后、角色前绘制。将第二个函数名填入 `hd.front` 可画前景。两者都接收 `{g,shot,time,age,u,art,bands,beat,sprites,images,portrait}`。time 是全曲秒，age 是表演秒，u 是本镜进度。将本地图片登记到时间轴顶层 `art`，用 images 读取。完全自绘可省略 stage，使用 `hd.layers: []` 并在回调里画出完整场景。代码封面需要至少一个可见图层，纯自绘镜头另设封面时刻或自绘竖版。

```js
customActions.giveLetter = ({art, age, portrait}) => {
  if (!portrait) art.glow(672, 258, 64 + 9 * Math.sin(age * 4), '#ffe89585')
}
```

[场景画笔](../assets/hd/scenes.js)提供花、灯、礼物、树和栏杆等单件。[舞台](../assets/hd/world.js)负责分层景物、光照、频谱和天气。[播放器](../assets/hd/player.js)负责坐标、动作与封面。所有位置按绝对时间求值，避免依赖上一帧。图鉴中的整幅场面只用来试动作。

<a id="poses"></a>
### 让自绘动作也能复核

为新服装、特殊手势或独奏重画角色时，保留 `hd.layers` 的入场、走位和锚点。在 `web/custom.js` 注册 `customPoses`。这样换机位后同一段动作继续，导出时也能按动作名检查连帧。下面是一个目光转向高光的例子，合入一个正面特写的图层。

```json
{"sprite":"表情/女生-01-微笑","pose":"glance","keys":[[0,480,460,0.86]],"face":[[0,"平静"],[0.5,"惊讶",0.16]],"gaze":[[0,0],[0.36,0.8]]}
```

```js
customPoses.glance = ({g, art}, item, t, mark) => {
  const base = item.anchor || PixelHD.rigs.sprites[item.sprite].base
  HDFace.draw(g, art, item, t, true, base, mark)
  if (t > 0.38) art.sparkle(350, 125, 10 + 4 * Math.sin(t * 9), '#ffe789')
}
```

- `t` 从本层入场起算，外层已经做过镜头、走位、缩放与镜像。只配一个 `sprite`，不与 `motion`、`changes` 混用。自绘函数负责真正画出 `face`、`gaze`、`mouth` 等通道。示例的 `HDFace.draw` 用于匹配的正面表情原画，侧脸要按原画朝向和五官位置重新设计。
- 轮廓明显改变时设 `poseBounds:[左,上,右,下]`，与 `anchor` 同用原画坐标。手绘重点用 `mark("focus",x,y)` 标出。道具和场景可在主画布实际绘制位置调用 `params.measure("物件名",x,y,宽,高)`，供[取景图](performance.md#framing)使用。若在离屏画布绘制，先换算到主画布当前坐标。
- 持续握持的一层可加 `"grip":"leftPalm"` 或 `"grip":"rightPalm"`。在画手的局部变换里标 `mark("leftPalm",掌心X,掌心Y)`，在画道具的变换里独立标 `mark("handle",握柄X,握柄Y)`。两点都取自真实图形。伸手前、脱手后用其他层或独立动作，避免把正常分离报成脱手。
- 看 `performance.json` 的 `sequences[].pose` 和对应 `motion-*.jpg`。逐镜的 `gripFrames` 统计有效握点样本，`maxGripGap` 记录最大间距。缺标记或距离超过 960×540 画布的 3 个像素会提示复看。持续握持与一次性的 `contacts` 分开统计。支点对齐后还要看指尖、衣袖、受力和遮挡。

旧工程的 `--resume` 保留原播放器。要接入上述回调，先在新目录用新版重建，再迁入时间轴、素材和本曲脚本。只对照原画面可直接用旧工程取样。

## 紧凑逐字稿

`--lyrics` 接受下列 JSON。每句放显示文字和秒数数组。每个汉字、连续英文字母单词或连续数字占一个起点，最后一项是收音。空格与标点附在邻近单元内，内部仍按字符插值。特殊读法改用[音节格式](studio.md#syllables)。

```json
[
  ["抬头 看", [0.12, 0.35, 0.53, 0.92]],
  ["Say hello", [1.04, 1.38, 1.95]]
]
```

先把确认的歌词核对稿与录音段落对齐，保留重复句，译文不算第二次演唱。再从本地录音切出易混短词慢放，核对发音、尾音和气口。画面用字和听音判断分开记录，连读估时不冒充精确音素。改词后检查人物主语、动作、物件去向和片尾回收，重新验时间。紧凑稿在气口允许时稍提前显句，收音后短暂保留全色。

<a id="check"></a>
## 检查整片

```powershell
python scripts/mv.py --project ../mv-work/demo --resume --plan-only
python scripts/mv.py --project ../mv-work/demo --resume --out ../mv-work/demo/full.mp4
python scripts/check_lyrics.py --project ../mv-work/demo --text ../mv-work/核对稿.txt --video ../mv-work/demo/full.mp4
```

两个检查可分开运行。报告保存在工程根目录的 lyrics-check.json。核对稿为用户提供或核实的纯唱词，按演唱顺序排，去掉时间码和署名。比较会忽略大小写、空格、标点和换行。差异按片段列出，同一句可有多处，nearCue 只供定位。

视频检查读取从零开始的等长恒帧率横屏成片。以默认底部字幕区和工程的十六进制配色检查变色像素，每句最多取 120 帧。关注 review 标记的回退、变色不足和背景干扰。改过字幕位置、使用渐变或画面文字代替底部字幕时请直接看对应连帧。像素检查无法判断唱词对错或人声毫秒偏差，仍需对原声复听句头、连读、跨镜和尾字。

### 哪一个字变早了

```powershell
python scripts/check_lyrics.py --project ../mv-work/demo --video ../mv-work/demo/full.mp4 --glyphs --out ../mv-work/逐字复核.json
```

使用内置字幕和逐字时间时加 `--glyphs`。工具调用工作区的 Chrome 与 Puppeteer，在空白画布用内置绘字代码逐个点亮字符，取出笔画位置。从实际 MP4 读取这一句从出现到消失的每一帧，按工程底色与进度色核对。已完成的字也跟到句尾，能定位切镜时的进度重置。用与导出一致的字体环境。自绘工程选 `stage` 布局，常规工程选内置排版。临时核对稿可用 `--out` 指定新文件，省略则沿用项目的 `lyrics-check.json`。

报告把整行的 `wipe` 和单字的 `glyphs` 分开。按句序、字序和开始秒查提前着色、尾笔未完成、进度倒退、明显的时间偏移。倒退时 `dropAt` 标记回退幅度最大的帧所在的秒数，可以直接跳到附近回放。空格保留原索引，跳过像素计数。整行告警而各字正常时，回看闪光与字幕背景。字形过窄、时长不足一帧或使用自定义排版时直接看视频。字时取自工程，自动估时仍要对着人声确认。

### 连续帧和封面

- 成片同名 `.review/performance.json` 收录镜号、可见帧数、峰值占高、动作落点和可疑时间。位置单位为 960×540 画布像素，`target` 与 `at` 为全曲秒，`frame` 为从 0 开始的片内帧号。`contacts-*.jpg` 每行给出一个落点附近最多 5 个连续编码帧，按记录的 sheet、row 和 times 查找。镜头切换时按各帧的 centers 重新定位，缺失时沿用落点中心。片段边界不足两帧时向另一侧补。
- `motion-*.jpg` 从实际视频跟随角色取景。每行最多 8 个时刻，走跑优先覆盖一次完整循环，镜头短时只展示可见部分。表情长镜头每 3.6 秒分行。按 `sequences` 里的 sheet、row、frames、times 回看，遇到眨眼、落泪、折返等短动作再逐帧确认。首格可能还处于转场中。
- 手掌与盒边距离、击掌最小间距来自变换后的标记点，轮廓来自原画或动作范围。它们能发现时间倒退、裁切和支点分离，无法判断表情、遮挡、手指结构或画面美感。转场遮盖也可能挡住落点。结合 storyboard、高光、原速视频和放大连帧复核。特殊动作与自绘镜头另行抽查。
- 新版持物动作再看 `maxGripGap`、双人交接的 `support` 以及 `review`。核实交出者、双方共同承托、接收者的顺序。拒收时物件应留在原主手里。复看双手重叠、物体底部穿地、角色头顶与字幕区提示。接触前后几帧仍要手动看，特别是手背遮挡、细柄和两人手指之间的缝隙。
- 走跑和牵手看 `shots[].maxFootDrift`。剔除相机运动后，比较同一次支撑中鞋底标记与首次着地的距离。大于 2.5 个逻辑像素会提示。还需看片确认膝盖、脚尖、摆臂与重心是否自然。
- `reactions[].visibleFrames` 统计动作开始后 0.42 秒内的入画帧数。配角看完整轮廓，头部动作看眼睛附近的定位点。配角完全出画、点头等动作露出不足约 0.15 秒时检查机位和切点。即使通过也要核查发顶、衣袖、背景、歌词和转场遮挡。连续截图遇到主体切换时，会在同一段表演内向另一侧补帧。
- `--resume --cover` 按 `cover.at` 全曲秒取已排好的姿势，重构 1080×1440 竖图，沿用该镜的光色与人物，去掉歌词。可调整 `cover.title`、`cover.artist` 和时刻。放大检查表情、握持与发饰，再缩到手机大小看标题和核心意象。精绘封面仍需对照成片高光。
