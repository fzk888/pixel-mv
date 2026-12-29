# Pixel MV 3.8 运行手册

新片先校好歌词，在工作工程里完成开场与接点，再用[两版开场实测](opening.md)选出正式工程。3.8 新工程会给原文件记录 SHA-256。迁移时用同一文件，重新编码或换版本要另建工程。旧工程照常 `--resume`，首次记录前仅有大小信息时，先人工确认音源版本。

[高清图鉴、跨镜动作、紧凑字时和字幕复核](hd.md)适用于五种画风。新工程默认高清，可明确写 `--hd`。需要保留定稿头部、为整曲自绘身体与环境时，可用 [逐镜自绘](stage.md) 的 `--stage` 入口。要用原版像素人物与下文的专用场面，加 `--legacy`。已有工程继续使用原网页，换版时另建工程并迁移手排内容。

新歌先选画风，再选节奏。[冬日晴空](winter.md)介绍雪景、冬装图鉴、道具跟随和手机封面。本文以经典包为例。海风版、同曲保留切点换装、竖屏封面及音轨核验见[美术与发布手册](art-direction.md)。

<a id="source"></a>
## 音源查找与下载

1. 从抖音分享文案提取链接，处理转义斜杠和冒号。只核对公开跳转目标及页面元数据，区分作品 ID 和音乐 ID。记录能确认的曲名、原声发布账号、版本和片段长度。同一账号可能发布多首原声，不能据此沿用上一首。抖音链接可用于识别素材，不从外部平台抓取受保护的音乐。
2. 优先使用本次附件或用户指定文件。只有分享链接时，先查当前工程、下载目录和用户指定的素材库，按同类型 ID、可信标签和片段信息匹配。版本有冲突或候选不唯一时再请用户区分，不拿完整版替代短版或混音版。
3. 已指定个人网盘文件，或在已授权的关联文件库中找到确定匹配的原文件时，用对应连接器按文件 ID 下载原件。仅下载时默认存到用户下载目录，制作 MV 时保存在独立工作区的素材目录。保留原格式，同名文件先核对，内容不同则另存。分享页、预览图、登录页都不能当音频交付。
4. 用下方命令检查本地文件的音轨、时长和完整解码，抽听开头与结尾。录屏有多条音轨时先确认哪条是原声。只有一条正确音轨时，直接给 `mv.py --audio` 传录屏路径。单独交付音频时，可用 `ffmpeg -n -i "$source" -map 0:a:0 -vn -c:a copy "$output"` 无损提取，按实际音轨序号和编码选择兼容容器，再验收输出。

```powershell
ffprobe -v error -select_streams a -show_entries stream=index,codec_name,start_time,duration,sample_rate,channels:format=duration -of json "$source"
ffmpeg -v error -xerror -i "$source" -map 0:a:0 -f null -
```

交付时给出可点击的本地路径、时长、来源及版本。若只有链接且没有可读取的原件，说明缺少什么，请用户提供音频、带原声的视频或可访问的个人文件库路径。只有用户要求制作 MV 时才继续无声预演，拿到录音再排歌词与卡点。

## 从本地歌曲开始

使用独立工作区。推荐 Python 3.12、Node.js 22.12+、npm、FFmpeg 和 ffprobe、Chrome 或 Chromium，以及能显示目标文字的字体。用 ffmpeg -version 确认有 libx264。安装脚本只在工作区创建 Python 虚拟环境和 Node 依赖。首次安装包和首次取得 Whisper 模型需要网络，转写和渲染在本地进行。以下为 PowerShell，工作区放在当前可写目录，技能路径按实际安装位置调整。

```powershell
$skill = "$HOME/.agents/skills/pixel-mv"
python "$skill/scripts/setup.py" ./studio
$py = "./studio/.venv/Scripts/python.exe"
$mv = "$skill/scripts/mv.py"
& $py $mv --audio "./song.flac" --title "歌名" --language zh --project ./studio/song --plan-only
& $py $mv --project ./studio/song --resume --preview
```

macOS / Linux 用 python3 运行 setup.py，之后用 ./studio/.venv/bin/python 执行同一个 mv.py。用 --chrome 传入浏览器路径，或设置 CHROME_PATH。若只做命令行初稿，去掉 --plan-only 即自动渲染 draft.mp4 并复核解码。预览临时监听本机回环地址，点击音频控件播放，Ctrl+C 结束。项目文件由本地用户控制，只运行可信脚本。

- --audio 读取第一条音轨，从零开始保留静音和尾音。程序按解码后的单声道分析副本计算时长、起音窗口、能量和候选拍点，合成用原文件音轨。BPM 估算可能出现倍频，变速歌曲要改切点。
- 无字幕时本地 faster-whisper 转写，默认 base 便于试跑。可用 --model medium 或指向本地兼容模型目录，中文指定 --language zh。语言不确定可省略。网络受限时用本地模型、现有时间轴或 --asr-json 路径复用 segments/words 数据。ASR 会漏句、误认同音字或凭空产生片头署名。自动过滤的常见字幕署名仍保存在原始识别文件中。没有可靠文本时注明缺口。
- --lyrics 接收带 [分:秒.百分秒] 标签的 UTF-8 LRC 或 [逐字 JSON 数组](production.md)。LRC 的单句窗口最多六秒，逐字先均分。加 --align 可用同一时间窗口内识别匹配的字作锚点，缺口插值，matchedChars 记录匹配数。已知长拖音、停顿和复唱优先用带绝对起止秒数的 JSON，校准时间用 times，估时用 estimatedWordTimes。字数、边界、交叠在渲染前校验。
- --instrumental 用于纯音乐。--resume 保留项目调整，从 web/timeline.json 读取，重做分析另开目录。音源路径在 source.json，迁移时可以传 --audio 指向同版原文件。项目不打包歌曲。
- 把工程和输出放在剩余空间足够的本地磁盘。解码缓存在内存，逐帧管道送编码器，失败会移除本次 .part.mp4。输出目录要支持硬链接。仅清理得到授权的工作文件。

## 先处理自动识别的疑点

在 `review.md` 先看低置信度、未单独绑定镜头的唱句和待设计镜头。短句可能和上句共用一个镜头，先复看这一段，按需要延续动作或补画。句数相同也需核对唱词。用已有核对稿先做文字检查。

```powershell
& $py "$skill/scripts/check_lyrics.py" --project ./studio/song --text ./核对稿.txt
```

读 `lyrics-check.json` 的 differences，回听疑点。若错误密集，优先用已校对的时间稿重新建空工程，或用可用的本地模型重新识别后比较。只改几个字时在原工程同时修订文字、字时和画面，再用 `--resume --plan-only` 检查。`--resume` 会保留改词前的镜头。没有核对稿时听原声，低置信度提示不能替代逐句校对。成片阶段可将 `--text` 和 `--video` 放在同一条命令中保存两类结果。

<a id="syllables"></a>
## 中英文混唱

用 `--lyrics` 传入 JSON，按听到的字、词或音节给出绝对秒数。以下为格式示例。

```json
[{"start":1.1,"end":3.4,"text":"城市 city",
  "syllables":[["城",1.1,1.6],["市",1.6,2.2],[" ci",2.2,2.8],["ty",2.8,3.4]]}]
```

各段拼起来须与 text 完全一致，包括空格。导入时会展开到 estimatedWordTimes 并写入 timingSource，音节内按字符插值，自动对齐不覆盖这些锚点。手改已有工程时直接改逐字数组。全句实校用 times，部分插值用 timingSource 为 mixed，整句核实后可改为 verified 并移除旧估时字段。旧工程只在 method 声明估时而未区分句子时，报告保守标出相关句子。注意区分歌词内容正确、词级对齐与逐字听校。

## 节奏与切点

新建时可选 `--mode auto`（默认）、`narrative`、`beat`、`mixed`。自动模式用每句字词密度、重复句、分段能量估计快段占比，长间奏按约四秒分窗。快段占比达到 72% 选卡点，18% 至 72% 之间选混合，其余选叙事。混合按局部快慢调度，段落相近时可能只有一种节奏。模型没有分离人声，听感重音需结合歌词核实。

卡点优先采用平滑后的检测拍点，慢拍细分到半拍，按瞬态峰值、停顿和句速留出长镜。检测不到可用拍点会退回叙事。已核实固定拍速时可指定主拍 BPM 和任意一个主拍的绝对秒数，覆盖切镜网格。例中 75 BPM 和 0 秒仅作示范。

```powershell
& $py $mv --project ./studio/beat --audio ./song.flac --lyrics ./song.lrc --mode beat --bpm 75 --offset 0 --plan-only
& $py $mv --project ./studio/beat --resume --from 0 --to 8 --out ./studio/beat-check.mp4
```

时间轴的 rhythm.grid 保存独立拍点网格，accents 为音频瞬态峰值，pace 和 keyword 标明镜头节奏与意象。rhythm.json 汇总镜头密度、硬切次数、快镜偏离网格超过一帧的位置、距峰值 65 毫秒内的切点数和较长停留。网格偏差按计划时间统计，不能证明真实鼓点准确。用 `--resume --plan-only` 复核手改时间轴，保留原工程的画布与动作。更换模式或重新分析请新建工程。

<a id="cast"></a>
## 双主角动作图鉴

运行 `python scripts/gallery.py ../studio/高清图鉴.html --style hd` 查看高清原画，用 `--style studio` 自由排练和保存分镜。在[高清编排手册](hd.md)查连续动作、表情切换、图层与跨镜时钟。下表及后面的经典包接口用于 `--legacy`。

下表为经典动作。在技能目录运行 `python scripts/gallery.py cast.html`，海风夏装改用 `python scripts/gallery.py coast.html --style coast`，输出文件需用新名字。浏览器直接打开生成的 HTML，原画和播放器都在里面。可选角色、搜动作、暂停逐帧、镜像、切换背景，也可另存透明单帧或三帧横排图。图鉴循环预览，MV 中走跑按时长循环，其他动作在一镜内依次播放并停在最后一帧。

点「复制分镜参数」，把例如 `{"action":"pair.selfie","flip":false}` 里的字段合入新工程 `web/timeline.json` 的目标镜头，保留原来的起止时间、背景、景别等字段。保存后用 `--resume` 预览。2.1 及更早工程没有这些资源，不能只粘贴参数。

| 角色前缀 | 动作名，前缀和动作之间用英文点号 |
|---|---|
| boy | resolve 握拳打气、scout 抬手远望、glide 御风平衡、spark 惊喜心动、heart 指尖比心、wink 眨眼比耶、give 伸手相邀、cheer 举手欢呼、greet 抱拳问好 |
| pair | blush 牵手相视、cuddle 笑着相拥、pinky 拉钩约定 |
| pair | bouquet 送花、selfie 合影、tissue 递纸巾、hug 拥抱、hands 牵手、part 松手、rush 牵手跑、five 击掌、umbrella 共伞、argue 争吵、sorry 道歉、stars 搭肩看星 |
| boy 或 girl | walk 走、run 跑、jump 跳、wave 挥手、reach 挽留、cry 抹泪、call 接电话、sing 演唱、listen 戴耳机、shy 害羞、alone 抱膝、letter 读信 |

经典包共 53 组，包含 48 组整姿原画和 [5 组代码表演](performance.md#动作先有来有回)。原始角色由 AI 辅助绘制，新增 12 组按原版整姿制作表情和手势，保留透明通道。新相遇可用 boy.spark，心动用 boy.heart，双人相视用 pair.blush，独处失落仍用 boy.alone。核对关键帧里眉眼和动作是否符合歌词，避免连续使用委屈眉。新增动作只在经典包提供，海风和 Y2K 使用自己的动作表。整姿原画每组 3 张关键帧，适合短镜头。检查头身比例、配饰和手持道具是否连贯。分镜初选会按句中的「她」「女生」「女孩」选择女主，缺少主语时单人动作默认男主，需结合上下文复核。图鉴模板位于 assets/cast.html，原画和清单位于 assets/motion。

<a id="actions"></a>
## 内置动作与扩展

新建高清工程可用 `--direction 分镜.json` 按句编排，见[动作、反应与自绘道具](acting.md)。生成后使用 `--resume` 读 `web/timeline.json`，逐镜改 `hd.stage`、`hd.layers` 和 `hd.camera`。`review.md` 每次重建，手工批注另存。详见[高清镜头示例](hd.md#在镜头上排表演)。

### 原版像素接口

下文动作名和素材接口以经典包为准，海风包用[独立的场景与动作](art-direction.md#coast)。

web/timeline.json 是可编辑主文件。根节点含 title、titleDuration、duration、beats、energy、art、cues、shots。每镜 start、end 使用全曲绝对秒数，首尾连续，cue 为从零开始的歌词索引或 null。歌词由全局层绘制，镜头绑定只影响分镜记录。needsDirection 为 true 表示暂按能量选动作，需要结合歌词重新设计，改好后设成 false。review.md 会重建，手工笔记请另存。

| 动作名 | 画面设计 |
|---|---|
| part / detail / hug / argue / reach / alone | 牵手、近景、不舍、拥抱、争执气泡、伸手和独处 |
| boy / girl / candle / music / gift / chess | 单人表情、捧烛、分享耳机、递点心、车窗棋盘 |
| camera / ticket / leaf / save / frost / snow / rain | 拍照、递票、递叶、护叶、触冰、打雪仗、递手帕 |
| aurora / sky / storm / train / boat | 并肩看极光、流星、乌云、列车、窗外渡船 |
| album / project / journey / arcade | 活动照片、放映厅、地图旅行、跳台收集 |
| drop / heart / clock / letter / disc / chime / carousel | 水滴波纹、心碎或复合、怀表、信封、唱片、风铃、旋转木马 |
| phone / battery / pin / erase / counter | 来电振动、电量耗尽、地图落针、删除照片、数字翻牌（keyword 填要显示的数字） |

在 [导演脚本](../scripts/director.py) 的 SETS 中查看透视相容的背景，bg 填 art 中的键。size 可取远景、全景、中景、近景、特写。focus 为归一化横向位置，通常取 0.35 到 0.65。move 可取 push、pull、left、right。transition 可取 cut、door、iris、whip、paper、tiles、shutter、page、cloud、spark、petal、lantern，首镜用 cut。variation 为同动作变体序号，hero 为候选高光，broken 控制心是否裂开。可选 foreground 为透明前景键，petals 开启飘叶。

需要新道具时，把本地透明 WebP 或 PNG 放到 web/art 并登记到 art，如 "ticketStub": "art/ticket-stub.webp"。保持像素网格、光向和角色比例，复制独立肢体动作帧，避免把整幅图缩放成动作。只在用户允许的范围内制作新美术。内置美术为《枫》工程中制作的 AI 辅助像素图和透明精灵，动画、粒子、运镜、互动、转场和文字由代码处理。新歌按需更换整套美术。

在 web/custom.js 中定义该歌独有的动作，把相应镜头 action 改为新名字。下面的例子让一封信落入门缝，星光从缝里透出。

```js
customActions.post = ({g, u, sprite, glow, box}) => {
  const f = Math.min(1, u / .7);
  box(294, 275, 372, 22, '#261733');
  g.save();
  g.beginPath();
  g.rect(0, 0, 960, 286);
  g.clip();
  sprite('mail', 480, 118 + 280 * f, 290, .18 * (1 - f));
  g.restore();
  if (u > .6) glow(480, 282, 50 + 290 * (u - .6));
};
```

原版像素工程沿用 960×540 逻辑坐标。默认 1080p 导出在 1920×1080 主画布绘制场景、转场、字幕和反馈。自带低分辨率画层保留原像素颗粒。预览地址加 ?studio2x=1 可检查高清画布。回调还包含镜头 s、全曲秒 t、镜内秒 elapsed、拍点脉冲 beat、音量 energy、图片 images、actor、star、heart。按时间计算所有位置，避免依赖帧累积。自定义动作负责背景之上的表演；完全自绘可直接覆盖画布并另设自绘背景。只复制项目所需代码时保留 [底层接口](../assets/pixel-mv.js)。

## 样片、复查与成片

以下时间仅用于演示。选有转场、道具互动和拖音的片段，时间必须落在实际歌曲内。

```powershell
& $py $mv --project ./studio/song --resume --from 40 --to 57 --out ./studio/pilot.mp4
& $py $mv --project ./studio/song --resume --width 480 --fps 6 --out ./studio/overview.mp4
& $py $mv --project ./studio/song --resume --final --plan-only
& $py $mv --project ./studio/song --resume --final --out ./studio/final.mp4
```

新歌先按[八项设计](creation.md)检查素材缺口。交付前用 `--final` 核实显式占位并[复看实片](creation.md#final)。普通预览不加这个参数。

含卡点的短片每 0.2 秒、长片每 0.5 秒抽样，叙事段分别为 0.5 秒和 3 秒。核查 .review 内的时间索引、总览、首段近静音候选、hero 图片和 audit.json。含快镜的导出逐帧比较去字幕区域灰度差，weakCutSeconds 标记硬切前后画面差异过小的时间，lowMotionSeconds 标记镜内低运动。纯叙事按 5 Hz 筛查，忽略镜头前 0.35 秒。粒子会造成假变化，暗场也可能被标记，需回看。输出时长与指定区间偏差超过一帧加 50 毫秒会报错。部分预览的 audit.json 使用全曲秒数，index.json 使用片内秒数。

对照认可样片列每 17 秒内的主体事件、景别跳变、转场因果与可截图画面。找出只剩镜头平移、立绘原地晃动、背景重复和歌词不对应的段落，先改动作和结果。把起止各向外延一秒连同接点复渲染。需要逐帧检查时用 review.py --step 0.1。正式交付前按 [验收清单](production.md) 逐项核实。

## 成片复核

- 高清工程还会输出 `performance.json`，有对应表演时生成 `motion-*.jpg` 和 `contacts-*.jpg`。核查焦点、退场、跨镜连续性、接触与遮挡，按[复核说明](hd.md#check)检查歌词变色与代码封面。

- 五种画风都能用 [分频动画和可选视觉回环](y2k.md)。新建工程会按当前音源生成 web/spectrum.json。旧工程 --resume 保留原版渲染器，想用新版功能可在空目录 --restyle-from，手工镜头和扩展需单独迁移。
- 除按时间抽样的 sheet 外，storyboard-*.jpg 按实际输出帧为每个可见镜头选一张中间帧，每页最多 24 镜。storyboard.json 记录镜号、片内帧号和全曲时间。用它做封面参考，检查遮挡时仍要连看首中尾。
- 一段要与整片逐帧对齐时，按全曲帧号除以帧率设定 `--from`、`--to`，保留足够的小数位。对齐帧边界的片段会使用全曲帧号取时，起点本来就在两帧之间的片段保留其时间偏移。画面取景和正式导出共用这套规则。分段重渲后看切口前后各几帧，尤其注意硬切、转身和逐字进度。
- audit.json 的 audio.mode 为 copy 时核对整段解码哈希。转码截取片段时从源文件开头解码，再按时间裁切和重置时间戳。长录音靠后的片段会多花一些解码时间。转码时 audio.checks 把原声和成片顺序解码到 16 kHz 单声道，在头、中、尾各取最长两秒估算相对偏移，样片按 --from 对齐。正数表示成片声音偏晚。偏移超过 20 毫秒或相关值低于 0.9 列为 review，搜索范围最大正负 250 毫秒。过短或静音窗口不能判断，重复节奏可能有多个匹配峰。回听疑点并复核人声和字幕，抽样结果不能证明全轨逐样本相同。
- 启用视觉回环并导出全片时，loopPictureDelta 为首尾帧去字幕区域的平均灰度差，范围 0 到 255。超过 6 会提示复看。无论值多小，都检查动作方向和字幕是否突然跳变。
