Design a ultra-modern, visually stunning frontend for a web application 
called "AccessDoc" — an AI-powered document accessibility platform that 
converts any document into emotionally intelligent audio narration using 
MURF AI.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎨 VISUAL IDENTITY & THEME
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Color Palette: Deep space dark background (#0A0A0F), 
  electric violet (#7C3AED), neon cyan (#06B6D4), 
  soft white (#F0F0FF), with subtle aurora gradient overlays
- Aesthetic: "Neuro-Futuristic Accessibility" — feels like 
  a tool from 2035 but warm and human
- Mood: Empowering, intelligent, calm yet powerful
- NO generic SaaS blues. NO boring whites. Make it feel alive.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔤 TYPOGRAPHY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Primary Font: "Syne" or "Space Grotesk" — bold, geometric, futuristic
- Secondary Font: "Inter" or "DM Sans" — clean, readable for body
- Accent Font: "Clash Display" — for hero headlines only
- Use large bold typography with tight letter spacing on headlines
- Gradient text effects on key words (violet to cyan)
- Font sizes should be dramatic — hero text at 72px+

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨ ANIMATIONS & MICRO-INTERACTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Hero section: animated soundwave that pulses like 
  a heartbeat in the background (SVG/canvas)
- Document upload zone: glowing dashed border with 
  a breathing pulse animation, lights up on hover/drag
- Processing state: morphing AI brain animation or 
  particle flow showing "document → audio" transformation
- Audio player: custom waveform visualizer that animates 
  in sync with playback (bars rising and falling)
- Section cards: 3D tilt effect on hover (perspective transform)
- Scroll animations: elements fade + slide up with staggered 
  timing using Framer Motion
- Buttons: magnetic hover effect + ripple on click
- Page transitions: smooth fade-slide between views
- Loading states: skeleton screens with shimmer effect
- Cursor: custom glow cursor on desktop

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📐 PAGE LAYOUT & SECTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Build these sections:

1. NAVBAR
   - Glassmorphism style (frosted blur background)
   - Logo: "AccessDoc" with a soundwave icon
   - Floating pill-shaped navbar, centered
   - CTA button: "Try Free" with gradient border

2. HERO SECTION
   - Headline: "Your Documents. Now With a Voice."
   - Subtext: "AI-powered narration that understands 
     context, emotion, and complexity."
   - Animated soundwave background
   - Two CTAs: "Upload Document" (primary) + "Watch Demo" 
     (ghost button)
   - Floating document card mockup with audio player 
     overlay — shows the product in action visually

3. HOW IT WORKS (3 steps)
   - Step 1: Upload any document
   - Step 2: AI analyzes and classifies sections
   - Step 3: MURF narrates with contextual voice
   - Use large step numbers, icons, connecting animated line

4. FEATURES SECTION
   - Bento grid layout (asymmetric, modern)
   - Cards for: Karaoke Sync, Emotion Detection, 
     Simplify Mode, Multi-language, Bookmarks
   - Each card has its own mini-animation on hover
   - Glassmorphism card style with subtle gradient borders

5. LIVE DEMO / UPLOAD ZONE
   - Big, dramatic upload area
   - Drag & drop with visual feedback
   - Show a "processing pipeline" visualization 
     when a file is uploaded

6. AUDIO PLAYER (core UI component)
   - Dark card with glowing border
   - Animated waveform visualizer
   - Section labels (Warning / Info / Summary) 
     with color-coded chips
   - Progress bar with section markers
   - Voice profile selector (3 MURF personas shown 
     as avatar chips)

7. TESTIMONIALS / IMPACT STATS
   - "1.3B people need this"
   - Counter animations for stats
   - Floating quote cards

8. FOOTER
   - Minimal, dark, clean
   - Subtle gradient line separator

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🛠️ TECH PREFERENCES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Framework: React + Tailwind CSS
- Animation Library: Framer Motion
- Icons: Lucide React or Phosphor Icons
- Fonts: Load from Google Fonts (Syne, Space Grotesk, Inter)
- Make it fully responsive (mobile + desktop)
- Use CSS variables for the color system
- Components should be modular and reusable

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💎 SPECIAL DESIGN RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Everything must feel PREMIUM — like a $10M startup
- Avoid stock-looking illustrations — use abstract 
  geometric/particle visuals instead
- Glassmorphism cards everywhere (blur + transparency)
- Aurora/gradient orbs in backgrounds (blurred, glowing)
- Every interactive element must have a satisfying 
  hover/active state
- Accessibility irony: the accessibility tool itself 
  must be WCAG compliant
- Dark mode only — no light mode needed