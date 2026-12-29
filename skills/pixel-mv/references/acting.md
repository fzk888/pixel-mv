# 按歌编排表演

## 从一句话到一段表演

先写出这句的主语、意图、动作、对象、结果和对方的反应。词面相同，语气、上下文和物件归属可能不同。能否拍清这个差异，比动作数量更有用。

1. 先按[运行手册](studio.md)用本次录音建初稿。核实字幕时间，读 `review.md`，把否定、代词、回忆、歌词里的比喻和重唱单独列出。脚本识别部分中英文词组，遇到歧义或新物件，由制作者据实改写。
2. 在工程外或本曲工程内编辑一份 `direction.json`。新高清工程包含逐句空位。可以只改几句，保留空对象让其他句自动排。也可从自由排练页下载一个动作，合并到本曲对应的句号。角色外观、动作参数和画笔可以复用，每首歌单独设计场景。
3. 按下面三种情况选一个入口。先看新工程的 `review.md` 和 `web/timeline.json`，再从实际视频复核。分镜文件是建工程时的输入，生成之后以时间轴为准。不要把用户手调的时间轴覆盖掉。

```sh
# 新排，允许根据歌词重分镜
python scripts/mv.py --project ../mv-work/take2 --audio ../mv-work/song.m4a --lyrics ../mv-work/song.lrc --title "歌名" --style classic --mode narrative --direction ../mv-work/direction.json --plan-only

# 同版录音，锁住旧切点与歌词，重新编排画面
python scripts/mv.py --restyle-from ../mv-work/take1 --project ../mv-work/locked --style coast --direction ../mv-work/direction.json --plan-only

# 继续已排好的工程，只读它的时间轴和网页。渲染到新的文件名
python scripts/mv.py --project ../mv-work/take2 --resume --out ../mv-work/test.mp4
```

锁切点重排会重建画面和网页。省略 `--direction` 时沿用时间轴内保存的分镜意图。旧工程的自定义代码、手改图层需单独迁移。已完成人工逐字校对时，先保留该时间轴，避免重新转写。新分镜不适用于 `--legacy`。

## 动作、反应和相机

`cues` 用从 1 开始的句序，按实际字幕编号。下面是一句示例。词和道具只用于说明字段。

```json
{
  "cues": {
    "1": [
      {"cueText":"她捡起贝壳然后递给他","on":"捡起","act":"pickup","actor":"girl","prop":"shell","place":"shore","light":"day"},
      {"on":"递给","act":"give","actor":"girl","prop":"shell","mood":["期待","微笑","害羞"],"partnerMood":["疑惑","惊讶","安心"],"views":["wide","prop","partner"]}
    ]
  }
}
```

- 一句一个动作时直接使用对象。多动作数组按时间递增，给每个动作写 `on` 或 `at`。`on` 对齐本句原文第一次出现的词首，`at` 是相对本句起唱的秒数。二者只选一个。可用 `cueText` 锁定完整句子，防止改词后错位。短句要留出准备和收势时间，`hit` 受表演长度限制，复核实际落点。
- `actor` 为 `boy` 或 `girl`。单人持物可选 `catch` 接住、`miss` 接空、`release` 抛放、`drop` 掉落、`pickup` 捡起、`show` 举起、`hold` 捧住。双人用 `give` 递交和 `refuse` 拒收，**actor 始终指递出者**，拒收后仍由此人持有。上述动作和 `object` 物件独演都填 `prop`。
- `mood` 填一个[表情名](hd.md#lab)或按起意、动作点、余韵依次填一至三个。对方可以晚一些才回应，单独设置 `partnerMood`。除持物动作外，`face` 正面、`walk` 走、`run` 跑、`wave` 挥手、`reach` 伸手、`message` 消息、`power` 电量也能安排情绪。`partnerMood` 可用于交接、双人正面、挥手和消息。消息加 `reply:false` 可停在等待。精确的目光、眨眼和开口在时间轴上细调。
- 其他动作有 `hug` 拥抱、`hands` 牵手、`shoulder` 抬手搭肩、`lean` 坐着靠肩、`five` 击掌、`selfie` 自拍、`part` 分开、`plead` 挽留、`game` 游戏等。整姿需换表情时可接反应镜头，缺专属动作则按本曲重画。
- `size` 为远景、全景、中景、近景或特写，`move` 选 `push pull left right`。持物互动可填 `views` 依次取 `wide medium prop face partner`，最后一个只用于双人。动作照原时间继续，机位跟实际物件或眼睛移动。叙事段有空间会补切，密集卡点和锁切点优先保留时间。检查 `directionIssue`，空间不足就减少机位、合并动作或手调。
- `transition` 作用于本动作入场。默认在接触点附近、双人转交或落空后直切，按上一镜的动作和形状选择衔接。可选 `cut match whip page fan fold cloud shutter iris spark lantern petal door paper tiles`。手动指定时复看前后几帧，避开接触与歌词。
- 重复同一句时，比较物件状态、谁先动、情绪和结果。需要换地点时先找到声音或画面依据。不能只换颜色或在副歌重新放一遍动作。

### 让表情跟得上身体

先看清楚对象，再决定动作和反应。失落可以只低头，忍泪留在眼眶。闭眼、风或伸手接物不自动触发落泪。两人同框时沿用上一镜的站位，换说话人时检查视线是否还对得上。

`gesture` 控制动作发起者，可与 `face`、九种持物动作、`walk` 和 `run` 一起使用。选 `nod` 点头、`shake` 摇头、`up` 抬头、`down` 低头或 `avert` 移开目光。双人正面、递接和拒收可增加 `partnerGesture`。只填名称会跟随本人的动作点，也可独立对准唱到的字或时间。

```json
{"cues":{"1":{"act":"give","actor":"girl","prop":"book","on":"递给","partnerGesture":{"id":"nod","on":"点头"},"views":["wide","prop","partner"]}}}
```

在这个例子里，女生先递书，男生唱到“点头”时才回应。若歌词没有明确结果，要先确认他收没收，不能从一个表情断定。手动编辑 `web/timeline.json` 时使用图层相对秒数，例如 `"gesture":[1.2,"avert"]`，对方填在该交接层的 `partner` 里。换机位保留表演起点，不要重新开始反应。

### 两个人同时做不同的事

把第二个人的动作放进 `response`。双方各有动作点和表情，机位可以只给一方。两人各选 `wave reach message show hold pickup drop` 中的一项，持物各自填 `prop`。只对第二人设置 `on` 或 `at` 就能控制回应时间，省略则稍晚于第一人。用 `response.mood` 时不用 `partnerMood`。以下示例假设这句至少有 2.5 秒。

```json
{"cues":{"1":{"act":"wave","actor":"boy","at":0.72,"mood":["平静","害羞","微笑"],"response":{"act":"hold","prop":"book","at":1.52,"mood":["失落","惊讶","微笑"]},"views":["wide","face","partner"]}}}
```

回应方持物时可写 `response.gesture`。两个人之间只有一件实物时，交到对方手里用 `give`。抛出再接住或接空用相邻两段 `release` 和 `catch` 或 `miss`。两段写同一个 `prop` 和 `place`，换 `actor`，后一段用 `transition:"cut"`。系统会在同一条轨迹上连接两次接触。核实抛出、飞行、落点和后续归属，接空时给物件留出去路。词意中断、回忆倒叙或换地点时可以故意断开。

### 让第三个角色回应

`companion` 可选人物 `friend friendGirl florist grandpa`、动物 `cat dog rabbit bird` 或拟人道具 `heart cloud envelope clock`。简写为 `"companion":"cat"` 时自动安排位置和时机。指定反应词可用 `"companion":{"id":"clock","on":"醒来"}`，也可用 `at`。默认使用[配角表](../scripts/acting.py)里的整姿顺序，爱心和天气云会随结果换向。`reverse:true` 指定从第二姿势到第一姿势，`false` 指定正序。先确认表演动机，避免把笑脸或心碎加到无关的句子里。

配角要动时，画面需看得见它。可以在手部特写后切回全景。自动机位和手动落点冲突时，优先调整机位，再决定是否移动落点。看小动物起跳、落地和影子是否在同一空间。

<a id="weather"></a>

## 环境随时间变化

`place` 可选 `street city garden shore sky room window split desk album cosmos game jewel music burst`。光线 `light` 选 `day dusk night`。空镜用 `act:"environment"`，让前一镜带来的变化继续。全曲只有空镜时需另做代码封面。

街角可用 `frontage` 指定 `home` 住宅、`books` 书屋、`florist` 花店、`cafe` 咖啡馆、`records` 唱片店、`studio` 照相馆。地点单独出现时，先看环境和人在做什么。只有唱词说到手上有物件时，才让对应道具进入互动。沿街变换店铺时核对屋顶、店招与橱窗，保留方位和天气。其他地点用本曲画笔补画。

```json
{"cues":{"1":{"place":"street","light":"dusk","weather":"rain","weatherAt":0.8,"wind":-0.6,"life":["walkers"]},"2":{"act":"environment","place":"street","weather":"","weatherAt":0.3,"life":["birds","shafts"]}}}
```

- `weather` 可选 `rain snow cloud leaves`，空字符串为转晴。`weatherAt` 为相对本句的秒数，不填即从动作开始使用该天气。天气延续到同场下一句，过渡按全曲秒计算。室内优先看窗户，户外看天色、行人、地面和近景。图形舞台不强加降水。
- `light` 设光线，指定 `lightAt` 可让变光在本句内开始，例如 `"light":"day","lightAt":0.64`。天亮、日落、入夜等词可自动触发。天空、窗灯、路面和水面按同一时刻过渡，约 1.6 秒。过渡可以跨镜继续。空镜会按情境取景到玻璃、路面、灯光或天空。检查镜头和唱词是否指向同一处变化。
- `wind` 从 −3 到 3。用 `life` 按地点选 `traffic walkers tide bunting petals fireflies birds shafts dust ripples haze reflection reeds`。道路适合车流或行人，海边适合潮水，光束随云层变化，室内可用浮尘。空数组关闭可选活动。切镜时保留环境方位，避免天气与道具运动相互矛盾。
- 远处的屋顶或山脊和人物挤在一起时，用 `haze` 拉开明暗。在有水面的镜头中，`reflection` 取当帧对岸的倒影，`tide` 单独控制水波。岸边 `place:"shore"` 可用 `reeds` 替换两角花丛。先看一镜缺哪层再选，室内或陆地不会凭空出现水面。自绘前景要让开手、眼和字幕。

<a id="props"></a>

## 新物件

在 [rigs.json](../assets/hd/rigs.json) 的 `props` 查内置名称与握点。现有模型有 `plane pinwheel boat bubble lantern sprout camera record mug umbrella key flower ball star leaf book phone letter gift photo ring balloon shell cassette apple heart`。

本曲独有的小物件可在同一分镜的 `props` 定义一次。用独立英文标识，不覆盖内置道具。下面的徽章可替换成其他造型。

3.6 起可让不同部件各有轴心、关键帧和显隐时机，画完还可把单件模型用于逐镜自绘。详见[部件动画、实测和复用](creation.md#parts)。

```json
{
  "props": {
    "badge": {
      "label":"星形徽章","aliases":["徽章","badge"],"grip":[0,42],"bottom":46,"scale":1,"span":22,
      "physics":"solid","grasp":"pinch",
      "paths":[
        ["M0 -48 L42 -20 L34 23 L0 46 L-34 23 L-42 -20 Z","#ffc453","#432337",5],
        ["M0 -29 L8 -7 L29 -7 L12 6 L18 25 L0 13 L-18 25 L-12 6 L-29 -7 L-8 -7 Z","#ce434b"]
      ]
    }
  },
  "cues":{"1":{"act":"show","actor":"girl","prop":"badge","mood":["平静","期待","安心"]}}
}
```

- `paths` 从后往前排列，每条用 SVG 路径、填色、可选描边与线宽。原点设在物件中心附近，向右、向下为正。`scale` 是持物比例，`grip` 是握点，细柄或流苏加 `bottom` 标最低点纵坐标。`span` 为双手各自相对握点的承托距离。`grasp` 选掌托 `palm`、指捏 `pinch` 或细柄 `stem`。长柄给双方留下上下握持的空间。
- `label` 和可选 `aliases` 用作本曲的物件词表。按字面匹配，长名称优先，两个模型不能共用同一简称。避免过短的称呼抢走无关词。识别错时直接填 `prop`。
- `physics` 选 `solid bounce glide flutter rise`。物件抛出、漏接、落地后的表现随类型改变。文字、徽记和不对称图案默认保持朝向。需要沿飞行方向掉头才使用 `directional:true`。开合可用部件关键帧，受力变形、特殊透视需在工程里另外画。
- 用 `python scripts/gallery.py ../mv-work/试物件.html --style studio --direction ../mv-work/direction.json` 离线排练。只带入该文件的自绘模型。保存时把选中模型一起写进单句分镜，按原句序合并回本曲，保留其余设置。

### 先检查一件新道具

在已安装导出依赖的工作区下指定新的输出目录。检查只读取分镜文件中的模型，不需要歌曲，也不会写入歌曲工程。

```sh
python scripts/check_props.py --direction ../mv-work/direction.json --out ../mv-work/grips --fps 30
python scripts/check_props.py --prop umbrella --prop key --out ../mv-work/small-grips
```

有自绘模型时默认只查自绘，省略分镜文件时查内置库。指定一个或多个 `--prop` 可限制范围。默认每秒 10 帧，精查可选 20 或 30。用两位角色各跑九种持物动作，观察 `grip-*.jpg` 左右两组的准备、落点和结果，再按 `review.md` 找需要校正的动作。检查受力、柄的位置、手指遮挡、落地高度、图案朝向。沿飞行方向的物件在同地点接住后继续持有时会沿用方向。主动挑选适合物件的动作，无法用通用握法完成的另画。这里测的是固定机位和时长，仍需检查成片里的真实切点。

## 复看与修正

读 `review.md` 定位误识、重复结果、未分出的动作和时间偏移。看实际视频的 `performance.json`、`motion-*.jpg`、`contacts-*.jpg`。按原速看因果和节奏，局部看接触前后、双手是否相穿、衣袖、脚底、泪光和字幕遮挡。自动检查会漏掉语义与美术问题。主动修复发现的问题，复核相邻切口，说明实查范围。用[字幕复核](hd.md#check)区分估时和听校。无声排练只用于检查画面。
