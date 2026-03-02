import { useEffect, useRef } from "react";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pos = { x: -100, y: -100 };
    let rafId: number;
    let isHovering = false;

    const onMouseMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
    };

    const setHover = (val: boolean) => {
      if (val === isHovering) return;
      isHovering = val;
      const dot = dotRef.current;
      const glow = glowRef.current;
      const ring = ringRef.current;
      if (!dot || !glow) return;

      if (isHovering) {
        dot.style.width = "36px";
        dot.style.height = "36px";
        glow.style.width = "60px";
        glow.style.height = "60px";
        glow.style.opacity = "0.7";
        if (ring) ring.style.opacity = "1";
      } else {
        dot.style.width = "10px";
        dot.style.height = "10px";
        glow.style.width = "36px";
        glow.style.height = "36px";
        glow.style.opacity = "0.45";
        if (ring) ring.style.opacity = "0";
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      if ((e.target as Element).closest("button, a, [data-hover], input, label, select")) {
        setHover(true);
      }
    };
    const onMouseOut = (e: MouseEvent) => {
      if ((e.target as Element).closest("button, a, [data-hover], input, label, select")) {
        setHover(false);
      }
    };

    // Single RAF loop — just moves elements directly on cursor position (no trailing)
    const loop = () => {
      const dot = dotRef.current;
      const glow = glowRef.current;
      const ring = ringRef.current;

      if (dot) {
        const hw = isHovering ? 18 : 5;
        dot.style.transform = `translate(${pos.x - hw}px, ${pos.y - hw}px)`;
      }
      if (glow) {
        const hw = isHovering ? 30 : 18;
        glow.style.transform = `translate(${pos.x - hw}px, ${pos.y - hw}px)`;
      }
      if (ring) {
        ring.style.transform = `translate(${pos.x - 22}px, ${pos.y - 22}px)`;
      }

      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseover", onMouseOver, { passive: true });
    document.addEventListener("mouseout", onMouseOut, { passive: true });
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Ambient glow — centered on cursor, not lagging */}
      <div
        ref={glowRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "36px",
          height: "36px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(124,58,237,0.45) 0%, transparent 75%)",
          filter: "blur(8px)",
          pointerEvents: "none",
          zIndex: 9997,
          willChange: "transform",
          opacity: 0.45,
          transition: "width 0.2s ease, height 0.2s ease, opacity 0.2s ease",
        }}
      />

      {/* Hover ring — appears only over interactive elements */}
      <div
        ref={ringRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "44px",
          height: "44px",
          borderRadius: "50%",
          border: "1px solid rgba(124,58,237,0.55)",
          pointerEvents: "none",
          zIndex: 9998,
          willChange: "transform",
          opacity: 0,
          transition: "opacity 0.15s ease",
        }}
      />

      {/* Main cursor dot — zero lag */}
      <div
        ref={dotRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "10px",
          height: "10px",
          borderRadius: "50%",
          background: "#F0F0FF",
          mixBlendMode: "difference",
          pointerEvents: "none",
          zIndex: 9999,
          willChange: "transform",
          transition: "width 0.18s ease, height 0.18s ease",
        }}
      />
    </>
  );
}
