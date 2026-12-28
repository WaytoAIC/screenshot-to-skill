## 🚀 Way to AIC | 通往 AI 电商之路
---
### 🌐 官网 Website
- https://waytoaic.com
- https://www.waytoaic.com
---

### 👥 社群招募 Community
`Way to AIC 社群招募 | WaytoAIC.com`

<p align="center">
  <img src="https://github.com/user-attachments/assets/d9f8bbf4-2056-4780-975d-86c885b52bab" width="70%">
</p>

---

### 📣 公众号 WeChat Official Account
`维正 WaytoAIC`

<p align="center">
  <img src="https://github.com/user-attachments/assets/71c71a5c-e68a-4f30-9afb-f2b056619991" width="300">
</p>

---

### 🧠 知识星球 Xiaozhixing
`AI电商之路 WaytoAIC`

<p align="center">
  <img src="https://github.com/user-attachments/assets/9eccef07-0e84-45a7-a415-affcb18c928d" width="200">
  <img src="https://github.com/user-attachments/assets/4e99fbc3-1981-4fee-b113-c9821141102d" width="400">
</p>

---

### 🧩 About Way to AIC

**AIC = AI Commerce**

我们希望和每一个拥抱 AI 的卖家一起做好四件事。

- 找到场景
- 定义问题
- 积累能力
- 设计系统

共同通往 AI 电商之路。

### WaytoAIC 理念 | Principles

| 中文 | English |
|---|---|
| 场景先于方法 | Context before method |
| AI 的价值来自真实业务场景。 | AI creates value in real business settings. |
| 问题先于答案 | Problem before answer |
| 定义问题，比拥有工具更重要。 | Defining the problem matters more than collecting tools. |
| 系统胜过技巧 | System over tricks |
| 技巧是术，系统才是道，决定卖家的上限。 | Systems shape long-term results. |
| 共创优于独行 | Co-creation over solo progress |
| 我们相信，真正的进化发生在共同探索的过程中。 | Real evolution happens through shared exploration. |

---

# Screenshot to Skill · 看图复刻工具

把产品截图交给能看图和操作本地文件的 Agent，它会按功能拆解原界面，生成可换数据的业务 Skill 和工作台。默认再给你一个离线网页，**每个功能都能对着原图看实现、改输入、试结果**。

Give an agent with vision and file access a set of product screenshots. This skill guides it to build a reusable workflow and an interactive workbench. An offline comparison page pairs each feature with its source image and explains how to test it.

[下载 Skill ZIP / Download](https://github.com/WaytoAIC/screenshot-to-skill/releases/download/v1.1.2/screenshot-to-skill.zip) · [离线实验 / Interactive demo](https://github.com/WaytoAIC/screenshot-to-skill/releases/download/v1.1.2/demo.html) · [发布记录 / Release](https://github.com/WaytoAIC/screenshot-to-skill/releases/tag/v1.1.2)

## 安装 | Install

直接解压 ZIP，把 `screenshot-to-skill` 整个文件夹放到 `~/.codex/skills/` 或 `~/.openclaw/skills/`，再开一个新会话。也可以在装有 Bash、Git 和 curl 的电脑上选一条命令安装。

Extract the ZIP into your agent’s skills directory and start a new session. Alternatively, run one command below with Bash, Git and curl. The installer leaves existing copies untouched.

**Codex**

```bash
curl -fsSL https://raw.githubusercontent.com/WaytoAIC/screenshot-to-skill/v1.1.2/install.sh | bash -s -- --target codex --ref v1.1.2
```

**OpenClaw**

```bash
curl -fsSL https://raw.githubusercontent.com/WaytoAIC/screenshot-to-skill/v1.1.2/install.sh | bash -s -- --target openclaw --ref v1.1.2
```

`bash install.sh --help` 列出自定义目录、仓库和版本选项。已有同名目录时脚本会停止。在本地仓库根目录可用 `bash install.sh --local . --dest ./runs/skills` 离线试装。

Use `--dest` for a custom skills directory, `--repo` for a fork and `--ref` for a tag or branch. Use `--local .` from a local checkout to install offline.

## 第一次怎么用 | Try it

附上脱敏后的截图，尽量包括总览、一条完整记录和一次操作前后的画面。在 Codex 里可以这样说。

> 请用 $screenshot-to-skill 复刻这个工具。把原图和复刻版按功能放在一起，告诉我每一项怎么做出来的。让我能换一组数据试用，把需要再验证的地方标出来。

Attach redacted images showing an overview, one full record and the before-and-after states of an action. Try this prompt in Codex.

> Use $screenshot-to-skill to rebuild this tool. Pair each feature with the source screenshot, show how it works, let me try fresh data and flag unverified assumptions.

| 默认交付 / Output | 打开后可以做什么 / What to try |
| --- | --- |
| 离线对照页 / Comparison page | 逐项查看原图、复刻画面、实现依据和验证结果。Compare every feature with the original and inspect the evidence. |
| 工作台 / Workbench | 换输入、重算或试操作。Change inputs, recalculate and test interactions. |
| 业务 Skill / Task-specific skill | 换一批数据，按同一套步骤完成任务。Run the same workflow on new data. |
| 完整 ZIP / Delivery bundle | 解压后复查规则、样本和验收结果。Inspect rules, samples and verification results offline. |

## 为什么能复刻 | How inference works

一张表里的每一行都可能是一组已知条件和答案。先用列名和单位提出几种解释，再用不同行的结果排除不符合的解释。截图只能支持可观察的行为，无法揭示原始源码、隐藏提示词或后台权限。只有按钮时，标明模拟操作。

打开[合成数据实验](https://github.com/WaytoAIC/screenshot-to-skill/releases/download/v1.1.2/demo.html)，勾选「拿掉第 10 行」，看看 18,000 种组合里有几种仍然符合。恢复这一行，再点「加一个新假设」和「试 20 件」，看看为什么 13 行全对也无法证明找到了唯一公式。

Each row can constrain a possible rule. The offline demo uses 13 synthetic purchase suggestions. Remove row 10, restore it, then allow half of local stock to count. Two rules now fit every row. Change stock to 20 units and their predictions diverge. A new observation from the original tool could distinguish them. Screenshots alone cannot reveal private code, prompts or permissions.

## 复算与测试 | Reproduce the checks

演示页可用浏览器直接打开。复算脚本建议使用 Node.js 18 或更高版本，无需安装其他依赖。只运行自己审查过的规则模块。

Open the demo in a browser. To rerun the examples, use Node.js 18+ from the skill directory. No additional packages are needed. Load only trusted rule modules.

```bash
node examples/replay.cjs
node scripts/compare.cjs examples/order.json examples/order.cjs
node tests/check.cjs
```

- [工作流程 / Workflow](SKILL.md)
- [逐项对照清单 / Delivery checklist](references/delivery.md)
- [原理与例子 / Worked example](references/principle.md)
- [规则验算 / Testing guide](references/testing.md)
- [使用许可 / Permission to use](LICENSE.md)

公开示例全部使用合成数据。请只提供有权使用的资料，分享对照页和工作包之前检查其中的原图和数据。

All examples use synthetic data. Use authorized inputs and review embedded screenshots and data before sharing your outputs.

## 可选的统一更新 · Optional shared updates

已经安装 [VOC 工作台](https://github.com/WaytoAIC/voc-workbench) 的 Mac 用户可以按[接入指南](https://github.com/WaytoAIC/voc-workbench/blob/main/docs/云更新.md)将两个独立安装目录登记在一起。每天首次使用时统一检查。可以先使用看图复刻工具，不必先打开工作台。确认后备份和更新列出的程序，不上传截图、个人笔记或生成的成果。没有登记时继续按原方式独立使用。

Mac users may link this installation to the VOC workbench for one daily check and one approval. Screenshots and personal files stay local. Standalone use is unchanged.
