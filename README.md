<div align="center">

# Pixel MV 2.7 · 像素歌词 MV

把一首歌交给 Codex，从识别歌词、设计分镜、驱动角色，到导出可继续精修的像素 MV。

[下载 ZIP](https://github.com/fzk888/pixel-mv/archive/refs/heads/main.zip)　·　[安装与使用](#quickstart)　·　[运行示例](#demo)　·　[分镜指南](references/direction.md)

<img src="docs/hd.gif" width="512" alt="高清双人互动演示，雪地击掌、拥抱、坐下和依偎">

*2.7 · 高清图鉴实录，无声 · [按歌编排动作和校对字幕](references/hd.md)*

<img src="docs/performance.gif" width="480" alt="经典角色在雨中点击屏幕、放下手机、发抖、捧手与收手，动作映在湿地上">

*2.6 · 五组动作与实时倒影 · 手排无声演示 · [分镜参数](references/performance.md)*

<img src="docs/winter.gif" width="536" alt="冬日晴空，雪站检票、滑雪、擦窗、热可可和游乐园烟花"><img src="docs/winter-cover.png" width="226" alt="下一站初雪，摩天轮前相拥的冬装双主角">

*冬日晴空 · 12 镜手排无声演示与 3:4 代码封面 · [使用方法](references/winter.md)*

<img src="docs/album.gif" width="536" alt="时光照相馆示例，合影翻页进入电影院，最后看见未来的照片"><img src="docs/album-cover.png" width="226" alt="晴天相簿，双人牵手和未来合影的代码封面">

*时光照相馆 · 手排九镜无声演示与 3:4 代码封面 · [使用方法](references/album.md)*

<img src="docs/y2k.gif" width="536" alt="Y2K 城市镜头示例，镭射唱片、滑板、节奏游戏和递耳机"><img src="docs/y2k-cover.png" width="226" alt="共享耳机双人近景，代码绘制的竖版封面">

*Y2K 都市 · 手排无声演示与 3:4 代码封面 · [使用方法](references/y2k.md)*

<img src="docs/coast.gif" width="536" alt="海风版连续镜头，海边道口、花店递花、相纸、海堤奔跑和灯塔"><img src="docs/coast-cover.png" width="226" alt="用同一组夏装角色重新构图的竖版封面">

*《标准外》海风版 · 精修分镜无声节选与 3:4 代码封面 · [海风包使用方法](references/art-direction.md)*

</div>

## 2.7 · 让两个人在一个镜头里接着演

可以直接说 **“用 $pixel-mv 做这首歌，沿用高清男女主。先核对歌词，再按每句设计场景和互动。检查手和道具接触、跨镜变红和手机封面。”**

- [高清图鉴](references/hd.md)有 121 件透明素材，包含角色视角、表情、单人和双人整姿、配角、动物、拟人道具和场景单件。五种画风可预览，六组连续动作可单独调用。
- `--hd` 把高清工具放入新工程。Codex 按歌词编排镜头、指定关键帧，让动作跨镜继续。只传参数会保留原画风的自动初稿。图鉴用来选素材，每首歌另做构图。
- 支持手标中文逐字、英文逐词时间。[核对工具](references/hd.md#check)可以比对纯文字唱词，也能从导出的 MP4 查找进度回退和漏变色。唱词和演唱时刻仍需听校。
- 已发布的歌曲可按本机授权回收独立工程。技能更新不会删除已有作品，授权文件不随仓库分发。

## 2.6 · 让动作跟上歌词

[环境取景与镜内表演](references/performance.md)　·　[动作图鉴](references/studio.md#cast)　·　[版本对照](references/performance.md#本地对照)

- 经典包加入放下手机、点击屏幕、受冷发抖、捧手取暖和伸手落空。可用 `--environment` 拉开取景，按镜头设置人物比例、移动前景和实时倒影。
- 五套画风都能在同一镜头里给动作添加定时反馈。减少无关的车票和站台，具体地点和玩法按歌设计。
- 新工程默认在 1080p 主画布合成，旧工程继续用原有网页。用 `compare.py` 并排看片、半速循环、查看占高线和封面缩略图。

可以这样说，**用 $pixel-mv 做这首歌，让环境多占一些画面。给关键动作留出反应时间，在歌词重音上做镜内变化。**

## 2.5 新增冬日晴空和冬装动作图鉴

40 种冬日场景可按歌选用。角色的围巾、外套和帽子跟随完整姿势，捧杯和踩滑雪板使用相对人物位置。可在离线图鉴里查看 28 组冬装动作，或从全曲分镜挑出需要重画的镜头。详见[冬日晴空制作手册](references/winter.md)。

| 你可以这样说 | 会用到的能力 |
| --- | --- |
| 用 $pixel-mv 做一版冬日晴空，开头在雪站相遇，副歌切到游乐园 | `--style winter --mode mixed`，按歌词安排互动和转场，另选雪站或摩天轮封面 |
| 用 $pixel-mv 把这首歌做成一本会动的相册，拍下现在，翻到未来 | `--style album --mode mixed`，56 种可选场景，快门、翻页和舞台大字按歌词编排 |
| 用 $pixel-mv 做一支千禧年都市 MV，低音落下换场，歌词里的英文变成大字 | `--style y2k --mode beat`，24 种可选场面，16 段频谱驱动音响、灯条和城市窗灯 |
| 让最后一拍接回第一帧 | 加 `--loop`，用唱片或圆形遮罩做视觉回环，保留原音起止 |
| 用 $pixel-mv 做这首歌，像《标准外》海风版，低饱和、多画面卡点 | `--style coast --mode beat`，16 幅小镇场景、12 组夏装动作、35 种场面和道具动画 |
| 人物还是这两位，卡点和歌词时间保留，另做一版海风夏装 | `--restyle-from` 从已有工程重排画面，输出到新目录 |
| 从这版 MV 做一张抖音竖屏封面 | 允许生图时参考角色和分镜[单独精绘](references/art-direction.md#portrait)。指定代码时用 `--resume --cover` 输出 1080×1440 PNG |

五套画风都能配合叙事、卡点或混合剪辑。Y2K 复用夏装角色，代码换色并绘制全新的城市场景与道具。CLI 默认经典包，Codex 按歌曲选美术。海风包的底板与夏装角色原画来自图像生成，Canvas 控制表演、道具、运镜和字幕。仓库仅附视觉示例，不含原曲。海风动图取自手工编排的 35 镜工程，自动初稿会随歌曲而变化。

## 装好以后能做什么？

附上一首歌，输入 **“用 $pixel-mv 做完全曲”**。Codex 可以从音轨起步，在本地建立独立工程，先做一段样片，再精修全曲。已有逐字稿或 LRC 也可以一起提供。

<img src="docs/studio.gif" width="480" alt="2.0 测试工程，按时间轴从拍照切到窗前和雪村极光，底部字幕逐字变色">

*2.0 脚本实跑 · 中文测试旁白与 LRC · 自动分镜片段，动图无声。《枫》和海风版均经过多轮手工精修。*

用 `python scripts/gallery.py cast.html` 生成[双主角动作图鉴](references/studio.md#cast)。双击生成的 HTML 就能离线看动作、选帧和导出透明 PNG。

| 环节 | 2.7 支持的功能 |
| --- | --- |
| 听歌 | 读取本地音轨，估算首音、节拍与能量，使用本地 Whisper 转写，支持 LRC 和逐字 JSON |
| 分镜 | 初选机位和动作，区分重复句，覆盖前奏、间奏和尾奏，输出可编辑的分镜表 |
| 经典美术 | 41 张场景底图、13 组三帧动作，另有角色表情、独立道具和前景层，共 83 个 WebP 文件 |
| 经典双主角 | 48 组整姿原画共 144 帧，另有 5 组代码动作，支持镜像与按镜头时长播放 |
| 经典动画 | 40 种动作与场景程序，包括递票、打雪仗、极光、地图跳台、电影放映、水滴波纹、来电、电量、地图落针、删除照片和数字翻牌。支持硬切和 11 种动态转场 |
| 字幕 | 全曲共用逐字进度，支持经典字条、海风、照相馆、冬日和 Y2K 描边字幕。可导入[中英文音节时间](references/studio.md#syllables)，标明插值的句子 |
| 导出与复看 | 导出片段或完整 1080p MP4，检查音轨起点、连帧、高光与低运动镜头。符合条件的 AAC 原轨直接复制并比对解码哈希，转码时抽查开头、中间与结尾的声音偏移，每镜提取代表帧 |

**想达到《枫》的完成度，关键在样片之后。** 自动分镜用关键词和拍点给出第一版，识别可能漏唱词或认错同音字，内置场景以人物互动、城市四季和海滨为主。Skill 会指导 Codex 按新歌重写薄弱段、补动作、检查两遍副歌和转场。没有一键保证相同水准的评分机制。

## 选哪种剪辑节奏？

| 想看的效果 | 可以直接这样说 | 新工程参数 |
| --- | --- | --- |
| 按歌词和曲段自动判断 | 用 $pixel-mv 做这首歌 | 默认 auto |
| 像《枫》一样留足人物互动时间 | 用叙事模式，给牵手和转身留时间 | `--mode narrative` |
| 像《10000 小时》一样密集切镜 | 多用不同的像素画面直接卡点，一句可以切好几镜 | `--mode beat` |
| 让不同段落有快慢变化 | 用混合模式，轻声处留白，密集段按拍切 | `--mode mixed` |

卡点模式会把一句里的数字、物件和动作拆开安排。例如数字翻牌后切到地图落针，再切到照片掉进回收站，底部歌词进度不中断。换一首歌会重新计算切点。混合模式根据局部能量、重复句和字词密度判断，指定主副歌范围时还需按实际段落复核。

在 `review.md` 看每镜对应的词和动作，在 `rhythm.json` 看切镜密度、偏离网格的位置和靠近音频峰值的次数。成片检查还会标记硬切前后变化太小的镜头。[查看卡点设计与复核方法](references/direction.md#beat) · [手动校准 BPM 和首拍](references/studio.md)

## 一句歌词，怎么拍成几个镜头？

<img src="docs/maple.gif" width="768" alt="《枫》经典画风，雨中牵手、手绘地图、窗边和烛光广场，字幕逐字变红">

在《枫》的这段副歌里，镜头先推近雨中牵手的两个人，再切到俯视地图。回到房间，女孩捧起烛光，身后亮起一整座广场。镜头换了几次，底部歌词仍沿着同一句往前唱。

| 摩天轮里的票根 | 雪山下的极光 | 放映厅里的回忆 |
| :---: | :---: | :---: |
| ![女孩在摩天轮座舱里捧着票根](docs/cabin.png) | ![两人并肩看极光掠过雪山](docs/aurora.png) | ![放映机投出两人曾经相遇的河岸](docs/cinema.png) |
| 用手里的小物件讲故事 | 拉开景别，让风景接住情绪 | 让银幕里的人慢慢淡去 |

Pixel MV 是一套中文 **Codex Skill**。它会根据歌曲和你的要求编排镜头，先打磨一段代表性样片，再把同样的画面标准用到全曲。可以全程用代码绘制，也可以把独立制作的场景、角色精灵和道具交给 Canvas 分层驱动。

<a id="quickstart"></a>
## 安装与使用

**用 Git 安装**　打开 PowerShell 或 macOS、Linux 终端，执行下面的命令。安装位置采用 [Codex 的个人技能目录](https://learn.chatgpt.com/docs/build-skills)。

```sh
git clone https://github.com/fzk888/pixel-mv.git "$HOME/.agents/skills/pixel-mv"
```

**用 ZIP 安装**　[下载并解压](https://github.com/fzk888/pixel-mv/archive/refs/heads/main.zip)，把包含 `SKILL.md` 的 `pixel-mv-main` 文件夹改名为 `pixel-mv`，放到个人技能目录。解压后确认文件位于以下位置。

- Windows　`%USERPROFILE%\.agents\skills\pixel-mv\SKILL.md`
- macOS / Linux　`~/.agents/skills/pixel-mv/SKILL.md`

**从旧版本升级**　通过 Git 安装的用户可在原技能目录运行 `git pull --ff-only`。ZIP 用户先保留自己改过的文件，再替换技能目录。重新打开 Codex，项目和素材请放在技能目录之外。

在制作项目里打开 Codex，输入 `$pixel-mv`。如果列表暂时没有显示，重启 Codex。附上音频，有歌词时间轴、参考视频或喜欢的样片也可以一起发。

### 第一条指令可以这样写

> 用 $pixel-mv 把这首歌做成 1080p 像素风 MV。歌词唱到什么，画面就演什么。先打磨最精彩的 17 秒副歌，再按这个标准做完全曲。第二遍副歌换机位、换动作，让画面继续往前走。歌词跟着人声逐字变红。

只想试试效果，可以把范围写成“只做 15 秒样片”。已有工程时，直接给出要修改的时间段和反馈。

> 用 $pixel-mv 精修 01:10–01:25。把连续走路的镜头改成一次递票、一次迟疑和一次回头。先导出带前后接点的短片，检查手部动作和字幕进度。

### 直接用命令行生成初稿

推荐 Python 3.12、Node.js 22.12+、npm、FFmpeg、ffprobe、Chrome 或 Chromium 和中文字体。以下是 PowerShell 示例，先把歌曲放到当前目录。依赖安装在独立工作区。第一次下载依赖和识别模型需要网络，后续识别和渲染在本地运行。

```powershell
$skill = "$HOME/.agents/skills/pixel-mv"
python "$skill/scripts/setup.py" ./studio
& ./studio/.venv/Scripts/python.exe "$skill/scripts/mv.py" --project ./studio/song --audio "./song.flac" --title "歌名" --language zh
```

macOS / Linux 在终端运行以下命令。

```sh
skill="$HOME/.agents/skills/pixel-mv"
python3 "$skill/scripts/setup.py" ./studio
./studio/.venv/bin/python "$skill/scripts/mv.py" --project ./studio/song --audio "./song.flac" --title "歌名" --language zh
```

打开 `studio/song/draft.mp4` 看初稿，查看 `review.md` 找到疑似漏词或重复构图，编辑 `web/timeline.json` 与 `web/custom.js` 后用 `--resume --out 新文件.mp4` 重渲染。首次只想排分镜可加 `--plan-only`。更多参数、离线模型、指定片段和新增动作见 [运行手册](references/studio.md)。

<a id="demo"></a>
## 跑一遍仓库里的 4 秒示例

<img src="docs/example.gif" width="480" alt="信封打开，星星升起并衔接到夜空中的同一位置，一列火车穿过画面，字幕继续变色">

下载后双击 `assets/example.html`，用浏览器就能看无声循环。打开 [示例源码](assets/example.html) 可以修改信封、星星和列车的动作；[Canvas 工具](assets/pixel-mv.js) 负责按时间绘制镜头、转场和逐字字幕。

这段入门示例完全由代码绘制。主流程另有《枫》工程的 AI 辅助像素美术与分帧精灵，配合 Canvas 代码控制表演。仓库不附带歌曲录音、完整歌词或识别模型。

<details>
<summary><strong>把示例导出为 1080p MP4</strong></summary>

准备 Node.js 22.12 或更高版本、Chrome 或 Chromium，以及能在终端调用的 FFmpeg。以下命令从个人安装目录复制示例到独立的工作文件夹，适用于 PowerShell 和常见的 macOS / Linux 终端。

```sh
mkdir pixel-mv-demo
cd pixel-mv-demo
cp "$HOME/.agents/skills/pixel-mv/assets/example.html" .
cp "$HOME/.agents/skills/pixel-mv/assets/pixel-mv.js" .
npm init -y
npm install puppeteer-core@26.3.0
node "$HOME/.agents/skills/pixel-mv/scripts/render.cjs" --page example.html --out demo.mp4
```

导出后打开 `demo.mp4`。默认画幅 1920 × 1080，30 fps，共 120 帧。找不到浏览器时，在最后一条命令末尾加上 `--chrome "浏览器可执行文件的完整路径"`。再次导出请换一个文件名。

装有 Python 3 和 ffprobe 时，还可以生成转场连帧图，查看星星变成列车夜空的过程。部分系统需将 `python` 换成 `python3`。

```sh
python "$HOME/.agents/skills/pixel-mv/scripts/review.py" demo.mp4 review --start 1.6 --end 2.8 --step 0.1 --decode
```

</details>

## 继续做自己的 MV

| 想做什么 | 从这里开始 |
| --- | --- |
| 从一首歌开始，或者接着已有样片做全曲 | [制作流程与交付标准](SKILL.md) |
| 让重复副歌有新画面，设计人物互动和道具转场 | [画面与分镜](references/direction.md) |
| 接入歌曲、对齐歌词、单独导出某段、检查首尾和接点 | [制作与验收](references/production.md) |
| 调整尺寸、帧率，生成全片总览与接点连帧 | [导出脚本](scripts/render.cjs) · [检查脚本](scripts/review.py) |

逐字变色需要每个字的起止时间。直接调用底层组件时，只有整句时间会显示整行。命令行会补充估时，仍需听校拖音、连读和每次副歌的第一句。
