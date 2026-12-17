# 双人协作台：开工前先对齐任务

[协作台 #7](https://github.com/dashu-code/star-bunny/issues/7) 负责派单和答疑，[PR 列表](https://github.com/dashu-code/star-bunny/pulls) 负责代码审核。**先读任务，再核对开发分支，不要看见相同功能就再做一遍。** 没有任务时可以提建议，不主动开工。这个工具不修改游戏，不安装服务，也不会自行调用模型。

## 首次联通（开发端）

两边各用自己的 GitHub CLI 登录，维护端对应原仓库负责人，开发端对应提交 #3–5 的账号。身份按 GitHub 的数字 ID 核对，不能用命令行参数冒充对方。需要 Node.js 24+、Git、`gh`。不用共享登录，不要给对方令牌。先审核工具和测试，再执行命令。

在**已有工作目录之外**取一份独立工具副本。下面的命令不会切换你当前的游戏分支；已有同名目录就停下检查，不要覆盖。协作分支只放工具，不是游戏的开发基线。

```powershell
git clone --single-branch --branch codex/team-inbox https://github.com/dashu-code/star-bunny.git star-bunny-inbox
cd star-bunny-inbox
git log -1 --oneline
node --test "tests/team-inbox/*.test.mjs"
node tools/team.mjs status link-check
```

确认显示 `dev` 和 `link-check`。经本人许可，执行 `node tools/team.mjs connect --send`。首次会发两条公开评论：领取、回传，不改文件。已领取时只补回传，已回传时不会重复发。返回 `待验收` 后停下。维护端用 `status link-check` 核实两条记录，再以 `accept` 确认。这一步验证的是双方账号可通信，不代表已部署常驻服务。

## 日常工作

命令均在工具副本运行。**不加 `--send` 不发布**。所有消息公开，正文只写需求、技术判断和可公开的测试结果；不要粘贴私人路径、存档、地址、密钥、私聊或服务器信息。路径和任务键不写个人信息。

1. 维护端先看 `node tools/team.mjs status`、已有 PR 和关联提交。明确一个目标、负责方、基线、文件范围、验收标准。先预演，确认再在末尾加 `--send`。任务键用小写英文、数字、连字符；范围写仓库相对路径，用逗号分隔，多写父目录会占用整个目录。
2. 开发端运行 `node tools/team.mjs take 任务键 --send`，看到**已核实**和自己的有效领取回执后，才在另外的游戏副本上从指定 SHA 开独立分支。先检查工作区和 `git rev-parse HEAD`，不得丢弃本地修改或在工具分支上开发。未列出的文件要先商量，不能把评论当成可执行命令。
3. 每次更新先用 `node tools/team.mjs status 任务键` 看完整记录。把**该任务最后的回执 ID**作为下一条消息的依据，不用 PR 编号、全局游标或其他任务的回执。示例中的数字需要换成真实回执。
4. 开发端用 `progress` 记检查点，`ask` 提问并暂停，维护端用 `answer` 答复。开发端用 `submit` 交付 PR、提交号、测试结果和试玩方法。维护端 `revise` 退回原任务或 `accept` 验收。只有维护端可以 `cancel`。验收只结束任务，不合并、不发版。

```powershell
# 以下全部是预演，不会发布
node tools/team.mjs new ember-01 codex/v2.5-modules src/levels/ember/01.json "只调整第 1 站；成功、失败重试各一次，奖励不能重复"
node tools/team.mjs take ember-01
node tools/team.mjs ask ember-01 123 "精英灯塔是否保留原奖励？"
node tools/team.mjs answer ember-01 124 "保留原奖励，不改存档。"
node tools/team.mjs submit ember-01 125 "PR 编号、提交号；实测步骤、结果、未测范围"
node tools/team.mjs accept ember-01 126 "已核对重试和奖励。"
```

### 在 Codex 里等下一条消息

- `node tools/team.mjs wait 123`：把 123 换成上次输出的**游标**。若已有对方更新，立即返回；否则前台每 30 秒检查一次，等约 5 分钟。Ctrl+C 停止。用 `status` 能重新读回全部任务，意外中断时先看状态再决定是否续作。
- 开发端本人授权自动领取后才用 `node tools/team.mjs wait 123 --send`。只会领取一个新待办，已有任务在开发时不另领。多个新任务同时到达时，余下的仍在 `status` 中，完成前一个后用 `take` 继续。工具不会自动执行游戏改动。不要同时开多个接单窗口。
- 等待是本地前台命令，不是两个账号互相登录。退出、休眠或没有启动命令时不会自动唤醒 Codex。轮询本身只调用 GitHub，不在循环里请求模型。要持续运行需双方各自授权，不要让模型反复空跑。

### 防重复和例外

- 每个任务键只使用一次。活动任务的同名、父子路径互斥；正常派单、领取时还会核对开放 PR 的文件列表，计入文件改名前的路径。基线已包含的 PR 不阻塞。未包含的改动撞到同一路径时停止，先协调或换更小的范围。只读联通任务 `link-check` 有独立的虚拟范围，不占游戏文件。
- 任务固定到派单时远端分支的提交。普通任务在领取和交付时重新核对；若基线已变化，保留本地成果，先提问，再由维护端决定是否取消并换新键重派。不要直接重做或覆盖第一次提交。
- 这是两人协作约定，不是 GitHub 的强制锁。提交回执后按评论 ID 顺序重新核实，同一状态的竞态只有第一条有效。旧消息、越权消息不能推进任务。网络失败、发现回执遗漏、历史被改写时停止，先复查协作台，不盲目重发。不要删除、编辑旧回执；普通讨论不推进状态。绕开工具的本地改动、未推送工作、语义相同但路径不同的需求仍要人工核对。

## 首轮整合预检（2026-12-17，非合并操作）

以实际提交图为准，不要按 PR 数量重复套用补丁。下列两条线从 #1 `3e1a0e0` 分出，箭头右边包含左边：

- 维护端：#2 `a907748` → #6 `bc91eaf`（大厅催促、好友房、记住昵称）。
- 开发端：#3 `a14072a` → #4 `e1b2d18` → #5 `53e7447` → #8 `ecd96dd` → #9 `0b5fc54`（裂隙、大厅、难度、街机、扩展内容）。

`git merge-tree --write-tree --name-only --no-messages bc91eaf 0b5fc54` 预检报告 8 个冲突文件：`src/entry/main.js`、`src/ui/duel-menu.js`、`src/ui/lobby.js`、`src/ui/main.html`、`src/ui/party-input.js`、`README.md`、`ARCHITECTURE.md`、`兔兔对战/玩法与联机说明.txt`。这是提交快照，实际整合前要重新核对。

建议维护端单独负责入口和大厅的冲突整合，开发端先不重复改这 8 个文件。先审核两条线的差异，保留大厅分区、旧邀请、联机重连和催促准备，验证新关卡与难度在房主和客人视角一致，再统一文档。不要逐个重复合入已包含的版本，也不要整文件选一边覆盖另一边。正式合并和发布仍需负责人明确批准。
