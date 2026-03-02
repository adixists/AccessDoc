import { useState, useRef, useCallback, useEffect } from "react";
import { motion, useInView } from "motion/react";
import { Music, Heart, Zap, Globe, Bookmark } from "lucide-react";

const features = [
  {
    id: "karaoke",
    icon: Music,
    title: "Karaoke Sync",
    description:
      "Words highlight in real-time as the AI narrates, creating a synchronized reading and listening experience.",
    color: "#7C3AED",
    glow: "rgba(124,58,237,0.4)",
    size: "large",
  },
  {
    id: "emotion",
    icon: Heart,
    title: "Emotion Detection",
    description:
      "AI reads emotional context — warning sections sound urgent, summaries feel calm.",
    color: "#EC4899",
    glow: "rgba(236,72,153,0.3)",
    size: "medium",
  },
  {
    id: "simplify",
    icon: Zap,
    title: "Simplify Mode",
    description:
      "Complex legal or technical language? One click rewrites it for plain comprehension.",
    color: "#F59E0B",
    glow: "rgba(245,158,11,0.3)",
    size: "medium",
  },
  {
    id: "language",
    icon: Globe,
    title: "Multi-Language",
    description: "Narrate in 20+ languages with native-sounding MURF AI voices.",
    color: "#06B6D4",
    glow: "rgba(6,182,212,0.3)",
    size: "medium",
  },
  {
    id: "bookmarks",
    icon: Bookmark,
    title: "Smart Bookmarks",
    description: "Auto-detect and bookmark key sections, chapters, and important clauses.",
    color: "#10B981",
    glow: "rgba(16,185,129,0.3)",
    size: "medium",
  },
];

export function Features() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      ref={ref}
      className="relative py-32 px-4 overflow-hidden"
      style={{ background: "#0A0A0F" }}
    >
      {/* Background orbs */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "700px",
          height: "700px",
          background: "radial-gradient(circle, rgba(124,58,237,0.07) 0%, transparent 70%)",
          filter: "blur(80px)",
          top: 0,
          left: "-200px",
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          width: "500px",
          height: "500px",
          background: "radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)",
          filter: "blur(80px)",
          bottom: 0,
          right: "-100px",
        }}
      />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center mb-16"
        >
          <div
            className="px-4 py-1.5 rounded-full mb-6"
            style={{
              background: "rgba(124,58,237,0.1)",
              border: "1px solid rgba(124,58,237,0.2)",
            }}
          >
            <span
              style={{
                fontFamily: "Inter, sans-serif",
                color: "#7C3AED",
                fontSize: "12px",
                fontWeight: 500,
                letterSpacing: "0.1em",
              }}
            >
              CAPABILITIES
            </span>
          </div>
          <h2
            style={{
              fontFamily: "'Clash Display', Syne, sans-serif",
              fontWeight: 700,
              fontSize: "clamp(36px, 5vw, 56px)",
              letterSpacing: "-0.03em",
              color: "#F0F0FF",
              lineHeight: 1.1,
            }}
          >
            Intelligence{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Built In
            </span>
          </h2>
          <p style={{
            fontFamily: "Inter, sans-serif",
            color: "rgba(240,240,255,0.4)",
            fontSize: "18px",
            marginTop: "16px",
            maxWidth: "480px",
          }}>
            Every feature designed for meaningful access, not just compliance.
          </p>
        </motion.div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Large card - Karaoke Sync */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <FeatureCard feature={features[0]} demo={<KaraokeDemo inView={inView} />} />
          </motion.div>

          {/* Emotion Detection */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <FeatureCard feature={features[1]} demo={<EmotionDemo inView={inView} />} />
          </motion.div>

          {/* Simplify Mode */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <FeatureCard feature={features[2]} demo={<SimplifyDemo />} />
          </motion.div>

          {/* Multi-Language */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.25 }}
          >
            <FeatureCard feature={features[3]} demo={<LanguageDemo />} />
          </motion.div>

          {/* Bookmarks */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <FeatureCard feature={features[4]} demo={<BookmarkDemo />} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  feature,
  demo,
}: {
  feature: (typeof features)[0];
  demo: React.ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * 10, y: x * -10 });
  }, []);

  const Icon = feature.icon;

  return (
    <motion.div
      ref={cardRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); }}
      onMouseMove={handleMouseMove}
      animate={{
        rotateX: tilt.x,
        rotateY: tilt.y,
        scale: hovered ? 1.02 : 1,
      }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="h-full rounded-2xl p-6 overflow-hidden relative cursor-pointer"
      style={{
        background: "rgba(15, 15, 25, 0.75)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: hovered
          ? `1px solid ${feature.color}65`
          : "1px solid rgba(255,255,255,0.07)",
        boxShadow: hovered
          ? `0 20px 60px rgba(0,0,0,0.4), 0 0 40px ${feature.glow}`
          : "0 4px 20px rgba(0,0,0,0.2)",
        transformStyle: "preserve-3d",
        transformOrigin: "center",
        minHeight: "200px",
        transition: "border 0.3s ease, box-shadow 0.3s ease",
      }}
    >
      {/* Gradient top border */}
      <div
        className="absolute top-0 left-6 right-6 h-px"
        style={{
          background: hovered
            ? `linear-gradient(90deg, transparent, ${feature.color}, transparent)`
            : "transparent",
          transition: "background 0.3s ease",
        }}
      />

      {/* Shimmer overlay on hover */}
      {hovered && (
        <div
          className="absolute inset-0 pointer-events-none rounded-2xl overflow-hidden"
          style={{ zIndex: 0 }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.05) 50%, transparent 70%)",
              animation: "shimmer-slide 2s ease-in-out infinite",
            }}
          />
        </div>
      )}

      {/* Content */}
      <div className="flex flex-col h-full relative z-10">
        <div className="flex items-start justify-between mb-4">
          <motion.div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            animate={{ scale: hovered ? 1.1 : 1 }}
            transition={{ duration: 0.2 }}
            style={{
              background: `${feature.color}18`,
              border: `1px solid ${feature.color}35`,
              boxShadow: hovered ? `0 0 20px ${feature.glow}` : "none",
              transition: "box-shadow 0.3s ease",
            }}
          >
            <Icon size={20} style={{ color: feature.color }} />
          </motion.div>
        </div>

        <h3
          style={{
            fontFamily: "Space Grotesk, sans-serif",
            fontWeight: 700,
            fontSize: "18px",
            color: "#F0F0FF",
            letterSpacing: "-0.02em",
            marginBottom: "8px",
          }}
        >
          {feature.title}
        </h3>
        <p
          style={{
            fontFamily: "Inter, sans-serif",
            color: "rgba(240,240,255,0.45)",
            fontSize: "14px",
            lineHeight: "1.6",
            marginBottom: "16px",
          }}
        >
          {feature.description}
        </p>

        {/* Feature demo */}
        <div className="mt-auto">{demo}</div>
      </div>
    </motion.div>
  );
}

/* ── Demo Components ────────────────────────────────────── */

function KaraokeDemo({ inView }: { inView: boolean }) {
  const words = [
    "The", "quarterly", "revenue", "exceeded", "projections",
    "by", "23%", "in", "all", "regions.",
  ];
  const [activeWord, setActiveWord] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const interval = setInterval(() => {
      setActiveWord((w) => (w + 1) % words.length);
    }, 600);
    return () => clearInterval(interval);
  }, [words.length, inView]);

  // Mini sound bars alongside text
  const soundBars = [4, 8, 12, 7, 10, 6, 9, 5];

  return (
    <div className="space-y-3">
      <div
        className="rounded-xl p-4 flex flex-wrap gap-2"
        style={{
          background: "rgba(124,58,237,0.08)",
          border: "1px solid rgba(124,58,237,0.15)",
        }}
      >
        {words.map((word, i) => (
          <motion.span
            key={i}
            animate={
              i === activeWord
                ? { backgroundColor: "rgba(124,58,237,0.45)", color: "#F0F0FF", scale: 1.06 }
                : { backgroundColor: "transparent", color: "rgba(240,240,255,0.35)", scale: 1 }
            }
            transition={{ duration: 0.2 }}
            className="px-2 py-0.5 rounded"
            style={{ fontFamily: "Inter, sans-serif", fontSize: "14px", cursor: "default" }}
          >
            {word}
          </motion.span>
        ))}
      </div>
      {/* Mini sound bars animation */}
      <div className="flex items-end gap-[3px] h-4 px-1">
        {soundBars.map((h, i) => (
          <motion.div
            key={i}
            className="rounded-full flex-1"
            style={{
              background: "linear-gradient(to top, #7C3AED, #06B6D4)",
              minWidth: "3px",
            }}
            animate={{ height: inView ? [`${h * 0.8}px`, `${h}px`, `${h * 0.5}px`, `${h * 0.8}px`] : `${h * 0.5}px` }}
            transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.09, ease: "easeInOut" }}
          />
        ))}
      </div>
    </div>
  );
}

function EmotionDemo({ inView }: { inView: boolean }) {
  const emotions = [
    { label: "Urgent", color: "#EF4444", val: 85 },
    { label: "Calm", color: "#06B6D4", val: 40 },
    { label: "Positive", color: "#10B981", val: 65 },
  ];
  return (
    <div className="flex flex-col gap-2">
      {emotions.map((e) => (
        <div key={e.label} className="flex items-center gap-3">
          <motion.span
            animate={inView ? { color: e.color } : { color: "rgba(240,240,255,0.5)" }}
            transition={{ duration: 0.5 }}
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "12px",
              width: "50px",
              flexShrink: 0,
            }}
          >
            {e.label}
          </motion.span>
          <div
            className="flex-1 h-1.5 rounded-full overflow-hidden"
            style={{ background: "rgba(255,255,255,0.08)" }}
          >
            <motion.div
              className="h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: inView ? `${e.val}%` : 0 }}
              transition={{ duration: 1.2, delay: 0.5, ease: "easeOut" }}
              style={{ background: e.color, boxShadow: `0 0 8px ${e.color}` }}
            />
          </div>
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", color: "rgba(240,240,255,0.35)", width: "28px", textAlign: "right" }}>
            {e.val}%
          </span>
        </div>
      ))}
    </div>
  );
}

function SimplifyDemo() {
  const [simplified, setSimplified] = useState(false);
  const [animating, setAnimating] = useState(false);

  const toggle = () => {
    setAnimating(true);
    setTimeout(() => {
      setSimplified((s) => !s);
      setAnimating(false);
    }, 250);
  };

  return (
    <div>
      <motion.div
        className="rounded-xl p-3 mb-3 overflow-hidden"
        animate={{ opacity: animating ? 0 : 1, y: animating ? -6 : 0 }}
        transition={{ duration: 0.2 }}
        style={{
          background: "rgba(245,158,11,0.08)",
          border: "1px solid rgba(245,158,11,0.15)",
          fontFamily: "Inter, sans-serif",
          color: "rgba(240,240,255,0.5)",
          lineHeight: "1.6",
          fontSize: "12px",
        }}
      >
        {simplified
          ? "You must return the item within 30 days to get a refund."
          : "The purchaser shall be entitled to a full monetary reimbursement contingent upon the repatriation of the aforementioned goods within a thirty (30) calendar day period."}
      </motion.div>
      <button
        onClick={toggle}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
        aria-label={simplified ? "Show original legal text" : "Simplify text to plain language"}
        style={{
          background: simplified ? "rgba(245,158,11,0.2)" : "rgba(245,158,11,0.1)",
          border: "1px solid rgba(245,158,11,0.3)",
          color: "#F59E0B",
          fontFamily: "Inter, sans-serif",
          cursor: "pointer",
          transition: "background 0.2s ease",
        }}
      >
        <Zap size={12} />
        {simplified ? "Show Original" : "Simplify"}
      </button>
    </div>
  );
}

function LanguageDemo() {
  const langs = ["🇺🇸 EN", "🇫🇷 FR", "🇩🇪 DE", "🇯🇵 JP", "🇧🇷 PT", "🇸🇦 AR"];
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-wrap gap-2">
      {langs.map((l, i) => (
        <motion.button
          key={l}
          onClick={() => setActive(i)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          className="px-3 py-1 rounded-full text-xs"
          aria-label={`Switch narration language to ${l}`}
          aria-pressed={active === i}
          style={{
            fontFamily: "Inter, sans-serif",
            background: active === i ? "rgba(6,182,212,0.2)" : "rgba(255,255,255,0.05)",
            border: active === i ? "1px solid rgba(6,182,212,0.45)" : "1px solid rgba(255,255,255,0.08)",
            color: active === i ? "#06B6D4" : "rgba(240,240,255,0.4)",
            cursor: "pointer",
            transition: "all 0.2s ease",
            boxShadow: active === i ? "0 0 10px rgba(6,182,212,0.2)" : "none",
          }}
        >
          {l}
        </motion.button>
      ))}
    </div>
  );
}

function BookmarkDemo() {
  const bookmarks = [
    { label: "Executive Summary", color: "#7C3AED", page: "p.3" },
    { label: "Risk Factors", color: "#EF4444", page: "p.12" },
    { label: "Conclusions", color: "#10B981", page: "p.41" },
  ];
  const [hovered, setHovered] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-2">
      {bookmarks.map((b) => (
        <motion.div
          key={b.label}
          className="flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer"
          onHoverStart={() => setHovered(b.label)}
          onHoverEnd={() => setHovered(null)}
          animate={{
            background: hovered === b.label ? `${b.color}12` : "rgba(255,255,255,0.04)",
            borderColor: hovered === b.label ? `${b.color}35` : "rgba(255,255,255,0.06)",
            x: hovered === b.label ? 3 : 0,
          }}
          transition={{ duration: 0.2 }}
          style={{
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <motion.div
            className="w-2 h-2 rounded-full flex-shrink-0"
            animate={{ scale: hovered === b.label ? 1.4 : 1 }}
            style={{ background: b.color, boxShadow: hovered === b.label ? `0 0 6px ${b.color}` : "none" }}
          />
          <span
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "12px",
              color: hovered === b.label ? "rgba(240,240,255,0.85)" : "rgba(240,240,255,0.6)",
              flex: 1,
              transition: "color 0.2s ease",
            }}
          >
            {b.label}
          </span>
          <span
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "11px",
              color: "rgba(240,240,255,0.3)",
            }}
          >
            {b.page}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
