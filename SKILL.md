---
name: remotion-upper-lower
description: 从一句创意出发，从用户配置的火柴人原片镜头库选取动作，用 Remotion 做成竖屏上下对比 MP4。也能合成用户另外提供的本地视频。用户说“两个火柴人，一个……一个……”“做成上下对比”“上下分屏”或明确调用 remotion-upper-lower 时使用。已有库覆盖的创意不要求重新上传。
---

# 一句话做上下对比

直接接受：**做个火柴人上下对比：同一份作业，一个先玩游戏再赶作业，一个做完再安心玩。**

如果创意是这段「先玩，还是先做任务」的故事，直接使用已确认的 14 秒场景：`{"output":"先玩还是先做.mp4","scene":"play-or-task"}`。这个场景用原片提取的灰白火柴人配合书桌和同一个游戏，不需要再找巨石等比喻镜头。用户改了关键动作或结果时，不要用固定场景冒充定制结果。

**其它创意：先用现有的火柴人素材库，不让用户重新上传。** 默认用原片中的角色、动作和背景，不用 SVG 线稿或别的形象替代。没有合适镜头时，说明哪一幕没有可用素材；能用原片里的可见动作作贴切比喻就直接做，不能靠不相干的镜头或假装存在的动作来凑。

1. 读同目录的 `library.json`（编号、动作、演员、可用帧数；24 fps），从 `assets/` 选镜头。先把两种行动转成可见的因果：同一时间点各做什么，结果哪里不同。上下标签固定；保人物、道具和场景。能截同一角色的两段动作对照时，两路可用同一角色。默认 2–3 个并行阶段，每段 3–4 秒。
2. 写临时 `job.json`，例如：`{"output":"对比视频.mp4","library":{"title":"自由 vs 自律","topLabel":"自由","bottomLabel":"自律","beats":[{"seconds":4,"phase":"起初","top":{"clip":"easy-run","text":"先走轻松的路"},"bottom":{"clip":"rock-work","text":"先解决眼前的难题"}},{"seconds":4,"phase":"后来","top":{"clip":"rock-block","text":"先甜后苦 · 被巨石挡住"},"bottom":{"clip":"door-reach","text":"先苦后甜 · 走进亮门"}}]}}`。每路可另设 `startSeconds`（相对镜头开头）；每段时长不得超过任一路镜头剩余时长。不把 JSON 或工具细节给观看者。
3. 用 Node.js 22 或更新 LTS 与 `ffprobe`。缺依赖或渲染浏览器时，先说明，再在 Skill 目录用 `npm install --no-package-lock --no-audit --no-fund` 或让 Remotion 准备浏览器。执行 `node <本 Skill 目录>/render.mjs <job.json 路径>`。成片默认静音，不加音乐，不覆盖源文件。抽查首尾和上下切点，只交付 MP4。

## 用户另给视频时

若用户明确要用另外的视频，使用 `{"output":"对比视频.mp4","top":{"file":"上.mp4","label":"还在准备"},"bottom":{"file":"下.mp4","label":"已经开始"}}`；相对路径以 `job.json` 为准。可设入点 `startSeconds`、总长 `durationSeconds`；同源双画面按实测设置 `crop: {"x":0,"y":0,"width":720,"height":492}`。此路径另需 `ffmpeg`。只用用户提供或授权可访问的素材。
