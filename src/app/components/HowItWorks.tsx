import { useState, useRef } from "react";
import { motion, useInView } from "motion/react";
import { Upload, Brain, Volume2 } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Upload,
    title: "Upload Any Document",
    description:
      "PDFs, Word files, legal docs, textbooks — any format. Our parser handles complexity with ease.",
    color: "#7C3AED",
    glow: "rgba(124,58,237,0.3)",
  },
  {
    number: "02",
    icon: Brain,
    title: "AI Analyzes & Classifies",
    description:
      "Intelligent NLP detects headings, warnings, summaries, and emotional tone across every section.",
    color: "#9D50E8",
    glow: "rgba(157,80,232,0.3)",
  },
  {
    number: "03",
    icon: Volume2,
    title: "MURF Narrates Contextually",
    description:
      "AI voice adapts pitch, pace, and emotion per section type — serious for warnings, calm for summaries.",
    color: "#06B6D4",
    glow: "rgba(6,182,212,0.3)",
  },
];

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      ref={ref}
      className="relative py-32 px-4 overflow-hidden"
      style={{ background: "#0A0A0F" }}
    >
      {/* Orb */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "600px",
          height: "600px",
          background: "radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)",
          filter: "blur(60px)",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        }}
      />

      <div className="max-w-6xl mx-auto">
        {/* Section label */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center mb-20"
        >
          <div
            className="px-4 py-1.5 rounded-full mb-6"
            style={{
              background: "rgba(6,182,212,0.1)",
              border: "1px solid rgba(6,182,212,0.2)",
            }}
          >
            <span
              style={{
                fontFamily: "Inter, sans-serif",
                color: "#06B6D4",
                fontSize: "12px",
                fontWeight: 500,
                letterSpacing: "0.1em",
              }}
            >
              THE PROCESS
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
            From Document to{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Living Audio
            </span>
          </h2>
          <p
            style={{
              fontFamily: "Inter, sans-serif",
              color: "rgba(240,240,255,0.45)",
              fontSize: "18px",
              marginTop: "16px",
              maxWidth: "480px",
            }}
          >
            Three intelligent steps that transform static text into emotionally
            resonant narration.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative flex flex-col md:flex-row items-start gap-8 md:gap-0">
          {/* Connecting line (desktop) */}
          <div className="hidden md:block absolute top-12 left-0 right-0 h-px" style={{ zIndex: 0 }}>
            <motion.div
              className="h-full"
              initial={{ scaleX: 0 }}
              animate={inView ? { scaleX: 1 } : {}}
              transition={{ duration: 1.2, delay: 0.3, ease: "easeInOut" }}
              style={{
                transformOrigin: "left",
                background: "linear-gradient(90deg, #7C3AED, #9D50E8, #06B6D4)",
                opacity: 0.5,
              }}
            />
            {/* Travelling dot */}
            {inView && (
              <motion.div
                className="absolute top-1/2 w-3 h-3 rounded-full -translate-y-1/2"
                style={{
                  background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
                  boxShadow: "0 0 12px rgba(124,58,237,1), 0 0 24px rgba(6,182,212,0.6)",
                }}
                animate={{ left: ["0%", "100%"] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1.5,
                }}
              />
            )}
            {/* Static glow dots at midpoints */}
            {[25, 50, 75].map((pos, i) => (
              <motion.div
                key={i}
                className="absolute top-1/2 w-2 h-2 rounded-full -translate-y-1/2"
                style={{
                  left: `${pos}%`,
                  background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
                  boxShadow: "0 0 8px rgba(124,58,237,0.8)",
                }}
                animate={{ scale: [1, 1.6, 1], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
              />
            ))}
          </div>

          {steps.map((step, i) => (
            <StepCard key={step.number} step={step} index={i} inView={inView} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StepCard({
  step,
  index,
  inView,
}: {
  step: (typeof steps)[0];
  index: number;
  inView: boolean;
}) {
  const Icon = step.icon;
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: index * 0.15 + 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="flex-1 relative z-10 flex flex-col items-center text-center px-6"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Icon circle */}
      <motion.div
        animate={
          hovered
            ? { scale: 1.12, rotate: [0, 360] }
            : { scale: 1, rotate: 0 }
        }
        transition={{ scale: { duration: 0.3 }, rotate: { duration: 0.6, ease: "easeInOut" } }}
        className="w-24 h-24 rounded-full flex items-center justify-center mb-6 relative"
        style={{
          background: "rgba(15,15,25,0.9)",
          border: `2px solid ${step.color}`,
          boxShadow: hovered
            ? `0 0 40px ${step.glow}, 0 0 80px ${step.glow.replace("0.3", "0.15")}`
            : `0 0 15px ${step.glow.replace("0.3", "0.15")}`,
          transition: "box-shadow 0.3s ease",
        }}
      >
        <Icon size={32} style={{ color: step.color }} />
        {/* Step number badge */}
        <div
          className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center"
          style={{
            background: step.color,
            fontSize: "11px",
            fontFamily: "Syne, sans-serif",
            fontWeight: 700,
            color: "white",
            boxShadow: `0 0 10px ${step.glow}`,
          }}
        >
          {index + 1}
        </div>
      </motion.div>

      {/* Large number — more visible now */}
      <div
        style={{
          fontFamily: "'Clash Display', Syne, sans-serif",
          fontWeight: 700,
          fontSize: "84px",
          lineHeight: 1,
          letterSpacing: "-0.05em",
          background: `linear-gradient(135deg, ${step.color}55, ${step.color}18)`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          marginBottom: "-10px",
          userSelect: "none",
        }}
      >
        {step.number}
      </div>

      <h3
        style={{
          fontFamily: "Space Grotesk, sans-serif",
          fontWeight: 700,
          fontSize: "20px",
          color: "#F0F0FF",
          letterSpacing: "-0.02em",
          marginBottom: "12px",
        }}
      >
        {step.title}
      </h3>
      <p
        style={{
          fontFamily: "Inter, sans-serif",
          color: "rgba(240,240,255,0.45)",
          fontSize: "15px",
          lineHeight: "1.6",
        }}
      >
        {step.description}
      </p>
    </motion.div>
  );
}
