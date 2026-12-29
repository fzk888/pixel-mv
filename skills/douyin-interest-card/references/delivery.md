# 工程、真机与发布

命令按官方 CLI 0.1.24 核对。先读本机当前官方入口和工程内技能，参数以安装版本帮助和回执为准。以下各段按任务单独选择，禁止整篇当成顺序脚本执行。只查审核时直接到第四节，不建卡、不同步、不提审。

## 1. 选定项目

- 先检查 `interest-card-cli` 是否已安装。缺失且本次需要平台开发时按官方安装方式 `npx -y @open-dy/interest-card-cli@beta install --json`，读取返回的 `data.entrySkill`。已有环境按入口先运行 `interest-card-cli upgrade --check --json`，有更新按其指引升级并重读。官方技能与本技能可以并存。
- 登录过期按官方入口用 `interest-card-cli login --platform creator --json`。仅明确选择手机扫码时用 `--qr`。授权后重新查账号和项目。兴趣卡 CLI、浏览器创作者中心、手机 App 的登录分别验证，不根据其中一个推断另外两个。不要索取密码、验证码或导出 Cookie。
- 续作在已有工程检查 `.dycard/project.json`、`interest-card-cli status --json` 和目标 ID。失联时按指定链接或 ID 拉取到新目录，保留本地改动。未指明项目时用 `interest-card-cli list --json` 协助选择。遇到同名作品按 ID 区分。
- 确实新建才用 `interest-card-cli create --blank --caller-agent=codex --json`。若仍在初始化，沿用返回 ID 执行 `interest-card-cli create status --project "$PROJECT" --wait --json`，不要重建。就绪后 `interest-card-cli pull "$PROJECT" "$NEW_DIR" --caller-agent=codex --json`，进入新目录用 `interest-card-cli rename --name "$TITLE" --json` 命名并检查信息流标题。create、pull、push 按实际产品填 caller-agent，模型标识确知时附 `--caller-model=实际标识`。
- 按 pull 返回路径读项目内的 generate、capability 和需要的 design、browser、game-perf 等技能。检查 `config/card-routing.json`。新个人页作品按现行 post 规范完成形态确认，原卡普通续改保留原形态。形态升级按官方专门流程并取得相应授权。先查 `interest-card-cli status --runtime --json` 和 `interest-card-cli publish config --json`，确认部署、封面锁定及能力需求。

## 2. 工程改动与验收

卡面 UI 放 `opencard/src/`，全屏放 `src/`，已有模板允许时把纯业务逻辑放 `opencard/card-data/`。宿主信息在 `feed/feed-card.json`。单人局部状态优先用现有客户端能力。共享数据、持久化或 AI 功能按官方规范核对服务域、隐私、数据库与线上迁移。只修改相关业务代码，不改平台构建、校验脚本。

视觉方向变化先更新 DESIGN.md。用于本项目的授权素材放工程内 .tmp/，检查格式、大小和透明边缘。按官方间隔串行执行 `interest-card-cli transfer-file .tmp/item.png --json`，私下记录哈希与 data.url，成功项不重传。宿主背景按官方背景工具生成并回填颜色，PageURL 用工程自己的 share-link。核对合规背景音乐及默认播放策略，宿主音乐和交互拟音分开控制。不要将签名地址、二维码、声音身份或账号数据放进共享技能。

保存私有基线，检查冲突与上次版本，再按授权同步。以下是示例，摘要换成本次真实改动。每条都先看结果，失败即停。

```bash
interest-card-cli status --json
interest-card-cli push --message "调校首触和续玩" --caller-agent=codex --json
interest-card-cli status --json
interest-card-cli verify --full --json
```

核实项目 ID、提交状态和 conflicts。若 committed 为 false 且有 commitError，文件可能已同步，先查清再处理。冲突先读同名 .remote，合并后再 resolve。构建失败看回执 stderr、hint 与 `interest-card-cli logs --errors --json`。本地网页通过无法代替平台校验。

按项目 browser 技能先看 `interest-card-cli browser describe`。示例用独立会话检查信息流与卡面，再单独看个人页和落地页。将点击目标换成 read map 查到的真实按钮，按业务变化设 expect。

```bash
interest-card-cli browser open --session check --viewport 375x812
interest-card-cli browser read map --session check
interest-card-cli browser shot --session check --name feed
interest-card-cli browser act click --session check --target "text:图鉴" --expect "text:经典"
interest-card-cli browser shot --session check --area face --name gallery
interest-card-cli browser read console --session check --level error
interest-card-cli browser close --session check
interest-card-cli browser snap --scene post --name profile
interest-card-cli browser snap --page landing --viewport 390x844 --name full
```

实际查看 artifacts 里的截图。有派发回执但没看到后果时先读 state、text 和控制台。不要把单独打开落地页当成已从卡面跳转成功。白屏先区分开发服务、浏览器连接和业务异常。

## 3. 预览与上线分开

- 可编辑封面时按官方 cover 流程制作并审看 1080×1920 封面，保存后检查回执和 publish config。coverEditable 为 false 就沿用已锁定封面。核对标题、图标、简介、搜索词、可见性和活动要求，不要复制其他活动的旧规则。
- `interest-card-cli preview --json` 生成单卡真机预览。个人页作品预览按 `interest-card-cli open --print-only --json` 的项目页引导扫码。标明单卡预览码、作品预览和正式分享的差别。给出具体的三步试玩路线，记录设备、版本、入口、触点、声音与震感。没有真机证据的项目标为未测。
- 仅在已授权发布目标作品、核实账号、版本、无在途或不明提交时，依次执行 `interest-card-cli precheck --json`、`interest-card-cli publish check --json`。诊断 blockingReasons，摘要或素材改变后重新预检。不得跳过失败检查。确认允许后执行一次 `interest-card-cli publish submit --json`。
- 首次发布若返回 awaiting_confirmation，依官方要求私下交付原始 userMessage，等待本人确认，再查审核。二次编辑以 publishChannel 与回执为准。超时、状态同步中或在审都先查原记录，不要靠重提试探。

## 4. 只读查询和时长

在已关联的目标工程执行。PROJECT 为预期项目 ID，VERSION 为目标 codeVersion，多版本时不要误取上一版线上成功。脚本只解析标准输入，不保存原始回执。

```bash
interest-card-cli review status --json | python3 "$SKILL/scripts/review.py" --project "$PROJECT" --version "$VERSION"
interest-card-cli publish config --json
```

遇到错误保留私有原始回执再排查。历史记录用 `--at` 指定当时采集的 Unix 秒，避免把已经结束的等待累计到今天。时间按 steps 中的 beginAt、endAt 秒级时间戳相减。运行中的步骤用采集时刻减开始时间，缺少依据就写未知。不能从任务创建、上次轮询或仅凭 durationMs 字段名估算。原卡样本的起止相差 64,328 秒，最终审核历时 17 小时 52 分 8 秒。

同时核对 inFlight、目标版本与线上版本、分场景 audit、onlineIssue、shareable 和 visibility。卡片公开设置不能证明原抖音作品的隐私状态。活动要求公开可用时核对原作品并从正式入口实际打开、操作。若同一环节首次超过约定提醒时长，用回执 projectUrl 提供反馈入口，记录已提醒的项目、版本和步骤，不自行撤回。被驳回时按实际理由定位页面和素材。

## 5. 另发活动视频或图文

只有用户授权活动投稿才走这一步。兴趣卡 CLI 无法代发普通视频。按本次官方公告填写活动名、截止日期和时区、卡片标题话题、投稿话题、官方提及、资格、原创要求、可见范围、AI 标识和能否挂卡。标题里的话题与视频要求分开核对。

1. 视频开头直接展示手指下的变化，第二段拍出连续操作，结尾让观众知道从哪里玩。简介用一句动作和结果介绍玩法。投稿前核对实际文件、时长、声音、字幕和遮挡。用户已指定成片与文案就按指定材料执行。
2. 核对账号唯一标识。检查已发、在审、定时和私有提交记录，按标题、话题、封面和片段匹配。以账号、活动、原卡与本次作品为单位保留一份私有记录，另记文件摘要。换文件名或改文案不能清除历史提交状态。
3. 发现已发、在审、并发占用、提交结果未知、无法核实账号或列表，均停止写入。浏览器启动失败不能推断账号掉线，不要反复要求扫码。登录验证确实出现时交本人处理。协作中断后从查重继续。
4. 确认未提交且仍在截止时间内，再从候选选对官号、添加规定话题、按实际情况声明 AI 内容、选择公开、能挂载时核对原卡。提交前再次核对账号和时间，先独占写入「待确认提交结果」标记，再点击一次。保存平台回执、作品链接或审核状态。超时保留标记，只读核实。确认成功后停止对应投稿任务。
5. 报告中区分「本次未提交，历史状态未知」「已提交在审」「已公开」。无平台结果不能声称入选或获流量。若用户要求定期跟进，按其频率反馈当前环节、北京时间、实际耗时与投稿状态，同一阻塞简短说明。
