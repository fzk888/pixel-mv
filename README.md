<div align="center">

# 短视频创作 Skills

按创作任务选一个 Skill，装进 Codex 单独使用。

[像素歌词 MV](#pixel-mv)　·　[安装与更新](#quickstart)　·　[浏览目录](skills/)

</div>

<a id="pixel-mv"></a>
## 像素歌词 MV

把一首歌做成像素动画。跟着歌词设计场景，让人物、道具和镜头接住每一拍，再对齐逐字字幕，配一张竖版封面。

<div align="center">
<img src="docs/pixel-mv/hd3.gif" width="512" alt="小小心动，六个像素动画镜头中的递礼物、拆信与双人互动">
<img src="docs/pixel-mv/hd3-cover.png" width="216" alt="小小心动的竖版封面">

《小小心动》 · 13.6 秒无声演示
</div>

> 用 $pixel-mv 把这首歌的副歌做成 15 秒像素 MV。先试两个开头，选更抓人的一版。人物小一点，动作跟着歌词走，字幕逐字变红。

<a id="demo"></a>
[更多作品和制作教程](docs/pixel-mv/) · [复现演示](docs/pixel-mv/README.md#demo) · [Skill 文件](skills/pixel-mv/)

<a id="quickstart"></a>
## 安装与更新

在 Codex 里发送以下指令即可安装像素歌词 MV。

```text
用 $skill-installer 安装 https://github.com/fzk888/pixel-mv/tree/main/skills/pixel-mv
```

也可以[下载仓库 ZIP](https://github.com/fzk888/pixel-mv/archive/refs/heads/main.zip)，解压后把 `skills/pixel-mv` 整个文件夹复制到 `~/.codex/skills/`。安装后检查 `~/.codex/skills/pixel-mv/SKILL.md` 是否存在。配置过 `CODEX_HOME` 时使用该目录下的 `skills/`。

**从单 Skill 版更新**　已安装的 Pixel MV 可以继续用，调用名仍是 `$pixel-mv`。更新时先备份本地修改，再用 `skills/pixel-mv/` 替换原安装目录。旧版若直接克隆到 `~/.agents/skills/pixel-mv`，先将旧仓库移出技能目录，再按上方步骤安装，避免同名副本。

## 仓库目录

| 目录 | 用途 |
| --- | --- |
| [skills/pixel-mv/](skills/pixel-mv/) | 像素歌词 MV |
| [skills/douyin-interest-card/](skills/douyin-interest-card/) | 抖音兴趣卡 |
| [docs/](docs/) | 各 Skill 的教程、动图和作品展示 |

每个 Skill 在 `skills/` 下独占一个同名文件夹。有 `SKILL.md` 的目录可以独立安装。脚本、素材和依赖随各自的 Skill 放置，展示文件按同名目录放在 `docs/`。
