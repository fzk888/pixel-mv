# 3.0 · 高清表演与歌词复核

先记下参考片里的人物占高、光源、视线与动作顺序。每句确定谁在做什么、对方何时回应、什么变化引出下一镜。按这首歌重做场景，复用角色和画笔。

## 看图鉴和建工程

使用已装好依赖的工作区 Python，在技能根目录运行。音频和输出放在技能目录外。

```powershell
python scripts/gallery.py ../mv-work/高清图鉴.html --style hd
python scripts/mv.py --audio ../mv-work/song.m4a --project ../mv-work/demo --style winter --lyrics ../mv-work/anchors.json --plan-only
```

图鉴是独立 HTML。切换演示、拖动时间或点“看接触点”，点卡片可保存透明素材。高清包包括 8 张视角、32 张表情、24 张单人整姿、13 张双人整姿、24 张配角与动物道具、20 张陈设。原画来自生成后精修的素材。按[名称索引](../assets/hd/catalog.json)选图，程序使用[锚点和动作时刻](../assets/hd/rigs.json)控制完整轮廓与局部动作。

新建默认高清，`--hd` 仍可显式指定。五套画风均支持 `--environment` 拉开人物与背景的距离。要用原版像素人物和 2.x 专用场面，加 `--legacy`。已存工程用 `--resume`，保留原网页与时间轴。用 `--restyle-from 原工程 --project 空目录 --style 目标画风` 保留切点和唱词，按新画风重排，手工动作和脚本需另迁。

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
- **时间**　`origin` 是这组表演开始的全曲秒数，省略时为本镜起点。`at` 和 `until` 是相对 origin 的入退场秒。`duration` 控制整段动作，`hit` 是入场到接触之间的秒数，取值在 0 与 duration 之间。程序分开调整准备与回收阶段，实际落点为 `origin + at + hit`。要播放原动作的一部分，改用 `offset` 和 `speed`，不能与 duration 混用。背景反馈用 `stage.accent`，单位为相对 origin 的秒。
- **跨镜**　例中若 9.0 秒切近景，下镜保留原 `origin: 8`、相同图层序号及动作时间。可用 `hd.camera: [480,294,1.18]` 设置取景中心与倍率。双人分屏切向回应者时用 `hd.subject: 1` 单独显示第二层，同时选对应背景。用 `transition: "cut"` 做卡点硬切，或在下一镜填 `"match"` 从上一镜的手机、信封、星星、手或焦点展开。歌词由同一个全曲时钟绘制。
- **选景**　`stage.style` 选 classic、coast、y2k、album、winter。可用的 `place` 包括 city、street、garden、shore、sky、room、window、split、desk、album、burst、music、cosmos、game、jewel。light 选 day、dusk、night，weather 可选 snow、rain、leaves、cloud。重返同一地点可沿用 seed，改机位和事件。手工构图时同步更新 `bg`、`size` 和 `focus`，便于复查。

### 连续动作

| `motion` | 表演与参数 |
|---|---|
| handoff | 接近、接住、承重、松手。role 选 boy 或 girl 指定交出者，prop 可选 gift、letter、photo、ring |
| highFive、winter | 常服与冬装击掌。看两掌合拢和分开，检查脚底与头顶 |
| shoulder、together | 背面搭肩靠近，或拥抱后坐下依偎 |
| message、selfie | 看手机和回复可指定 role，自拍包含举机和闪光 |
| stride、sprint、walk、dog | 单人走、跑可指定 role，另有双人牵手走和柯基奔跑。均带水平位移 |
| spin、star、letter、jewel | 转身起跳、星星回应、信封展开、开盒折光 |

只在当前歌词有依据时用。检查第一次接触、承重、松手的顺序。双方手腕跟同一个物件轨迹，容器按后沿、物件、前沿分层。已有动作不合适时在工程里新增，检查完整轮廓、受力、遮挡和转场前后的道具归属。

### 自定义画面

在 `web/custom.js` 中定义与 action 同名的函数，在舞台后、角色前绘制。将第二个函数名填入 `hd.front` 可画前景。两者都接收 `{g,shot,time,age,u,art,bands,beat,sprites,images,portrait}`。time 是全曲秒，age 是表演秒，u 是本镜进度。将本地图片登记到时间轴顶层 `art`，用 images 读取。完全自绘可省略 stage，使用 `hd.layers: []` 并在回调里画出完整场景。代码封面需要至少一个可见图层，纯自绘镜头另设封面时刻或自绘竖版。

```js
customActions.giveLetter = ({art, age, portrait}) => {
  if (!portrait) art.glow(672, 258, 64 + 9 * Math.sin(age * 4), '#ffe89585')
}
```

[场景画笔](../assets/hd/scenes.js)提供花、灯、礼物、树和栏杆等单件。[舞台](../assets/hd/world.js)负责分层景物、光照、频谱和天气。[播放器](../assets/hd/player.js)负责坐标、动作与封面。所有位置按绝对时间求值，避免依赖上一帧。图鉴中的整幅场面只用来试动作。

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

### 连续帧和封面

- 成片同名 `.review/performance.json` 收录镜号、可见帧数、峰值占高、动作落点和可疑时间。位置单位为 960×540 画布像素，`target` 与 `at` 为全曲秒，`frame` 为从 0 开始的片内帧号。`contacts-*.jpg` 每行给出一个落点附近最多 5 个连续编码帧，按记录的 sheet、row 和 times 查找。镜头切换时按各帧的 centers 重新定位，缺失时沿用落点中心。片段边界不足两帧时向另一侧补。
- 手掌与盒边距离、击掌最小间距来自变换后的标记点，轮廓来自原画或动作范围。它们能发现时间倒退、裁切和支点分离，无法判断表情、遮挡、手指结构或画面美感。转场遮盖也可能挡住落点。结合 storyboard、高光、原速视频和放大连帧复核。特殊动作与自绘镜头另行抽查。
- `--resume --cover` 按 `cover.at` 全曲秒取已排好的姿势，重构 1080×1440 竖图，沿用该镜的光色与人物，去掉歌词。可调整 `cover.title`、`cover.artist` 和时刻。放大检查表情、握持与发饰，再缩到手机大小看标题和核心意象。精绘封面仍需对照成片高光。
