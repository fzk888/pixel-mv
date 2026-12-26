# Y2K 都市与音乐驱动

3.0 直接用 `--style y2k` 创建[高清工程](hd.md)。本文的专用场景、动作与换装接口适用于 `--legacy` 原版像素工程。已有项目用 `--resume` 保留原版。

## 先决定这首歌的画面

先听开唱、换气和低音落点，再找歌词里能看见的动作。对照最近作品，给新歌选不同的空间、配色、穿搭、转场物件和人物反应。适合都市流行、电子和轻快恋爱段落时可用 Y2K。独白、离别或纯器乐要审查双人互动和爱心是否合适。内置包不贴合时按歌重画。

《九分之三》的 13.92 秒手排版有 24 镜。片头 CD 转动，城市段换成俯视街区、滑板和橱窗，唱到听歌时递耳机，结尾从天台回到唱片。借鉴节奏和动机即可。换歌重新取时间轴，按歌词拆镜，不照搬镜数、台词或道具顺序。

## 创建与换装

使用[运行手册](studio.md)的 Python 环境和 Node 依赖。

```sh
python scripts/mv.py --project ./work/city --audio ./track.mp3 --lyrics ./song.lrc --title "心动频率" --style y2k --legacy --mode beat --loop --plan-only
python scripts/mv.py --project ./work/city --resume --width 960 --out ./work/city-check.mp4
python scripts/mv.py --project ./work/city --resume --cover --out ./work/city-cover.png
python scripts/gallery.py ./work/poses.html --style y2k
```

没有时间稿时去掉 `--lyrics ./song.lrc`，需要时补 `--language zh`。要保留同一录音的旧切点，改用 `--restyle-from 旧工程 --style y2k --legacy --project 空目录`。美术标记为 y2k，castPack 为 coast，复用 12 组完整角色动作。街景、标题、游戏和特效由 [y2k.js](../assets/y2k.js) 逐帧绘制，无需海边底图。角色仍来自原有栅格素材。指定全代码绘制时，角色也要独立重画。

## 镜头、道具和频谱

在 web/timeline.json 里改 action，bg 记作 y2k/动作名。先改人物和道具反馈，再看镜头数量。手动扩展用工程内 web/custom.js，优先于内置同名动作。

| 可用动作 | 画面 |
| --- | --- |
| disc、groove、rewind | 唱片标题、盘面特写、回到开场 |
| phones、message、photobooth、babe | 男生戴耳机、翻盖手机、女生挥手、人物大字舞台 |
| sunset、crossing、board、soda、window、city | 落日电车、俯视地图、滑板、饮料店、隔窗相遇、城市大字 |
| cans、pass、listen、cable、arcade、stereo | 耳机特写、递出、戴上、线缆成心、节奏游戏、双人音响舞台 |
| pose、snap、print、embrace、skyline | 拍贴合影、相拥、吐出相纸、搭肩听歌、天台远景 |

- 大拍决定场景，半拍安排道具和动作回应。拖音中的明显重音也可切，优先留足动作的准备、接触和回应。先听再手调，镜头切点和歌词时间分开。
- babe、city、stereo 在 `display` 写实际要唱的短词，可用中文或英文。短英文有逐字弹跳，中文使用立体描边和节拍位移。画内大字与下方歌词分别绘制。重唱时换舞台或构图。
- 顶层 `wardrobe.shirt`、`wardrobe.dress` 接受六位十六进制颜色。按夏装原画色区替换，发卡等同色装饰会一起变化。换剪裁时另画完整姿势，检查发色和肤色。
- 道具坐标以 480×270 像素画布为准。pass 的 `anchors.phones` 可填 `[[220,149],[229,146],[246,146]]`，依次为起手、伸手和递到的位置。embrace 的 `anchors.ears` 可填 `[[138,74,331,77],[131,72,343,79],[144,80,325,78]]`，每项为左右耳的 x、y 坐标，y 从角色顶部量起，x 随双人横移。换姿势要逐帧重定位。
- 新工程的 web/spectrum.json 存 16 个从低到高的频段，每 20 毫秒采一次。动画按歌曲绝对时间插值，`bands` 是归一化值，适合驱动扬声器、窗灯和灯条。分频能量不代表已分离人声或乐器。三套画风在自定义镜头中都能读取。

```js
customActions.equalizer = ({ box, bands, beat }) => {
  box(0, 0, 960, 540, '#241c5c');
  bands.forEach((v, i) => {
    const h = Math.round(v * 280 + 20 * beat);
    box(90 + i * 49, 410 - h, 36, h, i < 5 ? '#ff73ad' : '#66efef');
  });
};
```

## 复看和封面

`--loop` 可选，2.4 已建工程用顶层 `visualLoop` 开关。末尾无歌词且以唱片开场时可用 rewind，其他镜头用圆形遮罩回到首画面。音乐不剪接，字幕按当前时间显示。取消已手排的 rewind 时需同时换掉该镜。首尾有重要歌词或动作时检查最后 0.4 秒，必要时关掉循环。

优先看 .review/storyboard-*.jpg 的每镜代表帧，照 storyboard.json 找回帧号，再查高光与前后连帧。重点看标题弹跳最大时是否遮眼、反光是否切过嘴、耳机在换姿势时是否悬空、拍贴时手与相机是否相连。静态总览无法证明这些动作没问题。

允许生图时，发布封面优先按[精绘流程](art-direction.md#portrait)借成片造型重新构图。仅用命令行或指定代码时可用 `--cover`，默认双人近景、共享耳机、城市与镭射 CD。修改 cover.action、frame 和 artist 可换姿势及署名，framing 改为 full 显示全身。耳塞只适配 pair.hands 的第 3 帧（frame 2），earbuds 可关闭。检查小图中是否先看到表情和歌名，避免重复套用同一双人姿势。
