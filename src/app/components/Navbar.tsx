import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Features", href: "features-section" },
  { label: "How It Works", href: "how-it-works-section" },
  { label: "Demo", href: "upload-section" },
  { label: "Pricing", href: "stats-section" },
];


export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-5 px-4">
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center gap-8 px-6 py-3 rounded-full w-full max-w-3xl"
        style={{
          background: scrolled
            ? "rgba(10, 10, 15, 0.92)"
            : "rgba(10, 10, 15, 0.6)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: scrolled
            ? "1px solid rgba(124, 58, 237, 0.35)"
            : "1px solid rgba(124, 58, 237, 0.2)",
          boxShadow: scrolled
            ? "0 0 50px rgba(124, 58, 237, 0.18), 0 8px 32px rgba(0,0,0,0.5)"
            : "0 0 20px rgba(124, 58, 237, 0.08)",
          transition: "all 0.4s ease",
        }}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <SoundwaveLogo />
          <span
            style={{
              fontFamily: "Syne, sans-serif",
              color: "#F0F0FF",
              fontWeight: 800,
              fontSize: "18px",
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

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-6 flex-1 justify-center">
          {navLinks.map((item) => (
            <div key={item.label} className="relative">
              <a
                href={`#${item.href}`}
                aria-label={`Navigate to ${item.label}`}
                onClick={(e) => { e.preventDefault(); scrollTo(item.href); }}
                style={{
                  fontFamily: "Inter, sans-serif",
                  color:
                    hoveredLink === item.label
                      ? "rgba(240, 240, 255, 1)"
                      : "rgba(240, 240, 255, 0.6)",
                  fontSize: "14px",
                  fontWeight: 400,
                  textDecoration: "none",
                  transition: "color 0.2s ease",
                  paddingBottom: "4px",
                  display: "block",
                }}
                onMouseEnter={() => setHoveredLink(item.label)}
                onMouseLeave={() => setHoveredLink(null)}
              >
                {item.label}
              </a>
              {/* Gradient underline */}
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-px rounded-full"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: hoveredLink === item.label ? 1 : 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                style={{
                  background: "linear-gradient(90deg, #7C3AED, #06B6D4)",
                  transformOrigin: "left",
                }}
              />
            </div>
          ))}
        </div>

        {/* CTA Area */}
        <div className="flex items-center gap-3 ml-auto">
          {/* Sign In */}
          <a
            href="#"
            aria-label="Sign in to AccessDoc"
            className="hidden md:block text-sm"
            style={{
              fontFamily: "Inter, sans-serif",
              color: "rgba(240, 240, 255, 0.5)",
              textDecoration: "none",
              transition: "color 0.2s ease",
              fontSize: "14px",
              fontWeight: 400,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(240, 240, 255, 0.9)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(240, 240, 255, 0.5)")}
          >
            Sign In
          </a>

          {/* Try Free button */}
          <motion.button
            whileHover={{
              scale: 1.06,
              boxShadow: "0 0 30px rgba(124, 58, 237, 0.65), 0 0 60px rgba(6,182,212,0.2)",
            }}
            whileTap={{ scale: 0.95 }}
            className="hidden md:block px-5 py-2 rounded-full text-sm relative overflow-hidden"
            aria-label="Try AccessDoc for free"
            style={{
              background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
              color: "#F0F0FF",
              fontFamily: "Space Grotesk, sans-serif",
              fontWeight: 600,
              letterSpacing: "0.02em",
              boxShadow: "0 0 20px rgba(124, 58, 237, 0.4)",
              border: "none",
              cursor: "pointer",
            }}
          >
            Try Free
          </motion.button>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-1"
            style={{ color: "#F0F0FF", background: "none", border: "none", cursor: "pointer" }}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.97 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="absolute top-20 left-4 right-4 rounded-2xl p-6 flex flex-col gap-4"
            style={{
              background: "rgba(10, 10, 15, 0.97)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              border: "1px solid rgba(124, 58, 237, 0.25)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.6), 0 0 30px rgba(124,58,237,0.1)",
            }}
            role="menu"
          >
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={`#${item.href}`}
                role="menuitem"
                onClick={(e) => { e.preventDefault(); scrollTo(item.href); closeMenu(); }}
                style={{
                  fontFamily: "Inter, sans-serif",
                  color: "rgba(240, 240, 255, 0.8)",
                  fontSize: "16px",
                  textDecoration: "none",
                  padding: "4px 0",
                  transition: "color 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#F0F0FF")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(240, 240, 255, 0.8)")}
              >
                {item.label}
              </a>
            ))}
            <div
              className="h-px my-1"
              style={{ background: "rgba(255,255,255,0.06)" }}
            />
            <button
              className="px-5 py-3 rounded-full text-sm mt-1"
              aria-label="Try AccessDoc for free"
              style={{
                background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
                color: "#F0F0FF",
                fontFamily: "Space Grotesk, sans-serif",
                fontWeight: 600,
                boxShadow: "0 0 20px rgba(124,58,237,0.3)",
                border: "none",
                cursor: "pointer",
              }}
            >
              Try Free
            </button>
            <a
              href="#"
              style={{
                fontFamily: "Inter, sans-serif",
                color: "rgba(240, 240, 255, 0.45)",
                fontSize: "14px",
                textDecoration: "none",
                textAlign: "center",
              }}
            >
              Sign In
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SoundwaveLogo() {
  return (
    <div className="flex items-end gap-[2px]" style={{ height: "20px" }}>
      {[3, 6, 10, 7, 12, 8, 4, 9, 6, 3].map((h, i) => (
        <motion.div
          key={i}
          className="rounded-full"
          style={{
            width: "2px",
            background: `linear-gradient(to top, #7C3AED, #06B6D4)`,
            height: `${h}px`,
          }}
          animate={{ height: [`${h}px`, `${h * 1.7}px`, `${h}px`] }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.1,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
