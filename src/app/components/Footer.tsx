import { motion } from "motion/react";
import { Github, Twitter, Linkedin, Mail, Send } from "lucide-react";
import { useState } from "react";

const LINKS = {
  Product: ["Features", "How It Works", "Pricing", "Demo", "API"],
  Company: ["About", "Blog", "Careers", "Press", "Contact"],
  Resources: ["Documentation", "Accessibility Guide", "WCAG Standards", "Open Source"],
  Legal: ["Privacy Policy", "Terms of Service", "Cookie Policy"],
};

const SOCIAL_ICONS = [
  { Icon: Github, label: "GitHub", hoverColor: "#F0F0FF" },
  { Icon: Twitter, label: "Twitter / X", hoverColor: "#1DA1F2" },
  { Icon: Linkedin, label: "LinkedIn", hoverColor: "#0A66C2" },
  { Icon: Mail, label: "Email us", hoverColor: "#7C3AED" },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer
      className="relative overflow-hidden"
      style={{ background: "#07070D" }}
      role="contentinfo"
    >
      {/* Top gradient separator */}
      <div
        className="h-px w-full"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(124,58,237,0.6), rgba(6,182,212,0.6), transparent)",
        }}
      />

      {/* Subtle background orb */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "600px",
          height: "300px",
          background: "radial-gradient(ellipse, rgba(124,58,237,0.07) 0%, transparent 70%)",
          filter: "blur(60px)",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
        }}
      />

      <div className="max-w-6xl mx-auto px-4 pt-16 pb-8 relative z-10">
        {/* Newsletter bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-between gap-5 rounded-2xl px-6 py-5 mb-14"
          style={{
            background: "rgba(124,58,237,0.07)",
            border: "1px solid rgba(124,58,237,0.18)",
          }}
        >
          <div>
            <p
              style={{
                fontFamily: "Space Grotesk, sans-serif",
                color: "#F0F0FF",
                fontWeight: 600,
                fontSize: "16px",
                marginBottom: "4px",
              }}
            >
              Stay ahead of accessibility
            </p>
            <p
              style={{
                fontFamily: "Inter, sans-serif",
                color: "rgba(240,240,255,0.4)",
                fontSize: "13px",
              }}
            >
              Get product updates, research, and accessibility insights.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="flex gap-2 w-full sm:w-auto">
            {subscribed ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full"
                style={{
                  background: "rgba(16,185,129,0.15)",
                  border: "1px solid rgba(16,185,129,0.3)",
                  color: "#10B981",
                  fontFamily: "Inter, sans-serif",
                  fontSize: "14px",
                }}
              >
                <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
                Subscribed!
              </motion.div>
            ) : (
              <>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  aria-label="Enter your email to subscribe to the AccessDoc newsletter"
                  className="flex-1 sm:w-48 px-4 py-2.5 rounded-full text-sm outline-none"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "#F0F0FF",
                    fontFamily: "Inter, sans-serif",
                  }}
                />
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(124,58,237,0.5)" }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm"
                  aria-label="Subscribe to newsletter"
                  style={{
                    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
                    color: "#F0F0FF",
                    fontFamily: "Space Grotesk, sans-serif",
                    fontWeight: 600,
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 0 15px rgba(124,58,237,0.3)",
                  }}
                >
                  <Send size={13} />
                  Subscribe
                </motion.button>
              </>
            )}
          </form>
        </motion.div>

        {/* Top section: brand + links */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-16">
          {/* Brand */}
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <FooterLogoWave />
              <span
                style={{
                  fontFamily: "Syne, sans-serif",
                  color: "#F0F0FF",
                  fontWeight: 800,
                  fontSize: "20px",
                  letterSpacing: "-0.03em",
                }}
              >
                Access
                <span
                  style={{
                    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Doc
                </span>
              </span>
            </div>
            <p
              style={{
                fontFamily: "Inter, sans-serif",
                color: "rgba(240,240,255,0.35)",
                fontSize: "14px",
                lineHeight: "1.7",
                maxWidth: "260px",
                marginBottom: "20px",
              }}
            >
              AI-powered document accessibility platform. Making information
              universally available through intelligent audio narration.
            </p>
            {/* Social icons with brand colors */}
            <div className="flex gap-3">
              {SOCIAL_ICONS.map(({ Icon, label, hoverColor }, i) => (
                <SocialIcon key={i} Icon={Icon} label={label} hoverColor={hoverColor} />
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([category, links]) => (
            <div key={category}>
              <div
                style={{
                  fontFamily: "Space Grotesk, sans-serif",
                  color: "#F0F0FF",
                  fontSize: "13px",
                  fontWeight: 600,
                  letterSpacing: "0.02em",
                  marginBottom: "16px",
                }}
              >
                {category}
              </div>
              <div className="flex flex-col gap-3">
                {links.map((link) => (
                  <a
                    key={link}
                    href="#"
                    aria-label={link}
                    style={{
                      fontFamily: "Inter, sans-serif",
                      color: "rgba(240,240,255,0.35)",
                      fontSize: "14px",
                      textDecoration: "none",
                      transition: "color 0.2s ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(240,240,255,0.75)")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(240,240,255,0.35)")}
                  >
                    {link}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <span
            style={{
              fontFamily: "Inter, sans-serif",
              color: "rgba(240,240,255,0.25)",
              fontSize: "13px",
            }}
          >
            © 2026 AccessDoc. Built for the 1.3 billion.
          </span>
          <div className="flex items-center gap-2">
            <motion.span
              className="w-2 h-2 rounded-full"
              style={{ background: "#10B981" }}
              animate={{ boxShadow: ["0 0 4px #10B981", "0 0 12px #10B981", "0 0 4px #10B981"] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span
              style={{
                fontFamily: "Inter, sans-serif",
                color: "rgba(240,240,255,0.3)",
                fontSize: "13px",
              }}
            >
              All systems operational · WCAG 2.2 Compliant
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({
  Icon,
  label,
  hoverColor,
}: {
  Icon: React.ElementType;
  label: string;
  hoverColor: string;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.a
      href="#"
      aria-label={label}
      whileHover={{ scale: 1.18, y: -2 }}
      whileTap={{ scale: 0.95 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="w-9 h-9 rounded-xl flex items-center justify-center"
      style={{
        background: hovered ? `${hoverColor}15` : "rgba(255,255,255,0.05)",
        border: hovered ? `1px solid ${hoverColor}40` : "1px solid rgba(255,255,255,0.08)",
        color: hovered ? hoverColor : "rgba(240,240,255,0.4)",
        transition: "color 0.2s ease, background 0.2s ease, border 0.2s ease",
      }}
    >
      <Icon size={16} />
    </motion.a>
  );
}

function FooterLogoWave() {
  return (
    <div className="flex items-end gap-[2px]" style={{ height: "18px" }}>
      {[3, 5, 9, 6, 11, 7, 4, 8, 5, 3].map((h, i) => (
        <motion.div
          key={i}
          className="rounded-full"
          style={{
            width: "2px",
            background: `linear-gradient(to top, #7C3AED, #06B6D4)`,
            height: `${h}px`,
          }}
          animate={{ height: [`${h}px`, `${h * 1.6}px`, `${h}px`] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: i * 0.12,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
