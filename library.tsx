import React from 'react';
import { AbsoluteFill, Composition, OffthreadVideo, Sequence, registerRoot, staticFile } from 'remotion';

type Shot = { clip: string; offset: number; text: string };
type Beat = { frames: number; phase: string; top: Shot; bottom: Shot };
type Story = { frames: number; title: string; topLabel: string; bottomLabel: string; beats: Beat[] };
const font = '"Hiragino Sans GB", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const ink = '#fff9ed';
const stage = '#202330';

function Lane({ shot, phase, label, top }: { shot: Shot; phase: string; label: string; top: boolean }) {
  const accent = top ? '#ffd48c' : '#a5f0ca';
  const headerY = top ? 106 : 27;
  return <div style={{ position: 'absolute', top: top ? 0 : 640, width: 720, height: 640, overflow: 'hidden' }}>
    <OffthreadVideo muted src={staticFile(`${shot.clip}.mp4`)} trimBefore={shot.offset} style={{ display: 'block', width: 720, height: 640, objectFit: 'contain' }} />
    <div style={{ position: 'absolute', top: headerY, left: 29, padding: '6px 15px', borderRadius: 8, background: accent, color: '#131a26', fontSize: 31, fontWeight: 750 }}>{label}</div>
    <div style={{ position: 'absolute', top: headerY + 3, right: 29, padding: '5px 13px', border: '1px solid #8792a3', borderRadius: 8, background: '#17212e', color: accent, fontSize: 27, fontWeight: 600 }}>{phase}</div>
    <div style={{ position: 'absolute', left: 30, bottom: 28, boxSizing: 'border-box', maxWidth: 660, borderLeft: `4px solid ${accent}`, padding: '7px 15px', color: ink, background: 'rgba(12,19,29,.90)', borderRadius: 5, fontSize: shot.text.length > 13 ? 33 : 39, fontWeight: 700 }}>{shot.text}</div>
  </div>;
}

function SourceStickman({ title, topLabel, bottomLabel, beats }: Story) {
  let from = 0;
  return <AbsoluteFill style={{ background: stage, fontFamily: font }}>
    {beats.map((beat, i) => {
      const start = from;
      from += beat.frames;
      return <Sequence key={i} from={start} durationInFrames={beat.frames}>
        <Lane top shot={beat.top} phase={beat.phase} label={topLabel} />
        <Lane top={false} shot={beat.bottom} phase={beat.phase} label={bottomLabel} />
      </Sequence>;
    })}
    <div style={{ position: 'absolute', left: 0, top: 0, width: 720, height: 88, padding: '14px 29px', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(12,19,29,.93)', borderBottom: '1px solid #768296', color: ink }}>
      <span style={{ fontSize: title.length > 10 ? 36 : 46, fontWeight: 750 }}>{title}</span><span style={{ fontSize: 20, color: '#c7d4e4' }}>原片剪辑</span>
    </div>
    <div style={{ position: 'absolute', top: 638, width: 720, height: 4, background: '#eee9de' }} />
  </AbsoluteFill>;
}

registerRoot(() => <Composition id="SourceStickman" component={SourceStickman} width={720} height={1280} fps={24} durationInFrames={1} calculateMetadata={({ props }) => ({ durationInFrames: props.frames })} />);
