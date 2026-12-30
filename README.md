# 一句创意做火柴人上下对比

在装好这个 Skill 的 AI 对话里说一句创意。AI 从已有火柴人素材里选动作，用 Remotion 合成竖屏 MP4。素材库能覆盖的创意，不用再上传视频。

> 做个火柴人上下对比：同一份作业，一个先玩游戏再赶作业，一个做完再安心玩。

这句会复现 14 秒样片《先玩，还是先做任务？》：上下是同一份作业、同一个游戏、同一个截止时间。上面先玩，最后暂停游戏赶作业；下面先提交，最后拿起手柄安心玩。

## 安装一次

1. 下载或克隆这个仓库。复制**整个仓库目录**到客户端的个人 Skills 目录，目录名保留 `remotion-upper-lower`，不要只复制 `SKILL.md`。
   - Cursor：`~/.cursor/skills/remotion-upper-lower/`
   - 支持用户级 `.agents/skills` 的客户端：`~/.agents/skills/remotion-upper-lower/`
2. 本机需有 Node.js 22 或更新 LTS 和 `ffprobe`；合成自己提供的两段视频还需 `ffmpeg`。首次运行可能联网下载 Remotion 依赖和渲染浏览器。
3. 在装好 Skill 的 AI 对话里说创意即可。不用打开 Studio，也不用手写分镜或命令。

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
