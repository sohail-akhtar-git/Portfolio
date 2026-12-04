import { useEffect, useState } from "react";

// The room, drawn in one 1600×900 SVG. Everything outside the window follows the
// visitor's local time (dawn / day / dusk / night).

const SKY = {
  dawn:  { top: "#2d3561", bottom: "#f6a97d", far: "#6d5c80", near: "#463e63", trees: "#27322f", water: "#9ab7cf", light: "#ffd6a3" },
  day:   { top: "#5aa6dc", bottom: "#d4ecf7", far: "#93b4c6", near: "#5c8c88", trees: "#2d5a3d", water: "#86c7dc", light: "#fff4d6" },
  dusk:  { top: "#33295a", bottom: "#ff9b63", far: "#7a5a7e", near: "#4a3a5e", trees: "#25243a", water: "#d0918a", light: "#ffc07a" },
  night: { top: "#060a18", bottom: "#1c2547", far: "#1f2843", near: "#151c33", trees: "#0d1322", water: "#2c3d63", light: "#cfd8ff" },
};

// Seeded random (mulberry32) so the stars stay put between renders
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = seeded(7);
const STARS = Array.from({ length: 46 }, () => ({ x: 350 + rnd() * 660, y: 90 + rnd() * 230, s: 0.6 + rnd() * 1.3, d: rnd() * 4 }));

const FIREFLIES = Array.from({ length: 9 }, (_, i) => ({ x: 380 + i * 70 + (i % 3) * 18, y: 440 + (i % 4) * 22, d: i * 0.7 }));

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

  const shown = SNIPPETS[snippet].slice(0, chars);
  const lines = shown.split("\n");
  return (
    <div className="laptop-code" aria-hidden>
      <div className="laptop-tabs"><span className="on">garden.kt</span><span>today.kt</span></div>
      {lines.map((l, i) => (
        <div key={i} className="code-line">
          <span className="ln">{i + 1}</span>
          <span>{highlight(l)}{i === lines.length - 1 && <span className="caret" />}</span>
        </div>
      ))}
    </div>
  );
}

function Hotspot({ id, label, onActivate, children, labelX, labelY }) {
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
        <rect x={-label.length * 4.4 - 14} y="-17" width={label.length * 8.8 + 28} height="30" rx="15" />
        <text textAnchor="middle" y="3">{label}</text>
      </g>
    </g>
  );
}

export default function Scene({ phase, now, use24h, learning, poster, catAwake, musicOn, reduced, onOpen, onCat, onClock }) {
  const sky = SKY[phase];
  const isNight = phase === "night";
  const sunY = phase === "day" ? 160 : phase === "night" ? 150 : 330;

  const hh = now.getHours();
  const hours = use24h ? String(hh).padStart(2, "0") : String(hh % 12 || 12).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const date = now.toLocaleDateString(undefined, { weekday: "short", day: "2-digit", month: "short" });

  return (
    <svg className={`scene scene--${phase}`} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A cozy desk by a window looking out at a waterfall and a river">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} />
          <stop offset="1" stopColor={sky.bottom} />
        </linearGradient>
        <linearGradient id="fallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="1" stopColor={sky.water} stopOpacity="0.95" />
        </linearGradient>
        <radialGradient id="sunGlow">
          <stop offset="0" stopColor={sky.light} stopOpacity="0.9" />
          <stop offset="1" stopColor={sky.light} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lampGlow">
          <stop offset="0" stopColor="#ffcf86" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#ffb35c" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffb35c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="screenGlow">
          <stop offset="0" stopColor="#7aa2ff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#7aa2ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1f1a" />
          <stop offset="1" stopColor="#3a2a21" />
        </linearGradient>
        <linearGradient id="deskTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5f3f" />
          <stop offset="1" stopColor="#6d4a31" />
        </linearGradient>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="ledGlow" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        {/* Crescent: the moon with a bite taken out, so the sky shows through */}
        <mask id="crescent">
          <rect x="860" y="100" width="80" height="100" fill="#fff" />
          <circle cx="910" cy="144" r="22" fill="#000" />
        </mask>
        <clipPath id="win"><rect x="340" y="80" width="680" height="470" rx="4" /></clipPath>
      </defs>

      {/* ── Wall ── */}
      <rect width="1600" height="900" fill="url(#wall)" />
      <g className="wall-planks" stroke="#000" strokeOpacity="0.18">
        {[120, 260, 1080, 1220, 1360, 1500].map((x) => <line key={x} x1={x} y1="0" x2={x} y2="640" />)}
      </g>

      {/* ── Outside ── */}
      <g clipPath="url(#win)">
        <rect x="340" y="80" width="680" height="470" fill="url(#sky)" />

        {isNight && STARS.map((s, i) => (
          <circle key={i} className="star" cx={s.x} cy={s.y} r={s.s} fill="#fff" style={{ animationDelay: `${s.d}s` }} />
        ))}

        <g className="sun">
          <circle cx={isNight ? 900 : 520} cy={sunY} r="90" fill="url(#sunGlow)" />
          <circle cx={isNight ? 900 : 520} cy={sunY} r={isNight ? 24 : 32} fill={sky.light} mask={isNight ? "url(#crescent)" : undefined} />
        </g>

        {!isNight && (
          <g className="clouds" fill="#fff" opacity={phase === "day" ? 0.85 : 0.35}>
            <g className="cloud cloud--a"><ellipse cx="430" cy="150" rx="46" ry="14" /><ellipse cx="455" cy="140" rx="28" ry="14" /></g>
            <g className="cloud cloud--b"><ellipse cx="760" cy="120" rx="60" ry="15" /><ellipse cx="790" cy="108" rx="32" ry="15" /></g>
          </g>
        )}

        {/* Mountains, far to near */}
        <path d="M340 360 L420 300 L480 330 L560 270 L640 320 L700 290 L780 330 L860 280 L940 320 L1020 290 L1020 550 L340 550Z" fill={sky.far} />
        <path d="M340 410 L430 360 L520 395 L600 350 L680 390 L720 380 L720 550 L340 550Z" fill={sky.near} />

        {/* Cliff with the waterfall */}
        <path d="M720 250 L790 236 L830 244 L830 470 L720 470Z" fill={sky.near} />
        <path d="M884 244 L930 228 L1020 238 L1020 470 L884 470Z" fill={sky.near} />
        <path d="M720 250 L790 236 L830 244 L830 470 L720 470Z" fill="#000" opacity="0.18" />
        <g className="fall">
          <rect x="830" y="242" width="54" height="214" fill="url(#fallGrad)" />
          {[836, 845, 853, 861, 869, 877].map((x, i) => (
            <line key={x} className="fall-line" x1={x} y1="242" x2={x} y2="456" stroke="#fff" strokeOpacity={0.55 + (i % 2) * 0.25} strokeWidth={2 + (i % 3)} strokeDasharray={`${18 + i * 4} ${10 + i * 3}`} style={{ animationDuration: `${0.9 + (i % 3) * 0.25}s` }} />
          ))}
        </g>

        {/* Pool + river winding toward the window */}
        <ellipse cx="857" cy="462" rx="110" ry="16" fill={sky.water} />
        <path d="M760 462 C700 480 640 476 600 492 C540 515 470 520 400 540 L340 552 L340 560 L1020 560 L1020 540 C960 520 930 500 954 466 Z" fill={sky.water} />
        <g className="river-shimmer" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M700 488 C640 500 600 506 560 516" strokeDasharray="14 22" />
          <path d="M820 500 C760 516 690 524 620 536" strokeDasharray="10 26" style={{ animationDelay: "-1.2s" }} />
          <path d="M930 520 C860 530 780 540 700 548" strokeDasharray="18 30" style={{ animationDelay: "-2.1s" }} />
        </g>
        <g className="mist" fill="#fff">
          <circle cx="840" cy="452" r="22" filter="url(#soft)" />
          <circle cx="872" cy="456" r="26" filter="url(#soft)" />
          <circle cx="856" cy="446" r="18" filter="url(#soft)" />
        </g>

        {/* Pines on both banks */}
        <g fill={sky.trees}>
          {[[360, 470, 1.1], [395, 455, 1.4], [440, 480, 1], [480, 462, 1.25], [530, 486, 0.9], [960, 470, 1.2], [1000, 455, 1.4]].map(([x, y, s], i) => (
            <path key={i} className="pine" d={`M${x} ${y - 90 * s} L${x + 26 * s} ${y} L${x - 26 * s} ${y}Z`} style={{ animationDelay: `${i * 0.4}s` }} />
          ))}
        </g>

        {isNight && FIREFLIES.map((f, i) => (
          <circle key={i} className="firefly" cx={f.x} cy={f.y} r="2.4" fill="#ffe680" style={{ animationDelay: `${f.d}s` }} />
        ))}

        {/* Birds crossing now and then */}
        {!isNight && [0, 1, 2].map((i) => (
          <g key={i} className="bird" style={{ animationDelay: `${i * 7 + 2}s`, animationDuration: `${18 + i * 4}s` }}>
            <g transform={`translate(0 ${150 + i * 34})`}>
              <path className="wing" d="M0 0 Q7 -7 14 0 Q21 -7 28 0" fill="none" stroke="#1d1d24" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          </g>
        ))}

        {/* Glass reflection */}
        <path d="M380 80 L460 80 L340 300 L340 220Z" fill="#fff" opacity="0.05" />
        <path d="M720 80 L760 80 L540 550 L500 550Z" fill="#fff" opacity="0.04" />
      </g>

      {/* ── Window frame ── */}
      <g fill="#5b3f2a">
        <rect x="326" y="66" width="708" height="16" rx="3" />
        <rect x="326" y="66" width="16" height="492" />
        <rect x="1018" y="66" width="16" height="492" />
        <rect x="673" y="80" width="14" height="470" />
        <rect x="310" y="548" width="740" height="24" rx="4" fill="#7a5537" />
        <rect x="310" y="548" width="740" height="5" fill="#94704f" />
      </g>

      {/* Succulent on the sill */}
      <g className="sill-plant">
        <path d="M372 548 L378 520 L410 520 L416 548Z" fill="#b5653f" />
        <g fill="#6c9a5b">
          <ellipse cx="386" cy="512" rx="7" ry="14" transform="rotate(-25 386 512)" />
          <ellipse cx="402" cy="510" rx="7" ry="15" transform="rotate(20 402 510)" />
          <ellipse cx="394" cy="506" rx="6" ry="16" />
        </g>
      </g>

      {/* Vines from the top-left corner */}
      <g className="vines" stroke="#3f5f3a" strokeWidth="3" fill="none">
        <path d="M300 0 C310 60 290 120 312 180 C326 220 320 250 330 290" />
        <path d="M360 0 C370 40 356 70 372 110" />
        <g fill="#5d8a50" stroke="none">
          {[[306, 50], [298, 100], [312, 150], [322, 200], [326, 250], [366, 40], [370, 90]].map(([x, y], i) => (
            <ellipse key={i} className="leaf" cx={x} cy={y} rx="11" ry="6" transform={`rotate(${i % 2 ? 30 : -30} ${x} ${y})`} style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
        </g>
      </g>

      {/* ── Hanging lantern ── */}
      <g className="lantern">
        <line x1="200" y1="0" x2="200" y2="96" stroke="#1d1611" strokeWidth="3" />
        <circle cx="200" cy="150" r="230" fill="url(#lampGlow)" className="lantern-glow" />
        <path d="M178 96 L222 96 L230 112 L170 112Z" fill="#2b2119" />
        <rect x="176" y="112" width="48" height="66" rx="5" fill="#ffd38c" />
        <rect x="176" y="112" width="48" height="66" rx="5" fill="none" stroke="#2b2119" strokeWidth="5" />
        <line x1="200" y1="112" x2="200" y2="178" stroke="#2b2119" strokeWidth="3" />
        <path d="M172 178 L228 178 L220 190 L180 190Z" fill="#2b2119" />
      </g>

      {/* ── Poster ── */}
      <g className="poster" transform="rotate(-2.5 1240 260)">
        <rect x="1112" y="104" width="252" height="312" rx="3" fill="#efe5cf" />
        <rect x="1112" y="104" width="252" height="312" rx="3" fill="none" stroke="#000" strokeOpacity="0.08" />
        <rect x="1196" y="94" width="66" height="20" fill="#e8d9a8" opacity="0.85" transform="rotate(4 1229 104)" />
        {/* Little line drawing: mountains and a sun */}
        <g stroke="#3b2f25" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1140 196 L1180 152 L1206 178 L1236 140 L1290 196" />
          <circle cx="1300" cy="144" r="14" />
          <path d="M1140 206 L1336 206" />
        </g>
        <foreignObject x="1132" y="218" width="214" height="180">
          <div className="poster-text">
            <p>{poster.text}</p>
            <span>— {poster.by}</span>
          </div>
        </foreignObject>
      </g>

      {/* ── Shelf ── */}
      <g className="shelf">
        <rect x="1100" y="470" width="360" height="12" rx="2" fill="#6b4a31" />
        <rect x="1110" y="420" width="16" height="50" fill="#7f9c8a" />
        <rect x="1128" y="428" width="14" height="42" fill="#c48e5a" />
        <rect x="1144" y="414" width="18" height="56" fill="#5f6f9a" />
        <path d="M1166 470 L1186 418 L1200 422 L1180 470Z" fill="#b35b4a" />
        <g transform="translate(1400 470)">
          <path d="M-16 0 L-12 -26 L12 -26 L16 0Z" fill="#c9b79a" />
          <g fill="#5d8a50">
            <ellipse cx="-6" cy="-36" rx="6" ry="14" transform="rotate(-20 -6 -36)" />
            <ellipse cx="6" cy="-38" rx="6" ry="15" transform="rotate(18 6 -38)" />
          </g>
        </g>
      </g>

      {/* ── Desk ── */}
      <rect x="0" y="628" width="1600" height="272" fill="url(#deskTop)" />
      <g stroke="#000" strokeOpacity="0.12" strokeWidth="2" fill="none">
        <path d="M0 668 C300 662 600 676 900 666 C1200 656 1400 670 1600 664" />
        <path d="M0 714 C350 706 700 724 1050 712 C1300 704 1450 718 1600 712" />
        <path d="M0 762 C320 756 640 770 960 758 C1250 748 1440 764 1600 758" />
      </g>
      <rect x="0" y="628" width="1600" height="6" fill="#000" opacity="0.22" />
      <rect x="0" y="806" width="1600" height="8" fill="#a5774f" />
      <rect x="0" y="814" width="1600" height="86" fill="#40291b" />
      <ellipse cx="925" cy="650" rx="230" ry="70" fill="url(#screenGlow)" />

      {/* Things lying on the desk */}
      <g className="desk-notebook">
        <path d="M560 690 L840 680 L852 770 L566 782Z" fill="#000" opacity="0.18" transform="translate(6 6)" />
        <path d="M560 690 L700 685 L706 776 L566 782Z" fill="#efe5cf" />
        <path d="M700 685 L840 680 L852 770 L706 776Z" fill="#f4ecda" />
        <line x1="700" y1="685" x2="706" y2="776" stroke="#c9b993" strokeWidth="2" />
        <g stroke="#b9c7d8" strokeWidth="1.4">
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={576} y1={706 + i * 14} x2={692} y2={702 + i * 14} />)}
          {[0, 1, 2, 3, 4].map((i) => <line key={`r${i}`} x1={714} y1={702 + i * 14} x2={836} y2={697 + i * 14} />)}
        </g>
        <path d="M582 704 C600 698 616 708 636 700 C650 696 664 704 676 698" stroke="#3b2f25" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M582 718 C604 714 628 720 652 714" stroke="#3b2f25" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M720 700 C740 694 770 704 800 696" stroke="#3b2f25" strokeWidth="2" fill="none" strokeLinecap="round" />
        <rect x="770" y="730" width="120" height="7" rx="3" fill="#e0b041" transform="rotate(-24 830 733)" />
        <path d="M890 730 L904 733.5 L890 737Z" fill="#3b2f25" transform="rotate(-24 830 733)" />
      </g>
      <g className="desk-phone">
        <rect x="1180" y="694" width="80" height="148" rx="14" fill="#000" opacity="0.2" transform="rotate(78 1220 768) translate(5 5)" />
        <rect x="1180" y="694" width="80" height="148" rx="14" fill="#1c1d22" transform="rotate(78 1220 768)" />
        <rect x="1187" y="702" width="66" height="132" rx="9" fill="#232838" transform="rotate(78 1220 768)" />
        <circle cx="1220" cy="768" r="12" fill="#3ddc84" opacity="0.85" />
        <path d="M1213 770 a7 7 0 0 1 14 0Z" fill="#1c1d22" />
      </g>

      {/* Books: what I'm learning */}
      <Hotspot id="books" label="What I'm learning" onActivate={() => onOpen("learning")} labelX={270} labelY={500}>
        <g className="books">
          {learning.slice(0, 4).map((b, i) => {
            const colors = ["#5f6f9a", "#a65d4c", "#7f9c8a", "#c48e5a"];
            const w = [236, 220, 230, 206][i];
            const y = 640 - (i + 1) * 28;
            const x = 160 + [0, 10, 4, 16][i];
            return (
              <g key={b.title} className="book" style={{ "--i": i }}>
                <rect x={x} y={y} width={w} height="26" rx="3" fill={colors[i]} />
                <rect x={x + w - 14} y={y} width="14" height="26" rx="2" fill="#f2ead8" opacity="0.9" />
                <rect x={x + 10} y={y + 4} width="3" height="18" fill="#000" opacity="0.15" />
                <text x={x + 22} y={y + 18} className="book-title">{b.title}</text>
              </g>
            );
          })}
        </g>
      </Hotspot>

      {/* Mug with steam */}
      <g className="mug">
        <path d="M418 586 L468 586 L464 640 L422 640Z" fill="#e8dfcf" />
        <path d="M468 598 C488 598 488 626 466 626" stroke="#e8dfcf" strokeWidth="7" fill="none" />
        <ellipse cx="443" cy="587" rx="25" ry="5" fill="#5a3826" />
        <g className="steam" stroke="#fff" strokeOpacity="0.4" strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M434 574 C426 562 442 552 434 538" />
          <path d="M452 576 C444 562 460 552 452 536" style={{ animationDelay: "-1.4s" }} />
        </g>
      </g>

      {/* Cat: sleeps, wakes when petted */}
      <Hotspot id="cat" label={catAwake ? "Purring" : "Pet the cat"} onActivate={onCat} labelX={600} labelY={540}>
        <g className={`cat${catAwake ? " cat--awake" : ""}`}>
          <path className="cat-tail" d="M680 628 C720 630 724 600 700 596" stroke="#d98b4e" strokeWidth="14" fill="none" strokeLinecap="round" />
          <ellipse className="cat-body" cx="608" cy="610" rx="88" ry="32" fill="#d98b4e" />
          <g stroke="#b86a34" strokeWidth="5" strokeLinecap="round" className="cat-body">
            <path d="M600 582 C596 594 598 604 604 612" fill="none" />
            <path d="M628 580 C624 592 626 602 632 610" fill="none" />
            <path d="M656 586 C652 596 654 604 660 610" fill="none" />
          </g>
          <g className="cat-head">
            <path d="M512 582 L520 556 L536 576Z" fill="#d98b4e" />
            <path d="M556 576 L570 556 L576 584Z" fill="#d98b4e" />
            <path d="M518 578 L522 564 L530 576Z" fill="#f2b8a0" />
            <ellipse cx="544" cy="606" rx="40" ry="30" fill="#e09a5d" />
            {catAwake ? (
              <g fill="#2a1f1a">
                <ellipse cx="530" cy="602" rx="4" ry="5" />
                <ellipse cx="556" cy="602" rx="4" ry="5" />
              </g>
            ) : (
              <g stroke="#2a1f1a" strokeWidth="2.6" fill="none" strokeLinecap="round">
                <path d="M524 604 Q530 609 536 604" />
                <path d="M550 604 Q556 609 562 604" />
              </g>
            )}
            <path d="M541 613 L547 613 L544 617Z" fill="#b5524a" />
            <g stroke="#2a1f1a" strokeWidth="1.2" strokeOpacity="0.5">
              <line x1="512" y1="614" x2="494" y2="611" />
              <line x1="512" y1="618" x2="495" y2="620" />
              <line x1="576" y1="614" x2="594" y2="611" />
              <line x1="576" y1="618" x2="593" y2="620" />
            </g>
          </g>
          {!catAwake && (
            <g className="zzz" fill="#f3ead8" fontFamily="var(--f-hand)" fontSize="22">
              <text x="574" y="560">z</text>
              <text x="590" y="540" fontSize="18">z</text>
              <text x="604" y="522" fontSize="14">z</text>
            </g>
          )}
          {catAwake && <path className="heart" d="M600 560 c-6 -10 -20 -4 -14 8 l14 12 l14 -12 c6 -12 -8 -18 -14 -8z" fill="#ff7a8a" />}
        </g>
      </Hotspot>

      {/* Laptop: what I'm building */}
      <Hotspot id="laptop" label="What I'm building" onActivate={() => onOpen("building")} labelX={925} labelY={402}>
        <g className="laptop">
          <rect x="778" y="420" width="294" height="194" rx="10" fill="#202127" />
          <rect x="790" y="432" width="270" height="170" rx="3" fill="#0e1016" />
          <foreignObject x="790" y="432" width="270" height="170">
            <LaptopCode reduced={reduced} />
          </foreignObject>
          <path d="M752 612 L1098 612 L1120 640 L730 640Z" fill="#a9adb7" />
          <path d="M752 612 L1098 612 L1102 618 L748 618Z" fill="#c9ccd3" />
          <rect x="890" y="628" width="70" height="6" rx="3" fill="#8b8f99" />
        </g>
      </Hotspot>

      {/* Digital clock: real time */}
      <Hotspot id="clock" label={use24h ? "Switch to 12-hour" : "Switch to 24-hour"} onActivate={onClock} labelX={1214} labelY={546}>
        <g className="clock">
          <rect x="1138" y="568" width="152" height="72" rx="12" fill="#2b2a30" />
          <rect x="1148" y="578" width="132" height="44" rx="6" fill="#120d0b" />
          <text x="1214" y="611" textAnchor="middle" className="clock-time" filter="url(#ledGlow)">
            {hours}<tspan className="clock-colon">:</tspan>{minutes}
          </text>
          <text x="1214" y="634" textAnchor="middle" className="clock-date">{date}</text>
        </g>
      </Hotspot>

      {/* Radio: the music player */}
      <Hotspot id="radio" label="My playlist" onActivate={() => onOpen("playlist")} labelX={1410} labelY={470}>
        <g className={`radio${musicOn ? " radio--on" : ""}`}>
          <line x1="1474" y1="550" x2="1504" y2="478" stroke="#2b2119" strokeWidth="3" strokeLinecap="round" />
          <rect x="1320" y="548" width="180" height="92" rx="14" fill="#cdb48e" />
          <rect x="1320" y="548" width="180" height="14" rx="7" fill="#b89c74" />
          <circle className="speaker" cx="1366" cy="600" r="28" fill="#3b2f25" />
          <g fill="#6b5a48">
            {[-14, 0, 14].flatMap((dx) => [-14, 0, 14].map((dy) => <circle key={`${dx}${dy}`} cx={1366 + dx} cy={600 + dy} r="3" />))}
          </g>
          <rect x="1410" y="578" width="74" height="26" rx="4" fill="#f2e7cf" />
          <g stroke="#3b2f25" strokeWidth="1.5">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={1416 + i * 10} y1="590" x2={1416 + i * 10} y2="598" />)}
          </g>
          <line className="needle" x1="1430" y1="580" x2="1430" y2="602" stroke="#c0392b" strokeWidth="2.5" />
          <circle cx="1424" cy="622" r="7" fill="#3b2f25" />
          <circle cx="1470" cy="622" r="7" fill="#3b2f25" />
          {musicOn && (
            <g className="notes" fill="#f3ead8" fontSize="22">
              <text x="1340" y="540">♪</text>
              <text x="1372" y="530" fontSize="18">♫</text>
            </g>
          )}
        </g>
      </Hotspot>

      {/* Plant at the edge of the desk */}
      <g className="desk-plant">
        <path d="M1520 640 L1526 590 L1584 590 L1590 640Z" fill="#9a5a3b" />
        <g fill="#5d8a50" className="leaves">
          <ellipse cx="1540" cy="560" rx="12" ry="34" transform="rotate(-24 1540 560)" />
          <ellipse cx="1572" cy="556" rx="12" ry="36" transform="rotate(22 1572 556)" />
          <ellipse cx="1556" cy="548" rx="11" ry="40" />
        </g>
      </g>

      {/* Evening and night: the room dims around the lamp */}
      <rect width="1600" height="900" className="room-dim" pointerEvents="none" />
    </svg>
  );
}
