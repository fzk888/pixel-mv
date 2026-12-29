# 抖音兴趣卡制作与调校

安装 [douyin-interest-card](../../skills/douyin-interest-card/) 后，先用一个能反复玩的动作验证想法。这个 Skill 根据《脆壳软心》《万物皆可冻》和剧情回复挑战的制作经历整理，独立于抖音官方 CLI。

## 先玩一串

<img src="tap.png" width="260" alt="卡面轻点出裂纹"> <img src="pull.png" width="260" alt="放大后双指拉开果酱">

下载 [pinch.html](../../skills/douyin-interest-card/assets/pinch.html) 后用浏览器打开。无需联网或登录。用手机可试双指，电脑可用鼠标拖动。示例用浏览器模拟两种输入方式，提供两种合成短声，未接入抖音 SDK、震动或实际项目资源。

1. 点中间一颗，观察细纹。原处再点，确认上下两颗未破。点「放大接着捏」，确认刚才的破口保留。
2. 点「再来一串」。将按住破壳时间从 480 ms 调到 80 ms，各试一次按住不动。再从顶部沿竹签一口气滑到底，看是否漏掉中间一颗。
3. 在一团果酱上落下两指，向两边慢慢分开。抬一指后继续推到袋角，松开等一秒，看看形状有没有回到中心。

## 在 Codex 里这样用

```text
用 $douyin-interest-card 看这段录屏。把第一下、连续操作、松手和结果拆开，标出哪些只能猜。给我一个换主题后仍好玩的原创方案，先不建卡。
```

```text
用 $douyin-interest-card 续改当前原卡。保留经典款与静音状态，首位放苹果糖，所有糖葫芦排最后。卡内能点裂，全屏能沿着竹签滑动。给我试玩码，先不提审。
```

```text
用 $douyin-interest-card 排查卡内放大后第一下揉动慢半拍的问题。固定同一款和拖动路线，分别比较冷启动、切回、五次连按，标出真机还要测什么。
```

```text
用 $douyin-interest-card 只查当前工程的首次发布审核，按实际步骤算北京时间和等待时长。区分原卡上线和活动视频投稿，不做写操作。
```

## 可复用材料

| 想解决的问题 | 用什么 |
| --- | --- |
| 要不要跳转、怎么留住旧款、怎样让选项影响后文 | [选题、结构和视觉](../../skills/douyin-interest-card/references/design.md) |
| 手不松就没反应、容易误切款、馅料弹回 | [手势与材质调校](../../skills/douyin-interest-card/references/touch.md) |
| 放大后音效晚到、长串名如何一口气念完 | [声音与配音](../../skills/douyin-interest-card/references/audio.md) |
| 同步、预览码、封面、首次确认、审核和活动查重 | [交付与排障](../../skills/douyin-interest-card/references/delivery.md) |
| 怎样证明这版有提升 | [单轮复测模板](../../skills/douyin-interest-card/assets/iteration.md) |

### 工具

在仓库根目录运行，示例中的文件路径和项目、版本换成自己的。脚本用 Python 3.9+，起音检查还需 FFmpeg。两个脚本都不提交作品。

```bash
SKILL="$PWD/skills/douyin-interest-card"
python3 "$SKILL/scripts/onset.py" 碎冰.mp3 果汁.wav
python3 "$SKILL/scripts/review.py" --project "$PROJECT" --version "$VERSION" --at "$CAPTURE_EPOCH" < 私有审核回执.json
```

审核回执来自已关联工程的 `interest-card-cli review status --json`。CAPTURE_EPOCH 是保存回执时的 Unix 秒。只看本次实时查询时可省略 --at。不要将回执、工程绑定信息、录屏或私有素材加入公开仓库。
