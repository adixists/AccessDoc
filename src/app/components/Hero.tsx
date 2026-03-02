import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Upload, Play, Mic, FileText } from "lucide-react";

interface HeroProps {
  onUploadClick?: () => void;
}

export function Hero({ onUploadClick }: HeroProps) {
  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4 pt-24"
      style={{ background: "#0A0A0F" }}
    >
      {/* Stars overlay */}
      <StarField />

      {/* Aurora orbs */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "900px",
          height: "900px",
          background:
            "radial-gradient(circle, rgba(124, 58, 237, 0.22) 0%, transparent 60%)",
          filter: "blur(70px)",
          top: "-280px",
          left: "50%",
          transform: "translateX(-50%)",
          animation: "aurora-drift 12s ease-in-out infinite",
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          width: "500px",
          height: "500px",
          background:
            "radial-gradient(circle, rgba(6, 182, 212, 0.15) 0%, transparent 65%)",
          filter: "blur(60px)",
          bottom: "0px",
          right: "-100px",
        }}
      />
      {/* Third orb — bottom left */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "400px",
          height: "400px",
          background:
            "radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 65%)",
          filter: "blur(70px)",
          bottom: "80px",
          left: "-80px",
        }}
      />

      {/* Soundwave canvas */}
      <SoundwaveCanvas />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(124,58,237,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.04) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-5xl mx-auto">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex items-center gap-2 px-4 py-2 rounded-full mb-8"
          style={{
            background: "rgba(124, 58, 237, 0.12)",
            border: "1px solid rgba(124, 58, 237, 0.3)",
          }}
        >
          <motion.span
            className="w-2 h-2 rounded-full"
            style={{ background: "#06B6D4" }}
            animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
          <span
            style={{
              fontFamily: "Inter, sans-serif",
              color: "#06B6D4",
              fontSize: "13px",
              fontWeight: 500,
              letterSpacing: "0.08em",
            }}
          >
            POWERED BY MURF AI
          </span>
        </motion.div>

        {/* Headline — Clash Display for max impact */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          style={{
            fontFamily: "'Clash Display', Syne, sans-serif",
            fontWeight: 700,
            fontSize: "clamp(48px, 8vw, 92px)",
            lineHeight: "1.08",
            letterSpacing: "0.02em",
            color: "#F0F0FF",
            marginBottom: "24px",
          }}
        >
          Your Documents.{" "}
          <span
            style={{
              background: "linear-gradient(135deg, #7C3AED 0%, #9D50E8 40%, #06B6D4 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              display: "inline-block",
            }}
          >
            Now With a Voice.
          </span>
        </motion.h1>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          style={{
            fontFamily: "Inter, sans-serif",
            color: "rgba(240, 240, 255, 0.55)",
            fontSize: "clamp(16px, 2.2vw, 22px)",
            lineHeight: "1.6",
            maxWidth: "560px",
            marginBottom: "44px",
            fontWeight: 400,
          }}
        >
          AI-powered narration that understands context, emotion, and complexity
          — making every document universally accessible.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center gap-4 mb-20"
        >
          <motion.button
            whileHover={{
              scale: 1.05,
              boxShadow: "0 0 50px rgba(124, 58, 237, 0.7), 0 0 80px rgba(6,182,212,0.2)",
            }}
            whileTap={{ scale: 0.97 }}
            onClick={onUploadClick}
            className="flex items-center gap-3 px-8 py-4 rounded-full relative overflow-hidden"
            aria-label="Upload a document to get started"
            style={{
              background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
              color: "#F0F0FF",
              fontFamily: "Space Grotesk, sans-serif",
              fontWeight: 600,
              fontSize: "16px",
              letterSpacing: "0.01em",
              boxShadow: "0 0 30px rgba(124, 58, 237, 0.45)",
              border: "none",
              cursor: "pointer",
            }}
          >
            {/* Shimmer effect */}
            <span
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.12) 50%, transparent 70%)",
                animation: "shimmer-slide 3s ease-in-out infinite",
              }}
            />
            <Upload size={18} />
            Upload Document
          </motion.button>

          <motion.button
            whileHover={{
              scale: 1.05,
              borderColor: "rgba(6, 182, 212, 0.7)",
              color: "#06B6D4",
              boxShadow: "0 0 20px rgba(6,182,212,0.2)",
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => document.getElementById("upload-section")?.scrollIntoView({ behavior: "smooth" })}
            className="flex items-center gap-3 px-8 py-4 rounded-full"
            aria-label="Watch the AccessDoc demo"
            style={{
              background: "transparent",
              color: "rgba(240, 240, 255, 0.75)",
              fontFamily: "Space Grotesk, sans-serif",
              fontWeight: 600,
              fontSize: "16px",
              border: "1px solid rgba(240, 240, 255, 0.2)",
              cursor: "pointer",
              transition: "all 0.25s ease",
            }}
          >
            <Play size={18} />
            Watch Demo
          </motion.button>
        </motion.div>

        {/* Floating document card mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-2xl"
          style={{ animation: "float-y 5s ease-in-out infinite" }}
        >
          <FloatingDocCard />
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none"
        style={{
          background: "linear-gradient(to bottom, transparent, #0A0A0F)",
        }}
      />
    </section>
  );
}

/* ── Star Field ─────────────────────────────────────────── */
function StarField() {
  const stars = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    delay: Math.random() * 4,
    duration: Math.random() * 3 + 3,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute rounded-full"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            background: star.id % 3 === 0 ? "#06B6D4" : "#F0F0FF",
            animation: `star-twinkle ${star.duration}s ease-in-out infinite`,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ── Soundwave Canvas ───────────────────────────────────── */
function SoundwaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    let beatTimer = 0;
    let beatStrength = 0;

    const waves = [
      { freq: 0.008, amp: 65, speed: 0.5, color: "rgba(124,58,237,0.2)", offset: 0 },
      { freq: 0.012, amp: 45, speed: 0.7, color: "rgba(6,182,212,0.14)", offset: Math.PI },
      { freq: 0.006, amp: 85, speed: 0.3, color: "rgba(124,58,237,0.09)", offset: Math.PI / 2 },
      { freq: 0.015, amp: 28, speed: 1.0, color: "rgba(6,182,212,0.09)", offset: Math.PI * 1.5 },
    ];

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const centerY = canvas.height / 2;

      // Heartbeat spike — fires every ~4 seconds
      beatTimer += 0.015;
      if (beatTimer > 4) {
        beatTimer = 0;
        beatStrength = 1;
      }
      if (beatStrength > 0) beatStrength -= 0.03;

      waves.forEach((wave, wi) => {
        ctx.beginPath();
        ctx.moveTo(0, centerY);

        for (let x = 0; x <= canvas.width; x += 2) {
          const heartbeatBoost =
            beatStrength > 0 && wi === 0
              ? Math.sin((x / canvas.width) * Math.PI * 6) * beatStrength * 40
              : 0;
          const y =
            centerY +
            Math.sin(x * wave.freq + t * wave.speed + wave.offset) * wave.amp +
            Math.sin(x * wave.freq * 0.5 + t * wave.speed * 0.7) * (wave.amp * 0.3) +
            heartbeatBoost;
          ctx.lineTo(x, y);
        }

        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(0, canvas.height);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
        gradient.addColorStop(0, "transparent");
        gradient.addColorStop(0.3, wave.color);
        gradient.addColorStop(0.7, wave.color);
        gradient.addColorStop(1, "transparent");
        ctx.fillStyle = gradient;
        ctx.fill();

        // Line stroke
        ctx.beginPath();
        for (let x = 0; x <= canvas.width; x += 2) {
          const heartbeatBoost =
            beatStrength > 0 && wi === 0
              ? Math.sin((x / canvas.width) * Math.PI * 6) * beatStrength * 40
              : 0;
          const y =
            centerY +
            Math.sin(x * wave.freq + t * wave.speed + wave.offset) * wave.amp +
            Math.sin(x * wave.freq * 0.5 + t * wave.speed * 0.7) * (wave.amp * 0.3) +
            heartbeatBoost;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = wave.color.replace(/[\d.]+\)$/, "0.55)");
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      t += 0.015;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: 0.95 }}
    />
  );
}

/* ── Floating Document Card ────────────────────────────── */
function FloatingDocCard() {
  return (
    <div className="relative">
      {/* Glow behind card */}
      <div
        className="absolute inset-0 rounded-3xl"
        style={{
          background: "linear-gradient(135deg, rgba(124,58,237,0.35), rgba(6,182,212,0.25))",
          filter: "blur(45px)",
          transform: "scale(0.95) translateY(24px)",
        }}
      />

      {/* Card */}
      <div
        className="relative rounded-3xl p-6 overflow-hidden"
        style={{
          background: "rgba(15, 15, 25, 0.85)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(124, 58, 237, 0.28)",
          boxShadow: "0 25px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.07)",
        }}
      >
        {/* Top shimmer line */}
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(124,58,237,0.6), rgba(6,182,212,0.6), transparent)",
          }}
        />

        {/* Doc header */}
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(124, 58, 237, 0.2)", border: "1px solid rgba(124,58,237,0.35)" }}
          >
            <FileText size={18} style={{ color: "#7C3AED" }} />
          </div>
          <div className="text-left">
            <div
              style={{
                fontFamily: "Space Grotesk, sans-serif",
                color: "#F0F0FF",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              annual_report_2025.pdf
            </div>
            <div
              style={{
                fontFamily: "Inter, sans-serif",
                color: "rgba(240,240,255,0.4)",
                fontSize: "12px",
              }}
            >
              47 pages · 2.4 MB
            </div>
          </div>
          <div
            className="ml-auto px-3 py-1 rounded-full text-xs"
            style={{
              background: "rgba(6, 182, 212, 0.15)",
              border: "1px solid rgba(6,182,212,0.35)",
              color: "#06B6D4",
              fontFamily: "Inter, sans-serif",
              fontWeight: 500,
            }}
          >
            ✓ Analyzed
          </div>
        </div>

        {/* Text preview with section labels */}
        <div
          className="rounded-2xl p-4 mb-5 text-left"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="flex flex-col gap-2">
            <div className="flex gap-2 items-start">
              <span
                className="px-2 py-0.5 rounded text-xs flex-shrink-0 mt-0.5"
                style={{
                  background: "rgba(239,68,68,0.15)",
                  color: "#EF4444",
                  fontFamily: "Inter, sans-serif",
                  fontSize: "11px",
                  border: "1px solid rgba(239,68,68,0.25)",
                }}
              >
                ⚠ Warning
              </span>
              <span
                style={{
                  fontFamily: "Inter, sans-serif",
                  color: "rgba(240,240,255,0.6)",
                  fontSize: "13px",
                  lineHeight: "1.5",
                }}
              >
                Revenue declined 18% in Q3 due to market volatility...
              </span>
            </div>
            <div className="flex gap-2 items-start">
              <span
                className="px-2 py-0.5 rounded text-xs flex-shrink-0 mt-0.5"
                style={{
                  background: "rgba(6,182,212,0.15)",
                  color: "#06B6D4",
                  fontFamily: "Inter, sans-serif",
                  fontSize: "11px",
                  border: "1px solid rgba(6,182,212,0.25)",
                }}
              >
                ℹ Info
              </span>
              <span
                style={{
                  fontFamily: "Inter, sans-serif",
                  color: "rgba(240,240,255,0.6)",
                  fontSize: "13px",
                  lineHeight: "1.5",
                }}
              >
                New strategic partnerships established in APAC region...
              </span>
            </div>
          </div>
        </div>

        {/* Mini audio player */}
        <MiniAudioPlayer />
      </div>
    </div>
  );
}

/* ── Mini Audio Player ──────────────────────────────────── */
function MiniAudioPlayer() {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(32);

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 0.5));
    }, 100);
    return () => clearInterval(interval);
  }, [playing]);

  const bars = Array.from({ length: 32 }, (_, i) => ({
    h: Math.sin(i * 0.6) * 0.5 + 0.5,
    delay: i * 0.05,
  }));

  return (
    <div
      className="rounded-2xl p-4"
      style={{
        background: "rgba(124, 58, 237, 0.08)",
        border: "1px solid rgba(124,58,237,0.22)",
      }}
    >
      <div className="flex items-center gap-3 mb-3">
        <motion.button
          onClick={() => setPlaying(!playing)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.93 }}
          className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
          aria-label={playing ? "Pause narration" : "Play narration"}
          style={{
            background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
            boxShadow: playing
              ? "0 0 20px rgba(124,58,237,0.7)"
              : "0 0 12px rgba(124,58,237,0.4)",
            border: "none",
            cursor: "pointer",
            animation: playing ? "pulse-ring 2s ease-out infinite" : "none",
          }}
        >
          {playing ? (
            <div className="flex gap-1">
              <div className="w-1 h-3 rounded-full bg-white" />
              <div className="w-1 h-3 rounded-full bg-white" />
            </div>
          ) : (
            <Play size={14} style={{ color: "white", marginLeft: "2px" }} />
          )}
        </motion.button>

        {/* Waveform bars */}
        <div className="flex items-center gap-[2px] flex-1 h-8">
          {bars.map((bar, i) => (
            <motion.div
              key={i}
              className="rounded-full flex-1"
              style={{
                background:
                  (i / bars.length) * 100 <= progress
                    ? "linear-gradient(to top, #7C3AED, #06B6D4)"
                    : "rgba(255,255,255,0.12)",
                minWidth: "2px",
              }}
              animate={
                playing
                  ? {
                    height: [
                      `${bar.h * 22 + 4}px`,
                      `${bar.h * 32 + 4}px`,
                      `${bar.h * 14 + 4}px`,
                      `${bar.h * 22 + 4}px`,
                    ],
                  }
                  : { height: `${bar.h * 20 + 4}px` }
              }
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: bar.delay,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Mic size={14} style={{ color: "rgba(240,240,255,0.4)" }} />
          <span
            style={{
              fontFamily: "Inter, sans-serif",
              color: "rgba(240,240,255,0.5)",
              fontSize: "11px",
            }}
          >
            Aria
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div
        className="h-1 rounded-full overflow-hidden cursor-pointer"
        style={{ background: "rgba(255,255,255,0.1)" }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setProgress(((e.clientX - rect.left) / rect.width) * 100);
        }}
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, #7C3AED, #06B6D4)",
            boxShadow: "0 0 8px rgba(124,58,237,0.6)",
            transition: "width 0.1s linear",
          }}
        />
      </div>
      <div className="flex justify-between mt-1">
        <span style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.3)", fontSize: "10px" }}>
          1:23
        </span>
        <span style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.3)", fontSize: "10px" }}>
          4:15
        </span>
      </div>
    </div>
  );
}
