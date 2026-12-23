import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const BRAND_NAME = 'الماورائيات';
const BRAND_TAGLINE = 'أرشيف الرعب والغموض';
const GLITCH_CHARS = '†‡§∆ØΨЖ₪░▒▓█#?';

const OUTER_VEINS = [
  'M 46 66 L 31 58 L 15 53 M 31 58 L 24 44',
  'M 42 78 L 26 86 L 12 93 M 26 86 L 19 101',
  'M 64 49 L 52 34 L 46 21',
  'M 136 49 L 148 34 L 155 21',
  'M 154 66 L 169 58 L 185 52 M 169 58 L 176 44',
  'M 158 78 L 174 86 L 188 94 M 174 86 L 180 101',
  'M 75 96 L 63 112 L 55 126',
  'M 125 96 L 137 112 L 145 126',
];

const SCLERA_VEINS = [
  'M 36 72 Q 52 67 66 71 M 44 63 Q 58 68 72 67',
  'M 164 72 Q 148 77 134 73 M 156 80 Q 142 75 128 76',
  'M 48 82 Q 60 77 73 79 M 152 61 Q 140 66 127 65',
];

const IRIS_STRIATIONS = Array.from({ length: 18 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 18;
  return {
    x1: (100 + Math.cos(angle) * 7.2).toFixed(1),
    y1: (72 + Math.sin(angle) * 7.2).toFixed(1),
    x2: (100 + Math.cos(angle) * 19.2).toFixed(1),
    y2: (72 + Math.sin(angle) * 19.2).toFixed(1),
  };
});

export function LivingRiftMark({
  className = '',
  breaching = false,
  hovered = false,
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const svgRef = useRef(null);
  const eyeBallRef = useRef(null);
  const pupilRef = useRef(null);
  const lidTopRef = useRef(null);
  const lidBottomRef = useRef(null);
  const turbRef = useRef(null);
  const dispRef = useRef(null);

  const hoverRef = useRef(hovered);
  const breachRef = useRef(breaching);

  useEffect(() => {
    hoverRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    breachRef.current = breaching;
  }, [breaching]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return undefined;

    let frameId = 0;
    let blinkTimer = 0;
    let blinkCloseTimer = 0;
    let doubleBlinkTimer = 0;
    let saccadeTimer = 0;
    let saccadeResetTimer = 0;
    let mounted = true;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let sacX = 0;
    let sacY = 0;

    const handlePointerMove = (e) => {
      const el = svgRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / 280;
      const dy = (e.clientY - cy) / 240;
      targetX = Math.max(-1, Math.min(1, dx)) * 18;
      targetY = Math.max(-1, Math.min(1, dy)) * 7.5;
    };

    const handlePointerLeaveWindow = () => {
      targetX = 0;
      targetY = 0;
    };

    const triggerBlink = (doubleBlink = false) => {
      if (!mounted) return;
      const top = lidTopRef.current;
      const bot = lidBottomRef.current;
      if (!top || !bot) return;

      top.style.transform = 'translateY(49px)';
      bot.style.transform = 'translateY(-49px)';

      blinkCloseTimer = window.setTimeout(() => {
        if (!mounted) return;
        top.style.transform = 'translateY(0)';
        bot.style.transform = 'translateY(0)';
        if (doubleBlink) {
          doubleBlinkTimer = window.setTimeout(() => triggerBlink(false), 145);
        }
      }, 90);
    };

    const scheduleBlink = () => {
      const delay = 2500 + Math.random() * 3400;
      blinkTimer = window.setTimeout(() => {
        if (!mounted) return;
        if (!breachRef.current) {
          triggerBlink(Math.random() < 0.26);
        }
        scheduleBlink();
      }, delay);
    };

    const scheduleSaccade = () => {
      const delay = 1400 + Math.random() * 2100;
      saccadeTimer = window.setTimeout(() => {
        if (!mounted) return;
        if (breachRef.current) {
          sacX = (Math.random() - 0.5) * 11;
          sacY = (Math.random() - 0.5) * 6;
        } else {
          sacX = (Math.random() - 0.5) * 3.2;
          sacY = (Math.random() - 0.5) * 1.9;
        }
        saccadeResetTimer = window.setTimeout(() => {
          sacX = 0;
          sacY = 0;
        }, 160);
        scheduleSaccade();
      }, delay);
    };

    const animate = () => {
      if (!mounted) return;
      const isBreach = breachRef.current;
      const isHover = hoverRef.current;
      const ease = isBreach ? 0.34 : 0.14;

      curX += (targetX + sacX - curX) * ease;
      curY += (targetY + sacY - curY) * ease;

      if (eyeBallRef.current) {
        eyeBallRef.current.setAttribute(
          'transform',
          `translate(${curX.toFixed(2)}, ${curY.toFixed(2)})`
        );
      }

      if (pupilRef.current) {
        pupilRef.current.setAttribute('rx', isBreach ? '1.5' : isHover ? '2.3' : '4.1');
        pupilRef.current.setAttribute('ry', isBreach ? '18.5' : isHover ? '16.5' : '14.5');
      }

      if (isBreach && turbRef.current && dispRef.current) {
        turbRef.current.setAttribute('seed', String(Math.floor(Math.random() * 90)));
        dispRef.current.setAttribute('scale', String(6 + Math.random() * 12));
      }

      frameId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeaveWindow);
    scheduleBlink();
    scheduleSaccade();
    frameId = window.requestAnimationFrame(animate);

    return () => {
      mounted = false;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(blinkTimer);
      window.clearTimeout(blinkCloseTimer);
      window.clearTimeout(doubleBlinkTimer);
      window.clearTimeout(saccadeTimer);
      window.clearTimeout(saccadeResetTimer);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeaveWindow);
    };
  }, []);

  const tearId = `rift-tear-${uid}`;
  const glowId = `rift-glow-${uid}`;
  const scleraId = `rift-sclera-${uid}`;
  const irisId = `rift-iris-${uid}`;
  const clipId = `rift-clip-${uid}`;

  return (
    <svg
      ref={svgRef}
      className={`living-rift-mark ${breaching ? 'is-breach' : ''} ${className}`.trim()}
      style={breaching ? { filter: `url(#${tearId}) drop-shadow(0 0 18px rgba(205, 24, 38, 0.9))` } : undefined}
      viewBox="0 0 200 144"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <filter id={tearId} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence
            ref={turbRef}
            type="fractalNoise"
            baseFrequency="0.048 0.24"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            ref={dispRef}
            in="SourceGraphic"
            in2="noise"
            scale="10"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#b01e2a" stopOpacity="0.62" />
          <stop offset="52%" stopColor="#6e0e18" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#070304" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={scleraId} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#1b0406" />
          <stop offset="68%" stopColor="#4c0912" />
          <stop offset="100%" stopColor="#991422" />
        </radialGradient>

        <radialGradient id={irisId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#050203" />
          <stop offset="28%" stopColor="#a61322" />
          <stop offset="66%" stopColor="#e82b3b" />
          <stop offset="88%" stopColor="#58060f" />
          <stop offset="100%" stopColor="#120204" />
        </radialGradient>

        <clipPath id={clipId}>
          <path d="M 38 72 Q 100 28 162 72 Q 100 116 38 72 Z" />
        </clipPath>
      </defs>

      {/* Atmospheric heartbeat aura */}
      <circle className="living-rift-halo" cx="100" cy="72" r="64" fill={`url(#${glowId})`} />

      {/* Creeping organic veins */}
      <g fill="none" stroke="#c81e2d" strokeWidth="1.5" strokeLinecap="round">
        {OUTER_VEINS.map((d) => (
          <path key={d} d={d} className="living-rift-vein" />
        ))}
      </g>

      {/* Fractured occult diamond seal (antique gold × crimson) */}
      <path
        d="M 100 12 L 122 44 L 172 72 L 122 100 L 100 132 L 78 100 L 28 72 L 78 44 Z"
        fill="#070304"
        stroke="#c99a4b"
        strokeOpacity="0.65"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M 100 12 L 100 34 M 100 110 L 100 132 M 28 72 L 42 72 M 158 72 L 172 72"
        stroke="#c81e2d"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Antique gold corner nodes */}
      <circle cx="100" cy="12" r="2.6" fill="#e0b263" />
      <circle cx="28" cy="72" r="2.2" fill="#c99a4b" />
      <circle cx="172" cy="72" r="2.2" fill="#c99a4b" />

      {/* Subtle crimson drips beneath lower tip */}
      <path
        className="living-rift-drip"
        d="M 95 107 Q 95 117 94 123"
        stroke="#b01e2a"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        className="living-rift-drip"
        d="M 105 106 Q 105 115 106 120"
        stroke="#8d101b"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        className="living-rift-drip"
        d="M 100 126 Q 100 136 100 141"
        stroke="#d62133"
        strokeWidth="2.3"
        strokeLinecap="round"
      />

      {/* Hidden fractured maw/teeth revealed on hover or breach */}
      <g className="living-rift-teeth" fill="#d9c4a0" stroke="#180406" strokeWidth="0.9">
        <path d="M 70 95 L 76 111 L 81 97 L 86 115 L 91 98 L 96 117 L 100 99 L 105 117 L 109 98 L 114 115 L 119 97 L 124 111 L 130 95 Q 100 103 70 95 Z" />
      </g>

      {/* Clipped living eye */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="20" y="20" width="160" height="104" fill={`url(#${scleraId})`} />

        <g fill="none" stroke="#e22c3c" strokeWidth="0.9" opacity="0.6">
          {SCLERA_VEINS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>

        <g ref={eyeBallRef}>
          <circle cx="100" cy="72" r="20" fill={`url(#${irisId})`} stroke="#190204" strokeWidth="1.4" />
          <g stroke="#240206" strokeWidth="0.85" opacity="0.72">
            {IRIS_STRIATIONS.map((line, idx) => (
              <line key={idx} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
            ))}
          </g>
          {/* Reactive razor slit pupil */}
          <ellipse ref={pupilRef} cx="100" cy="72" rx="4.1" ry="14.5" fill="#040102" />
          {/* Antique bone/gold wet glint (no pure white) */}
          <circle cx="94" cy="65" r="2.9" fill="#e8d4b0" opacity="0.92" />
          <circle cx="106" cy="79" r="1.25" fill="#e0a354" opacity="0.72" />
        </g>

        <path
          d="M 30 72 Q 100 22 170 72 Q 100 122 30 72 Z"
          fill="none"
          stroke="#050203"
          strokeWidth="10"
          opacity="0.65"
        />

        {/* Blinking obsidian eyelids */}
        <rect
          ref={lidTopRef}
          className="living-rift-lid"
          x="20"
          y="-26"
          width="160"
          height="72"
          fill="#070304"
        />
        <rect
          ref={lidBottomRef}
          className="living-rift-lid"
          x="20"
          y="98"
          width="160"
          height="72"
          fill="#070304"
        />
      </g>

      {/* Glowing crimson-gold rift outline */}
      <path
        d="M 38 72 Q 100 28 162 72 Q 100 116 38 72 Z"
        fill="none"
        stroke="#d62133"
        strokeWidth="2.4"
      />
      <path
        d="M 38 72 Q 100 28 162 72 Q 100 116 38 72 Z"
        fill="none"
        stroke="#c99a4b"
        strokeOpacity="0.38"
        strokeWidth="0.9"
      />
    </svg>
  );
}

export default function LivingRiftLogo({
  to = '/',
  onClick,
  id,
  size = 'nav',
}) {
  const [hovered, setHovered] = useState(false);
  const [breaching, setBreaching] = useState(false);
  const [displayName, setDisplayName] = useState(BRAND_NAME);
  const breachTimerRef = useRef(0);
  const scrambleTimerRef = useRef(0);

  useEffect(() => {
    return () => {
      window.clearTimeout(breachTimerRef.current);
      window.clearInterval(scrambleTimerRef.current);
    };
  }, []);

  const triggerBreach = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    window.clearTimeout(breachTimerRef.current);
    window.clearInterval(scrambleTimerRef.current);

    setBreaching(true);
    let ticks = 0;
    scrambleTimerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks % 2 === 1) {
        const scrambled = BRAND_NAME.split('')
          .map((ch) =>
            ch === ' ' || Math.random() > 0.58
              ? ch
              : GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]
          )
          .join('');
        setDisplayName(scrambled);
      } else {
        setDisplayName(BRAND_NAME);
      }
    }, 70);

    breachTimerRef.current = window.setTimeout(() => {
      window.clearInterval(scrambleTimerRef.current);
      setBreaching(false);
      setDisplayName(BRAND_NAME);
    }, 780);
  };

  const handleClick = (event) => {
    triggerBreach();
    if (onClick) onClick(event);
  };

  return (
    <Link
      to={to}
      id={id}
      className={`brand living-rift-brand living-rift-${size} ${hovered ? 'is-hover' : ''} ${
        breaching ? 'is-breach' : ''
      }`.trim()}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={handleClick}
      aria-label={`${BRAND_NAME} — ${BRAND_TAGLINE}`}
    >
      <LivingRiftMark breaching={breaching} hovered={hovered} />
      <div className="brand-text">
        <span className="brand-name living-rift-title">{displayName}</span>
        <span className="brand-tagline living-rift-tagline">{BRAND_TAGLINE}</span>
      </div>
    </Link>
  );
}
