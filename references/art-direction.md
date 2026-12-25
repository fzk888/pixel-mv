# 美术、换装和发布

## 开拍前做一次对照

听实际片段。选出一句最有画面感的词、一个主要动作、一个能发生变化的道具。对照手边最近一两支作品的开头和副歌，找出重复的场景与动作。工程里用两三句话记下这首歌的新看点、主色与强调色、人物服装、空间和字幕方案。没有旧作就直接从本曲确定。用户点名延续的设计优先保留。

| 方向 | 适合的画面 | 落地方式 |
| --- | --- | --- |
| 经典城市四季 | 雨夜街区、橙红树冠、游戏地图、围巾与外套 | `--style classic`，命令行默认值 |
| 海风夏日 | 雾蓝海岸、奶油白、鼠尾草绿、雏菊与相纸、夏装 | `--style coast` |
| [Y2K 都市](y2k.md) | 镭射 CD、粉紫夜景、手持耳机、拍贴机和节奏游戏 | `--style y2k`，角色换色、频谱灯条、关键词舞台 |
| [时光照相馆](album.md) | 合照、冲印、相册翻页、日常陪伴 | `--style album`，按语境决定是否出现银发 |
| [冬日晴空](winter.md) | 冬装、雪景、暖饮与夜灯 | `--style winter`，按完整姿势换装，用角色局部坐标定位道具 |
| 其他美术 | 例如霓虹夜班车、褪色胶片照相馆、黑白线稿舞台 | 在独立工程里做新素材和镜头，先检查代表性连帧 |

用角色的发型、眼睛间距、脸部轮廓和头身比保持辨识度。换季时把同一组动作的完整人物一起换掉。缺动作就补同画风原画，或换成有同样表达作用的道具镜头。不要把旧衣服的胳膊、不同大小的脸拼进来。运动过程中检查手指与花束、两人牵手、鞋底与地面。避免让每一首歌都从双人背影开始。

<a id="coast"></a>
## 海风包

[配置环境](studio.md)后可直接新建。以下命令沿用运行手册中的变量，输出使用新路径。

```powershell
& $py $mv --project ./studio/summer --audio ./song.m4a --title "歌名" --language zh --style coast --mode beat --plan-only
& $py "$skill/scripts/gallery.py" ./studio/summer-cast.html --style coast
& $py $mv --project ./studio/summer --resume --preview
```

海风包有 4 张四格底板、4 张九格夏装角色表。底板按从左到右、从上到下编号，`bg` 从 `summer0` 到 `summer15`。人物使用独立去白参数，保留浅色衣料和眼白。海风的 12 个动作名与经典包部分相同，画稿独立。

| 使用方式 | 可以填写的 action |
| --- | --- |
| 单人完整动作 | boy.shy、boy.listen、girl.wave、girl.shy、girl.listen |
| 双人完整动作 | pair.bouquet、pair.selfie、pair.hands、pair.hug、pair.rush、pair.umbrella、pair.stars |
| 场景与表演 | sea、outside、notice、wave、meet、daisy、blush、selfie、hands、rush、rain、roof、hug |
| 环境与道具 | dune、shower、ripples、ticket、train、clock、rules、soda、thread、memo、tape、phones、duet、bars、bloom、scent、breath、nerve、spread、route、thought、fog |

`action` 填动作名，`bg` 填适配的底板。例如送花用 `daisy` 与 `summer8`，屏幕分成两边听歌用 `duet`，雾中的灯塔用 `fog` 与 `summer15`。完整动作可设 `size`、`focus`、`flip`，专门设计的场面有自己的布局。查[适配表](../scripts/coast.py)和[场面代码](../assets/coast/coast.js)。工具按歌词初选，未命中或重复处要逐镜改。让一个道具经历不同状态，例如花店递花、窗边晾照片、风吹散花瓣。切点密度按录音重新算，镜头数不设固定值。

在工程 `web/custom.js` 增加新动作，保存后将镜头 action 改为对应名字。海风包已画好底板，提供 bg、person、daisy、wind、rain、shine 和通用图形工具。例子让一朵花顺风飞过人物前景。

```js
customActions.breeze = ({u, person, daisy, wind}) => {
  person('girl.wave', 640, 442, 310, u)
  wind(9)
  daisy(110 + 790*u, 338 - 110*Math.sin(Math.PI*u), 32, 3*u)
}
```

## 同曲保留切点换风格

```powershell
& $py $mv --restyle-from ./studio/song --project ./studio/summer-new --style coast --plan-only
& $py $mv --project ./studio/summer-new --resume --from 0 --to 4 --out ./studio/check.mp4
```

原目录须含 source.json 与 web/timeline.json。支持标准 2.2 至 2.6 工程，保持歌词与字级时间、节拍网格、镜头起止、运镜字段、内置转场类型和高光标记。新目录重新选动作、背景、构图，使用目标包的标题与字幕样式。原有自定义 JS 和手工构图需要按需迁移。已有 `titleDuration` 为零且有歌名时，新工程补通用标题，可再设为零。原音频仍引用本地文件。切换前后核对首尾、所有切点及字幕，查看 `review.md` 的待处理项。新歌不要复用上一首的切点。

## 逐字和原音

- 在 cue 的 `uncertain` 写需要重听的词或原因，复核前让它留在检查报告里。字数相同也要重听同音字。补字后重新分配该处进度，检查相邻字的停顿和拖音。确认后删掉标记，再跑 `--resume --plan-only`。时间有效只代表结构正确。
- 海风字幕在 timeline.json 的 `caption` 中设置 base、outline、progress。换色后在浅色天空、暗部和快速切镜处检查可读性。同一句歌词跨镜头保持绝对时间。
- 完整导出时，零起点且时长与解码时间轴相差小于 1 毫秒的 MP4/M4A 容器 AAC 优先复制。其余来源和截取片段转为 AAC。看成片旁 `.review/audit.json` 的 starts、streams、audio.mode。复制路径另核对原始与成片的解码哈希。时间戳或哈希异常要查清后再交付，转码路径仍要听首尾。瞬态接近不代表每个切点都是鼓点。

<a id="portrait"></a>
## 竖版封面和文案

发布封面允许生图时，优先参考精绘版的做法。查看 `.review/storyboard-*.jpg` 和最能认出脸、发型、衣服与互动的高光帧。用户给了喜欢的原版，就把它列为审美基准。用可用的生图工具重新画一张完整竖版插画，原片与认可封面单独保留。没有生图能力时说明限制，提供代码构图或生图提示词。

有近期作品时，将最近 3–5 首封面与本曲高光帧放在一起。比较人物左右关系、机位、动作、表情和主色。重复时优先换成这句歌词里另一个有回应的瞬间。用户明确喜欢的构图可以保留。换色时把认可的封面指定为编辑目标，把成片原帧单独指定为光线和配色参考，保留人物衣色、主道具、时间氛围和署名。核对原片与封面在手机尺寸下是否像同一支作品。可用 [compare.py](performance.md#本地对照) 并排查看。

1. 取一句歌词里的情绪，选这个动作最有回应的瞬间。避免手机抢脸、无关的自拍和重复套用双人背影。单人歌按歌曲选角。
2. 提示词写明哪张图锁定角色，哪张只参考光线与空间。要求单张 3:4 满版竖图，不保留分镜网格、字幕和播放器。双人近景可让人物占宽约九成。放大表情时保留原来的刘海、脸型、眼距、发卡和衣服轮廓。
3. 歌名逐字写清，单独设计字形，给上部和左右留裁切余量。配一件与歌曲相关的物件，背景比人物暗一档。用同色轮廓光和像素阶梯统一前后景。只加核实过且必要的署名。
4. 和参考一起缩到手机列表大小看。第一眼是否能读出歌名、看清眼神和关系？局部检查手指、耳线、下颌、头发及字形。低于参考时针对问题改图再验。输出 PNG 和实际使用的提示词。

遇到“再来一版”，保留原文件并换场景、机位和人物互动。先找出上一版最影响辨识的地方。比如唱陪伴到老，年轻的两个人可以占主画面，未来的银发合照放在相纸里。检查小图是否还能看懂两个时间点。标题优先，若没有核实演唱者或用户只要歌名，省略署名。区分原唱、词曲、混音者与短视频原声发布账号，不能从账号名推断作者。

仅代码或明确要求可重复渲染时使用 `--resume --cover`。2.4 的 Y2K 包默认双人听歌近景，配置见 [Y2K 手册](y2k.md)。2.3 及以后工程的 `web/timeline.json` 可单独编辑 `cover`。例如海边道口送花，frame 从 0 到 2，artist 未确认就留空。

```json
{"action":"pair.bouquet","bg":"summer0","frame":2,"artist":""}
```

```powershell
& $py $mv --project ./studio/summer --resume --cover --out ./studio/cover.png
```

封面从本包背景和完整角色关键帧重新排版，默认 1080×1440。按情绪换成合照、雨伞或单人动作，缩到手机列表大小检查字形、头发、眼神、手与物件的接触。检查四周安全边距。要手绘题字或另一种构图就编辑工程内对应的 cover 函数，经典和海风在 studio.js，照相馆在 album.js，都市在 y2k.js，冬日在 winter.js。封面比例和成片比例分别处理。

抖音文案优先用用户给过或已经听校的一句歌词，保留有记忆点的数字和意象。换行加歌名、歌手和真实相关话题。避免硬塞制作耗时、活动标签或未经核实的署名。手机可下载和竖屏重剪是两个需求，沿用已确认的画幅和当次分享范围。
