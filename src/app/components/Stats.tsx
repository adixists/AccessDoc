import { useEffect, useState, useRef } from "react";
import { motion, useInView } from "motion/react";
import { Quote, Star } from "lucide-react";

const STATS = [
  { value: 1.3, suffix: "B", label: "People with accessibility needs", color: "#7C3AED" },
  { value: 98, suffix: "%", label: "Comprehension improvement rate", color: "#06B6D4" },
  { value: 20, suffix: "+", label: "Languages supported", color: "#EC4899" },
  { value: 4, suffix: "x", label: "Faster document consumption", color: "#10B981" },
];

const TESTIMONIALS = [
  {
    quote: "AccessDoc transformed how I experience legal documents. For the first time, I actually understand what I'm signing.",
    name: "Sarah Chen",
    role: "Dyslexia Advocate",
    initials: "SC",
    color: "#7C3AED",
    rating: 5,
  },
  {
    quote: "The emotional intelligence in the narration is uncanny. Warning sections sound urgent, and it completely changes how you process information.",
    name: "Dr. Marcus Reid",
    role: "Accessibility Researcher",
    initials: "MR",
    color: "#06B6D4",
    rating: 5,
  },
  {
    quote: "As someone with visual impairment, this tool gives me independence I haven't had before. It's not just accessible — it's exceptional.",
    name: "Aisha Patel",
    role: "Product Designer",
    initials: "AP",
    color: "#EC4899",
    rating: 5,
  },
];

export function Stats() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      ref={ref}
      className="relative py-32 px-4 overflow-hidden"
      style={{ background: "#0D0D15" }}
    >
      {/* Border line top */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(6,182,212,0.5), rgba(124,58,237,0.5), transparent)",
        }}
      />

      {/* Background orbs */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "600px",
          height: "400px",
          background: "radial-gradient(ellipse, rgba(124,58,237,0.1) 0%, transparent 70%)",
          filter: "blur(80px)",
          top: 0,
          right: "-100px",
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          width: "500px",
          height: "400px",
          background: "radial-gradient(ellipse, rgba(6,182,212,0.08) 0%, transparent 70%)",
          filter: "blur(80px)",
          bottom: 0,
          left: "-100px",
        }}
      />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center mb-16"
        >
          <div
            className="px-4 py-1.5 rounded-full mb-6"
            style={{
              background: "rgba(236,72,153,0.1)",
              border: "1px solid rgba(236,72,153,0.2)",
            }}
          >
            <span
              style={{
                fontFamily: "Inter, sans-serif",
                color: "#EC4899",
                fontSize: "12px",
                fontWeight: 500,
                letterSpacing: "0.1em",
              }}
            >
              IMPACT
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
            1.3 Billion People{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Need This
            </span>
          </h2>
          <p
            style={{
              fontFamily: "Inter, sans-serif",
              color: "rgba(240,240,255,0.4)",
              fontSize: "18px",
              marginTop: "16px",
              maxWidth: "500px",
              lineHeight: "1.6",
            }}
          >
            From dyslexia to visual impairment, language barriers to cognitive
            differences — accessibility shouldn't be an afterthought.
          </p>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20">
          {STATS.map((stat, i) => (
            <StatCard key={stat.label} stat={stat} index={i} inView={inView} />
          ))}
        </div>

        {/* Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.4 + i * 0.1 }}
            >
              <TestimonialCard testimonial={t} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StatCard({
  stat,
  index,
  inView,
}: {
  stat: (typeof STATS)[0];
  index: number;
  inView: boolean;
}) {
  const [count, setCount] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const timeout = setTimeout(() => {
      let start = 0;
      const end = stat.value;
      const duration = 2000;
      const step = 16;
      const increment = end / (duration / step);

      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setCount(end);
          clearInterval(timer);
        } else {
          setCount(Number(start.toFixed(1)));
        }
      }, step);
      return () => clearInterval(timer);
    }, index * 150);

    return () => clearTimeout(timeout);
  }, [inView, stat.value, index]);

  // Format display value cleanly
  const displayValue = stat.value < 10 && String(stat.value).includes(".")
    ? count.toFixed(1)
    : Math.floor(count);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: 0.2 + index * 0.08 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="flex flex-col items-center text-center p-6 rounded-2xl relative overflow-hidden"
      style={{
        background: "rgba(15,15,25,0.65)",
        border: `1px solid ${stat.color}${hovered ? "45" : "20"}`,
        boxShadow: hovered
          ? `0 0 30px ${stat.color}20, 0 0 60px ${stat.color}10`
          : `0 0 20px ${stat.color}10`,
        transition: "border 0.3s ease, box-shadow 0.3s ease",
        cursor: "default",
      }}
    >
      {/* Pulsing border on hover */}
      {hovered && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            border: `1px solid ${stat.color}`,
            animation: "pulse-ring 2s ease-out infinite",
            opacity: 0.3,
          }}
        />
      )}

      <div
        style={{
          fontFamily: "'Clash Display', Syne, sans-serif",
          fontWeight: 700,
          fontSize: "clamp(36px, 5vw, 52px)",
          letterSpacing: "-0.04em",
          lineHeight: 1.1,
          background: `linear-gradient(135deg, ${stat.color}, #F0F0FF)`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        {displayValue}
        {stat.suffix}
      </div>
      <div
        style={{
          fontFamily: "Inter, sans-serif",
          color: "rgba(240,240,255,0.4)",
          fontSize: "13px",
          lineHeight: "1.5",
          marginTop: "8px",
        }}
      >
        {stat.label}
      </div>
    </motion.div>
  );
}

function TestimonialCard({ testimonial }: { testimonial: (typeof TESTIMONIALS)[0] }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      animate={{ y: hovered ? -6 : 0 }}
      transition={{ duration: 0.3 }}
      className="h-full rounded-2xl p-6 flex flex-col"
      style={{
        background: "rgba(15,15,25,0.75)",
        border: hovered
          ? `1px solid ${testimonial.color}45`
          : "1px solid rgba(255,255,255,0.07)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        boxShadow: hovered
          ? `0 20px 50px rgba(0,0,0,0.35), 0 0 30px ${testimonial.color}18`
          : "0 4px 20px rgba(0,0,0,0.2)",
        transition: "border 0.3s ease, box-shadow 0.3s ease",
      }}
    >
      {/* Stars */}
      <div className="flex items-center gap-1 mb-4">
        {Array.from({ length: testimonial.rating }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08, type: "spring", stiffness: 300 }}
          >
            <Star
              size={14}
              style={{ color: testimonial.color, fill: testimonial.color }}
            />
          </motion.div>
        ))}
      </div>

      <Quote
        size={24}
        style={{ color: testimonial.color, opacity: 0.6, marginBottom: "12px" }}
      />
      <p
        style={{
          fontFamily: "Inter, sans-serif",
          color: "rgba(240,240,255,0.65)",
          fontSize: "15px",
          lineHeight: "1.7",
          flex: 1,
          marginBottom: "24px",
          fontStyle: "italic",
        }}
      >
        "{testimonial.quote}"
      </p>
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
          style={{
            background: `${testimonial.color}22`,
            border: `1px solid ${testimonial.color}35`,
            fontFamily: "Syne, sans-serif",
            fontSize: "12px",
            fontWeight: 700,
            color: testimonial.color,
          }}
        >
          {testimonial.initials}
        </div>
        <div>
          <div
            style={{
              fontFamily: "Space Grotesk, sans-serif",
              color: "#F0F0FF",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            {testimonial.name}
          </div>
          <div style={{ fontFamily: "Inter, sans-serif", color: "rgba(240,240,255,0.35)", fontSize: "12px" }}>
            {testimonial.role}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
