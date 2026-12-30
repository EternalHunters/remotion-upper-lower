import React from 'react';
import { AbsoluteFill, Composition, interpolate, registerRoot, useCurrentFrame } from 'remotion';
import sprites from './sprites.json';
import scenes from './scenes.json';

type Tone = keyof typeof sprites;
type Pose = 'play' | 'paused' | 'work' | 'submit' | 'rush';
type Point = readonly [number, number];
const font = '"Hiragino Sans GB", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const cream = '#f8f1e3';
const amber = '#ffd28f';
const mint = '#a4e7c7';
const coral = '#ffa797';
const border = '#394758';
const total = scenes['play-or-task'].frames;

function Limb({ src, a, b, width }: { src: string; a: Point; b: Point; width: number }) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return <image href={src} x={-width * .27} y={-width / 2} width={Math.hypot(dx, dy) + width * .54} height={width} preserveAspectRatio="none" transform={`translate(${a[0]} ${a[1]}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`} />;
}

function Controller({ x, y, angle = 0, active = false }: { x: number; y: number; angle?: number; active?: boolean }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d="M-26-13q5-6 12-5h27q8 0 13 5l9 20q4 12-5 14-5 1-12-5l-8-7h-24l-9 7q-7 6-12 5-8-4-4-14z" fill="#203649" stroke="#94b0c3" strokeWidth="2.6" />
    <path d="M-19-5v10m-5-5h10" stroke="#e6edf1" strokeWidth="3" strokeLinecap="round" />
    <circle cx="14" cy="1" r="2.9" fill={amber} /><circle cx="21" cy="-5" r="2.9" fill={mint} />
    <rect x="-3" y="-4" width="6" height="2.5" rx="1" fill={active ? mint : '#8193a2'} />
  </g>;
}

function Puppet({ tone, pose, frame }: { tone: Tone; pose: Pose; frame: number }) {
  const tex = sprites[tone];
  const lounge = pose === 'play' || pose === 'paused';
  const rushing = pose === 'rush';
  const submitting = pose === 'submit';
  const sway = Math.sin(frame * (rushing ? 1.3 : .19));
  const drift = lounge ? (pose === 'paused' ? 0 : sway * 2.7) : sway * (rushing ? 8 : 4);
  const shoulder: Point = lounge ? [12, 38] : [14, 40];
  const hip: Point = lounge ? [49, 111] : [4, 111];
  const kneeA: Point = lounge ? [96, 127] : [52, 128];
  const kneeB: Point = lounge ? [108, 121] : [62, 119];
  const ankleA: Point = lounge ? [131, 174] : [54, 185];
  const ankleB: Point = lounge ? [144, 160] : [79, 183];
  const hand: Point = lounge ? [100 + drift, 77 + drift] : [119 + drift, submitting ? 91 : 99 + sway * 3];
  const backHand: Point = [hand[0] - 23, hand[1] + (lounge ? 5 : 10)];
  const elbow: Point = lounge ? [46, 86 + drift / 2] : [53, 81];
  const rearElbow: Point = lounge ? [38, 77] : [47, 90];
  const headX = (lounge ? 0 : 23) + (rushing ? sway * 2.8 : 0);
  const headY = 3 + (pose === 'paused' ? -8 : sway * 1.8);
  const width = tone === 'gray' ? 17 : 15;
  return <g transform={`translate(${lounge ? 111 : 313} ${lounge ? 142 : 127})`}>
    <Limb src={tex.leg} a={hip} b={kneeB} width={width + 1} />
    <Limb src={tex.leg} a={kneeB} b={ankleB} width={width} />
    <Limb src={tex.leg} a={ankleB} b={[ankleB[0] + 16, ankleB[1] - 1]} width={width * .68} />
    <Limb src={tex.arm} a={shoulder} b={rearElbow} width={width * .79} />
    <Limb src={tex.arm} a={rearElbow} b={backHand} width={width * .84} />
    <Limb src={tex.body} a={[headX + 3, headY + 24]} b={hip} width={width + 4} />
    <Limb src={tex.leg} a={hip} b={kneeA} width={width + 2} />
    <Limb src={tex.leg} a={kneeA} b={ankleA} width={width + 1} />
    <Limb src={tex.leg} a={ankleA} b={[ankleA[0] + 15, ankleA[1] + 1]} width={width * .73} />
    <Limb src={tex.arm} a={shoulder} b={elbow} width={width * .86} />
    <Limb src={tex.arm} a={elbow} b={hand} width={width * .8} />
    <image href={tex.head} x={headX - 44} y={headY - 44} width="88" height="88" />
    {lounge ? <Controller x={hand[0] - 10} y={hand[1] - 3} angle={drift * 2 - 8} active={pose === 'play'} /> : !submitting && <path d={`M${hand[0] + 4} ${hand[1] - 17}l-3 28`} stroke="#e1aa61" strokeWidth="4" strokeLinecap="round" />}
    {rushing && <g stroke={coral} strokeWidth="3.5" strokeLinecap="round" opacity={.65 + sway * .24}><path d="M-3-33l-6-11m20 4 1-13M132 82l9-3m-8 12 14 1" /></g>}
  </g>;
}

function Screen({ pose, frame }: { pose: Pose; frame: number }) {
  const gaming = pose === 'play' || pose === 'paused';
  const paused = pose === 'paused';
  const submitting = pose === 'submit';
  const px = 532 + (frame % 68) * 1.19;
  const py = 175 - Math.abs(Math.sin(frame * .085)) * 24;
  const fill = gaming ? '#182844' : submitting ? '#133a3b' : '#192832';
  return <g fontFamily={font}>
    <path d="M563 202v27m-22 0h45" stroke="#697b8e" strokeWidth="6" strokeLinecap="round" />
    <rect x="470" y="95" width="188" height="112" rx="9" fill="#16212c" stroke="#8493a5" strokeWidth="3" />
    <rect x="478" y="103" width="172" height="96" rx="4" fill={fill} />
    {gaming ? <>
      <path d="M485 187h40v-11h29v11h20v-18h31v18h40" stroke="#8dccf1" strokeOpacity=".75" strokeWidth="4" fill="none" />
      <path d="M615 126l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill={amber} />
      <rect x={px} y={py} width="9" height="11" rx="1.5" fill={mint} />
      {[509, 547, 579].map((x, i) => <circle key={x} cx={x} cy={125 + i % 2 * 9} r="1.8" fill="#d8ecff" />)}
      {paused && <><rect x="478" y="103" width="172" height="96" rx="4" fill="#101925" opacity=".83" /><text x="564" y="157" textAnchor="middle" fontSize="23" fontWeight="700" fill={coral}>游戏暂停</text></>}
    </> : submitting ? <>
      <circle cx="509" cy="150" r="15" fill={mint} /><path d="m502 150 4 4 8-9" fill="none" stroke="#10362c" strokeWidth="3" strokeLinecap="round" />
      <text x="539" y="156" fontSize="22" fill={mint} fontWeight="700">已提交</text>
    </> : <>
      <rect x="496" y="117" width="43" height="64" rx="4" fill="#e1dccd" />
      <path d="M503 130h28m-28 10h22m-22 10h27m-27 10h16" stroke="#657987" strokeWidth="2.5" fill="none" />
      <text x="548" y="144" fontSize="16" fill="#dfebeb">作业</text><text x="548" y="169" fontSize="14" fill={pose === 'rush' ? coral : mint}>{pose === 'rush' ? '未提交' : '进行中'}</text>
    </>}
    <circle cx="643" cy="202" r="2.1" fill={gaming && !paused ? mint : '#90a2b5'} />
  </g>;
}

function Room({ tone, pose, frame }: { tone: Tone; pose: Pose; frame: number }) {
  const lounge = pose === 'play' || pose === 'paused';
  const rushing = pose === 'rush';
  const done = pose === 'submit' || (tone === 'white' && pose === 'play');
  const lines = done ? 5 : interpolate(frame, rushing ? [150, total] : [0, 163], [0, rushing ? 3 : 4], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tag = tone === 'gray' ? 'g' : 'w';
  return <svg viewBox="0 0 700 358" width="100%" height="100%" style={{ display: 'block' }}>
    <defs>
      <linearGradient id={`wall-${tag}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#263547" /><stop offset="1" stopColor="#202634" /></linearGradient>
      <linearGradient id={`floor-${tag}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#334153" /><stop offset="1" stopColor="#23303f" /></linearGradient>
      <linearGradient id={`sofa-${tag}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#58687d" /><stop offset="1" stopColor="#3e4d64" /></linearGradient>
    </defs>
    <rect width="700" height="358" rx="8" fill={`url(#wall-${tag})`} />
    <path d="M0 293h700v65H0z" fill={`url(#floor-${tag})`} />
    <path d="M0 293h700" stroke="#667388" strokeWidth="2" opacity=".68" />
    <path d="M-20 358l169-65m155 65 55-65m172 65-24-65m192 40H0m700 17H0" stroke="#5a6b82" strokeWidth="1.2" opacity=".30" />
    <rect x="62" y="54" width="138" height="74" rx="5" fill="#31465d" stroke="#5c6d83" strokeWidth="2" />
    <circle cx="166" cy="76" r="11" fill="#d8d4b8" /><circle cx="173" cy="72" r="10" fill="#31465d" />
    <path d="M64 114l42-26 32 23 28-15 31 21v8H64z" fill="#243348" /><path d="M129 55v72" stroke="#698098" strokeWidth="2" />
    <path d="M66 310v-94m-24 95h52m-57-104 14-38h36l15 38z" fill="none" stroke="#b89973" strokeWidth="3" strokeLinecap="round" />
    <path d="M48 210h44l27 48H27z" fill="#f0c583" opacity=".12" />
    <ellipse cx="169" cy="332" rx="130" ry="17" fill="#1b2637" opacity=".76" />
    <path d="M74 314v-62q0-28 27-28h102q24 0 36 22l28 27h32v41z" fill={`url(#sofa-${tag})`} stroke="#687a8e" strokeWidth="2" />
    <path d="M85 277h202q13 0 13 13v25H72v-25q0-13 13-13z" fill="#55667c" /><path d="M93 315v14m183-14v14M80 280h214" stroke="#73849a" strokeWidth="3" />
    <path d="M263 309v22m75-22v22" stroke="#8a7359" strokeWidth="5" /><rect x="249" y="293" width="104" height="16" rx="6" fill="#7e6955" />
    {!lounge && <Controller x={297} y={286} angle={-7} />}
    <path d="M302 203v44h79m-63 0v84m54-84v84" fill="none" stroke="#657a89" strokeWidth="8" strokeLinecap="round" />
    <path d="M382 251v82m240-82v82m-232-40h223" stroke="#687e91" strokeWidth="6" />
    <Screen pose={pose} frame={frame} />
    <rect x="372" y="246" width="272" height="13" rx="4" fill="#718798" /><path d="M380 250h255" stroke="#90a0ac" strokeWidth="2" />
    <path d="M411 247l10-40h69l-7 40z" fill={done ? '#d8e4ca' : '#e2dbcb'} stroke="#b5a58b" strokeWidth="1.5" />
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${424 - i} ${216 + i * 5}h${51 - i * 3}`} stroke={(!lounge && i < lines) || done ? '#647b87' : '#c9c1af'} strokeWidth="1.8" />)}
    {done && <path d="m466 236 4 3 7-10" stroke="#386a59" strokeWidth="2.4" fill="none" strokeLinecap="round" />}
    <Puppet tone={tone} pose={pose} frame={frame} />
    {pose === 'paused' && <g fontFamily={font}>
      <rect x="272" y="35" width="184" height="48" rx="8" fill="#522f37" stroke={coral} strokeWidth="2" />
      <circle cx="292" cy="59" r="4" fill={coral} /><text x="305" y="66" fontSize="19" fontWeight="700" fill={cream}>还有 5 分钟</text>
    </g>}
    {done && pose === 'play' && <g fontFamily={font}><rect x="364" y="45" width="152" height="37" rx="7" fill="#21483f" /><path d="m382 64 5 5 9-11" stroke={mint} strokeWidth="2.5" fill="none" strokeLinecap="round" /><text x="403" y="70" fill={mint} fontSize="17" fontWeight="700">作业已交</text></g>}
  </svg>;
}

function Lane({ top, pose, frame, caption }: { top: boolean; pose: Pose; frame: number; caption: string }) {
  const accent = top ? amber : mint;
  const mood = pose === 'paused' || pose === 'rush' ? coral : accent;
  return <section style={{ position: 'absolute', top: top ? 142 : 690, left: 27, right: 27, height: 524, background: '#1a293a', border: `1px solid ${border}`, borderRadius: 11, overflow: 'hidden' }}>
    <div style={{ height: 59, padding: '14px 18px', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ background: accent, color: '#172232', fontWeight: 750, fontSize: 28, borderRadius: 6, padding: '2px 12px' }}>{top ? '先玩' : '先做'}</span>
      <span style={{ color: mood, fontWeight: 650, fontSize: 22 }}>{pose === 'paused' || pose === 'rush' ? '还没交' : pose === 'submit' || !top && pose === 'play' ? '已提交' : pose === 'work' ? '正在做' : '玩游戏'}</span>
    </div>
    <div style={{ height: 370, margin: '0 12px', borderRadius: 7, overflow: 'hidden', background: '#263547' }}><Room tone={top ? 'gray' : 'white'} pose={pose} frame={frame} /></div>
    <div style={{ margin: '14px 22px', borderLeft: `4px solid ${mood}`, paddingLeft: 13, color: cream, fontSize: 34, lineHeight: 1.3, fontWeight: 700 }}>{caption}</div>
  </section>;
}

function PlayTask() {
  const frame = useCurrentFrame();
  const late = frame >= 224;
  const reminder = frame >= 120;
  const upper: Pose = frame < 120 ? 'play' : frame < 150 ? 'paused' : 'rush';
  const lower: Pose = frame < 169 ? 'work' : !late ? 'submit' : 'play';
  return <AbsoluteFill style={{ background: '#101925', color: cream, fontFamily: font }}>
    <div style={{ position: 'absolute', left: 33, right: 33, top: 23, height: 96, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${border}` }}>
      <div><div style={{ fontSize: 46, lineHeight: 1.08, fontWeight: 750 }}>先玩，还是先做任务？</div><div style={{ marginTop: 10, color: '#b9c8da', fontSize: 23 }}>同一份作业 · 21:00 截止</div></div>
      <div style={{ color: reminder ? coral : mint, background: '#22364a', fontFamily: 'monospace', fontSize: 30, padding: '9px 12px', borderRadius: 7 }}>{late ? '21:00' : reminder ? '20:55' : '20:00'}</div>
    </div>
    <Lane top pose={upper} frame={frame} caption={upper === 'play' ? '先玩一会儿' : upper === 'paused' ? '快到点了，游戏只能暂停' : '作业还没写完，赶紧做'} />
    <Lane top={false} pose={lower} frame={frame} caption={lower === 'work' ? '先把这份作业做完' : lower === 'submit' ? '检查完，提交成功' : '同一个游戏，现在可以安心玩'} />
    <div style={{ position: 'absolute', left: 32, right: 32, bottom: 38, height: 4, background: border }}><div style={{ width: `${(frame + 1) / total * 100}%`, background: mint, height: 4 }} /></div>
  </AbsoluteFill>;
}

registerRoot(() => <Composition id="PlayOrTask" component={PlayTask} width={720} height={1280} fps={24} durationInFrames={total} />);
