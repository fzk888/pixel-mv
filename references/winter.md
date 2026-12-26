# 冬日晴空

3.0 直接用 `--style winter` 创建[高清工程](hd.md)。本文的专用场景、动作与换装接口适用于 `--legacy` 原版像素工程。已有项目用 `--resume` 保留原版。

适合冬天的城市、出行、约会和带轻快节奏的歌曲。先看当前歌词需要什么，再决定是否从冰蓝白天过渡到暖橙日落、深蓝游乐园。画风沿用经典人物，场景、服饰、表情、道具和转场由代码绘制或合成。整套有 40 种场景，镜数跟随新歌。

## 开始制作

按[运行手册](studio.md)准备环境。以下命令在独立目录新建工程，已有时间轴时改用第二条，两个命令各自使用空目录。

```powershell
& $py $mv --project ./snow --audio ./song.m4a --lyrics ./song.lrc --title "初雪" --style winter --legacy --mode mixed --plan-only
& $py $mv --project ./snow-remix --restyle-from ./original --style winter --legacy --plan-only
& $py (Join-Path (Split-Path $mv) gallery.py) ./winter-gallery.html --style winter
```

重排保留原录音的字幕时间、切点、转场和高光位置。新画面要逐个核对，尤其留意上一版自定义的转场。原工程仅改细节时用 `--resume`。离线图鉴显示有完整三帧的 28 组冬装动作，可播放、翻转和导出。经典包的 48 组动作中有些没有冬装定位数据。

## 分镜从动作出发

打开 `review.md`，按 `web/timeline.json` 调整。每句关键词优先匹配该句内最近切点，周边镜头可铺垫或接动作。未匹配、重复机位、压住歌词的位置要人工改。这些动作要有本曲依据，不要按示例顺序排片。

| 要表达的动作 | 可用场景 | 复核要点 |
| --- | --- | --- |
| 想见面 | plane → phone → message → turn | 纸飞机、手机、对方回应、捧杯回头。检查消息内容和表情 |
| 看清对方 | dissolve → gaze → ripple | 手套擦掉雾气后露出脸，接对方反应 |
| 牵手 | sunset → offer → catch → run | 手先伸出，再接触和跑动。不要把四个背影连在一起 |
| 玩雪 | ski → game → snowball | 拉开景别，检查靴底与板面，注意跳起落地时刻 |
| 夜游 | cable → park → fair → cocoa → bench | 从高空到地面，从旋转木马到双人近景，避免反复站着看风景 |
| 留下纪念 | globe → lights → finale | 水晶球内的小摩天轮与实景相接，检查主体和背景的照明是否衔接 |

完整动作和景别见 [winter.py](../scripts/winter.py)。改动作时同步调整 bg 和 size，如 `gaze`、`winter/gaze`、`特写`。镜头运动写在 `web/winter.js`，重复场景只改 focus 或 move 仍会重复构图。快段以硬切为主，cloud 柔和接景，spark 圆形展开，petal 波形扫入，lantern 灯柱升起。转场设在后一个镜头。

## 换装和道具

`web/timeline.json` 的 winter 对象可填写如下内容。

```json
{"station":"","distanceKm":null,"message":"下雪啦！","hat":true}
```

俯视河流 stream 默认只画木桥，分镜明确安排列车过桥时可给该镜设置 `"train": true`。有明确出行内容时才填写站名，建议 2 至 4 字，手机消息不超过 4 字。里程没有依据时保留 null，地图隐藏数字，路牌显示问号。多段不同里程需逐镜校正。设 hat 为 false 可去掉毛线帽。换装使用 `web/winter-cast.js` 的整姿坐标，保留脸型和发际线，先核对发卡与帽沿，再检查围巾有没有染到下颌。不要把冬装坐标直接套到海风角色。

在任意新工程的 `web/custom.js` 里，`PixelCast.attach` 以角色脚底为原点，身高按 100 单位计算，向上为负。例子在冬装角色落脚处画一块滑雪板。实际项目应补齐背景、动作和落雪。

```js
customActions.slope = ({ g, u }) => {
  const x = 210 + 420 * u, y = 410 - 95 * Math.sin(Math.PI * u), h = 260
  WinterCast.draw(g, 'boy.glide', u < .45 ? 1 : 2, x, y, h)
  PixelCast.attach(g, x, y, h, [0, -2], ctx => {
    ctx.fillStyle = '#ed3749'
    ctx.fillRect(-50, 0, 100, 7)
  })
}
```

角色翻转、旋转时传相同的第七参数 `{flip, angle}`，角度用弧度。身高、脚底位置和跳跃偏移使用实际绘制值。手势切换时要逐帧校准接触点。杯子先覆盖原本合拢的手，再画握杯的手指和蒸汽。查看 `mugGirl` 和 `board` 的完整实现。缩小看轮廓，放大检查多余手指、悬空、碰脸和遮字。

## 封面与复核

在 cover 中按本曲画面选择 scene。默认 peaks，明确需要雪站或乐园时再用 station 或 park。frame 从 0 到 2，artist 未核实就留空。再次出图先换景别、动作与视角，再另存新文件。精绘要求见[封面指南](art-direction.md#portrait)。

```powershell
& $py $mv --project ./snow --resume --cover --out ./snow/cover-01.png
& $py $mv --project ./snow --resume --out ./snow/film.mp4
```

复查逐镜联系表、切换前后帧和音频抽查。两句共用一镜时，要听看两句的主体有没有及时变化。必要时重新分配切点，锁定切点的任务则改镜内动作。
