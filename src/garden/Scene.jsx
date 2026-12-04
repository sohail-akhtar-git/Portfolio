import { useEffect, useState } from "react";
import room from "./assets/room.webp";

// The room is a painting (1376×768). This SVG shares its coordinate space, so the
// live content and the motion layered on top stay pinned to it at any screen size.
// Cropping trims the left (vines) first so the poster on the right always shows.
const W = 1376;
const H = 768;

// Measured on the painting
const CLOCK = { x: 351, y: 554, w: 74, h: 39 };
const SPINES = [
  { x: 628, y: 523, w: 164, h: 22 },
  { x: 628, y: 548, w: 171, h: 20 },
  { x: 628, y: 570, w: 172, h: 20 },
  { x: 628, y: 593, w: 174, h: 18 },
];
// Poster paper leans: an affine fit of its four corners
const POSTER = "matrix(1 -0.104 0.0033 1.05 1214 176)";
// Laptop screen: visible part only (his arm covers the right side)
const SCREEN_CLIP = "819,452 952,452 940,474 918,512 902,548 838,548";

// Seeded random (mulberry32) so particles stay put between renders
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = seeded(11);
const PETALS = Array.from({ length: 10 }, () => ({ x: 560 + rnd() * 240, y: 110 + rnd() * 90, d: rnd() * 14, t: 11 + rnd() * 8, r: rnd() * 180 }));
const MOTES = Array.from({ length: 14 }, () => ({ x: 470 + rnd() * 190, y: 400 + rnd() * 150, d: rnd() * 8, s: 0.7 + rnd() * 1.1 }));
const FIREFLIES = Array.from({ length: 10 }, () => {
  const left = rnd() < 0.5;
  return { x: left ? 420 + rnd() * 220 : 690 + rnd() * 260, y: left ? 380 + rnd() * 120 : 340 + rnd() * 90, d: rnd() * 6 };
});

const SNIPPETS = [
  `// garden.kt
suspend fun brew() = coroutineScope {
    val water = async { boil() }
    val leaves = async { steep(3) }
    Chai(water.await(), leaves.await())
}`,
  `@Composable
fun Today(mood: Mood) {
    Text("shipping > perfect")
    if (mood.tired) Chai() else Code()
}`,
  `val bugs = flowOf(*backlog)
    .filter { it.isReal }
    .onEach { fix(it) }
    .catch { blame("cache") }
    .collect()`,
];

// Tiny highlighter: comments, strings, annotations, keywords, numbers.
function highlight(line) {
  if (line.trim().startsWith("//")) return [<span key="c" className="tk-comment">{line}</span>];
  const parts = [];
  const re = /("[^"]*"?)|(@\w+)|\b(suspend|fun|val|var|if|else|return|when|object|class|private)\b|\b(\d+)\b/g;
  let last = 0;
  let m;
  while ((m = re.exec(line))) {
    if (m.index > last) parts.push(line.slice(last, m.index));
    const cls = m[1] ? "tk-string" : m[2] ? "tk-annot" : m[3] ? "tk-key" : "tk-num";
    parts.push(<span key={m.index} className={cls}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  parts.push(line.slice(last));
  return parts;
}

function LaptopCode({ reduced }) {
  const [snippet, setSnippet] = useState(0);
  const [chars, setChars] = useState(reduced ? Infinity : 0);

  useEffect(() => {
    if (reduced) return;
    const text = SNIPPETS[snippet];
    if (chars < text.length) {
      // Type in small irregular bursts, like a person
      const t = setTimeout(() => setChars((c) => c + 1 + Math.floor(Math.random() * 3)), 40 + Math.random() * 90);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setChars(0);
      setSnippet((s) => (s + 1) % SNIPPETS.length);
    }, 3200);
    return () => clearTimeout(t);
  }, [chars, snippet, reduced]);

  const lines = SNIPPETS[snippet].slice(0, chars).split("\n");
  return (
    <div className="laptop-code" aria-hidden>
      {lines.map((l, i) => (
        <div key={i} className="code-line">
          <span className="ln">{i + 1}</span>
          <span>{highlight(l)}{i === lines.length - 1 && <span className="caret" />}</span>
        </div>
      ))}
    </div>
  );
}

function Hotspot({ id, label, onActivate, labelX, labelY, children }) {
  return (
    <g
      className={`hotspot hotspot--${id}`}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onActivate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onActivate();
        }
      }}
    >
      {children}
      <g className="hs-label" transform={`translate(${labelX} ${labelY})`}>
        <rect x={-label.length * 3.6 - 12} y="-14" width={label.length * 7.2 + 24} height="25" rx="12.5" />
        <text textAnchor="middle" y="3">{label}</text>
      </g>
    </g>
  );
}

export default function Scene({ phase, now, use24h, learning, poster, catAwake, musicOn, reduced, onOpen, onCat, onClock }) {
  const hh = now.getHours();
  const hours = use24h ? String(hh).padStart(2, "0") : String(hh % 12 || 12).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const isNight = phase === "night";

  return (
    <svg className={`scene scene--${phase}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMaxYMid slice" role="img" aria-label="A cozy wooden study at dusk: a boy at his desk looks out of the window at a lake and a pagoda, a cat asleep beside him">
      <defs>
        <radialGradient id="flame">
          <stop offset="0" stopColor="#ffd08a" stopOpacity="0.75" />
          <stop offset="0.4" stopColor="#ffab55" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffab55" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sunGlow">
          <stop offset="0" stopColor="#ffd7a1" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd7a1" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="screenGlow">
          <stop offset="0" stopColor="#6f8cff" stopOpacity="0.3" />
          <stop offset="1" stopColor="#6f8cff" stopOpacity="0" />
        </radialGradient>
        <filter id="ledGlow" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="1.6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        {/* Glass panes: birds, petals and fireflies only show through the window */}
        <clipPath id="panes">
          <rect x="398" y="0" width="256" height="522" />
          <rect x="668" y="58" width="308" height="388" />
          <rect x="996" y="88" width="58" height="214" />
        </clipPath>
        <clipPath id="catClip"><ellipse cx="737" cy="487" rx="66" ry="33" /></clipPath>
        <clipPath id="screenClip"><polygon points={SCREEN_CLIP} /></clipPath>
      </defs>

      <image href={room} width={W} height={H} />

      {/* ── Motion over the painting ── */}
      <circle className="sun-glow" cx="750" cy="300" r="80" fill="url(#sunGlow)" />

      <g className="lake" stroke="#f3dcff" strokeWidth="1.4" strokeLinecap="round" fill="none">
        <path d="M688 428 L712 428" style={{ animationDelay: "0s" }} />
        <path d="M730 433 L770 433" style={{ animationDelay: "-1.1s" }} />
        <path d="M800 427 L826 427" style={{ animationDelay: "-2.3s" }} />
        <path d="M850 436 L888 436" style={{ animationDelay: "-0.6s" }} />
        <path d="M760 440 L780 440" style={{ animationDelay: "-1.7s" }} />
      </g>

      <g clipPath="url(#panes)">
        {!isNight && [0, 1, 2].map((i) => (
          <g key={i} className="bird" style={{ animationDelay: `${i * 6 + 1}s`, animationDuration: `${20 + i * 5}s` }}>
            <g transform={`translate(0 ${120 + i * 26})`}>
              <path className="wing" d="M0 0 Q5 -5 10 0 Q15 -5 20 0" fill="none" stroke="#2a1f33" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          </g>
        ))}
        {PETALS.map((p, i) => (
          <ellipse key={i} className="petal" cx={p.x} cy={p.y} rx="3.2" ry="1.8" fill="#f6b9cf" style={{ animationDelay: `${-p.d}s`, animationDuration: `${p.t}s`, "--r": `${p.r}deg` }} />
        ))}
        {isNight && FIREFLIES.map((f, i) => (
          <circle key={i} className="firefly" cx={f.x} cy={f.y} r="2" fill="#ffe680" style={{ animationDelay: `${-f.d}s` }} />
        ))}
      </g>

      {/* Cat breathes: a slightly stretched copy of its own pixels */}
      <g clipPath="url(#catClip)" className={catAwake ? "cat-awake" : ""}>
        <image className="cat-breath" href={room} width={W} height={H} />
      </g>

      {/* Lantern light flickers */}
      <circle className="flame flame--hanging" cx="1125" cy="150" r="150" fill="url(#flame)" />
      <circle className="flame flame--desk" cx="563" cy="508" r="170" fill="url(#flame)" />
      <g className="motes" fill="#ffe2b0">
        {MOTES.map((m, i) => <circle key={i} cx={m.x} cy={m.y} r={m.s} style={{ animationDelay: `${-m.d}s` }} />)}
      </g>

      {/* Steam from the mug */}
      <g className="steam" stroke="#fff" strokeOpacity="0.35" strokeWidth="2.2" fill="none" strokeLinecap="round">
        <path d="M838 548 C832 538 844 530 838 518" />
        <path d="M852 548 C846 536 858 528 852 514" style={{ animationDelay: "-1.5s" }} />
      </g>

      {/* Evening falls: everything but the lanterns dims at night */}
      <rect width={W} height={H} className="night-tint" pointerEvents="none" />
      {isNight && <circle className="flame flame--night" cx="563" cy="508" r="260" fill="url(#flame)" />}

      {/* ── Live content on the blank surfaces ── */}

      {/* Laptop: code typing, passing behind his arm */}
      <ellipse cx="880" cy="500" rx="110" ry="70" fill="url(#screenGlow)" className="screen-glow" />
      <Hotspot id="laptop" label="What I'm building" onActivate={() => onOpen("building")} labelX={885} labelY={432}>
        <polygon className="hs-area" points={SCREEN_CLIP} />
        <g clipPath="url(#screenClip)" pointerEvents="none">
          <foreignObject x="0" y="0" width="170" height="100" transform="translate(823 455) skewX(11.2)">
            <LaptopCode reduced={reduced} />
          </foreignObject>
        </g>
      </Hotspot>

      {/* Clock: real time */}
      <Hotspot id="clock" label={use24h ? "12-hour" : "24-hour"} onActivate={onClock} labelX={388} labelY={530}>
        <rect className="hs-area" x={CLOCK.x - 4} y={CLOCK.y - 4} width={CLOCK.w + 8} height={CLOCK.h + 8} rx="6" />
        <text x={CLOCK.x + CLOCK.w / 2} y={CLOCK.y + 28} textAnchor="middle" className="clock-time" filter="url(#ledGlow)">
          {hours}<tspan className="clock-colon">:</tspan>{minutes}
        </text>
      </Hotspot>

      {/* Books: what I'm learning, one per spine */}
      <Hotspot id="books" label="What I'm learning" onActivate={() => onOpen("learning")} labelX={712} labelY={507}>
        <rect className="hs-area" x="600" y="519" width="206" height="96" rx="4" />
        {learning.slice(0, SPINES.length).map((b, i) => {
          const s = SPINES[i];
          return (
            <g key={b.title} pointerEvents="none">
              <text x={s.x + 10} y={s.y + s.h / 2 + 4.5} className="book-title">{b.title}</text>
              <line x1={s.x + s.w - 22} y1={s.y + 4} x2={s.x + s.w - 22} y2={s.y + s.h - 4} className="book-band" />
            </g>
          );
        })}
      </Hotspot>

      {/* Poster: the quote, written onto the leaning paper */}
      <g className="poster" transform={POSTER} pointerEvents="none">
        <foreignObject x="0" y="0" width="120" height="150">
          <div className="poster-text">
            <p>{poster.text}</p>
            <span>— {poster.by}</span>
          </div>
        </foreignObject>
      </g>

      {/* Radio: the playlist */}
      <Hotspot id="radio" label="My playlist" onActivate={() => onOpen("playlist")} labelX={246} labelY={506}>
        <rect className="hs-area" x="183" y="520" width="126" height="92" rx="10" />
        {musicOn && (
          <g className="notes" fill="#ffe7c4" fontSize="16" pointerEvents="none">
            <text x="222" y="516">♪</text>
            <text x="248" y="508" fontSize="13">♫</text>
          </g>
        )}
      </Hotspot>

      {/* Cat: pet it */}
      <Hotspot id="cat" label={catAwake ? "Purring" : "Pet the cat"} onActivate={onCat} labelX={740} labelY={442}>
        <ellipse className="hs-area" cx="740" cy="487" rx="72" ry="36" />
        {!catAwake && (
          <g className="zzz" fill="#f6ecdc" fontFamily="var(--f-hand)" fontSize="17" pointerEvents="none">
            <text x="806" y="462">z</text>
            <text x="818" y="448" fontSize="14">z</text>
            <text x="828" y="436" fontSize="11">z</text>
          </g>
        )}
        {catAwake && <path className="heart" d="M800 456 c-5 -8 -16 -3 -11 6 l11 10 l11 -10 c5 -9 -6 -14 -11 -6z" fill="#ff7a8a" pointerEvents="none" />}
      </Hotspot>
    </svg>
  );
}
