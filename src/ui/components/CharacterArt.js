// Original, code-drawn Aura warrior. What is drawn depends on data: family colours,
// emblem and the evolution stage's accessories list (characters.config.json).
import { useEffect, useId, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

function Emblem({ type, x, y, s, color }) {
  const k = s / 10;
  const t = (px, py) => `${x + px * k},${y + py * k}`;
  switch (type) {
    case 'flame':
      return <Path d={`M${t(0, -10)} C${t(6, -4)} ${t(8, 2)} ${t(5, 7)} C${t(3, 10)} ${t(-3, 10)} ${t(-5, 7)} C${t(-8, 2)} ${t(-4, -2)} ${t(-2, -5)} C${t(-1, -1)} ${t(1, 0)} ${t(0, -10)} Z`} fill={color} />;
    case 'snowflake':
      return (
        <G stroke={color} strokeWidth={1.6 * k} strokeLinecap="round">
          {[0, 60, 120].map((a) => {
            const r = (a * Math.PI) / 180;
            return <Path key={a} d={`M${x - Math.cos(r) * 9 * k},${y - Math.sin(r) * 9 * k} L${x + Math.cos(r) * 9 * k},${y + Math.sin(r) * 9 * k}`} />;
          })}
        </G>
      );
    case 'bolt':
      return <Path d={`M${t(2, -10)} L${t(-6, 1)} L${t(-1, 1)} L${t(-3, 10)} L${t(6, -2)} L${t(1, -2)} Z`} fill={color} />;
    case 'mountain':
      return <Path d={`M${t(-9, 7)} L${t(-3, -5)} L${t(0, 0)} L${t(3, -8)} L${t(9, 7)} Z`} fill={color} />;
    case 'moon':
      return <Path d={`M${t(3, -9)} A${9 * k},${9 * k} 0 1 0 ${t(3, 9)} A${7 * k},${7 * k} 0 1 1 ${t(3, -9)} Z`} fill={color} />;
    case 'diamond':
      return <Path d={`M${t(0, -10)} L${t(8, -2)} L${t(0, 10)} L${t(-8, -2)} Z M${t(-8, -2)} L${t(8, -2)}`} fill={color} stroke="#ffffff55" strokeWidth={k} />;
    case 'dragon':
      return <Path d={`M${t(-9, 6)} C${t(-6, -6)} ${t(0, -10)} ${t(8, -8)} L${t(3, -4)} L${t(9, -1)} L${t(2, 1)} L${t(6, 6)} C${t(0, 3)} ${t(-4, 4)} ${t(-9, 6)} Z`} fill={color} />;
    default:
      return <Circle cx={x} cy={y} r={7 * k} fill={color} />;
  }
}

function Sparkle({ x, y, s, color }) {
  return <Path d={`M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s} Z`} fill={color} />;
}

export function CharacterSvg({ character, skinTone = '#C68B59', hairColor = '#2B1B12', size = 200, silhouette = false }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const has = (a) => (character.accessories || []).includes(a);
  const tier = character.tier || 1;
  const base = character.colors;
  const c = silhouette
    ? { primary: '#1A2540', secondary: '#141D33', accent: '#24314F', aura: '#00000000', skin: '#1A2540', hair: '#141D33', emblem: '#24314F' }
    : { ...base, skin: skinTone, hair: hairColor, emblem: base.accent };
  const metal = `url(#metal${uid})`;
  const auraFill = `url(#aura${uid})`;
  const glowR = 62 + tier * 7;

  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 200 240">
      <Defs>
        <RadialGradient id={`aura${uid}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={c.aura} stopOpacity={silhouette ? 0 : 0.55} />
          <Stop offset="0.6" stopColor={c.aura} stopOpacity={silhouette ? 0 : 0.18} />
          <Stop offset="1" stopColor={c.aura} stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={`metal${uid}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={silhouette ? c.accent : '#FFFFFF'} stopOpacity={silhouette ? 1 : 0.9} />
          <Stop offset="0.35" stopColor={c.accent} />
          <Stop offset="1" stopColor={c.primary} />
        </LinearGradient>
        <LinearGradient id={`wing${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={c.aura} stopOpacity={silhouette ? 1 : 0.95} />
          <Stop offset="1" stopColor={silhouette ? c.secondary : c.primary} stopOpacity={silhouette ? 1 : 0.35} />
        </LinearGradient>
        <LinearGradient id={`blade${uid}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor={c.aura} />
        </LinearGradient>
      </Defs>

      {/* Aura glow + rings */}
      <Circle cx="100" cy="128" r={glowR} fill={auraFill} />
      {has('aura-ring') && <Circle cx="100" cy="128" r="86" fill="none" stroke={c.aura} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="6 8" />}
      {has('energy-trails') && (
        <G stroke={c.aura} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeOpacity="0.7">
          <Path d="M28 180 Q40 120 22 70" />
          <Path d="M172 180 Q160 120 178 70" />
          <Path d="M50 222 Q100 236 150 222" />
        </G>
      )}
      {has('halo') && <Ellipse cx="100" cy="30" rx="26" ry="7" fill="none" stroke={silhouette ? c.accent : '#FFE08A'} strokeWidth="4" />}

      {/* Wings */}
      {has('wings') && (
        <G fill={`url(#wing${uid})`}>
          <Path d="M88 104 C60 70 30 58 8 62 C24 76 22 92 34 100 C20 104 18 116 30 124 C22 132 30 146 44 146 C60 140 76 126 88 118 Z" />
          <Path d="M112 104 C140 70 170 58 192 62 C176 76 178 92 166 100 C180 104 182 116 170 124 C178 132 170 146 156 146 C140 140 124 126 112 118 Z" />
        </G>
      )}

      {/* Cape */}
      {has('cape') && <Path d="M72 100 L128 100 L146 206 Q100 218 54 206 Z" fill={c.secondary} />}

      {/* Legs + boots */}
      <Rect x="83" y="160" width="14" height="44" rx="4" fill={c.secondary} />
      <Rect x="103" y="160" width="14" height="44" rx="4" fill={c.secondary} />
      <Path d="M80 198 L98 198 L98 214 L76 214 Q76 204 80 198 Z" fill={has('chest-armor') ? metal : c.primary} />
      <Path d="M102 198 L120 198 Q124 204 124 214 L102 214 Z" fill={has('chest-armor') ? metal : c.primary} />

      {/* Arms */}
      <G>
        <Rect x="55" y="100" width="15" height="52" rx="7" fill={c.primary} transform="rotate(12 62 100)" />
        <Rect x="130" y="100" width="15" height="52" rx="7" fill={c.primary} transform="rotate(-12 138 100)" />
        {has('bracers') && (
          <G>
            <Rect x="54" y="128" width="17" height="14" rx="3" fill={metal} transform="rotate(12 62 100)" />
            <Rect x="129" y="128" width="17" height="14" rx="3" fill={metal} transform="rotate(-12 138 100)" />
          </G>
        )}
        <Circle cx="52" cy="152" r="7.5" fill={c.skin} />
        <Circle cx="148" cy="152" r="7.5" fill={c.skin} />
      </G>

      {/* Torso */}
      <Path d="M70 100 Q100 92 130 100 L124 166 L76 166 Z" fill={c.primary} />
      <Rect x="75" y="150" width="50" height="9" rx="2" fill={c.secondary} />
      <Rect x="95" y="149" width="10" height="11" rx="2" fill={c.accent} />
      {has('chest-armor') ? (
        <G>
          <Path d="M78 104 L122 104 L118 140 Q100 150 82 140 Z" fill={metal} stroke={c.secondary} strokeWidth="1.5" />
          <Emblem type={character.emblem} x={100} y={123} s={12} color={silhouette ? c.secondary : c.aura} />
        </G>
      ) : (
        <Emblem type={character.emblem} x={100} y={124} s={9} color={c.emblem} />
      )}
      {has('shoulder-armor') && (
        <G>
          <Ellipse cx="68" cy="104" rx="17" ry="11" fill={metal} stroke={c.secondary} strokeWidth="1.5" />
          <Ellipse cx="132" cy="104" rx="17" ry="11" fill={metal} stroke={c.secondary} strokeWidth="1.5" />
          {tier >= 5 && <Path d="M56 100 L48 86 L64 96 Z M144 100 L152 86 L136 96 Z" fill={c.accent} />}
        </G>
      )}

      {/* Head */}
      <Rect x="93" y="88" width="14" height="12" fill={c.skin} />
      <Circle cx="100" cy="72" r="23" fill={c.skin} />
      {!silhouette && (
        <G>
          <Path d="M86 66 L95 68" stroke="#1B1410" strokeWidth="2.6" strokeLinecap="round" />
          <Path d="M114 66 L105 68" stroke="#1B1410" strokeWidth="2.6" strokeLinecap="round" />
          <Ellipse cx="91" cy="74" rx="3" ry="3.6" fill="#1B1410" />
          <Ellipse cx="109" cy="74" rx="3" ry="3.6" fill="#1B1410" />
          <Circle cx="92" cy="73" r="1" fill="#FFFFFF" />
          <Circle cx="110" cy="73" r="1" fill="#FFFFFF" />
          <Path d="M93 84 Q100 88 107 84" stroke="#5A2E1E" strokeWidth="2" fill="none" strokeLinecap="round" />
        </G>
      )}
      {/* Hair / headgear */}
      {!(has('helmet') || has('crest-helmet')) && <Path d="M77 68 Q76 46 100 46 Q124 46 123 68 Q116 56 100 57 Q86 56 77 68 Z" fill={c.hair} />}
      {has('headband') && (
        <G>
          <Rect x="77" y="58" width="46" height="7" rx="3" fill={c.aura} />
          <Path d="M122 60 L136 54 L132 64 Z" fill={c.aura} />
        </G>
      )}
      {(has('helmet') || has('crest-helmet')) && (
        <G>
          <Path d="M75 72 Q74 42 100 42 Q126 42 125 72 L119 66 Q100 56 81 66 Z" fill={metal} stroke={c.secondary} strokeWidth="1.5" />
          <Rect x="97" y="44" width="6" height="22" rx="2" fill={c.primary} />
        </G>
      )}
      {has('crest-helmet') && (
        <G>
          <Path d="M100 42 Q108 18 128 14 Q116 28 112 44 Z" fill={c.aura} />
          <Path d="M76 60 L60 50 L74 68 Z M124 60 L140 50 L126 68 Z" fill={metal} />
        </G>
      )}
      {has('crown') && <Path d="M78 52 L80 34 L90 44 L100 28 L110 44 L120 34 L122 52 Z" fill={silhouette ? c.accent : '#FFD25A'} stroke={silhouette ? c.accent : '#B8860B'} strokeWidth="1.5" />}

      {/* Weapons */}
      {has('staff') && !has('sword') && !has('great-sword') && (
        <G>
          <Rect x="146" y="90" width="5" height="122" rx="2" fill="#6B4A2B" transform="rotate(6 148 152)" />
          <Circle cx="143" cy="90" r="8" fill={c.aura} />
          <Circle cx="143" cy="90" r="13" fill={c.aura} opacity="0.25" />
        </G>
      )}
      {has('sword') && !has('great-sword') && (
        <G>
          <Path d="M146 148 L160 76 L166 78 L153 150 Z" fill={`url(#blade${uid})`} />
          <Rect x="138" y="146" width="22" height="6" rx="2" fill={c.accent} transform="rotate(12 149 149)" />
        </G>
      )}
      {has('great-sword') && (
        <G>
          <Path d="M145 150 L168 46 L178 50 L156 152 Z" fill={`url(#blade${uid})`} />
          <Path d="M168 46 L180 34 L178 50 Z" fill="#FFFFFF" />
          <Rect x="134" y="146" width="30" height="7" rx="3" fill={c.accent} transform="rotate(12 149 149)" />
          {!silhouette && <Path d="M150 150 L172 50" stroke={c.aura} strokeWidth="2" opacity="0.6" />}
        </G>
      )}
      {has('shield') && (
        <G>
          <Path d="M30 128 L62 128 L62 150 Q62 170 46 178 Q30 170 30 150 Z" fill={c.primary} stroke={metal} strokeWidth="4" />
          <Emblem type={character.emblem} x={46} y={150} s={11} color={silhouette ? c.secondary : c.aura} />
        </G>
      )}

      {/* Elemental energy */}
      {has('element-spark') && !silhouette && (
        <G>
          <Sparkle x={40} y={80} s={6} color={c.aura} />
          <Sparkle x={164} y={120} s={5} color={c.aura} />
          <Sparkle x={36} y={190} s={4} color={c.aura} />
        </G>
      )}
      {has('element-orbs') && !silhouette && (
        <G>
          {[[30, 96], [172, 160], [44, 210], [166, 40]].map(([x, y], i) => (
            <G key={i}>
              <Circle cx={x} cy={y} r="9" fill={c.aura} opacity="0.25" />
              <Circle cx={x} cy={y} r="4.5" fill={c.aura} />
            </G>
          ))}
        </G>
      )}
    </Svg>
  );
}

// Animated version: floats and "breathes" (disabled when animations are off/reduced).
export default function CharacterArt({ animate = true, ...props }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!animate) return undefined;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [animate, v]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] });
  return (
    <View pointerEvents="none">
      <Animated.View style={{ transform: [{ translateY }, { scale }] }}>
        <CharacterSvg {...props} />
      </Animated.View>
    </View>
  );
}
