<div align="center">

# Pixel MV 3.8 · 像素歌词 MV

听见一句歌词，先想象它该怎么演。缺少的角色、表情、动作和道具按歌补画，换镜时把刚才的动作接下去。

[安装与升级](#quickstart)　·　[全部 Skills](../../README.md)　·　[复现演示](#demo)　·　[高清编排手册](../../skills/pixel-mv/references/hd.md)

<img src="hd3.gif" width="512" alt="小小心动六镜无声演示，递礼物、拆信、害羞、发消息、朋友击掌和月下搭肩"> <img src="hd3-cover.png" width="216" alt="同一动作落点重新构图的三比四封面">

*《小小心动》 · 13.6 秒无声示例与代码封面 · [查看时间稿](../../skills/pixel-mv/examples/hd-demo.json)*

</div>

把本地音频交给 Codex，输入 **“用 $pixel-mv 做这首歌。歌词唱到什么，画面就演什么，副歌多切画面，逐字变红。你自己选开头、复看并修改，最后给我成片、封面和文案。”** 有参考片、LRC、逐字稿或定稿人物时一起提供。

## 3.8 · 前两秒看懂了什么，下一拍还想看什么

同一份礼物，先让观众看见两只手慢慢靠近，还是切到特写时已经接住？新歌制作时，Codex 会实际导出两个开场，保持原声、字时与后段一致，先静音小屏看，再带声原速看。比较动作和回应后，只把入选版做完全片。短于 8 秒的片段看到片尾。继续旧工程或局部改片仍按约定范围。

| 环节 | 实际怎么用 |
| --- | --- |
| [两版开场](../../skills/pixel-mv/references/opening.md) | 高清和自绘都用 `opening.py` 保存工程与实片。逐帧核对允许改动的范围，后段按镜抽查。回看 0–2、1–3、3–5、5–8 秒 |
| [选版与返修](../../skills/pixel-mv/references/acceptance.md) | 记下第一次能看清的时刻和选择理由。两版都不理想就重排。恢复到新目录，正式导出时检查开场和后段样本有无变化 |
| [发布预览](../../skills/pixel-mv/references/art-direction.md#post) | `compare.py --post` 合看成片、3:4 封面与短文案。小图能读到情绪，答案留在片里 |
| [发布后复盘](../../skills/pixel-mv/references/acceptance.md#feedback) | `feedback.py` 读取本地 CSV，对照第 1 到第 2 秒的留存降幅，分别看后续留存、分享、评论和封面点击。没有数据的项目保留为未验证 |

工具不会自动发布作品。开头是否更能留住观众，仍需由发布后的可比数据检验。复盘默认只显示汇总，用 `--out` 可另存报告。

**[空间管理与清理](../../skills/pixel-mv/references/cleanup.md)**　一次性验证用独立临时目录，命令结束即清理。制作时按阶段清理试片和复盘副本，保留交付与必要素材。整套工程的发布后回收按本机授权执行，默认不清空系统回收站。

## 同一句再唱，画面多说了什么

可以直接说，**“第一次听像句玩笑，第二次才看出他在紧张。让队友也有反应，别在封面上提前说破。做完把两次唱到这里的画面排在一起看。”**

| 想解决的问题 | 怎么做 |
| --- | --- |
| [心情怎么画](../../skills/pixel-mv/references/direction.md#emotion) | 把一句抽象的感受换成看得见的选择。可以用说完后的小动作、别人迟来的回应，或留在环境中的痕迹 |
| [重唱有没有新意](../../skills/pixel-mv/references/performance.md#phrase) | `review.md` 提示反复唱到的歌名或整句。用 `compare.py --phrase` 从 MP4 取出每次唱前、词中、唱后的画面。在回放页勾选「连看本句和下句」，看完整的动作和回应 |
| [分屏时谁拿着谁的道具](../../skills/pixel-mv/references/stage.md) | 新建的逐镜自绘工程按角色和左右手区分同名道具的握点。分段验片时排除紧邻区间外的动作 |
| [观众看完能聊什么](../../skills/pixel-mv/references/acceptance.md) | 缩到小屏，先不看配文，检查关键结果能否看清。要引发讨论时，从画面里选一件小事放进[发布文案](../../skills/pixel-mv/references/art-direction.md#portrait)，给观众留出讲自己经历的空间 |

## 让画面跟着歌变

可以直接说，**“主角小一点，环境有生活细节。每句都要演出来，关键动作让对方有反应。缺道具就新画，别让角色一直走路。检查完给我最终版。”**

| 制作环节 | 怎么做 |
| --- | --- |
| [构图与素材](../../skills/pixel-mv/references/creation.md) | 先按歌词做八项美术设计。`review.md` 汇总角色、表情、道具、环境和镜头，列出试镜占位、待设计镜头与重复演法 |
| [连续表演](../../skills/pixel-mv/references/acting.md) | 同一个动作换机位接着演。自动取景照顾配角回应，手排特写可能挡住回应时标出时间 |
| [动态道具](../../skills/pixel-mv/references/creation.md#parts) | 新画部件可以各自活动。羽扇展开、指南针回摆、收音机调谐是三种可选示例。用 [道具提取工具](../../skills/pixel-mv/scripts/prop_library.py) 单独取模型，下一首重新设计场景 |
| [交付前检查](../../skills/pixel-mv/references/creation.md#final) | `--final` 在正式导出前拦下显式占位。装有 OpenCV 时从实际 MP4 里找局部动作较少的连续三镜，提供去字幕区域的连帧对照 |

动作和物件根据本次录音决定。自动初稿需要 Codex 逐句编排，脚本无法判定审美或留存效果。已有工程用 `--resume` 继续。动态道具支持 3.6 起新建的高清或逐镜自绘工程。

## 开场承接和重音字幕

**“先让人看懂前两秒发生了什么，五秒后接着演。快句稳稳跟唱，只有重要的词轻轻抬起。先自己检查，给我最终版。”**

| 看什么 | 怎么做 |
| --- | --- |
| [前五秒与下一拍](../../skills/pixel-mv/references/direction.md#opening) | 从零点取景，`opening.jpg` 看首帧到两秒，`follow-through.jpg` 看人物回应、五秒结果和后续承接。短片按实际长度取样 |
| [词组与动效](../../skills/pixel-mv/references/hd.md#phrases) | 新建高清和逐镜自绘工程都可给指定词组留空、依次轻抬、一起落回。句尾有余量时再淡出。快句默认保持水平 |
| [逐字验片](../../skills/pixel-mv/references/hd.md#check) | `--glyphs` 跟随动态字形到实际 MP4 逐帧看变色，定位提前、漏尾和切镜回白。旧片仍支持固定字形复核 |
| [制作与验收](../../skills/pixel-mv/references/acceptance.md) | 从开场到尾奏逐项核对人物、视线、握点、走位、音画和交付。交付前做[小屏实播](../../skills/pixel-mv/references/production.md#playback)并核对文件。用成片的角色、动作与光色[重排竖版封面](../../skills/pixel-mv/references/art-direction.md#portrait) |

重音字幕支持 3.5 起新建的高清和逐镜自绘工程。取景图与字幕报告帮助定位问题，实际节奏要结合原声复看。

## 连续表演与动作复核

试着这样说，**“这一句有四个重音，让角色每一拍都往前一步，旁边的人慢半拍才注意到。切近时继续手上的动作。做完把最容易看出停顿的地方找给我。”**

| 制作时 | 导出后 |
| --- | --- |
| [逐拍推进、短步靠近与接物](../../skills/pixel-mv/references/stage.md) · 保留脸型，手势、脚步和配角独立计时 | 先列出应该握住或踩稳的时段，核对漏登记和接触错位，连看接住与放手前后的实片 |
| [按需从原图库取配角与道具](../../skills/pixel-mv/assets/hd/catalog.json) · 按可见轮廓定位，支持镜像、旋转与接触标记 | [复看镜内动作](../../skills/pixel-mv/references/performance.md#local-motion) · 单版看片或新旧并排，避开切镜和字幕，减去主要镜头运动 |
| [按字标注歌词](../../skills/pixel-mv/references/hd.md#check) · 保持同一时间轴，换机位时继续变色 | 取景时提示手脚碰到字幕的风险，用 `--glyphs` 在实片里找提前变色、切镜回退或尾笔没完成的字 |

逐拍动作和按需取图用于 3.4 起新建的逐镜自绘工程。已有工程可以直接用独立的成片复核工具。镜内动态分析可选装 OpenCV。脚本只提示复看位置，表情、节奏和刻意保留的停顿要结合原声判断。

## 保留这两张脸，换一整套表演

可以直接告诉 Codex，**“用 $pixel-mv 的逐镜自绘模式，沿用高清男女主。按这首歌新画衣服和场景，第二遍副歌接着往前演，做到尾奏。”**

<img src="stage.gif" alt="原角色传递同一颗星星，接稳后松手，先后转向身后" width="512">

[逐镜自绘手册](../../skills/pixel-mv/references/stage.md)　·　[查看试镜代码](../../skills/pixel-mv/assets/stage/story.js)

图中是原版试镜。当前的 `--stage` 在新工程里生成带歌词时间轴的双人试镜，接物的一方先迈步靠近，再跟着递出者的动作回应。可以单独换表情、转到侧面或背面，让两人接住同一件会旋转的道具，按景深移动背景，把遮住画面的前景接到下一镜。成片导出时同时记录原图编号、握点距离和鞋底位置。

整首的场景和动作由 Codex 结合歌词继续编写。已有工程仍用 `--resume`，使用现成分镜和五套画风时沿用原流程。

## 自由排练

在 `skills/pixel-mv/` 或已安装的 Skill 目录运行 `python scripts/gallery.py 自由排练.html --style studio`，双击打开。选一件道具，试试换掉递出者、让对方拒收，再把镜头切到对方的脸。可以拖动时间、慢放，或保存分镜给新歌用。切换到短片、表情、动作、道具、环境页可以查看独立试演。

只有一首音频也能开始。Codex 负责按词选景、编排和复看。需要自己调细节时，参阅[分镜文件与自绘道具](../../skills/pixel-mv/references/acting.md)和[高清时间轴](../../skills/pixel-mv/references/hd.md#lab)。已有自绘道具可以在上面的命令末尾加 `--direction 分镜.json`，把物件带进离线排练。

画好新物件后，运行 `python scripts/check_props.py --direction 分镜.json --out 工作区/握点检查`。每件物品生成一张[动作对照图](../../skills/pixel-mv/references/acting.md#先检查一件新道具)，左右两组分别由男生、女生发起。查看递出、拒收和接稳后，物件还在谁手里。

## 导出前先看景别

用 `--resume --framing` 从片头取景，先打开 `opening.jpg` 看[首帧到两秒](../../skills/pixel-mv/references/direction.md#opening)。再看每镜的前段、中间和最后一帧。横看动作，竖看景别变化。下图中，礼物从双人镜头里的约 5% 画宽变到手部特写的 25%。下一句拉到岸边，猫起跳时仍能看见人物手里的信。

<img src="framing.jpg" width="800" alt="同一次递送从双人近景切到礼物特写，再切到岸边读信和猫起跳的全景。每行是同一镜的三个时刻">

[复现这组分镜](#demo) · [对照两版相同时间的画面](../../skills/pixel-mv/references/performance.md#framing) · [让自绘人物也能检查握点](../../skills/pixel-mv/references/hd.md#poses)

| 你想做的事 | 怎么做 |
| --- | --- |
| 一首新歌，一套新画面 | 默认用高清角色。五种画风共用角色和画笔，按本次歌词选景、光线与道具。按需重绘，原版像素人物与专用场面可加 `--legacy` |
| 同一句切几镜 | 把切点与表演起点分开。换机位后人物继续伸手、接住、松开，画面可以从手机、信封或星星展开 |
| 多人参与，反应有先后 | 121 件透明素材、22 种动作图层。两位主角能同时做不同的事，12 种配角可以分别指定反应时间 |
| 让眼神先动 | 18 种表情可用于正面和指定全身动作。双方可以分别在指定词上点头、摇头、抬头、低头或移开视线 |
| 让物件带动表演 | 26 件代码道具、9 种持物与互动动作。新道具能自绘、取简称、定握法。抛出和接住可以跨镜共用一条轨迹 |
| 让环境跟着唱词动 | 日出、入夜、落雨、放晴都能跨镜延续。街角可换六种店面或住宅，按地点搭配车流、玻璃雨痕、积水和鸟群 |
| 查看哪些镜头要重做 | 逐帧检查脚底滑移、握点分离、道具归属和配角回应是否入画。关键互动附近提取 5 张连续局部帧 |
| 保持原音和逐字进度 | 支持 LRC、中英混唱和手标时间。按全曲时间绘制字幕，复查实际 MP4 的变色进度。原音能直接复制时校验解码内容，转码时抽查首中尾 |
| 生成同款封面 | 用 `--resume --cover` 选取成片同一刻的动作与光色，重排为 1080×1440。可改取帧时间、歌名和署名 |

**自动生成的是可编辑初稿。** 关键词可能理解错人物或否定句，转写也可能漏掉唱词。按认可样片复看薄弱段，修正手势、机位、道具和字时，再交付全曲。内置人物为精修透明原画，Canvas 驱动表演、舞台、运镜和字幕。纯代码项目可自行绘制所有角色与场景。

### 选画风

| 画面方向 | 参数 | 适用场面 |
| --- | --- | --- |
| 经典四季 | `--style classic` | 街区、庭院、秋叶与窗前暖光，默认画风 |
| 海风 | `--style coast` | 低饱和海岸、灯塔、雏菊与水面 |
| Y2K 都市 | `--style y2k` | 霓虹街景、节奏游戏与频谱舞台 |
| 时光照相馆 | `--style album` | 桌面、相片、书信与记忆片段 |
| 冬日晴空 | `--style winter` | 雪山、晴雪、灯串与冬夜 |

`--environment` 拉开一般人物镜头，给空间留更多画面。保留同一录音的歌词、卡点和运镜换画风，用 `--restyle-from 原工程 --project 新目录 --style coast`。已有工程用 `--resume` 继续原来的网页和时间轴，换版时单独迁移手工镜头。

<details>
<summary>查看 2.x 画风、动作与设计实例</summary>

<div align="center">

<img src="hd.gif" width="512" alt="高清双人互动演示，雪地击掌、拥抱、坐下和依偎">

*2.7 · 高清图鉴实录，无声 · [按歌编排动作和校对字幕](../../skills/pixel-mv/references/hd.md)*

<img src="performance.gif" width="480" alt="经典角色在雨中点击屏幕、放下手机、发抖、捧手与收手，动作映在湿地上">

*2.6 · 五组动作与实时倒影 · 手排无声演示 · [分镜参数](../../skills/pixel-mv/references/performance.md)*

<img src="winter.gif" width="536" alt="冬日晴空，雪站检票、滑雪、擦窗、热可可和游乐园烟花"><img src="winter-cover.png" width="226" alt="下一站初雪，摩天轮前相拥的冬装双主角">

*冬日晴空 · 12 镜手排无声演示与 3:4 代码封面 · [使用方法](../../skills/pixel-mv/references/winter.md)*

<img src="album.gif" width="536" alt="时光照相馆示例，合影翻页进入电影院，最后看见未来的照片"><img src="album-cover.png" width="226" alt="晴天相簿，双人牵手和未来合影的代码封面">

*时光照相馆 · 手排九镜无声演示与 3:4 代码封面 · [使用方法](../../skills/pixel-mv/references/album.md)*

<img src="y2k.gif" width="536" alt="Y2K 城市镜头示例，镭射唱片、滑板、节奏游戏和递耳机"><img src="y2k-cover.png" width="226" alt="共享耳机双人近景，代码绘制的竖版封面">

*Y2K 都市 · 手排无声演示与 3:4 代码封面 · [使用方法](../../skills/pixel-mv/references/y2k.md)*

<img src="coast.gif" width="536" alt="海风版连续镜头，海边道口、花店递花、相纸、海堤奔跑和灯塔"><img src="coast-cover.png" width="226" alt="用同一组夏装角色重新构图的竖版封面">

*《标准外》海风版 · 精修分镜无声节选与 3:4 代码封面 · [海风包使用方法](../../skills/pixel-mv/references/art-direction.md)*


</div>

原版像素的冬装、夏装、换色和银发场面在新建工程时加 `--legacy`。详见[经典动作](../../skills/pixel-mv/references/studio.md#cast)、[原版海风](../../skills/pixel-mv/references/art-direction.md#coast)、[冬日晴空](../../skills/pixel-mv/references/winter.md)、[时光照相馆](../../skills/pixel-mv/references/album.md)和 [Y2K 都市](../../skills/pixel-mv/references/y2k.md)。这些手工示例仅供比较画风，按新歌重新搭景。

</details>

## 选哪种剪辑节奏？

| 想看的效果 | 可以直接这样说 | 新工程参数 |
| --- | --- | --- |
| 按歌词和曲段自动判断 | 用 $pixel-mv 做这首歌 | 默认 auto |
| 像《枫》一样留足人物互动时间 | 用叙事模式，给牵手和转身留时间 | `--mode narrative` |
| 像《10000 小时》一样密集切镜 | 多用不同的像素画面直接卡点，一句可以切好几镜 | `--mode beat` |
| 让不同段落有快慢变化 | 用混合模式，轻声处留白，密集段按拍切 | `--mode mixed` |

卡点模式会按实际录音重算切口。大拍可切构图，小拍可交给表情和道具。混合模式参考局部能量、重复句和唱词密度。手动指定 BPM 时要核对第一拍、变速段和停顿。

在 `review.md` 看每镜对应的词和动作，在 `rhythm.json` 看切镜密度、偏离网格的位置和靠近音频峰值的次数。成片检查还会标记硬切前后变化太小的镜头。[查看卡点设计与复核方法](../../skills/pixel-mv/references/direction.md#beat) · [手动校准 BPM 和首拍](../../skills/pixel-mv/references/studio.md)

## 一句歌词，怎么拍成几个镜头？

<img src="maple.gif" width="768" alt="《枫》经典画风，雨中牵手、手绘地图、窗边和烛光广场，字幕逐字变红">

在《枫》的这段副歌里，镜头先推近雨中牵手的两个人，再切到俯视地图。回到房间，女孩捧起烛光，身后亮起一整座广场。镜头换了几次，底部歌词仍沿着同一句往前唱。

| 摩天轮里的票根 | 雪山下的极光 | 放映厅里的回忆 |
| :---: | :---: | :---: |
| ![女孩在摩天轮座舱里捧着票根](cabin.png) | ![两人并肩看极光掠过雪山](aurora.png) | ![放映机投出两人曾经相遇的河岸](cinema.png) |
| 用手里的小物件讲故事 | 拉开景别，让风景接住情绪 | 让银幕里的人慢慢淡去 |

Pixel MV 是一套中文 **Codex Skill**。它会根据歌曲和你的要求编排镜头，先打磨一段代表性样片，再把同样的画面标准用到全曲。可以全程用代码绘制，也可以把独立制作的场景、角色精灵和道具交给 Canvas 分层驱动。

<a id="quickstart"></a>
## 安装与使用

按[仓库安装与更新说明](../../README.md#quickstart)单独安装 `skills/pixel-mv/`。手动安装时确认 `SKILL.md` 与 `scripts/`、`assets/` 在同一层。下面的示例使用默认的 `~/.codex/skills/pixel-mv`，已安装在其他位置时将路径改成自己的安装目录。

在制作项目里打开 Codex，输入 `$pixel-mv`。如果列表暂时没有显示，重启 Codex。附上音频，有歌词时间轴、参考视频或喜欢的样片也可以一起发。

### 第一条指令可以这样写

> 用 $pixel-mv 把这首歌做成 1080p 像素风 MV。歌词唱到什么，画面就演什么。先打磨最精彩的 17 秒副歌，再按这个标准做完全曲。第二遍副歌换机位、换动作，让画面继续往前走。歌词跟着人声逐字变红。

只想试试效果，可以把范围写成“只做 15 秒样片”。已有工程时，直接给出要修改的时间段和反馈。

> 用 $pixel-mv 精修 01:10–01:25。按这段唱词重新设计动作和回应。先看逐镜取景图，再导出带前后接点的短片，检查手部动作和字幕进度。

### 直接用命令行生成初稿

推荐 Python 3.12、Node.js 22.12+、npm、FFmpeg、ffprobe、Chrome 或 Chromium 和中文字体。以下是 PowerShell 示例，先把歌曲放到当前目录。依赖安装在独立工作区。第一次下载依赖和识别模型需要网络，后续识别和渲染在本地运行。

```powershell
$skill = "$HOME/.codex/skills/pixel-mv"
python "$skill/scripts/setup.py" ./studio
& ./studio/.venv/Scripts/python.exe "$skill/scripts/mv.py" --project ./studio/song --audio "./song.flac" --title "歌名" --language zh --plan-only
```

macOS / Linux 在终端运行以下命令。

```sh
skill="$HOME/.codex/skills/pixel-mv"
python3 "$skill/scripts/setup.py" ./studio
./studio/.venv/bin/python "$skill/scripts/mv.py" --project ./studio/song --audio "./song.flac" --title "歌名" --language zh --plan-only
```

打开 `studio/song/review.md` 找到疑似漏词或重复构图，编辑 `web/timeline.json` 与本曲画笔。按[实片选版步骤](../../skills/pixel-mv/references/opening.md)导出 A、B，比较并选用。之后在入选工程用 `--resume --final --plan-only` 复核，再用 `--resume --final --out 新文件.mp4` 导出。只想看自动初稿时，在原工程执行 `--resume` 打开生成的 `draft.mp4`。更多参数、离线模型、指定片段和新增动作见[运行手册](../../skills/pixel-mv/references/studio.md)。

<a id="demo"></a>
## 复现 3.2 无声演示

准备好上面的工作区后，在 PowerShell 中执行。这个版本用[六句原创时间稿](../../skills/pixel-mv/examples/hd-demo.json)和[七镜分镜](../../skills/pixel-mv/examples/framing-demo.json)演示跨镜递物、配角回应和环境取景。音轨在本地生成，生成图鉴无需音频。

```powershell
$py = "./studio/.venv/Scripts/python.exe"
$mv = "$skill/scripts/mv.py"
& $py "$skill/scripts/gallery.py" ./studio/高清图鉴.html --style hd
ffmpeg -v error -n -f lavfi -i "anullsrc=r=24000:cl=mono" -t 13.6 ./studio/silent.wav
& $py $mv --project ./studio/hello --audio ./studio/silent.wav --title "小小心动" --lyrics "$skill/examples/hd-demo.json" --direction "$skill/examples/framing-demo.json" --style classic --mode narrative --environment --framing
& $py $mv --project ./studio/hello --resume
& $py $mv --project ./studio/hello --resume --cover
& $py "$skill/scripts/check_lyrics.py" --project ./studio/hello --video ./studio/hello/draft.mp4
```

先看 `studio/hello/framing/` 的取景图。上面的三行示例截取了 0.4–4.38 秒，完整运行会生成两页。再看 `studio/hello/draft.mp4` 和 `cover.png`，打开 `draft.review/motion-001.jpg` 看动作和回应，用 `contacts-001.jpg` 检查交接时手有没有脱开。回到视频看文字跨镜是否继续。示例无声，音频检查会标为静音。高清素材图鉴可离线拖动、停在关键动作并另存透明素材。

## 直接使用 Canvas 的 4 秒示例

<img src="example.gif" width="480" alt="信封打开，星星升起并衔接到夜空中的同一位置，一列火车穿过画面，字幕继续变色">

下载后双击 `assets/example.html`，用浏览器就能看无声循环。打开 [示例源码](../../skills/pixel-mv/assets/example.html) 可以修改信封、星星和列车的动作；[Canvas 工具](../../skills/pixel-mv/assets/pixel-mv.js) 负责按时间绘制镜头、转场和逐字字幕。

这段入门示例完全由代码绘制。主流程另有《枫》工程的 AI 辅助像素美术与分帧精灵，配合 Canvas 代码控制表演。仓库不附带歌曲录音、完整歌词或识别模型。

<details>
<summary><strong>把示例导出为 1080p MP4</strong></summary>

准备 Node.js 22.12 或更高版本、Chrome 或 Chromium，以及能在终端调用的 FFmpeg。以下命令从个人安装目录复制示例到独立的工作文件夹，适用于 PowerShell 和常见的 macOS / Linux 终端。

```sh
mkdir pixel-mv-demo
cd pixel-mv-demo
cp "$HOME/.codex/skills/pixel-mv/assets/example.html" .
cp "$HOME/.codex/skills/pixel-mv/assets/pixel-mv.js" .
npm init -y
npm install puppeteer-core@26.3.0
node "$HOME/.codex/skills/pixel-mv/scripts/render.cjs" --page example.html --out demo.mp4
```

导出后打开 `demo.mp4`。默认画幅 1920 × 1080，30 fps，共 120 帧。找不到浏览器时，在最后一条命令末尾加上 `--chrome "浏览器可执行文件的完整路径"`。再次导出请换一个文件名。

装有 Python 3 和 ffprobe 时，还可以生成转场连帧图，查看星星变成列车夜空的过程。部分系统需将 `python` 换成 `python3`。

```sh
python "$HOME/.codex/skills/pixel-mv/scripts/review.py" demo.mp4 review --start 1.6 --end 2.8 --step 0.1 --decode
```

</details>

## 继续做自己的 MV

| 想做什么 | 从这里开始 |
| --- | --- |
| 改动作、调表情、跟随手和道具、检查跨镜字幕 | [高清表演与歌词复核](../../skills/pixel-mv/references/hd.md) |
| 从一首歌开始，或者接着已有样片做全曲 | [制作流程与交付标准](../../skills/pixel-mv/SKILL.md) |
| 让重复副歌有新画面，设计人物互动和道具转场 | [画面与分镜](../../skills/pixel-mv/references/direction.md) |
| 接入歌曲、对齐歌词、单独导出某段、检查首尾和接点 | [制作与验收](../../skills/pixel-mv/references/production.md) |
| 调整尺寸、帧率，生成全片总览与接点连帧 | [导出脚本](../../skills/pixel-mv/scripts/render.cjs) · [检查脚本](../../skills/pixel-mv/scripts/review.py) |

逐字变色需要每个字的起止时间。直接调用底层组件时，只有整句时间会显示整行。命令行会补充估时，仍需听校拖音、连读和每次副歌的第一句。
