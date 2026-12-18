<div align="center">

# Pixel MV · 像素歌词 MV

把一首歌拍成一场像素冒险。用 Codex 设计分镜，用代码让人物、道具和歌词一起动起来。

[下载 ZIP](https://github.com/fzk888/pixel-mv/archive/refs/heads/main.zip)　·　[安装与使用](#quickstart)　·　[运行示例](#demo)　·　[分镜指南](references/direction.md)

<img src="docs/maple.gif" width="768" alt="《枫》像素 MV 动图。雨中牵手后镜头进入手绘地图，再切到窗边和烛光广场，底部歌词逐字变红">

*《枫》制作案例 · 副歌连续画面 · 无声预览*

</div>

## 一句歌词，怎么拍成几个镜头？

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

在制作项目里打开 Codex，输入 `$pixel-mv`。如果列表暂时没有显示，重启 Codex。附上音频，有歌词时间轴、参考视频或喜欢的样片也可以一起发。

### 第一条指令可以这样写

> 用 $pixel-mv 把这首歌做成 1080p 像素风 MV。歌词唱到什么，画面就演什么。先打磨最精彩的 17 秒副歌，再按这个标准做完全曲。第二遍副歌换机位、换动作，让画面继续往前走。歌词跟着人声逐字变红。

只想试试效果，可以把范围写成“只做 15 秒样片”。已有工程时，直接给出要修改的时间段和反馈。

> 用 $pixel-mv 精修 01:10–01:25。把连续走路的镜头改成一次递票、一次迟疑和一次回头。先导出带前后接点的短片，检查手部动作和字幕进度。

<a id="demo"></a>
## 跑一遍仓库里的 4 秒示例

<img src="docs/example.gif" width="480" alt="信封打开，星星升起并衔接到夜空中的同一位置，一列火车穿过画面，字幕继续变色">

下载后双击 `assets/example.html`，用浏览器就能看无声循环。打开 [示例源码](assets/example.html) 可以修改信封、星星和列车的动作；[Canvas 工具](assets/pixel-mv.js) 负责按时间绘制镜头、转场和逐字字幕。

上方《枫》展示完整项目的制作效果。仓库附带的是这段可以动手改的示例，制作新 MV 时请带上自己的音频和素材。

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

逐字变色需要每个字的起止时间。只有整句时间时，组件先显示整行；用人声识别估算字级时间后，建议重点听校拖音、连读和两遍副歌的第一句。
