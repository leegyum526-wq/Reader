import React, { useState, useMemo, useRef } from "react";
import { Library, Store, BedDouble, Languages, ChevronLeft, ChevronRight, X, Sun } from "lucide-react";

// ---- 분위기(Ambiance) 토큰 ----
const MOODS = {
  library: {
    label: "도서관",
    icon: Library,
    bgFrom: "#101a14",
    bgTo: "#1f2b22",
    glow: "#b08d57",
    ink: "#eee6d2",
    accent: "#b08d57",
    paper: "#f4ecd8",
    paperInk: "#2a2118",
    caption: "서가 사이, 스탠드 조명 하나",
  },
  bookstore: {
    label: "서점",
    icon: Store,
    bgFrom: "#1c130a",
    bgTo: "#2b1d12",
    glow: "#d99a44",
    ink: "#f3e6cf",
    accent: "#d99a44",
    paper: "#f7ecd9",
    paperInk: "#2e2013",
    caption: "매대 조명 아래, 새 책 냄새",
  },
  hotel: {
    label: "호텔방 저녁",
    icon: BedDouble,
    bgFrom: "#0a0d1c",
    bgTo: "#161a30",
    glow: "#e8b968",
    ink: "#e6e9f5",
    accent: "#8fa0d6",
    paper: "#efe7d6",
    paperInk: "#241f16",
    caption: "창밖은 어둡고, 램프 하나만",
  },
};

// ---- 샘플 페이지 (원문/번역) ----
const PAGES = [
  {
    original:
      "밤이 깊어지면 도시는 소리를 줄인다. 창밖의 불빛들이 하나둘 꺼지고, 남은 것은 책장을 넘기는 소리와 램프의 온기뿐이다.",
    translated:
      "As night deepens, the city lowers its voice. The lights outside go out one by one, leaving only the sound of turning pages and the warmth of a lamp.",
  },
  {
    original:
      "그는 오래된 책의 냄새를 좋아했다. 종이가 누렇게 바랜 페이지마다 누군가의 손끝이 머물렀던 흔적이 있었다.",
    translated:
      "He loved the smell of old books. On every yellowed page, there were traces of someone else's fingertips that had once lingered there.",
  },
  {
    original:
      "여행지의 낯선 방에서 읽는 책은 어딘가 더 특별했다. 익숙하지 않은 침대, 낯선 천장, 그리고 손에 쥔 익숙한 이야기.",
    translated:
      "A book read in an unfamiliar room while traveling always felt a little more special. An unfamiliar bed, an unfamiliar ceiling, and a familiar story held in hand.",
  },
  {
    original:
      "번역이란 결국 다른 언어로 같은 마음을 전하는 일이다. 문장은 바뀌어도 그 안의 온도는 바뀌지 않아야 한다.",
    translated:
      "Translation, in the end, is the act of carrying the same heart into another language. The sentence may change, but the warmth inside it should not.",
  },
  {
    original:
      "책을 덮을 때, 우리는 잠시 그 방을 떠난다. 하지만 다음 페이지를 펼치면 언제든 그 자리로 돌아갈 수 있다.",
    translated:
      "When we close a book, we leave that room for a moment. But whenever we open the next page, we can always return to it.",
  },
];

export default function MoodReader() {
  const [mood, setMood] = useState("hotel");
  const [warmth, setWarmth] = useState(62); // 0 cool -> 100 warm
  const [brightness, setBrightness] = useState(55);
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [translateOpen, setTranslateOpen] = useState(false);
  const [viewMode, setViewMode] = useState("original"); // original | translated | side
  const dialRef = useRef(null);
  const draggingRef = useRef(false);

  const m = MOODS[mood];

  const glowColor = useMemo(() => {
    // warmth 0(차가움,푸른빛) ~ 100(따뜻함, 앰버)
    const cool = [140, 170, 235];
    const warm = [232, 176, 90];
    const t = warmth / 100;
    const c = cool.map((v, i) => Math.round(v + (warm[i] - v) * t));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  }, [warmth]);

  const bgStyle = {
    background: `radial-gradient(circle at 50% 18%, ${glowColor}${Math.round(
      (brightness / 100) * 55 + 10
    ).toString(16).padStart(2, "0")} 0%, transparent 42%),
      linear-gradient(180deg, ${m.bgFrom} 0%, ${m.bgTo} 100%)`,
  };

  function goPage(delta) {
    setDirection(delta);
    setPage((p) => Math.max(0, Math.min(PAGES.length - 1, p + delta)));
  }

  function handleDialPointerDown(e) {
    draggingRef.current = true;
  }
  function handleDialPointerMove(e) {
    if (!draggingRef.current || !dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setWarmth(pct);
  }
  function handleDialPointerUp() {
    draggingRef.current = false;
  }

  const current = PAGES[page];

  return (
    <div
      className="w-full min-h-screen flex flex-col items-center justify-center select-none transition-colors duration-700"
      style={{ ...bgStyle, fontFamily: "'Source Serif 4', Georgia, serif" }}
      onMouseMove={handleDialPointerMove}
      onMouseUp={handleDialPointerUp}
      onMouseLeave={handleDialPointerUp}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500;600&display=swap');
        .ui-sans { font-family: 'Inter', sans-serif; }
        .display-serif { font-family: 'Fraunces', serif; }
        .page-enter { animation: slideIn 380ms cubic-bezier(.22,.8,.28,1); }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(var(--dir, 24px)); }
          to { opacity: 1; transform: translateX(0); }
        }
        .grain::after {
          content: "";
          position: absolute; inset: 0;
          background-image: radial-gradient(rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 3px 3px;
          pointer-events: none;
        }
      `}</style>

      {/* 상단바 */}
      <div className="w-full max-w-3xl px-6 pt-6 flex items-center justify-between">
        <div className="flex gap-2">
          {Object.entries(MOODS).map(([key, val]) => {
            const Icon = val.icon;
            const active = key === mood;
            return (
              <button
                key={key}
                onClick={() => setMood(key)}
                className="ui-sans flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all duration-300"
                style={{
                  background: active ? `${val.accent}26` : "transparent",
                  border: `1px solid ${active ? val.accent : "rgba(255,255,255,0.15)"}`,
                  color: active ? val.ink : "rgba(255,255,255,0.55)",
                }}
              >
                <Icon size={13} />
                {val.label}
              </button>
            );
          })}
        </div>
        <div className="ui-sans text-[11px] tracking-wide" style={{ color: `${m.ink}99` }}>
          {m.caption}
        </div>
      </div>

      {/* 조명 다이얼 */}
      <div className="w-full max-w-3xl px-6 mt-4 flex items-center gap-3">
        <Sun size={13} style={{ color: `${m.ink}88` }} />
        <div
          ref={dialRef}
          onPointerDown={handleDialPointerDown}
          className="relative flex-1 h-1.5 rounded-full cursor-pointer"
          style={{ background: "rgba(255,255,255,0.12)" }}
        >
          <div
            className="absolute top-0 left-0 h-full rounded-full transition-all duration-150"
            style={{ width: `${warmth}%`, background: glowColor }}
          />
          <div
            className="absolute -top-1.5 w-4 h-4 rounded-full shadow-md transition-all duration-150"
            style={{
              left: `calc(${warmth}% - 8px)`,
              background: glowColor,
              boxShadow: `0 0 10px ${glowColor}`,
            }}
          />
        </div>
        <span className="ui-sans text-[10px] w-8 text-right" style={{ color: `${m.ink}88` }}>
          {Math.round(warmth)}
        </span>
      </div>

      {/* 페이지 카드 */}
      <div className="relative flex-1 w-full max-w-3xl px-6 flex items-center justify-center py-10">
        <button
          onClick={() => goPage(-1)}
          disabled={page === 0}
          className="absolute left-2 md:left-0 p-2 rounded-full transition-opacity disabled:opacity-20"
          style={{ color: m.ink }}
        >
          <ChevronLeft size={22} />
        </button>

        <div
          key={page}
          className="page-enter grain relative w-full max-w-xl aspect-[3/4] rounded-sm shadow-2xl overflow-hidden"
          style={{ "--dir": direction > 0 ? "24px" : "-24px", background: m.paper }}
        >
          <div className="absolute inset-0 p-8 md:p-10 flex flex-col">
            <div className="ui-sans text-[10px] tracking-[0.2em] uppercase mb-6" style={{ color: `${m.paperInk}77` }}>
              {String(page + 1).padStart(2, "0")} / {String(PAGES.length).padStart(2, "0")}
            </div>

            {viewMode !== "translated" && (
              <p
                className="display-serif text-[17px] md:text-[19px] leading-[1.85]"
                style={{ color: m.paperInk }}
              >
                {current.original}
              </p>
            )}
            {viewMode === "side" && (
              <div className="h-px w-10 my-5" style={{ background: `${m.paperInk}33` }} />
            )}
            {viewMode !== "original" && (
              <p
                className="text-[14px] md:text-[15px] leading-[1.8] italic"
                style={{ color: `${m.paperInk}b0` }}
              >
                {current.translated}
              </p>
            )}
          </div>
        </div>

        <button
          onClick={() => goPage(1)}
          disabled={page === PAGES.length - 1}
          className="absolute right-2 md:right-0 p-2 rounded-full transition-opacity disabled:opacity-20"
          style={{ color: m.ink }}
        >
          <ChevronRight size={22} />
        </button>
      </div>

      {/* 하단 컨트롤 */}
      <div className="w-full max-w-3xl px-6 pb-8 flex items-center justify-between">
        <div className="flex gap-1.5">
          {PAGES.map((_, i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full transition-all duration-300"
              style={{ background: i === page ? m.accent : `${m.ink}33` }}
            />
          ))}
        </div>
        <button
          onClick={() => setTranslateOpen(true)}
          className="ui-sans flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs transition-all"
          style={{ background: `${m.accent}22`, border: `1px solid ${m.accent}66`, color: m.ink }}
        >
          <Languages size={13} />
          번역 보기
        </button>
      </div>

      {/* 번역 패널 (우측 슬라이드) */}
      <div
        className="fixed top-0 right-0 h-full w-full max-w-sm z-20 transition-transform duration-500"
        style={{
          transform: translateOpen ? "translateX(0)" : "translateX(100%)",
          background: `${m.bgTo}f2`,
          borderLeft: `1px solid ${m.accent}44`,
          backdropFilter: "blur(6px)",
        }}
      >
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <span className="ui-sans text-sm font-medium" style={{ color: m.ink }}>
              번역 · Google Translate
            </span>
            <button onClick={() => setTranslateOpen(false)} style={{ color: m.ink }}>
              <X size={18} />
            </button>
          </div>

          <div className="flex gap-1.5 mb-6 ui-sans text-[11px]">
            {[
              ["original", "원문"],
              ["translated", "번역"],
              ["side", "대조"],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setViewMode(key)}
                className="px-3 py-1.5 rounded-full transition-all"
                style={{
                  background: viewMode === key ? m.accent : "transparent",
                  color: viewMode === key ? m.bgFrom : `${m.ink}99`,
                  border: `1px solid ${viewMode === key ? m.accent : `${m.ink}33`}`,
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="ui-sans text-[11px] mb-2" style={{ color: `${m.ink}77` }}>
            원문 (한국어 감지됨)
          </div>
          <p className="text-[14px] leading-[1.8] mb-5" style={{ color: m.ink }}>
            {current.original}
          </p>
          <div className="ui-sans text-[11px] mb-2" style={{ color: `${m.ink}77` }}>
            번역 (English)
          </div>
          <p className="text-[14px] leading-[1.8] italic" style={{ color: `${m.ink}cc` }}>
            {current.translated}
          </p>

          <div className="mt-auto ui-sans text-[10px]" style={{ color: `${m.ink}55` }}>
            문장을 길게 누르면 그 자리에서 바로 번역됩니다. (프로토타입 데모)
          </div>
        </div>
      </div>
    </div>
  );
}
