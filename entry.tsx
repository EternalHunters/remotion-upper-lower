import React from 'react';
import { AbsoluteFill, Composition, OffthreadVideo, registerRoot, staticFile } from 'remotion';

type Props = { frames: number; topLabel: string; bottomLabel: string };
const fps = 24;
const width = 720;
const height = 1280;
const half = height / 2;

function UpperLower({ topLabel, bottomLabel }: Props) {
  return <AbsoluteFill style={{ background: '#101723', fontFamily: '"Hiragino Sans GB", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif' }}>
    {[topLabel, bottomLabel].map((label, index) => (
      <div key={index} style={{ position: 'absolute', top: index * half, width, height: half, overflow: 'hidden' }}>
        <OffthreadVideo muted src={staticFile(index === 0 ? 'top.mp4' : 'bottom.mp4')} style={{ width, height: half, objectFit: 'contain' }} />
        <div style={{ position: 'absolute', left: 26, top: 26, maxWidth: width - 88, padding: '9px 15px', borderRadius: 5, background: index === 0 ? '#ffd28b' : '#a1edc9', color: '#111721', fontSize: 31, fontWeight: 700, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{label}</div>
      </div>
    ))}
    <div style={{ position: 'absolute', top: half - 2, height: 4, width, background: '#fff8e7' }} />
  </AbsoluteFill>;
}

registerRoot(() => <Composition
  id="UpperLower"
  component={UpperLower}
  width={width}
  height={height}
  fps={fps}
  durationInFrames={1}
  calculateMetadata={({ props }) => ({ durationInFrames: props.frames })}
/>);
