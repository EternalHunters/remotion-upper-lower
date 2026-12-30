import React from 'react';
import { AbsoluteFill, Composition, interpolate, registerRoot, useCurrentFrame } from 'remotion';

type Action = 'relax' | 'focus' | 'rush' | 'success' | 'walk' | 'stuck' | 'practice' | 'rest';
type Shot = { action: Action; text: string };
type Beat = { frames: number; phase: string; top: Shot; bottom: Shot };
type Story = { frames: number; title: string; premise: string; topLabel: string; bottomLabel: string; beats: Beat[] };

const font = '"Hiragino Sans GB", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const skin = '#fbf7ed';
const mint = '#9dedc6';
const amber = '#ffcf81';
const red = '#ff8d80';

function Face({ x, y, tense }: { x: number; y: number; tense?: boolean }) {
  return <g transform={`translate(${x},${y})`}>
    <circle r="31" fill="#162538" stroke={skin} strokeWidth="7" />
    <circle cx="8" cy="-4" r="3" fill={skin} /><circle cx="19" cy="-4" r="3" fill={skin} />
    <path d={tense ? 'M8 13Q14 2 21 13' : 'M8 10q6 6 13 0'} stroke={skin} strokeWidth="2.5" fill="none" strokeLinecap="round" />
  </g>;
}

function Artwork({ action, f, progress, side }: { action: Action; f: number; progress: number; side: number }) {
  const study = action === 'focus' || action === 'rush';
  const rush = action === 'rush';
  const done = action === 'success';
  const lounge = action === 'relax' || done || action === 'rest';
  const accent = rush ? red : side === 0 ? amber : mint;
  const hue = rush ? '#382128' : lounge ? '#2c2b3f' : '#172d35';
  const wave = Math.sin(f * (rush ? 1.3 : .24));
  const progressWidth = rush ? interpolate(progress, [0, 1], [70, 6]) : interpolate(progress, [0, 1], [26, 156]);
  return <svg viewBox="0 0 632 308" width="100%" height="100%" aria-hidden="true">
    <rect width="632" height="308" rx="9" fill={hue} />
    <circle cx="526" cy="47" r="120" fill="none" stroke={accent} opacity=".16" />
    <circle cx="526" cy="47" r="91" fill="none" stroke={accent} opacity=".12" />
    <path d="M34 266h564" stroke={accent} strokeWidth="2" opacity=".33" />
    {lounge && <>
      <path d="M122 255v-86q0-18 18-18h26l60 39h138v65z" fill="#435066" stroke={accent} strokeOpacity=".45" strokeWidth="2" />
      <path d="M112 252h284v-31a10 10 0 0 0-10-10H122a10 10 0 0 0-10 10z" fill="#566981" />
      <path d="M131 252v13m241-13v13" stroke="#8390a4" strokeWidth="8" />
      <ellipse cx="267" cy="187" rx="35" ry="13" fill="#708097" opacity=".45" />
      <path d="M206 151l50 43 56-1 37 21m-90-20 43 11 40 7M224 169l42 5 21-27" stroke={skin} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Face x={196} y={128 + wave * 1.5} />
      {action !== 'rest' && <g transform={`rotate(${wave * 6} 292 131)`}>
        <rect x="282" y="112" width="22" height="37" rx="5" fill={accent} /><rect x="287" y="117" width="12" height="21" rx="2" fill="#263040" />
        <path d="M320 128l10-9m-5 22 14-2" stroke={accent} strokeWidth="3" strokeLinecap="round" opacity={.65 + wave * .25} />
      </g>}
      <path d="M449 265v-144m-34 144h67m-56-146 18-46h30l20 46z" stroke={accent} strokeOpacity=".64" fill="none" strokeWidth="4" />
      <path d="M434 132h47l39 68H395z" fill={accent} opacity=".09" />
      {done && <g transform="translate(533 127)"><circle r="29" fill={mint} /><path d="m-12 0 8 8 17-19" stroke="#10372b" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
    </>}
    {study && <>
      <path d="M148 205v30h67m-48 0v29" fill="none" stroke="#66778b" strokeWidth="10" strokeLinecap="round" />
      <path d="M248 202h237m-210 0v64m185-64v64" stroke="#74879d" strokeWidth="9" strokeLinecap="round" />
      <path d="M170 157l26 59 40 2 7 43m-48-43 20 41m-28-84 38 18 55-5" fill="none" stroke={skin} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M183 174l39 5 ${72 + wave * 12} -4`} fill="none" stroke={skin} strokeWidth="6" strokeLinecap="round" />
      <Face x={160 + wave * (rush ? 2.5 : 0.5)} y={128} tense={rush} />
      <rect x="309" y="76" width="145" height="94" rx="8" fill="#101c2a" stroke={accent} strokeWidth="3" />
      <path d="M323 101h103m-103 14h93m-93 14h68m-15 41v21m-24 0h48" fill="none" stroke={accent} strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
      <rect x="320" y="147" width="123" height="9" rx="4" fill="#394753" /><rect x="320" y="147" width={progressWidth * .77} height="9" rx="4" fill={accent} />
      <g transform="translate(525 103)">
        <circle r="35" fill="#1c2735" stroke={accent} strokeWidth="4" />
        <path d="M0 0v-18m0 18 16-7" fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${f * (rush ? 5 : .7)})`} />
        {rush && <path d="M-45-26l-10-10m100 10 10-10" stroke={red} strokeWidth="4" strokeLinecap="round" opacity={.65 + wave * .30} />}
      </g>
      {rush && <g transform={`translate(${480 + wave * 4} 194) rotate(${-10 + wave * 8})`}><path d="M0 0h35v-18H0zM5-6h25m-25-6h23" fill="none" stroke={red} strokeWidth="2" /></g>}
    </>}
    {!lounge && !study && <>
      <path d="M84 266V83m466 183V83" stroke={accent} strokeOpacity=".30" strokeDasharray="5 8" />
      {action === 'stuck' && <path d="M391 266V156h61v110m-61-84h61m-61 33h61m-61 30h61" stroke={accent} strokeOpacity=".8" strokeWidth="5" fill="#283744" />}
      {action === 'walk' && <path d={`M86 267h${57 + progress * 415}`} stroke={accent} strokeWidth="6" strokeLinecap="round" />}
      {action === 'practice' && <path d="M131 267h314m-281-15h248" stroke={accent} opacity=".65" strokeWidth="7" strokeLinecap="round" />}
      <g transform={`translate(${action === 'walk' ? 142 + progress * 327 : action === 'stuck' ? 312 : 296},0)`}>
        <Face x={0} y={106 + wave * 4} tense={action === 'stuck'} />
        <path d={`M0 138v59l${27 + wave * 16} 62M0 197l${-27 - wave * 16} 62 M0 151l-34 ${28 - wave * 16} M0 151l${action === 'stuck' ? 62 : 36} ${action === 'stuck' ? 8 : 30 + wave * 15}`} fill="none" stroke={skin} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>}
  </svg>;
}

function Lane({ label, shot, side, f, progress }: { label: string; shot: Shot; side: number; f: number; progress: number }) {
  const accent = side === 0 ? amber : mint;
  return <section style={{ position: 'absolute', left: 38, right: 38, top: side === 0 ? 176 : 677, height: 476, padding: 16, boxSizing: 'border-box', border: '1px solid #40516a', borderRadius: 12, background: '#1e2c3e' }}>
    <div style={{ height: 54, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <span style={{ display: 'inline-block', color: '#142038', background: accent, padding: '5px 13px', borderRadius: 5, fontSize: 26, fontWeight: 750 }}>{label}</span>
      <span style={{ color: accent, fontSize: 18, paddingTop: 7, fontFamily: 'monospace' }}>0{side + 1} / {side === 0 ? 'A' : 'B'}</span>
    </div>
    <div style={{ height: 310, display: 'flex', alignItems: 'center' }}><Artwork action={shot.action} f={f} progress={progress} side={side} /></div>
    <div style={{ color: '#f8f5eb', fontSize: 39, lineHeight: 1.25, fontWeight: 700, margin: '11px 3px 0' }}>{shot.text}</div>
  </section>;
}

function StickStory({ frames, title, premise, topLabel, bottomLabel, beats }: Story) {
  const frame = useCurrentFrame();
  let start = 0;
  let index = 0;
  while (index < beats.length - 1 && frame >= start + beats[index].frames) start += beats[index++].frames;
  const beat = beats[index];
  const f = frame - start;
  const progress = f / Math.max(1, beat.frames - 1);
  return <AbsoluteFill style={{ color: '#f8f5eb', background: '#101925', fontFamily: font }}>
    <div style={{ position: 'absolute', left: 40, right: 40, top: 30, color: '#bbcee0', fontSize: 22, display: 'flex', justifyContent: 'space-between' }}><span>{premise}</span><span style={{ color: mint }}>{beat.phase}</span></div>
    <div style={{ position: 'absolute', top: 65, left: 38, fontSize: title.length > 10 ? 39 : 56, fontWeight: 750 }}>{title}</div>
    <Lane label={topLabel} shot={beat.top} side={0} f={f} progress={progress} />
    <Lane label={bottomLabel} shot={beat.bottom} side={1} f={f} progress={progress} />
    <div style={{ position: 'absolute', left: 40, right: 40, bottom: 68, color: '#b5c4d8', fontFamily: 'monospace', fontSize: 23 }}>{String(index + 1).padStart(2, '0')} / {String(beats.length).padStart(2, '0')}</div>
    <div style={{ position: 'absolute', left: 40, right: 40, bottom: 47, height: 4, background: '#3b4d61' }}><div style={{ background: mint, width: `${(frame + 1) / frames * 100}%`, height: 4 }} /></div>
  </AbsoluteFill>;
}

registerRoot(() => <Composition id="StickStory" component={StickStory} width={720} height={1280} fps={24} durationInFrames={1} calculateMetadata={({ props }) => ({ durationInFrames: props.frames })} />);
