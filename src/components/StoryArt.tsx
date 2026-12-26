import React, { useEffect, useRef, useState } from 'react';
import type { MonsterAccessory, MonsterPalette } from '../utils/storage';
import { playCountPip, playTap } from '../utils/sound';

const PALETTES: Record<MonsterPalette, { body: string; fur: string; belly: string; cheek: string }> = {
  orange: { body: '#FF8A3D', fur: '#F26B1D', belly: '#FFD0A6', cheek: '#FF5C77' },
  mint: { body: '#36C98E', fur: '#1FA36E', belly: '#B8F5DA', cheek: '#FF7B9C' },
  berry: { body: '#EE5D9B', fur: '#CC3977', belly: '#FFC2DC', cheek: '#FFBA49' },
  sky: { body: '#45A9F5', fur: '#2082D4', belly: '#C2E6FF', cheek: '#FF758F' },
};

export const ACCESSORIES_META: { id: MonsterAccessory; label: string; emoji: string }[] = [
  { id: 'crown', label: 'כֶּתֶר נְסִיכָה', emoji: '👑' },
  { id: 'astronaut', label: 'קַסְדַּת חָלָל', emoji: '👩‍🚀' },
  { id: 'unicorn', label: 'קֶרֶן חַד-קֶרֶן', emoji: '🦄' },
  { id: 'bow', label: 'פַּפְּיוֹן וָרֹד', emoji: '🎀' },
  { id: 'shades', label: 'מִשְׁקְפֵי כּוֹכֶבֶת', emoji: '🕶️' },
  { id: 'tophat', label: 'כּוֹבַע קוֹסֵם', emoji: '🎩' },
];

interface LuluProps {
  palette?: MonsterPalette;
  accessory?: MonsterAccessory;
  mood?: 'happy' | 'cheer' | 'think';
  size?: number;
  onClick?: () => void;
}

export const LuluMonster: React.FC<LuluProps> = ({
  palette = 'orange',
  accessory = 'crown',
  mood = 'happy',
  size = 132,
  onClick,
}) => {
  const c = PALETTES[palette];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default', overflow: 'visible' }}
      className={mood === 'cheer' ? 'anim-wiggle' : 'anim-float'}
      aria-label="לולו המפלצת החמודה"
    >
      {/* Cute shadow */}
      <ellipse cx="80" cy="146" rx="44" ry="9" fill="rgba(36,33,46,0.16)" />

      {/* Tiny legs */}
      <rect x="52" y="122" width="16" height="22" rx="8" fill={c.fur} />
      <rect x="92" y="122" width="16" height="22" rx="8" fill={c.fur} />

      {/* Arms waving */}
      <path
        d={mood === 'cheer' ? 'M32 82 Q12 52 24 40' : 'M32 90 Q14 96 22 108'}
        stroke={c.fur}
        strokeWidth="14"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={mood === 'cheer' ? 'M128 82 Q148 52 136 40' : 'M128 90 Q146 96 138 108'}
        stroke={c.fur}
        strokeWidth="14"
        strokeLinecap="round"
        fill="none"
      />

      {/* Fluffy body silhouette */}
      <path
        d="M80 28 C114 28 134 54 134 86 C134 118 116 134 80 134 C44 134 26 118 26 86 C26 54 46 28 80 28 Z"
        fill={c.body}
        stroke={c.fur}
        strokeWidth="4"
      />

      {/* Fluffy hair tuft */}
      <path d="M68 30 L74 16 L82 28 L90 15 L94 31" fill={c.body} stroke={c.fur} strokeWidth="3.5" strokeLinejoin="round" />

      {/* Belly patch */}
      <ellipse cx="80" cy="112" rx="28" ry="16" fill={c.belly} opacity="0.7" />

      {/* Big iconic one-eye (just like the book cover!) */}
      <circle cx="80" cy="68" r="24" fill="#FFFFFF" stroke="#24212E" strokeWidth="3.5" />
      <circle cx={mood === 'think' ? 85 : 80} cy={mood === 'think' ? 64 : 68} r="13" fill="#2D2338" />
      <circle cx={mood === 'think' ? 89 : 84} cy="62" r="5" fill="#FFFFFF" />
      <circle cx="74" cy="74" r="2.5" fill="#FFFFFF" />

      {/* Rosy cheeks */}
      <ellipse cx="47" cy="86" rx="8.5" ry="5.5" fill={c.cheek} opacity="0.65" />
      <ellipse cx="113" cy="86" rx="8.5" ry="5.5" fill={c.cheek} opacity="0.65" />

      {/* Smile */}
      {mood === 'cheer' ? (
        <g>
          <path d="M60 96 Q80 120 100 96 Z" fill="#5A1C2A" stroke="#24212E" strokeWidth="3" strokeLinejoin="round" />
          <path d="M70 107 Q80 114 90 107" fill="#FF758F" />
          <rect x="74" y="96" width="12" height="6" rx="2" fill="#FFFFFF" />
        </g>
      ) : mood === 'think' ? (
        <path d="M68 102 Q80 96 92 102" fill="none" stroke="#24212E" strokeWidth="4" strokeLinecap="round" />
      ) : (
        <g>
          <path d="M62 96 Q80 112 98 96" fill="none" stroke="#24212E" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M74 103 L77 109 L80 103" fill="#FFFFFF" />
        </g>
      )}

      {/* Unlockable Wearable Accessories! */}
      {accessory === 'crown' && (
        <g transform="translate(86, 8) rotate(14)">
          <path
            d="M0 24 L4 6 L14 15 L22 2 L30 15 L40 6 L44 24 Z"
            fill="#FFD147"
            stroke="#D48B00"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="17" r="3.2" fill="#EF4D56" />
        </g>
      )}

      {accessory === 'bow' && (
        <g transform="translate(88, 12) rotate(16)">
          <path d="M22 14 C8 0 0 8 4 18 C8 26 18 20 22 14 Z" fill="#FF5C97" stroke="#BA235D" strokeWidth="2.5" />
          <path d="M22 14 C36 0 44 8 40 18 C36 26 26 20 22 14 Z" fill="#FF5C97" stroke="#BA235D" strokeWidth="2.5" />
          <circle cx="22" cy="14" r="6" fill="#FFD147" stroke="#BA235D" strokeWidth="2.2" />
        </g>
      )}

      {accessory === 'unicorn' && (
        <g transform="translate(65, -8)">
          <polygon points="15,0 3,36 27,36" fill="#FFE066" stroke="#D99100" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="8" y1="24" x2="22" y2="20" stroke="#FF6B9D" strokeWidth="2.5" />
          <line x1="10" y1="15" x2="20" y2="12" stroke="#56CCF2" strokeWidth="2.5" />
          <circle cx="4" cy="36" r="6" fill="#FF7EB3" />
          <circle cx="15" cy="37" r="6" fill="#6DD5FA" />
          <circle cx="26" cy="36" r="6" fill="#FFE066" />
        </g>
      )}

      {accessory === 'tophat' && (
        <g transform="translate(52, -4) rotate(-8)">
          <rect x="10" y="2" width="38" height="30" rx="5" fill="#252238" stroke="#110F1D" strokeWidth="2.5" />
          <rect x="10" y="23" width="38" height="7" fill="#EF4D56" />
          <ellipse cx="29" cy="32" rx="28" ry="6" fill="#252238" stroke="#110F1D" strokeWidth="2.5" />
          <text x="22" y="18" fontSize="13">✨</text>
        </g>
      )}

      {accessory === 'shades' && (
        <g>
          <polygon
            points="80,44 87,58 103,60 91,71 94,87 80,79 66,87 69,71 57,60 73,58"
            fill="rgba(36,33,46,0.82)"
            stroke="#FFD147"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <line x1="30" y1="64" x2="58" y2="64" stroke="#FFD147" strokeWidth="4" strokeLinecap="round" />
          <line x1="102" y1="64" x2="130" y2="64" stroke="#FFD147" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {accessory === 'astronaut' && (
        <g>
          <circle
            cx="80"
            cy="78"
            r="60"
            fill="rgba(135, 220, 255, 0.22)"
            stroke="#E5F6FF"
            strokeWidth="5"
          />
          <path d="M44 42 Q64 26 88 32" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          <circle cx="132" cy="48" r="5" fill="#FFD147" />
        </g>
      )}
    </svg>
  );
};

export const WorldBackdropDecor: React.FC<{ themeClass: string }> = ({ themeClass }) => {
  if (themeClass === 'theme-sky') {
    return (
      <svg
        viewBox="0 0 800 110"
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 110, opacity: 0.45, pointerEvents: 'none' }}
        preserveAspectRatio="none"
      >
        <g fill="#FFFFFF">
          <ellipse cx="110" cy="48" rx="48" ry="22" />
          <ellipse cx="145" cy="42" rx="34" ry="20" />
          <ellipse cx="420" cy="34" rx="56" ry="22" />
          <ellipse cx="460" cy="30" rx="36" ry="18" />
          <ellipse cx="690" cy="54" rx="52" ry="20" />
        </g>
      </svg>
    );
  }
  if (themeClass === 'theme-circus') {
    return (
      <svg
        viewBox="0 0 800 44"
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 42, pointerEvents: 'none' }}
        preserveAspectRatio="none"
      >
        {Array.from({ length: 16 }).map((_, i) => (
          <polygon
            key={i}
            points={`${i * 50},0 ${i * 50 + 25},34 ${i * 50 + 50},0`}
            fill={i % 3 === 0 ? '#EF4D56' : i % 3 === 1 ? '#FFD147' : '#3CC5F0'}
          />
        ))}
      </svg>
    );
  }
  if (themeClass === 'theme-space' || themeClass === 'theme-station') {
    const stars = [
      [42, 30, 3], [140, 62, 2], [250, 22, 3.5], [390, 50, 2.5], [510, 24, 3],
      [640, 66, 2], [740, 32, 3.5], [190, 95, 2], [600, 92, 2.5], [90, 108, 2.2],
      [310, 82, 2], [470, 88, 3], [705, 98, 2.4],
    ];
    return (
      <svg
        viewBox="0 0 800 140"
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 140, opacity: 0.85, pointerEvents: 'none' }}
        preserveAspectRatio="none"
      >
        {stars.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={i % 2 === 0 ? '#FFE169' : '#FFFFFF'} />
        ))}
        {/* Saturn planet */}
        <g transform="translate(88, 72) rotate(-14)">
          <ellipse cx="0" cy="0" rx="44" ry="11" fill="none" stroke="#FFD166" strokeWidth="5" opacity="0.7" />
          <circle cx="0" cy="0" r="22" fill="#F48C06" />
          <path d="M-20 -4 Q0 6 20 -4" fill="none" stroke="#FFBA08" strokeWidth="4" opacity="0.8" />
        </g>
        {/* Glowing Moon / Earth */}
        <g transform="translate(712, 68)">
          <circle cx="0" cy="0" r="26" fill={themeClass === 'theme-station' ? '#3FA9F5' : '#FFD166'} opacity="0.82" />
          <circle cx="-8" cy="-6" r="6" fill={themeClass === 'theme-station' ? '#52B788' : '#F4A261'} opacity="0.85" />
          <circle cx="9" cy="8" r="8" fill={themeClass === 'theme-station' ? '#52B788' : '#F4A261'} opacity="0.7" />
        </g>
      </svg>
    );
  }
  return null;
};

interface ConfettiProps {
  trigger: number;
}

export const ConfettiBurst: React.FC<ConfettiProps> = ({ trigger }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!trigger) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#EF4D56', '#FFB82E', '#2BB673', '#36A9E1', '#F06595', '#FFE066'];
    const particles = Array.from({ length: 78 }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.36,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 11,
      size: 7 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
    }));

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        if (p.life <= 0) continue;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.38;
        p.rot += p.vrot;
        p.life -= 0.015;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (alive) {
        rafId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [trigger]);

  return <canvas ref={canvasRef} className="confetti-layer" />;
};

// Interactive 9x Finger Trick Visualizer for World 9-10!
export const NineFingerTrick: React.FC = () => {
  const [folded, setFolded] = useState<number>(4);
  const tens = folded - 1;
  const ones = 10 - folded;

  return (
    <div
      style={{
        marginTop: 18,
        background: 'rgba(255,253,248,0.96)',
        color: '#24212E',
        borderRadius: 24,
        padding: 18,
        border: '3px solid #FFCA4B',
        boxShadow: '0 8px 22px rgba(0,0,0,0.12)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: '0 0 4px', fontSize: '1.2rem', fontWeight: 900 }}>
            🖐️🖐️ טְרִיק הָאֶצְבָּעוֹת הַקָּסוּם שֶׁל לוּחַ 9!
          </h3>
          <p style={{ margin: 0, fontSize: '0.96rem', color: '#545066' }}>
            לַחֲצִי עַל כָּל אֶצְבַּע (1 עַד 10) כְּדֵי לְקַפֵּל אוֹתָהּ וְלִרְאוֹת אֶת הַתּוֹצָאָה מִיָּד!
          </p>
        </div>
        <div
          className="flap-equation-ltr"
          style={{
            background: '#FFF3C4',
            padding: '8px 18px',
            borderRadius: 16,
            fontSize: '1.55rem',
            border: '2px solid #FFB82E',
          }}
        >
          {folded} × 9 = <span style={{ color: '#EF4D56' }}>{tens || ''}</span>
          <span style={{ color: '#1F9E61' }}>{ones}</span>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 8,
          marginTop: 16,
          direction: 'ltr',
        }}
      >
        {Array.from({ length: 10 }, (_, idx) => {
          const num = idx + 1;
          const isFolded = num === folded;
          const isLeft = num < folded;
          return (
            <button
              key={num}
              onClick={() => {
                setFolded(num);
                playCountPip(idx);
              }}
              style={{
                width: 48,
                height: isFolded ? 52 : 90,
                marginTop: isFolded ? 38 : 0,
                marginRight: num === 5 ? 16 : 0,
                borderRadius: '24px 24px 14px 14px',
                background: isFolded
                  ? '#D8D2C5'
                  : isLeft
                    ? 'linear-gradient(180deg, #FF757D 0%, #EF4D56 100%)'
                    : 'linear-gradient(180deg, #42D68B 0%, #24B06C 100%)',
                color: isFolded ? '#545066' : '#FFFFFF',
                fontWeight: 900,
                fontSize: '1.15rem',
                boxShadow: isFolded ? 'inset 0 4px 8px rgba(0,0,0,0.16)' : '0 5px 0 rgba(0,0,0,0.18)',
                transition: 'all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title={`אצבע ${num}`}
            >
              <span>{num}</span>
              {isFolded && <span style={{ fontSize: '0.7rem' }}>מְקֻפֶּלֶת</span>}
            </button>
          );
        })}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 16,
          flexWrap: 'wrap',
          marginTop: 14,
          fontWeight: 800,
          fontSize: '0.96rem',
        }}
      >
        <span style={{ color: '#D43642' }}>👈 מִשְּׂמֹאל: {tens} אֶצְבָּעוֹת (עֲשָׂרוֹת)</span>
        <span style={{ color: '#1A8C54' }}>👉 מִיָּמִין: {ones} אֶצְבָּעוֹת (אֲחָדוֹת)</span>
        <button
          className="btn-tactile btn-paper"
          style={{ minHeight: 38, padding: '6px 14px', fontSize: '0.88rem' }}
          onClick={() => {
            playTap();
            setFolded((prev) => (prev % 10) + 1);
          }}
        >
          הָאֶצְבַּע הַבָּאָה ✨
        </button>
      </div>
    </div>
  );
};
