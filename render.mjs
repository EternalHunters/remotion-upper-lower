import { spawnSync } from 'node:child_process';
import { constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const fps = 24;

function run(command, args, live = false) {
  const result = spawnSync(command, args, { encoding: 'utf8', stdio: live ? 'inherit' : ['ignore', 'pipe', 'pipe'] });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} 执行失败（${result.signal ?? result.status}）${result.stderr ? `：${result.stderr.trim()}` : ''}`);
  return result.stdout;
}

function probe(file) {
  const raw = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,duration,nb_frames,r_frame_rate:stream_side_data=rotation:format=duration', '-of', 'json', file]);
  const data = JSON.parse(raw);
  const video = data.streams?.[0];
  if (!video) throw new Error(`文件里没有视频画面：${file}`);
  const duration = Number(video.duration ?? data.format?.duration);
  if (!(Number.isFinite(duration) && duration > 0)) throw new Error(`无法读取视频时长：${file}`);
  return { ...video, duration };
}

function readLane(clip, base, position) {
  if (typeof clip?.file !== 'string' || clip.file.length === 0) throw new Error(`${position}缺少视频路径。`);
  const file = resolve(base, clip.file);
  if (!existsSync(file) || !statSync(file).isFile()) throw new Error(`${position}视频不是可读取的本地文件：${file}`);
  const source = probe(file);
  const start = clip.startSeconds ?? 0;
  if (!(Number.isFinite(start) && start >= 0 && start < source.duration)) throw new Error(`${position}入点超出视频时长。`);
  const label = typeof clip.label === 'string' ? clip.label.trim() : '';
  if (!label || [...label].length > 18) throw new Error(`${position}角标填写 1 至 18 个字。`);
  const box = clip.crop;
  if (box) {
    const rotation = source.side_data_list?.find(side => typeof side.rotation === 'number')?.rotation ?? 0;
    const rotated = Math.abs(rotation) % 180 === 90;
    const [width, height] = rotated ? [source.height, source.width] : [source.width, source.height];
    if (![box.x, box.y, box.width, box.height].every(Number.isInteger) || box.x < 0 || box.y < 0 || box.width < 2 || box.height < 2 || box.x + box.width > width || box.y + box.height > height) {
      throw new Error(`${position}裁切范围超出画面。`);
    }
  }
  return { file, start, usable: source.duration - start, label, box };
}

function cutLane(lane, frames, target) {
  const filters = ['fps=24', 'scale=720:640:force_original_aspect_ratio=decrease:force_divisible_by=2', 'setsar=1'];
  if (lane.box) {
    const { x, y, width, height } = lane.box;
    filters.unshift(`crop=${width}:${height}:${x}:${y}:exact=1`);
  }
  run('ffmpeg', ['-nostdin', '-v', 'error', '-n', '-ss', String(lane.start), '-i', lane.file, '-map', '0:v:0', '-an', '-vf', filters.join(','), '-frames:v', String(frames), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', target]);
  if (Number(probe(target).nb_frames) !== frames) throw new Error(`截取后视频帧数不足：${lane.file}。请缩短成片时长。`);
}

const actions = new Set(['relax', 'focus', 'rush', 'success', 'walk', 'stuck', 'practice', 'rest']);
 
function readStory(story, catalog) {
  if (!Array.isArray(story?.beats) || story.beats.length < 1 || story.beats.length > 8) throw new Error('原创分镜需要 1 至 8 段。');
  const text = (value, field, limit) => {
    if (typeof value !== 'string' || !value.trim() || [...value.trim()].length > limit) throw new Error(`${field}需要 1 至 ${limit} 字。`);
    return value.trim();
  };
  const beats = story.beats.map((beat, i) => {
    if (!(Number.isFinite(beat?.seconds) && beat.seconds >= 1 && beat.seconds <= 12)) throw new Error(`第 ${i + 1} 段时长需为 1 至 12 秒。`);
    const frames = Math.round(beat.seconds * fps);
    const lane = (shot, side) => {
      const where = `第 ${i + 1} 段${side}`;
      if (catalog) {
        if (typeof shot?.clip !== 'string' || !Object.hasOwn(catalog, shot.clip)) throw new Error(`${where}没有可用的原片镜头：${shot?.clip}。`);
        const start = shot.startSeconds ?? 0;
        if (!(Number.isFinite(start) && start >= 0)) throw new Error(`${where}的素材入点无效。`);
        const offset = Math.round(start * fps);
        if (offset + frames > catalog[shot.clip].frames) throw new Error(`${where}超出镜头「${shot.clip}」的可用时长。`);
        return { clip: shot.clip, offset, text: text(shot.text, `${where}短句`, 18) };
      }
      if (!actions.has(shot?.action)) throw new Error(`${where}动作不受支持：${shot?.action}。`);
      return { action: shot.action, text: text(shot.text, `${where}短句`, 14) };
    };
    return { frames, phase: text(beat.phase, '阶段名', 12), top: lane(beat.top, '上屏'), bottom: lane(beat.bottom, '下屏') };
  });
  return {
    title: text(story.title, '标题', 14),
    ...(catalog ? {} : { premise: text(story.premise, '共同场景', 24) }),
    topLabel: text(story.topLabel, '上屏名称', 8),
    bottomLabel: text(story.bottomLabel, '下屏名称', 8),
    beats,
    frames: beats.reduce((sum, beat) => sum + beat.frames, 0),
  };
}

function prepareClips(job, base, publicDir) {
  const top = readLane(job.top, base, '上屏');
  const bottom = readLane(job.bottom, base, '下屏');
  const usable = Math.min(top.usable, bottom.usable);
  const requested = job.durationSeconds ?? usable;
  if (!(Number.isFinite(requested) && requested > 0 && requested <= usable + 0.000001)) throw new Error('成片时长不能超过较短一路截取后的可用时长。');
  const frames = Math.floor(requested * fps + 0.000001);
  if (frames < 1) throw new Error('成片时长不足一帧。');

  cutLane(top, frames, join(publicDir, 'top.mp4'));
  cutLane(bottom, frames, join(publicDir, 'bottom.mp4'));
  return { frames, topLabel: top.label, bottomLabel: bottom.label };
}

function main(jobPath) {
  const jobFile = resolve(jobPath);
  const job = JSON.parse(readFileSync(jobFile, 'utf8'));
  const base = dirname(jobFile);
  if (typeof job.output !== 'string' || extname(job.output).toLowerCase() !== '.mp4') throw new Error('output 必须是新的 .mp4 路径。');
  const output = resolve(base, job.output);
  if (existsSync(output)) throw new Error(`成片已存在，不覆盖：${output}`);
  const libraryMode = Object.hasOwn(job, 'library');
  const storyMode = Object.hasOwn(job, 'story');
  let scene;
  if (Object.hasOwn(job, 'scene')) {
    const scenes = JSON.parse(readFileSync(join(root, 'scenes.json'), 'utf8'));
    if (typeof job.scene !== 'string' || !Object.hasOwn(scenes, job.scene)) throw new Error(`没有这个已配置的场景：${job.scene}。`);
    scene = scenes[job.scene];
  }
  const [entry, composition] = scene ? [scene.entry, scene.id] : libraryMode ? ['library.tsx', 'SourceStickman'] : storyMode ? ['story.tsx', 'StickStory'] : ['entry.tsx', 'UpperLower'];
  const cli = join(root, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
  if (!existsSync(cli)) throw new Error('Remotion 未安装，请先在 Skill 目录运行 npm install。');
  const temp = mkdtempSync(join(tmpdir(), 'remotion-upper-lower-'));
  try {
    const publicDir = libraryMode ? join(root, 'assets') : join(temp, 'public');
    if (!libraryMode) mkdirSync(publicDir);
    let input;
    if (scene) input = { frames: scene.frames };
    else if (libraryMode) input = readStory(job.library, JSON.parse(readFileSync(join(root, 'library.json'), 'utf8')));
    else if (storyMode) input = readStory(job.story);
    else input = prepareClips(job, base, publicDir);
    const { frames } = input;
    const props = join(temp, 'props.json');
    writeFileSync(props, JSON.stringify(input));
    const rendered = join(temp, 'rendered.mp4');
    const args = [cli, 'render', join(root, entry), composition, rendered, '--codec=h264', '--muted', '--log=error', '--concurrency=4', `--public-dir=${publicDir}`, `--props=${props}`];
    const browser = process.env.REMOTION_BROWSER_EXECUTABLE;
    if (browser) args.push(`--browser-executable=${resolve(browser)}`);
    run(process.execPath, args, true);
    const result = probe(rendered);
    if (result.width !== 720 || result.height !== 1280 || result.r_frame_rate !== '24/1' || Number(result.nb_frames) !== frames) throw new Error('渲染结果与预期尺寸、帧率或帧数不符。');
    mkdirSync(dirname(output), { recursive: true });
    copyFileSync(rendered, output, constants.COPYFILE_EXCL);
    console.log(`成片：${output}（${(frames / fps).toFixed(2)} 秒，720 × 1280，24 fps，静音）`);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

try {
  if (process.argv.length !== 3) throw new Error('用法：node render.mjs job.json');
  main(process.argv[2]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
