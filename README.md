# 一句创意做火柴人上下对比

给一句创意，生成一条火柴人上下对比 MP4。自带镜头库，不用先准备两段视频。

## 快速开始

### 1. 安装 Skill

macOS / Linux：把整个仓库克隆到个人 Skills 目录，Cursor 和 Codex 都能从这个位置读取：

```bash
mkdir -p ~/.agents/skills
git clone https://github.com/EternalHunters/remotion-upper-lower.git ~/.agents/skills/remotion-upper-lower
```

不用 Git 也可以[下载 ZIP](https://github.com/EternalHunters/remotion-upper-lower/archive/refs/heads/main.zip)，把解压后的完整目录放到 `~/.agents/skills/`，改名为 `remotion-upper-lower`。不要只复制 `SKILL.md`，素材和渲染脚本也要保留。

本机需要 Node.js 22 或更新的 LTS 版本和 `ffprobe`。如果要合成自己提供的视频，还需要 `ffmpeg`。首次渲染可能下载 Remotion 依赖和浏览器。

### 2. 在 AI 对话里调用

- **Cursor Agent**：输入 `/`，搜索并选中 `remotion-upper-lower`。
- **Codex CLI / IDE 扩展**：输入 `$`，搜索并选中 `remotion-upper-lower`；也可以用 `/skills` 打开技能列表。

选中后，在同一条消息里说你的创意。例如：

> 做个火柴人上下对比：同一份作业，一个先玩游戏再赶作业，一个做完再安心玩。

**结果**：AI 会渲染 14 秒样片《先玩，还是先做任务？》，并返回 MP4 路径。不用上传视频、打开 Studio 或手写分镜。

想试别的创意，就换一句：

> 两个火柴人面对同一块石头：上面徒手硬推却推不动，下面用木棍把石头撬走。

如果技能列表找不到它，先确认 `~/.agents/skills/remotion-upper-lower/SKILL.md` 存在，再重启客户端。调用方式参考 [Cursor Agent Skills](https://cursor.com/docs/context/skills) 和 [Codex Skills](https://learn.chatgpt.com/docs/build-skills#how-codex-uses-skills)。

## 能做什么

- **一句创意**：匹配已配置的场景，或从素材库挑合适的动作重剪。缺镜头时会说明，不用不相干的画面代替。
- **两段现成视频**：也可以提供两段本地视频，指定哪段在上、哪段在下，以及各自的标签。
- **成片**：720×1280、24 fps、默认静音的 MP4。不会覆盖原素材或已有成片。

## 本地复现样片

想绕过 AI 直接测试渲染，在仓库根目录创建 `job.json`：

```json
{"scene":"play-or-task","output":"先玩还是先做.mp4"}
```

```bash
npm install --no-package-lock --no-audit --no-fund
node render.mjs job.json
```

配置里的相对路径以 `job.json` 所在目录为准。

## 文件与素材

- [`SKILL.md`](SKILL.md)：AI 的选镜头、渲染与验收流程。
- [`library.json`](library.json) 和 [`assets/`](assets/)：原片剪出的动作索引及素材。
- [`scenes.json`](scenes.json)：可直接复现的场景。

随仓库保存的原片镜头和角色素材均来自用户提供的视频。发布成片或转发素材前，请确认相应授权；仓库不额外授予素材使用权。Remotion 本身适用其[软件许可](https://www.remotion.dev/docs/license)。
