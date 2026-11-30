// Original, code-drawn environments for each world. The scene key + palette come
// from worlds.config.json, so new worlds can reuse scenes with new colours.
import { useId } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';

const stars = (n, color = '#FFFFFF', seed = 1) => {
  const out = [];
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280;
    const x = (s / 233280) * 400;
    s = (s * 9301 + 49297) % 233280;
    const y = (s / 233280) * 110;
    out.push(<Circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.4 : 0.8} fill={color} opacity={0.7} />);
  }
  return out;
};

function Scene({ scene, glow }) {
  switch (scene) {
    case 'valley':
      return (
        <G>
          <Circle cx="320" cy="50" r="22" fill="#FFE9A8" opacity="0.9" />
          <Path d="M0 140 Q80 90 170 130 T400 120 L400 220 L0 220 Z" fill="#1F6E4E" />
          <Path d="M0 170 Q110 130 220 165 T400 160 L400 220 L0 220 Z" fill="#16A085" />
          <Path d="M150 220 Q190 180 260 172 Q300 168 330 176 Q260 186 230 220 Z" fill="#5DADE2" opacity="0.8" />
          {[30, 60, 340, 372].map((x, i) => (
            <G key={i}>
              <Rect x={x - 2} y={150 - (i % 2) * 6} width="4" height="16" fill="#4B3621" />
              <Polygon points={`${x - 13},${154 - (i % 2) * 6} ${x},${118 - (i % 2) * 6} ${x + 13},${154 - (i % 2) * 6}`} fill="#0E4D3A" />
            </G>
          ))}
          <Path d="M90 150 L98 132 L106 150 Z M96 132 L96 124 L104 128 L96 132" fill="#D9A441" />
        </G>
      );
    case 'crystal-forest':
      return (
        <G>
          {stars(18, '#BFFFF6', 3)}
          <Path d="M0 150 Q100 120 200 150 T400 140 L400 220 L0 220 Z" fill="#0B3B3A" />
          {[20, 70, 300, 350, 385].map((x, i) => (
            <Polygon key={i} points={`${x - 16},170 ${x},${80 + (i % 3) * 14} ${x + 16},170`} fill="#06261F" />
          ))}
          {[[130, 170, 40], [160, 175, 60], [195, 172, 34], [240, 178, 50], [270, 174, 30]].map(([x, y, h], i) => (
            <G key={i}>
              <Polygon points={`${x - 9},${y} ${x},${y - h} ${x + 9},${y}`} fill={glow} opacity="0.85" />
              <Polygon points={`${x},${y} ${x},${y - h} ${x + 9},${y}`} fill="#FFFFFF" opacity="0.35" />
            </G>
          ))}
          <Ellipse cx="200" cy="182" rx="120" ry="10" fill={glow} opacity="0.2" />
        </G>
      );
    case 'ice-mountains':
      return (
        <G>
          {stars(20, '#FFFFFF', 5)}
          <Path d="M0 80 Q100 40 200 70 T400 60" stroke="#7CFFCB" strokeWidth="10" fill="none" opacity="0.25" />
          <Polygon points="-20,200 90,60 200,200" fill="#3E6A93" />
          <Polygon points="120,200 250,40 380,200" fill="#4F7FAF" />
          <Polygon points="280,200 370,90 460,200" fill="#3E6A93" />
          <Polygon points="90,60 70,86 82,82 96,92 110,80 112,84" fill="#F5F7FA" />
          <Polygon points="250,40 222,76 238,72 252,84 268,70 276,74" fill="#F5F7FA" />
          <Polygon points="370,90 352,112 364,108 378,116 386,108" fill="#F5F7FA" />
          <Path d="M0 190 Q200 170 400 190 L400 220 L0 220 Z" fill="#E8F4FF" />
        </G>
      );
    case 'volcano':
      return (
        <G>
          <Polygon points="100,200 190,70 230,70 320,200" fill="#3A1A14" />
          <Path d="M190 70 Q210 60 230 70 L222 80 Q210 74 198 80 Z" fill="#FF7A2F" />
          <Path d="M208 78 Q200 120 214 150 Q206 180 218 200" stroke="#FF7A2F" strokeWidth="6" fill="none" />
          <Circle cx="200" cy="44" r="16" fill="#5A4A4A" opacity="0.6" />
          <Circle cx="222" cy="30" r="20" fill="#5A4A4A" opacity="0.5" />
          <Path d="M0 180 Q100 160 200 190 T400 175 L400 220 L0 220 Z" fill="#24100C" />
          <Path d="M0 205 Q120 190 220 205 T400 200 L400 220 L0 220 Z" fill="#FF7A2F" opacity="0.7" />
          {[[60, 120], [340, 100], [280, 60]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r="2.5" fill="#FFB347" />)}
        </G>
      );
    case 'arena':
      return (
        <G>
          <Path d="M90 10 L70 60 L84 60 L64 110" stroke={glow} strokeWidth="4" fill="none" />
          <Path d="M320 0 L304 40 L316 40 L300 80" stroke={glow} strokeWidth="3" fill="none" />
          <Ellipse cx="200" cy="200" rx="230" ry="70" fill="#0C1A3A" />
          <Path d="M-30 200 Q200 90 430 200" stroke="#2A4C8A" strokeWidth="30" fill="none" />
          {Array.from({ length: 9 }).map((_, i) => (
            <Rect key={i} x={20 + i * 44} y={130 - Math.sin((i / 8) * Math.PI) * 24} width="8" height="40" fill="#3B6CC4" />
          ))}
          <Ellipse cx="200" cy="205" rx="150" ry="26" fill="#1769AA" />
          <Ellipse cx="200" cy="205" rx="60" ry="10" fill="none" stroke={glow} strokeWidth="2" />
        </G>
      );
    case 'ruins':
      return (
        <G>
          <Circle cx="80" cy="50" r="18" fill="#F2D49B" opacity="0.8" />
          <Path d="M0 180 Q200 160 400 180 L400 220 L0 220 Z" fill="#4A4030" />
          <Rect x="130" y="80" width="140" height="14" fill="#9C8A64" />
          <Polygon points="120,80 200,44 280,80" fill="#B8A37A" />
          {[140, 175, 210, 245].map((x, i) => <Rect key={i} x={x} y="94" width="14" height="86" fill={i === 2 ? '#8A7856' : '#A89470'} />)}
          <Rect x="320" y="120" width="16" height="60" fill="#8A7856" />
          <Rect x="314" y="112" width="28" height="10" fill="#A89470" />
          <Rect x="60" y="150" width="34" height="30" fill="#7A6A45" transform="rotate(-8 77 165)" />
          <Path d="M146 100 Q150 130 140 160 M250 100 Q240 140 256 170" stroke="#2E7D4F" strokeWidth="4" fill="none" />
          <Circle cx="200" cy="66" r="6" fill={glow} />
        </G>
      );
    case 'shadow':
      return (
        <G>
          {stars(30, '#E6DBFF', 7)}
          <Circle cx="300" cy="50" r="26" fill="#E6E1FF" />
          <Circle cx="290" cy="44" r="26" fill="#2A1850" opacity="0.15" />
          <Path d="M60 120 L140 120 L110 160 L90 160 Z" fill="#3A2470" />
          <Path d="M60 120 L140 120 L136 112 L64 112 Z" fill="#6B4FB0" />
          <Path d="M230 150 L330 150 L300 196 L262 196 Z" fill="#3A2470" />
          <Path d="M230 150 L330 150 L326 142 L234 142 Z" fill="#6B4FB0" />
          {[[100, 96], [180, 120], [280, 126], [340, 100]].map(([x, y], i) => (
            <G key={i}>
              <Circle cx={x} cy={y} r="9" fill={glow} opacity="0.25" />
              <Circle cx={x} cy={y} r="3.5" fill={glow} />
            </G>
          ))}
          <Path d="M0 200 Q200 180 400 200 L400 220 L0 220 Z" fill="#4B2A80" opacity="0.6" />
        </G>
      );
    case 'kingdom':
      return (
        <G>
          {stars(16, '#FFF3C4', 9)}
          <Circle cx="200" cy="90" r="80" fill={glow} opacity="0.18" />
          <Path d="M0 200 Q100 150 200 160 T400 190 L400 220 L0 220 Z" fill="#2D2260" />
          <Rect x="140" y="90" width="120" height="80" fill="#E8C877" />
          {[130, 186, 246].map((x, i) => (
            <G key={i}>
              <Rect x={x} y={i === 1 ? 50 : 70} width={i === 1 ? 28 : 24} height={i === 1 ? 120 : 100} fill="#F2D98F" />
              <Polygon points={`${x - 4},${i === 1 ? 50 : 70} ${x + (i === 1 ? 14 : 12)},${i === 1 ? 18 : 42} ${x + (i === 1 ? 32 : 28)},${i === 1 ? 50 : 70}`} fill="#6438A5" />
              <Rect x={x + (i === 1 ? 10 : 8)} y={i === 1 ? 70 : 90} width="8" height="12" rx="4" fill="#5A3A0E" />
            </G>
          ))}
          <Path d="M200 18 L200 4 L214 9 L200 14" fill="#D95D39" />
          <Rect x="186" y="140" width="28" height="30" rx="14" fill="#5A3A0E" />
          <Path d="M0 210 Q200 196 400 210 L400 220 L0 220 Z" fill="#D9A441" opacity="0.5" />
        </G>
      );
    default:
      return <Path d="M0 160 Q200 120 400 160 L400 220 L0 220 Z" fill="#1F3A5F" />;
  }
}

export default function WorldArt({ world, width = 400, height = 220, locked = false }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const sky = world?.palette?.sky || ['#101B32', '#172640'];
  return (
    <Svg width={width} height={height} viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={sky[0]} />
          <Stop offset="1" stopColor={sky[1]} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="400" height="220" fill={`url(#sky${uid})`} />
      <Scene scene={world?.scene} glow={world?.palette?.glow || '#FFFFFF'} />
      {locked && <Rect x="0" y="0" width="400" height="220" fill="#070C18" opacity="0.72" />}
    </Svg>
  );
}
