# Pixel MV · 像素歌词 MV

一个给 Codex 用的中文 Skill。把歌曲中的意象拆成 RPG 像素分镜，用 Canvas 驱动人物、道具和镜头，最后用 FFmpeg 导出视频。也可以用它续作已定调的样片，或单独调整某段动作、转场和跟唱字幕。

## 安装

在终端执行以下命令，把仓库克隆到 Codex 的个人技能目录。已自定义 `CODEX_HOME` 时，请把目标目录改为该路径下的 `skills/pixel-mv`。

```sh
git clone https://github.com/fzk888/pixel-mv.git "$HOME/.codex/skills/pixel-mv"
```

在 Codex 中打开新对话，附上歌曲、已有歌词时间轴和可选的视觉参考，输入：

> 用 $pixel-mv 把这首歌做成 1080p 像素风 MV。按歌词设计画面，先打磨 17 秒副歌，再按样片标准做完全曲。第二遍副歌继续推进，歌词随演唱逐字变红。

## 先看一个例子

在浏览器打开本地的 [assets/example.html](assets/example.html)，就能看到一个 4 秒的无声循环。星星从信封中升起，转场后出现在列车上方，底部文字跨镜头继续变色。示例仅用 HTML 和 JavaScript，直接打开即可预览。

## 制作和导出

- [使用流程](SKILL.md) 涵盖参考拆解、样片定调、全曲制作与交付标准。
- [画面与分镜](references/direction.md) 用实例说明如何安排景别、动作、转场和重复副歌。
- [制作与验收](references/production.md) 说明如何接入自己的画面、音源和逐字时间，导出片段或全片，再生成检查图。

使用附带的导出器时，在制作项目中准备 Node.js 20+、`puppeteer-core`、Chrome 或 Chromium 和 FFmpeg。检查工具另需 Python 3 和 ffprobe。默认输出 1920×1080、30 fps。逐字变色需要字级时间数据，只有行级时间时示例组件会显示整行歌词。
