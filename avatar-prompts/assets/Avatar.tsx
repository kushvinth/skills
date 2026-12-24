import React from 'react';
import {
  AbsoluteFill,
  Img,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {useWindowedAudioData, visualizeAudio} from '@remotion/media-utils';
import manifest from './avatars.json';

type Character = (typeof manifest.characters)[number];

const NAVY = '#1E2650';
const TALK_THRESHOLD = 0.06; // raise if the mouth flaps on breaths, lower if it misses words

const getCharacter = (id: string): Character => {
  const c = manifest.characters.find((x) => x.id === id);
  if (!c) throw new Error(`Avatar "${id}" is not in avatars.json`);
  return c;
};

const bgHex = (bg: string) => bg.match(/#[0-9a-fA-F]{6}/)?.[0] ?? '#EEE';

type Props = {
  id: string;
  /** Base state: idle, thinking, worried, sleeping, ... */
  state?: string;
  /** WAV in /public. When set, the mouth follows its loudness. */
  voice?: string;
  size?: number;
  /** Pop-in spring at the start of the sequence. */
  enter?: boolean;
};

export const Avatar: React.FC<Props> = (props) =>
  props.voice ? <TalkingAvatar {...props} voice={props.voice} /> : <AvatarFrame {...props} talking={false} />;

const TalkingAvatar: React.FC<Props & {voice: string}> = (props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {audioData, dataOffsetInSeconds} = useWindowedAudioData({
    src: staticFile(props.voice),
    frame,
    fps,
    windowInSeconds: 10,
  });

  const loudness = (f: number) => {
    if (!audioData || f < 0) return 0;
    const bins = visualizeAudio({audioData, frame: f, fps, numberOfSamples: 32, dataOffsetInSeconds});
    const speech = bins.slice(0, 8); // voice energy sits in the low bins
    return speech.reduce((a, b) => a + b, 0) / speech.length;
  };

  // Looking at this frame and the previous one keeps the mouth open for at least 2 frames.
  const talking = Math.max(loudness(frame), loudness(frame - 1)) > TALK_THRESHOLD;
  return <AvatarFrame {...props} talking={talking} />;
};

const AvatarFrame: React.FC<Props & {talking: boolean}> = ({
  id,
  state = 'idle',
  size = 360,
  enter = true,
  talking,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = getCharacter(id);
  const has = (s: string) => c.states.includes(s) || c.talkVariants.includes(s);

  // Which image to show this frame.
  let file = state;
  if (talking) {
    const talkFile = state === 'idle' ? 'talk' : `${state}-talk`;
    if (has(talkFile)) file = talkFile;
  }
  // Blink: 3 frames, every 3–5 s, timing seeded per character so renders are repeatable.
  const period = Math.round(fps * (3 + random(`blink-${id}`) * 2));
  const blinking = (frame + Math.round(random(`offset-${id}`) * period)) % period < 3;
  if (blinking && !talking && (state === 'idle' || state === 'happy') && has('blink')) file = 'blink';

  const pop = enter ? spring({frame, fps, config: {damping: 12, stiffness: 140}}) : 1;
  const bob = talking ? Math.sin(frame / 2.2) * size * 0.004 : 0;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        overflow: 'hidden', // the circle crop also hides any corner marks on the PNG
        transform: `translateY(${bob}px) scale(${0.6 + 0.4 * pop})`,
        opacity: pop,
        boxShadow: '0 18px 40px rgba(30,38,80,0.18)',
        background: bgHex(c.background),
        position: 'relative',
      }}
    >
      {c.ready ? (
        <Img
          src={staticFile(`avatars/${id}/${file}.png`)}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      ) : (
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            border: `${size * 0.012}px solid ${NAVY}`,
            borderRadius: '50%',
            color: NAVY,
            fontSize: size * 0.28,
            fontWeight: 800,
            fontFamily: 'sans-serif',
          }}
        >
          {c.name
            .split(/\s+/)
            .map((w) => w[0])
            .join('')
            .slice(0, 2)}
        </AbsoluteFill>
      )}
    </div>
  );
};

/** The small pill label under an avatar ("SHOP OWNER"). */
export const AvatarLabel: React.FC<{id: string}> = ({id}) => (
  <div
    style={{
      marginTop: 16,
      padding: '6px 18px',
      border: '2px solid #E2A400',
      borderRadius: 999,
      fontFamily: 'monospace',
      letterSpacing: 4,
      color: NAVY,
      fontSize: 22,
      background: 'white',
    }}
  >
    {getCharacter(id).label}
  </div>
);
