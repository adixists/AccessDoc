import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "motion/react";
import { Play, Pause, SkipBack, SkipForward, Volume2, Mic, Sparkles, Bookmark, CheckCircle } from "lucide-react";
import { api } from "../../lib/api";
import type { ReadyDocument } from "../App";

const SPEEDS = [1, 1.25, 1.5, 2];

const VOICE_PROFILES = [
  { id: "aria", name: "Aria", role: "Professional", initials: "AR", color: "#7C3AED" },
  { id: "liam", name: "Liam", role: "Narrative", initials: "LM", color: "#06B6D4" },
  { id: "nova", name: "Nova", role: "Expressive", initials: "NV", color: "#EC4899" },
];

// Section type → UI color
const SECTION_COLORS: Record<string, { color: string; bg: string; border: string }> = {
  warning: { color: "#EF4444", bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.25)" },
  legal: { color: "#F59E0B", bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.25)" },
  summary: { color: "#10B981", bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.25)" },
  instruction: { color: "#06B6D4", bg: "rgba(6,182,212,0.12)", border: "rgba(6,182,212,0.25)" },
  data: { color: "#7C3AED", bg: "rgba(124,58,237,0.12)", border: "rgba(124,58,237,0.25)" },
  info: { color: "#06B6D4", bg: "rgba(6,182,212,0.12)", border: "rgba(6,182,212,0.25)" },
  header: { color: "#9D50E8", bg: "rgba(157,80,232,0.12)", border: "rgba(157,80,232,0.25)" },
  general: { color: "#7C3AED", bg: "rgba(124,58,237,0.12)", border: "rgba(124,58,237,0.25)" },
};

interface Props {
  document?: ReadyDocument | null;
}

export function AudioPlayer({ document: doc }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);           // 0-100
  const [currentMs, setCurrentMs] = useState(0);
  const [totalMs, setTotalMs] = useState(doc?.totalDurationMs || 255000);
  const [volume, setVolume] = useState(85);
  const [activeVoice, setActiveVoice] = useState(0);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [activeSection, setActiveSection] = useState(0);
  const [usesRealAudio, setUsesRealAudio] = useState(false);

  // Simplify state per-section
  const [simplifiedTexts, setSimplifiedTexts] = useState<Record<number, string>>({});
  const [simplifyLoading, setSimplifyLoading] = useState(false);
  const [showSimplified, setShowSimplified] = useState(false);

  // Bookmark feedback
  const [bookmarkSaved, setBookmarkSaved] = useState(false);

  // When a real document arrives, set up the audio element
  useEffect(() => {
    if (!doc) return;
    setUsesRealAudio(true);
    setPlaying(false);
    setProgress(0);
    setCurrentMs(0);
    setTotalMs(doc.totalDurationMs || 255000);

    const audio = new Audio(doc.audioUrl);
    audio.volume = volume / 100;
    audioRef.current = audio;

    audio.addEventListener("timeupdate", () => {
      const pct = (audio.currentTime / audio.duration) * 100;
      setProgress(isNaN(pct) ? 0 : pct);
      setCurrentMs(audio.currentTime * 1000);
    });
    audio.addEventListener("ended", () => setPlaying(false));
    audio.addEventListener("loadedmetadata", () => {
      setTotalMs(audio.duration * 1000);
    });

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [doc?.id]);

  // Sync volume to audio element
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  // Sync speed
  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = SPEEDS[speedIdx];
  }, [speedIdx]);

  // Reset simplify state when section changes
  useEffect(() => {
    setShowSimplified(false);
  }, [activeSection]);

  // Karaoke — find active section based on currentMs
  const sections = doc?.sections || [];
  useEffect(() => {
    if (!sections.length) return;
    const idx = sections.findLastIndex((s) => s.start_time_ms <= currentMs);
    if (idx >= 0) setActiveSection(idx);
  }, [currentMs, sections]);

  // Demo mode: browser speechSynthesis reads sample text
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    if (usesRealAudio) return;
    if (playing) {
      window.speechSynthesis.cancel();
      const DEMO_TEXT = "Welcome to AccessDoc. This is a demonstration of AI-powered document narration. " +
        "AccessDoc analyses your documents, classifies each section by type and tone, " +
        "then generates a natural-sounding voice narration using Murf AI. " +
        "Upload any PDF, DOCX, or text file to try it with your own content.";
      const utt = new SpeechSynthesisUtterance(DEMO_TEXT);
      utt.rate = SPEEDS[speedIdx];
      utt.volume = volume / 100;
      utt.onboundary = (e) => {
        const pct = (e.charIndex / DEMO_TEXT.length) * 100;
        setProgress(pct);
      };
      utt.onend = () => { setPlaying(false); setProgress(100); };
      synthRef.current = utt;
      window.speechSynthesis.speak(utt);
    } else {
      window.speechSynthesis.cancel();
    }
    return () => { window.speechSynthesis.cancel(); };
  }, [playing, usesRealAudio]);

  // Sync volume to synth when it changes
  useEffect(() => {
    if (!usesRealAudio && synthRef.current) {
      window.speechSynthesis.cancel();
      if (playing) setPlaying(false);
    }
  }, [volume]);

  const togglePlay = () => {
    if (usesRealAudio && audioRef.current) {
      if (playing) audioRef.current.pause();
      else audioRef.current.play().catch(console.error);
    }
    setPlaying((p) => !p);
  };

  const seek = (pct: number) => {
    setProgress(pct);
    if (usesRealAudio && audioRef.current && !isNaN(audioRef.current.duration)) {
      audioRef.current.currentTime = (pct / 100) * audioRef.current.duration;
    }
  };

  const handleSimplify = async () => {
    if (!currentSectionData) return;
    if (simplifiedTexts[activeSection]) {
      setShowSimplified((v) => !v);
      return;
    }
    setSimplifyLoading(true);
    try {
      const res = await api.simplifyText(currentSectionData.raw_text, currentSectionData.section_type);
      setSimplifiedTexts((prev) => ({ ...prev, [activeSection]: res.simplified }));
      setShowSimplified(true);
    } catch (e) {
      console.error("Simplify failed:", e);
    } finally {
      setSimplifyLoading(false);
    }
  };

  const handleBookmark = async () => {
    if (!doc) return;
    try {
      await api.createBookmark(
        doc.id,
        currentSectionData?.section_type || "bookmark",
        currentMs,
        currentSectionData?.id,
      );
      setBookmarkSaved(true);
      setTimeout(() => setBookmarkSaved(false), 2000);
    } catch (e) {
      console.error("Bookmark failed:", e);
    }
  };

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return `${m}:${(s % 60).toString().padStart(2, "0")}`;
  };

  const bars = Array.from({ length: 60 }, (_, i) => ({
    h: Math.sin(i * 0.4) * 0.4 + Math.sin(i * 0.15) * 0.3 + 0.3,
  }));

  // Use real sections for markers if available, else demo markers
  const markers = sections.length > 0
    ? sections.map((s) => ({
      label: s.section_type.charAt(0).toUpperCase() + s.section_type.slice(1),
      position: totalMs > 0 ? (s.start_time_ms / totalMs) * 100 : 0,
      color: (SECTION_COLORS[s.section_type] || SECTION_COLORS.general).color,
    }))
    : [
      { label: "Intro", position: 0, color: "#7C3AED" },
      { label: "Warning", position: 22, color: "#EF4444" },
      { label: "Revenue", position: 45, color: "#06B6D4" },
      { label: "Summary", position: 78, color: "#10B981" },
    ];

  const currentSectionData = sections.length > 0
    ? sections[activeSection]
    : null;
  const currentSectionColors = currentSectionData
    ? (SECTION_COLORS[currentSectionData.section_type] || SECTION_COLORS.general)
    : SECTION_COLORS.info;
  const currentSectionLabel = currentSectionData
    ? currentSectionData.section_type.charAt(0).toUpperCase() + currentSectionData.section_type.slice(1)
    : "Info";

  return (
    <section ref={ref} className="relative py-32 px-4 overflow-hidden" style={{ background: "#0A0A0F" }}>
      <div className="absolute pointer-events-none"
        style={{ width: "700px", height: "400px", background: "radial-gradient(ellipse, rgba(124,58,237,0.13) 0%, transparent 65%)", filter: "blur(60px)", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }} />

      <div className="max-w-3xl mx-auto relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center mb-12">
          <div className="px-4 py-1.5 rounded-full mb-6"
            style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}>
            <span style={{ fontFamily: "Inter, sans-serif", color: "#7C3AED", fontSize: "12px", fontWeight: 500, letterSpacing: "0.1em" }}>AUDIO PLAYER</span>
          </div>
          <h2 style={{ fontFamily: "'Clash Display', Syne, sans-serif", fontWeight: 700, fontSize: "clamp(32px, 5vw, 52px)", letterSpacing: "-0.01em", color: "#F0F0FF", lineHeight: 1.1 }}>
            Hear the{" "}
            <span style={{ background: "linear-gradient(135deg, #7C3AED, #06B6D4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Difference</span>
          </h2>
          {usesRealAudio && doc && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 px-4 py-1.5 rounded-full"
              style={{ fontFamily: "Inter, sans-serif", color: "#10B981", fontSize: "13px", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)" }}>
              🎧 Now playing: {doc.original_filename}
            </motion.p>
          )}
        </motion.div>

        {/* Player card */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl overflow-hidden"
          style={{ background: "rgba(12,12,20,0.92)", border: "1px solid rgba(124,58,237,0.28)", boxShadow: playing ? "0 30px 80px rgba(0,0,0,0.6), 0 0 60px rgba(124,58,237,0.18)" : "0 30px 80px rgba(0,0,0,0.6)", backdropFilter: "blur(20px)", transition: "box-shadow 0.5s ease" }}>
          <div className="h-px w-full relative overflow-hidden" style={{ background: "rgba(124,58,237,0.1)" }}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, #7C3AED, #9D50E8, #06B6D4, transparent)", backgroundSize: "200% 100%", animation: playing ? "shimmer-border 2s linear infinite" : "shimmer-border 4s linear infinite" }} />
          </div>

          <div className="p-8">
            {/* Doc title + section chip */}
            <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
              <div>
                <div style={{ fontFamily: "Space Grotesk, sans-serif", color: "#F0F0FF", fontSize: "18px", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: "4px" }}>
                  {usesRealAudio && doc ? doc.original_filename : "Annual Report 2025"}
                </div>
                <div style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.35)", fontSize: "13px" }}>
                  {sections.length > 0 ? `${sections.length} sections` : "4 sections"} · {formatTime(totalMs)} total
                </div>
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={currentSectionLabel} initial={{ opacity: 0, scale: 0.8, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8, y: 4 }}
                  className="flex items-center gap-2 px-4 py-2 rounded-full"
                  style={{ background: currentSectionColors.bg, border: `1px solid ${currentSectionColors.border}` }}>
                  <motion.div className="w-1.5 h-1.5 rounded-full" style={{ background: currentSectionColors.color }} animate={{ scale: [1, 1.5, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
                  <span style={{ fontFamily: "Inter, sans-serif", fontSize: "13px", fontWeight: 500, color: currentSectionColors.color }}>{currentSectionLabel}</span>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Karaoke text — shows current section text when real doc */}
            {usesRealAudio && currentSectionData && (
              <AnimatePresence mode="wait">
                <motion.div key={activeSection} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.4 }}
                  className="rounded-2xl p-4 mb-5"
                  style={{ background: `${currentSectionColors.bg}`, border: `1px solid ${currentSectionColors.border}` }}>
                  <p style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.7)", fontSize: "13px", lineHeight: "1.6", margin: 0, maxHeight: "80px", overflow: "hidden" }}>
                    {showSimplified && simplifiedTexts[activeSection]
                      ? simplifiedTexts[activeSection].slice(0, 180)
                      : currentSectionData.raw_text.slice(0, 180)}
                    {currentSectionData.raw_text.length > 180 ? "..." : ""}
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <motion.button
                      onClick={handleSimplify}
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      disabled={simplifyLoading}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs"
                      style={{
                        background: showSimplified ? "rgba(6,182,212,0.15)" : "rgba(255,255,255,0.07)",
                        border: showSimplified ? "1px solid rgba(6,182,212,0.4)" : "1px solid rgba(255,255,255,0.12)",
                        color: showSimplified ? "#06B6D4" : "rgba(240,240,255,0.5)",
                        fontFamily: "Inter, sans-serif",
                        cursor: simplifyLoading ? "wait" : "pointer",
                      }}>
                      <Sparkles size={11} />
                      {simplifyLoading ? "Simplifying..." : showSimplified ? "Show original" : "Simplify"}
                    </motion.button>
                    <motion.button
                      onClick={handleBookmark}
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs"
                      style={{
                        background: bookmarkSaved ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.07)",
                        border: bookmarkSaved ? "1px solid rgba(16,185,129,0.4)" : "1px solid rgba(255,255,255,0.12)",
                        color: bookmarkSaved ? "#10B981" : "rgba(240,240,255,0.5)",
                        fontFamily: "Inter, sans-serif",
                        cursor: "pointer",
                      }}>
                      {bookmarkSaved ? <CheckCircle size={11} /> : <Bookmark size={11} />}
                      {bookmarkSaved ? "Saved!" : "Bookmark"}
                    </motion.button>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}

            {/* Waveform */}
            <div className="flex items-center gap-[3px] h-20 mb-6 overflow-hidden" role="img" aria-label="Audio waveform">
              {bars.map((bar, i) => {
                const isPast = (i / bars.length) * 100 <= progress;
                return (
                  <motion.div key={i} className="rounded-full flex-1"
                    style={{ minWidth: "3px", background: isPast ? "linear-gradient(to top, #7C3AED, #06B6D4)" : "rgba(255,255,255,0.09)", boxShadow: isPast && playing ? "0 0 6px rgba(124,58,237,0.5)" : "none" }}
                    animate={playing && isPast ? { height: [`${bar.h * 50 + 8}px`, `${bar.h * 72 + 8}px`, `${bar.h * 36 + 8}px`, `${bar.h * 50 + 8}px`] } : { height: `${bar.h * 44 + 8}px` }}
                    transition={{ duration: 0.6 + bar.h * 0.4, repeat: Infinity, delay: i * 0.025, ease: "easeInOut" }} />
                );
              })}
            </div>

            {/* Markers + progress bar */}
            <div className="relative mb-2">
              <div className="relative h-4 mb-1">
                {markers.map((m) => (
                  <div key={m.label} className="absolute top-0 flex items-center" style={{ left: `${m.position}%`, transform: "translateX(-50%)" }}>
                    <motion.div className="w-1.5 h-1.5 rounded-full" style={{ background: m.color }}
                      animate={{ boxShadow: [`0 0 4px ${m.color}`, `0 0 10px ${m.color}`, `0 0 4px ${m.color}`] }} transition={{ duration: 2, repeat: Infinity }} />
                  </div>
                ))}
              </div>
              <div className="w-full h-2.5 rounded-full overflow-hidden cursor-pointer relative" style={{ background: "rgba(255,255,255,0.08)" }}
                onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100))); }}
                role="slider" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Playback progress">
                <div className="h-full rounded-full" style={{ width: `${progress}%`, background: "linear-gradient(90deg, #7C3AED, #9D50E8, #06B6D4)", boxShadow: "0 0 10px rgba(124,58,237,0.5)", transition: usesRealAudio ? "none" : "width 0.08s linear" }} />
                <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white" style={{ left: `calc(${progress}% - 8px)`, background: "#7C3AED", boxShadow: "0 0 12px rgba(124,58,237,0.7)", transition: usesRealAudio ? "none" : "left 0.08s linear" }} />
              </div>
              <div className="relative mt-1" style={{ height: "16px" }}>
                {markers.map((m) => (
                  <div key={m.label} className="absolute" style={{ left: `${m.position}%`, transform: "translateX(-50%)" }}>
                    <span style={{ fontFamily: "Inter, sans-serif", fontSize: "10px", color: m.color, fontWeight: 500 }}>{m.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Time */}
            <div className="flex justify-between mb-6 mt-4">
              <span style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.35)", fontSize: "12px" }}>{formatTime((progress / 100) * totalMs)}</span>
              <span style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.35)", fontSize: "12px" }}>{formatTime(totalMs)}</span>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 size={16} style={{ color: "rgba(240,240,255,0.35)" }} />
                <input type="range" min={0} max={100} value={volume} onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-20 h-1 rounded-full appearance-none cursor-pointer" style={{ accentColor: "#7C3AED" }} aria-label="Volume" />
              </div>

              <div className="flex items-center gap-4">
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  onClick={() => seek(Math.max(0, progress - 10))} aria-label="Skip back"
                  style={{ color: "rgba(240,240,255,0.5)", background: "none", border: "none", cursor: "pointer" }}>
                  <SkipBack size={20} />
                </motion.button>
                <div className="relative">
                  {playing && (
                    <>
                      <div className="absolute inset-0 rounded-full" style={{ animation: "ripple-out 1.5s ease-out infinite" }} />
                      <div className="absolute inset-0 rounded-full" style={{ animation: "ripple-out 1.5s ease-out infinite", animationDelay: "0.6s" }} />
                    </>
                  )}
                  <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }} onClick={togglePlay}
                    className="w-14 h-14 rounded-full flex items-center justify-center relative z-10"
                    aria-label={playing ? "Pause" : "Play"} aria-pressed={playing}
                    style={{ background: "linear-gradient(135deg, #7C3AED, #06B6D4)", boxShadow: playing ? "0 0 35px rgba(124,58,237,0.7)" : "0 0 20px rgba(124,58,237,0.4)", border: "none", cursor: "pointer", transition: "box-shadow 0.3s ease" }}>
                    {playing ? <Pause size={22} style={{ color: "white" }} /> : <Play size={22} style={{ color: "white", marginLeft: "2px" }} />}
                  </motion.button>
                </div>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  onClick={() => seek(Math.min(100, progress + 10))} aria-label="Skip forward"
                  style={{ color: "rgba(240,240,255,0.5)", background: "none", border: "none", cursor: "pointer" }}>
                  <SkipForward size={20} />
                </motion.button>
              </div>

              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => setSpeedIdx((i) => (i + 1) % SPEEDS.length)}
                className="px-3 py-1.5 rounded-full text-xs min-w-[48px]"
                aria-label={`Speed: ${SPEEDS[speedIdx]}x`}
                style={{ background: speedIdx > 0 ? "rgba(124,58,237,0.15)" : "rgba(255,255,255,0.06)", border: speedIdx > 0 ? "1px solid rgba(124,58,237,0.35)" : "1px solid rgba(255,255,255,0.1)", color: speedIdx > 0 ? "#7C3AED" : "rgba(240,240,255,0.5)", fontFamily: "Space Grotesk, sans-serif", fontWeight: 600, cursor: "pointer" }}>
                {SPEEDS[speedIdx]}×
              </motion.button>
            </div>
          </div>

          {/* Voice selector */}
          <div className="px-8 py-5" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.3)", fontSize: "11px", fontWeight: 500, letterSpacing: "0.08em", marginBottom: "12px" }}>MURF AI VOICE PROFILE</div>
            <div className="flex gap-3 flex-wrap">
              {VOICE_PROFILES.map((voice, i) => (
                <motion.button key={voice.id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}
                  onClick={() => setActiveVoice(i)}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-2xl" aria-label={`${voice.name} voice`} aria-pressed={activeVoice === i}
                  style={{ background: activeVoice === i ? `${voice.color}18` : "rgba(255,255,255,0.04)", border: activeVoice === i ? `1px solid ${voice.color}55` : "1px solid rgba(255,255,255,0.08)", cursor: "pointer", transition: "all 0.2s ease", boxShadow: activeVoice === i ? `0 0 20px ${voice.color}25` : "none" }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: activeVoice === i ? voice.color : `${voice.color}40`, fontSize: "11px", fontFamily: "Syne, sans-serif", fontWeight: 700, color: "white", transition: "background 0.2s ease" }}>
                    {voice.initials}
                  </div>
                  <div className="text-left">
                    <div style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "13px", fontWeight: 600, color: activeVoice === i ? voice.color : "#F0F0FF", transition: "color 0.2s ease" }}>{voice.name}</div>
                    <div style={{ fontFamily: "Inter, sans-serif", fontSize: "11px", color: "rgba(240,240,255,0.3)" }}>{voice.role}</div>
                  </div>
                  {activeVoice === i && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400 }}>
                      <Mic size={14} style={{ color: voice.color, marginLeft: "4px" }} />
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
