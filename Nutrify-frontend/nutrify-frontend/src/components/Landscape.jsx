import { memo, useEffect, useMemo, useState } from 'react';

/* ------------------------------------------------------------------ *
 *  Landscape
 *  A hand-built ink-and-watercolour course scene drawn entirely in SVG
 *  (no image files). Every tree is generated from a seeded random
 *  number generator, so the picture is identical on every load.
 *
 *  viewBox is 1600 x 900. The SVG is anchored to the bottom of the
 *  screen and scaled to cover, so the trees stay on the sides while
 *  the centre stays free for the card.
 * ------------------------------------------------------------------ */

const W = 1600;
const H = 900;
const HORIZON = 732;
const INK = '#243222';

/* ---------- tiny helpers ---------- */

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// closed Catmull-Rom spline -> cubic bezier path
function closedSpline(pts) {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(
      p2[0] - (p3[0] - p1[0]) / 6,
    )} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

// slightly irregular blob, like a dab of a brush
function blob(cx, cy, rx, ry, rng, jitter = 0.18, count = 9) {
  const pts = [];
  const rot = rng() * Math.PI;
  for (let i = 0; i < count; i++) {
    const a = rot + (i / count) * Math.PI * 2;
    const j = 1 + (rng() - 0.5) * 2 * jitter;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  return closedSpline(pts);
}

/* ---------- palettes ---------- */

const PALETTES = {
  pine: { dark: '#4a7a3f', mid: '#6f9f50', light: '#9cc86a', hi: '#c6df8c' },
  olive: { dark: '#6b7f3a', mid: '#9aab4e', light: '#c0cb68', hi: '#dde396' },
  lime: { dark: '#6f8f3c', mid: '#a0bd52', light: '#c8d96d', hi: '#e5ec9a' },
  deep: { dark: '#3d6244', mid: '#5f8f58', light: '#87b36a', hi: '#b1d085' },
  teal: { dark: '#46705a', mid: '#678f72', light: '#8fb787', hi: '#b8d3a0' },
  far: { dark: '#6f8c73', mid: '#86a287', light: '#9fb89d', hi: '#b5cab1' },
  farDeep: { dark: '#587a62', mid: '#6f9174', light: '#8aa98a', hi: '#a4bf9f' },
};

/* ---------- foliage: layered dabs, dark -> mid -> light -> highlight ---------- */

function Foliage({ cx, cy, rx, ry, n, rMin, rMax, palette, seed, hatch = true, outline = true }) {
  const els = useMemo(() => {
    const rng = mulberry32(seed);
    const dabs = [];
    for (let i = 0; i < n; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng());
      const x = cx + Math.cos(ang) * rad * rx;
      const y = cy + Math.sin(ang) * rad * ry;
      const r = lerp(rMin, rMax, rng());
      const t = (y - (cy - ry)) / (2 * ry); // 0 top .. 1 bottom
      dabs.push({ x, y, r, t });
    }
    dabs.sort((a, b) => a.y - b.y);

    const out = [];
    let k = 0;
    // pass 1: shadow mass with ink outline
    dabs.forEach((d) => {
      out.push(
        <path
          key={k++}
          d={blob(d.x + d.r * 0.1, d.y + d.r * 0.22, d.r, d.r * 0.88, rng)}
          fill={palette.dark}
          stroke={outline ? INK : 'none'}
          strokeWidth="0.9"
          strokeOpacity="0.75"
        />,
      );
    });
    // pass 2: body colour
    dabs.forEach((d) => {
      out.push(
        <path key={k++} d={blob(d.x, d.y - d.r * 0.05, d.r * 0.92, d.r * 0.8, rng)} fill={palette.mid} />,
      );
    });
    // pass 3: light, only on the upper part of the mass
    dabs.forEach((d) => {
      if (d.t < 0.72) {
        out.push(
          <path
            key={k++}
            d={blob(d.x - d.r * 0.16, d.y - d.r * 0.26, d.r * 0.62, d.r * 0.46, rng)}
            fill={palette.light}
            opacity={0.95}
          />,
        );
      }
    });
    // pass 4: highlight flecks
    dabs.forEach((d) => {
      if (d.t < 0.45) {
        out.push(
          <path
            key={k++}
            d={blob(d.x - d.r * 0.3, d.y - d.r * 0.42, d.r * 0.3, d.r * 0.2, rng)}
            fill={palette.hi}
            opacity={0.9}
          />,
        );
      }
    });
    // pen hatching in the shade
    if (hatch) {
      dabs.forEach((d) => {
        if (d.t > 0.35 && rng() > 0.15) {
          const x = d.x + (rng() - 0.5) * d.r;
          const y = d.y + d.r * 0.2;
          const len = d.r * (0.5 + rng() * 0.5);
          out.push(
            <path
              key={k++}
              d={`M${f(x)} ${f(y)}q${f(len * 0.4)} ${f(len * 0.25)} ${f(len)} ${f(len * 0.1)}`}
              stroke={INK}
              strokeWidth="0.9"
              strokeOpacity="0.62"
              fill="none"
              strokeLinecap="round"
            />,
          );
        }
      });
    }
    return out;
  }, [cx, cy, rx, ry, n, rMin, rMax, palette, seed, hatch, outline]);

  return <g>{els}</g>;
}

/* ---------- a standard round tree with a short trunk ---------- */

function RoundTree({ x, base, top, width, palette, seed, dabs = 22, trunk = true }) {
  const cy = (top + base) / 2 - 6;
  const ry = (base - top) / 2;
  const rx = width / 2;
  const r = Math.max(8, width * 0.17);
  return (
    <g>
      {/* ground shadow */}
      <ellipse cx={x + 8} cy={base + 4} rx={rx * 0.95} ry={7} fill="#4d6e2d" opacity="0.28" />
      {trunk && (
        <path
          d={`M${x - 4} ${base + 2}C${x - 3} ${base - 14} ${x - 5} ${base - 26} ${x - 3} ${base - 40}L${x + 5} ${
            base - 40
          }C${x + 4} ${base - 26} ${x + 6} ${base - 14} ${x + 5} ${base + 2}Z`}
          fill="#6a5841"
          stroke={INK}
          strokeWidth="1"
          strokeOpacity="0.6"
        />
      )}
      <Foliage cx={x} cy={cy} rx={rx} ry={ry} n={dabs} rMin={r * 0.8} rMax={r * 1.35} palette={palette} seed={seed} />
    </g>
  );
}

/* ---------- distant tree line (soft, desaturated) ---------- */

function FarTrees() {
  const els = useMemo(() => {
    const rng = mulberry32(11);
    const out = [];
    let x = -30;
    let k = 0;
    while (x < W + 40) {
      const rise = smooth(780, 1240, x) * 70 + smooth(0, 420, 420 - x) * 6;
      const h = 34 + rise + rng() * 34;
      const w = 30 + rng() * 34;
      const pal = rng() > 0.5 ? PALETTES.far : PALETTES.farDeep;
      const cy = HORIZON + 8 - h / 2;
      out.push(
        <g key={k++}>
          <path d={blob(x, cy + 3, w / 2, h / 2, rng, 0.14, 8)} fill={pal.dark} stroke={INK} strokeOpacity="0.28" strokeWidth="0.8" />
          <path d={blob(x - 3, cy - 2, w * 0.42, h * 0.4, rng, 0.14, 8)} fill={pal.mid} />
          <path d={blob(x - 6, cy - h * 0.18, w * 0.24, h * 0.17, rng, 0.14, 7)} fill={pal.hi} opacity="0.85" />
        </g>,
      );
      x += w * (0.5 + rng() * 0.28);
    }
    return out;
  }, []);
  return <g>{els}</g>;
}

/* ---------- ground texture: tiny pen strokes ---------- */

function GrassStrokes() {
  const els = useMemo(() => {
    const rng = mulberry32(5);
    const out = [];
    for (let i = 0; i < 360; i++) {
      const x = rng() * W;
      const y = HORIZON + 6 + Math.pow(rng(), 1.3) * (H - HORIZON - 6);
      const len = 5 + (y - HORIZON) * 0.045 + rng() * 5;
      const c = rng() > 0.45 ? '#4f7a31' : '#7ba146';
      out.push(
        <path
          key={i}
          d={`M${f(x)} ${f(y)}q${f(len * 0.2)} ${f(-len * 0.7)} ${f(len * 0.6)} ${f(-len)}`}
          stroke={c}
          strokeWidth="1"
          strokeOpacity="0.55"
          fill="none"
          strokeLinecap="round"
        />,
      );
    }
    return out;
  }, []);
  return <g>{els}</g>;
}

/* ---------- bunker ---------- */

function Bunker({ id, top, body, lipScale = 1 }) {
  return (
    <g>
      {/* grass lip sitting on the rim */}
      <path d={top} fill="none" stroke="#35552d" strokeWidth={26 * lipScale} strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
      <path d={top} fill="none" stroke="#4f7d36" strokeWidth={20 * lipScale} strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -3)" />
      <path d={top} fill="none" stroke="#7aa745" strokeWidth={10 * lipScale} strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -7)" opacity="0.9" />
      {/* sand */}
      <path d={body} fill={`url(#${id}-sand)`} />
      {/* shaded wall, hatched like pen work */}
      <path d={body} fill="url(#ln-hatch)" mask={`url(#${id}-wallmask)`} />
      <path d={body} fill={`url(#${id}-wall)`} />
      {/* rim line */}
      <path d={top} fill="none" stroke={INK} strokeWidth="1.3" strokeOpacity="0.7" />
    </g>
  );
}

function SmallBunker({ cx, cy, rx, ry, seed }) {
  const d = useMemo(() => blob(cx, cy, rx, ry, mulberry32(seed), 0.1, 10), [cx, cy, rx, ry, seed]);
  return (
    <g>
      <path d={blob(cx, cy - ry * 0.9, rx * 1.02, ry * 1.1, mulberry32(seed + 1), 0.08, 10)} fill="#4f7d36" opacity="0.85" />
      <path d={d} fill="#f4f1e6" stroke="#8d846f" strokeWidth="0.9" strokeOpacity="0.8" />
      <path d={blob(cx + rx * 0.1, cy + ry * 0.35, rx * 0.8, ry * 0.45, mulberry32(seed + 2), 0.1, 8)} fill="#d9d2bf" opacity="0.7" />
    </g>
  );
}

/* ---------- the big umbrella pine on the left ---------- */

function BigPine() {
  const tiers = [
    // cx, cy, rx, ry, n, seed
    [112, 566, 100, 42, 30, 31],
    [230, 510, 116, 48, 34, 32],
    [340, 566, 98, 40, 28, 33],
    [160, 628, 84, 32, 20, 34],
    [292, 636, 86, 30, 20, 35],
    [52, 632, 50, 24, 12, 36],
    [228, 462, 52, 22, 12, 37],
  ];
  return (
    <g>
      <ellipse cx="232" cy="892" rx="130" ry="12" fill="#3d5c26" opacity="0.28" />
      {/* branches */}
      <g stroke="#55432f" strokeLinecap="round" fill="none">
        <path d="M222 690C196 664 160 640 120 600" strokeWidth="6" />
        <path d="M226 668C262 640 300 616 338 584" strokeWidth="6" />
        <path d="M224 640C222 600 226 560 230 520" strokeWidth="5" />
        <path d="M222 700C190 690 150 676 110 650" strokeWidth="4" />
        <path d="M226 700C260 690 300 672 338 654" strokeWidth="4" />
      </g>
      {/* trunk */}
      <path
        d="M214 892C222 820 208 760 216 700C219 676 217 656 221 640L233 640C231 664 234 684 234 704C236 760 244 830 248 892Z"
        fill="#74604a"
        stroke={INK}
        strokeWidth="1.3"
        strokeOpacity="0.75"
      />
      <path d="M226 880C228 800 224 740 228 680" stroke="#a08a6b" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M214 860C216 820 212 780 217 740M240 870C242 820 238 780 236 730" stroke={INK} strokeWidth="1" strokeOpacity="0.45" fill="none" />
      {tiers.map(([cx, cy, rx, ry, n, seed]) => (
        <Foliage key={seed} cx={cx} cy={cy} rx={rx} ry={ry} n={n} rMin={15} rMax={27} palette={PALETTES.pine} seed={seed} />
      ))}
    </g>
  );
}

/* ---------- main component ---------- */

function LandscapeBase({ className = '' }) {
  // on a phone, keep the big pine in view instead of cropping to the middle
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 700px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 700px)');
    const on = (e) => setNarrow(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const leftBunkerTop =
    'M-30 814C60 792 150 778 250 784C350 790 440 802 500 814C540 822 562 830 578 840';
  const leftBunker = `${leftBunkerTop}C524 852 452 854 402 868C344 884 300 894 268 912L-30 912Z`;
  const rightBunkerTop =
    'M796 842C836 806 930 792 1030 792C1150 792 1230 806 1330 802C1440 798 1530 786 1630 790';
  const rightBunker = `${rightBunkerTop}L1630 912L884 912C850 892 808 872 796 842Z`;

  return (
    <svg
      className={`landscape ${className}`}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio={narrow ? 'xMinYMax slice' : 'xMidYMax slice'}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ln-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#f6f9fa" stopOpacity="0.8" />
          <stop offset="1" stopColor="#e9f1f3" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="ln-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfdc94" />
          <stop offset="0.45" stopColor="#aac465" />
          <stop offset="1" stopColor="#8fb054" />
        </linearGradient>
        <linearGradient id="ln-fairway" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f4b9" />
          <stop offset="0.55" stopColor="#ecee9f" />
          <stop offset="1" stopColor="#dfe686" />
        </linearGradient>

        {['lb', 'rb'].map((id) => (
          <g key={id}>
            <linearGradient id={`${id}-sand`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#cfc7b2" />
              <stop offset="0.5" stopColor="#ece6d6" />
              <stop offset="1" stopColor="#f6f3ea" />
            </linearGradient>
            <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6d6455" stopOpacity="0.85" />
              <stop offset="0.35" stopColor="#8d8472" stopOpacity="0.35" />
              <stop offset="0.6" stopColor="#8d8472" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${id}-wallfade`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.6" />
              <stop offset="0.75" stopColor="#000" />
            </linearGradient>
            <mask id={`${id}-wallmask`} maskUnits="userSpaceOnUse" x="-40" y="760" width="1700" height="160">
              <rect x="-40" y={id === 'lb' ? 770 : 780} width="1700" height="90" fill={`url(#${id}-wallfade)`} />
            </mask>
          </g>
        ))}

        <pattern id="ln-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="#5e5547" strokeWidth="1.15" strokeOpacity="0.8" />
        </pattern>

        {/* wobbly hand-drawn edges */}
        <filter id="ln-wobble" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.018 0.026" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* soft wash for the sky and ground */}
        <filter id="ln-wash" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves="3" seed="9" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="1.6" />
        </filter>
        <filter id="ln-cloud" x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        {/* paper grain */}
        <filter id="ln-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0.30  0 0 0 0 0.27  0 0 0 0 0.18  0 0 0 0.2 0" />
        </filter>
      </defs>

      {/* ---------- sky ---------- */}
      <rect x="0" y="0" width={W} height={HORIZON + 20} fill="url(#ln-sky)" />
      <g filter="url(#ln-cloud)">
        <ellipse cx="170" cy="330" rx="300" ry="46" fill="#dde9ed" opacity="0.4" />
        <ellipse cx="480" cy="400" rx="260" ry="34" fill="#e1ebee" opacity="0.4" />
        <ellipse cx="90" cy="470" rx="220" ry="40" fill="#d9e6ea" opacity="0.32" />
        <ellipse cx="1380" cy="360" rx="260" ry="30" fill="#e3ecef" opacity="0.7" />
        <ellipse cx="1100" cy="470" rx="240" ry="30" fill="#ffffff" opacity="0.55" />
        <ellipse cx="760" cy="300" rx="320" ry="28" fill="#ffffff" opacity="0.6" />
      </g>

      {/* ---------- far tree line ---------- */}
      <g filter="url(#ln-wobble)">
        <FarTrees />
      </g>

      {/* ---------- ground ---------- */}
      <g filter="url(#ln-wash)">
        <rect x="-40" y={HORIZON} width={W + 80} height={H - HORIZON + 40} fill="url(#ln-ground)" />
        {/* shaded rough on the right, bright on the left */}
        <path d="M900 744C1100 736 1400 740 1650 750L1650 800C1450 790 1200 796 1000 800C940 780 910 764 900 744Z" fill="#7fa447" opacity="0.7" />
        <path d="M-40 748C150 742 330 748 470 760L470 800C300 780 120 784 -40 800Z" fill="#8fb34f" opacity="0.6" />
        {/* the fairway */}
        <path
          d="M140 738C400 726 900 722 1210 740C1270 772 1140 794 1040 804C960 810 884 820 836 862C812 884 806 900 806 912L556 912C562 876 540 836 470 814C380 786 250 772 168 762C124 754 112 742 140 738Z"
          fill="url(#ln-fairway)"
        />
        <path
          d="M300 748C520 740 840 738 1050 750C1090 766 1000 784 920 792C830 802 760 822 724 860C710 876 706 894 706 912L620 912C624 880 604 846 540 824C470 800 360 780 300 760Z"
          fill="#f8f8d0"
          opacity="0.7"
        />
        {/* mown stripes */}
        <g stroke="#d9de88" strokeWidth="9" strokeOpacity="0.28" fill="none">
          <path d="M520 744C560 790 600 840 610 912" />
          <path d="M700 744C700 790 700 840 706 912" />
          <path d="M880 746C850 790 790 836 770 912" />
        </g>
      </g>

      {/* ground pen strokes */}
      <GrassStrokes />

      {/* small, distant bunkers */}
      <g filter="url(#ln-wobble)">
        <SmallBunker cx={118} cy={738} rx={78} ry={9} seed={61} />
        <SmallBunker cx={1034} cy={742} rx={72} ry={8} seed={63} />
      </g>

      {/* ---------- middle trees ---------- */}
      <g filter="url(#ln-wobble)">
        {/* left */}
        <RoundTree x={430} base={742} top={690} width={92} palette={PALETTES.lime} seed={71} dabs={14} />
        <RoundTree x={318} base={744} top={622} width={150} palette={PALETTES.olive} seed={72} dabs={24} />
        <RoundTree x={96} base={742} top={640} width={120} palette={PALETTES.deep} seed={73} dabs={20} />
        <RoundTree x={24} base={780} top={660} width={100} palette={PALETTES.olive} seed={74} dabs={16} />
        {/* right group */}
        <RoundTree x={1004} base={744} top={690} width={80} palette={PALETTES.teal} seed={81} dabs={12} />
        <RoundTree x={1090} base={746} top={650} width={110} palette={PALETTES.deep} seed={82} dabs={16} />
        <RoundTree x={1190} base={748} top={600} width={140} palette={PALETTES.teal} seed={83} dabs={22} />
        <RoundTree x={1300} base={748} top={560} width={170} palette={PALETTES.deep} seed={84} dabs={28} />
        <RoundTree x={1410} base={750} top={600} width={150} palette={PALETTES.teal} seed={85} dabs={24} />
        <RoundTree x={1520} base={752} top={620} width={150} palette={PALETTES.deep} seed={86} dabs={22} />
        <RoundTree x={1580} base={760} top={664} width={110} palette={PALETTES.lime} seed={87} dabs={14} />
        <RoundTree x={1478} base={756} top={690} width={110} palette={PALETTES.olive} seed={88} dabs={14} />
      </g>

      {/* ---------- foreground: bunkers ---------- */}
      <g filter="url(#ln-wobble)">
        {/* low mounds beside the fairway */}
        <path d="M-40 812C100 796 300 800 470 836C500 850 510 880 520 912L-40 912Z" fill="#8fb34f" opacity="0.85" />
        <path d="M780 836C880 796 1200 796 1660 786L1660 912L860 912Z" fill="#79a043" opacity="0.8" />
        <Bunker id="lb" top={leftBunkerTop} body={leftBunker} />
        <Bunker id="rb" top={rightBunkerTop} body={rightBunker} />
      </g>

      {/* ---------- foreground: the pine ---------- */}
      <g filter="url(#ln-wobble)">
        <BigPine />
      </g>

      {/* paper grain over everything */}
      <rect x="0" y="0" width={W} height={H} filter="url(#ln-grain)" opacity="0.55" style={{ mixBlendMode: 'multiply' }} />
    </svg>
  );
}

const Landscape = memo(LandscapeBase);
export default Landscape;
