# 时光照相馆

3.0 直接用 `--style album` 创建[高清工程](hd.md)。本文的专用场景、动作与换装接口适用于 `--legacy` 原版像素工程。已有项目用 `--resume` 保留原版。

适合相遇、相片、时间、一起生活的歌词。先确认要保留哪两位角色，以及这首歌的情绪是否适合暖调双人画面。此风格使用经典角色的完整姿势，Canvas 绘制场景、道具和文字。自动初稿从 56 种场景中选择，镜数由当前音源和剪辑模式决定。

## 新建或保留原曲切点

按[制作手册](studio.md)准备环境。以下两条建项目命令选一条，有逐字时间时可将 LRC 换成 JSON。

```powershell
& $py $mv --project ./album --style album --legacy --audio ./song.m4a --lyrics ./song.lrc --title "晴天相簿" --mode mixed --plan-only
& $py $mv --project ./album --style album --legacy --restyle-from ./original --plan-only
```

`--restyle-from` 用于同一录音，继承切点、歌词时间和转场。复核原版是否使用自定义转场和动作，换风格后重新安排这些内容。换歌从新工程开始。

## 怎样排出连续动作

先从歌词里找到人物要做的事，再看相邻两镜有没有接住动作。可按下面的例子改工程 `web/timeline.json` 的 `shots`。一起更新 action、bg 和 size，例如 `snap`、`album/snap`、`特写`。镜头清单和景别见 [album.py](../scripts/album.py)。

| 唱到的内容 | 可选的动作顺序 | 验收时看什么 |
| --- | --- | --- |
| 合影 | focus → snap → selfie | 从对焦到快门，再看两人的反应。把 shutter 放在接收画面的 transition 上 |
| 往事 | book → cinema → seats | 相册翻页接银幕全景，再切到观众席近景，page 只用一次 |
| 约定、白头 | promise → future → old | 拉钩、看到未来的合照、银发相拥。只有歌词或明确创意需要时才用 grey、future、old |
| 有压力、被困住 | worry → maze → break | 从人物神态到迷宫，再到锁链断开。情绪还没转好时不要提前切笑脸 |
| 开口表白 | solo → shout → love | display 填实际唱出的短词，2 至 4 字最清楚，底部歌词仍保留逐字进度 |

不要照抄整套顺序。快切可以直接硬切，自动快门和翻页只在后镜至少 0.55 秒时安排。日历默认翻过五天，要指定日期可设 month 为月份文字、day 为结束日（至少 5）。核对 `review.md` 的未命中和重复构图。照相馆场景在 `web/album.js` 内独立运镜，单改 focus 或 move 不会改变画面。要复用同一地点时换动作或改绘制函数，也可以在 `web/custom.js` 写新动作。

## 封面和复看

```powershell
& $py $mv --project ./album --resume --cover --out ./album/cover-01.png
& $py $mv --project ./album --resume --out ./album/film.mp4
```

代码封面把现在的两人放在中央，右下角相纸展示另一个时间点。新工程按已选镜头初始化 `cover.future`，手动改镜头后同步检查它。false 显示年轻合影，true 显示银发拥抱。主角用 `cover.action` 和 `cover.frame` 选择，默认 pair.blush 第 2 帧（从 0 计）。不需要署名时将 artist 留空。缩小检查手、脸、标题和相纸边界。精绘或更换构图见[封面指南](art-direction.md#portrait)。

查看逐镜联系表与首中尾连续帧，尤其检查银发是否误伤脸部、照片有没有挡住手、转场是否遮住关键词。音频核验方法见[成片复核](studio.md#成片复核)。
