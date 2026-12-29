<div align="center">

# 短视频创作 Skills

按创作任务选一个 Skill，装进 Codex 单独使用。

[像素歌词 MV](#pixel-mv)　·　[抖音兴趣卡](#douyin-interest-card)　·　[安装与更新](#quickstart)　·　[浏览目录](skills/)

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

<a id="douyin-interest-card"></a>
## 抖音兴趣卡

从一个点按就能看见的变化开始，做出能在卡内玩的互动作品。放大后继续拖动、双指拉丝，用同一条操作路径比较改动前后的手感和声音。

<div align="center">
<img src="docs/douyin-interest-card/tap.png" width="220" alt="第一次点按只裂开中心的糖衣">
<img src="docs/douyin-interest-card/pull.png" width="220" alt="放大后两指把果酱拉成细丝">
</div>

> 用 $douyin-interest-card 调整这张原卡。轻点先留裂纹，按住拖动能连续捏开三颗。保留旧款和静音状态，给我试玩，暂不发布。

[离线练习与制作教程](docs/douyin-interest-card/) · [Skill 文件](skills/douyin-interest-card/)

<a id="quickstart"></a>
## 安装与更新

在 Codex 里选择需要的 Skill，发送对应指令。

**像素歌词 MV**

```text
用 $skill-installer 安装 https://github.com/fzk888/pixel-mv/tree/main/skills/pixel-mv
```

**抖音兴趣卡**

```text
用 $skill-installer 安装 https://github.com/fzk888/pixel-mv/tree/main/skills/douyin-interest-card
```

选题、离线练习和调校手册可独立使用。操作真实项目还需抖音官方 `interest-card-cli` 与配套技能，见[工程与交付](skills/douyin-interest-card/references/delivery.md)。

也可以[下载仓库 ZIP](https://github.com/fzk888/pixel-mv/archive/refs/heads/main.zip)，解压后把所选的 `skills/pixel-mv` 或 `skills/douyin-interest-card` 整个文件夹复制到 `~/.codex/skills/`。安装后检查所选目录内的 `SKILL.md` 是否存在。配置过 `CODEX_HOME` 时使用该目录下的 `skills/`。

**从单 Skill 版更新**　已安装的 Pixel MV 可以继续用，调用名仍是 `$pixel-mv`。更新时先备份本地修改，再用 `skills/pixel-mv/` 替换原安装目录。旧版若直接克隆到 `~/.agents/skills/pixel-mv`，先将旧仓库移出技能目录，再按上方步骤安装，避免同名副本。

## 仓库目录

| 目录 | 用途 |
| --- | --- |
| [skills/pixel-mv/](skills/pixel-mv/) | 像素歌词 MV |
| [skills/douyin-interest-card/](skills/douyin-interest-card/) | 抖音兴趣卡 |
| [docs/](docs/) | 各 Skill 的教程、动图和作品展示 |

每个 Skill 在 `skills/` 下独占一个同名文件夹。有 `SKILL.md` 的目录可以独立安装。脚本、素材和依赖随各自的 Skill 放置，展示文件按同名目录放在 `docs/`。
