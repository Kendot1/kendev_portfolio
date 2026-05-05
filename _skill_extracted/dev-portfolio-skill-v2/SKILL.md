---
name: dev-portfolio-react
description: >
  Build a visually stunning, ultra-modern developer portfolio as a React single-page application
  using React, Tailwind CSS, Framer Motion, and Three.js for 3D elements. The chatbot uses a
  RAG (Retrieval-Augmented Generation) approach powered by the Anthropic API instead of keyword
  matching. Use this skill whenever a developer asks to create, build, redesign, or improve their
  personal portfolio website. Triggers: "build my portfolio", "create a developer portfolio in
  React", "make my portfolio site", "portfolio with 3D design", "portfolio with AI chatbot",
  "interactive portfolio showcase". Also trigger for partial requests: "add an AI chatbot to my
  portfolio", "redesign my projects section with 3D", "make an animated 3D hero section".
  Always use this skill for portfolio work involving React — even if the user only mentions one section.
---

# Developer Portfolio — React + Tailwind + Framer Motion + Three.js + RAG Chatbot

This skill produces a **production-quality, ultra-modern, visually immersive** single-page React
portfolio with **3D design elements** and an **AI-powered RAG chatbot** backed by the Anthropic API.
The output should feel like a cutting-edge commercial product, not a tutorial clone.

---

## Phase 1: Understand the Developer

Before building, extract or infer these. Ask only if critical info is missing:

1. **Name & role**: e.g., "Software Engineer | AI Automation Developer"
2. **Tagline / positioning**: What makes them distinct? What problems do they solve?
3. **Projects to feature** (3–5): Name, problem, solution, tech stack, impact
4. **Skills**: Frontend, backend, AI/ML tools
5. **Preferred tone**: Futuristic, dark/sleek, cyberpunk, minimal-3D, editorial?
6. **Output format**: Single JSX artifact (default) or multi-file downloadable?

If the user has provided a detailed prompt, extract everything from it and proceed —
do not re-ask questions already answered.

---

## Phase 2: Architecture

The portfolio is a **React single-page app** (SPA) delivered as a single `.jsx` artifact
unless the user asks for multi-file output.

### Component Hierarchy

```
<App>
  ├── <ThemeProvider>            ← dark/light mode context
  ├── <CustomCursor>             ← magnetic cursor with trail effect
  ├── <ScrollProgressBar>        ← animated top progress bar
  ├── <Navbar>                   ← sticky glass navbar, animated on scroll
  ├── <HeroSection>
  │   ├── <ThreeJSCanvas>        ← 3D rotating geometry or particle field
  │   └── <HeroText>             ← staggered reveal over 3D bg
  ├── <AboutSection>
  │   └── <3DFloatingCard>       ← CSS perspective-transform card
  ├── <ProjectsSection>
  │   ├── <CategoryFilter>
  │   └── <ProjectCard3D> × N   ← tilt-on-hover 3D cards
  │       └── <ProjectModal>
  ├── <SkillsSection>
  │   └── <3DSkillOrbs>          ← CSS 3D sphere arrangement
  ├── <ExperienceSection>        ← timeline with depth/parallax
  ├── <ChatbotWidget>            ← RAG-powered AI chat (Anthropic API)
  ├── <ContactSection>
  └── <Footer>
```

### Data Layer (always separate from UI)

```js
// All data at top of file (swap for API later)
const projects = [ ... ]
const skills = { frontend: [...], backend: [...], ai: [...] }

// RAG knowledge base — the chatbot searches this
const portfolioKnowledgeBase = [ ... ]  // See references/rag-chatbot.md
```

See `references/mock-data.md` for full schemas and `references/rag-chatbot.md` for RAG implementation.

---

## Phase 3: Required Features Checklist

Implement ALL of the following. Do not skip any:

### Core UI
- [ ] **Dark/light mode toggle** — CSS variables + React context
- [ ] **Sticky glass navbar** — blur backdrop, active section highlight
- [ ] **Scroll progress indicator** — Framer Motion `useScroll` + spring
- [ ] **Smooth scroll** + anchor links
- [ ] **Fully responsive** — mobile (375px), tablet (768px), desktop (1280px+)

### 3D Design Elements (minimum 3 of these)
- [ ] **Hero 3D scene** — Three.js canvas: rotating geometric mesh, particle field, or floating torus
- [ ] **3D project cards** — CSS `perspective` + `rotateX/Y` on mouse move (VanillaTilt-style)
- [ ] **Floating 3D orbs** — CSS `transform-style: preserve-3d` + keyframe rotation
- [ ] **Depth parallax** — sections shift at different speeds on scroll (creates 3D depth illusion)
- [ ] **3D skill visualization** — animated CSS 3D cube or sphere cluster
- [ ] **Glass morphism** — `backdrop-filter: blur()` + translucent borders throughout
- [ ] **Noise texture overlay** — subtle SVG filter grain on hero for depth

### Animations (Framer Motion)
- [ ] **Hero text reveal** — staggered word/letter animation on load
- [ ] **Scroll-triggered reveals** — `useInView` + `motion.div` for every section
- [ ] **Project card 3D hover** — tilt + glow + floating label
- [ ] **Magnetic buttons** — cursor attraction effect on CTA buttons
- [ ] **Page entrance** — `AnimatePresence` on mount

### Advanced Features (minimum 5)
- [ ] **Modal system** — project cards open full detail modal
- [ ] **Toast notifications** — form submit, copy actions
- [ ] **Skeleton loaders** — visible during simulated data load
- [ ] **Animated cursor** — magnetic cursor with hover-state morphing
- [ ] **Category filter** — animated transition between project categories
- [ ] **RAG Chatbot widget** — Anthropic API-powered, searches portfolio knowledge base
- [ ] **Parallax depth layers** — hero background moves slower than foreground

---

## Phase 4: Section Specifications

### 4.1 Hero Section — 3D Centerpiece

```
Layout: Full-viewport, text overlaid on Three.js canvas
Content:
  - Name (large, staggered letter reveal, gradient text)
  - Role with animated typing cursor
  - Tagline: impact-focused, specific
    ✓ "I architect systems that turn chaos into automation."
    ✗ "I'm passionate about creating amazing experiences."
  - Two CTAs: "Explore My Work" + "Let's Build Together"
    → Make CTA buttons magnetic (cursor attraction on hover)
  - Background: Three.js scene (rotating wireframe torus, floating particles, or crystal mesh)
  - Noise texture overlay (SVG feTurbulence filter) for depth
  - Scroll indicator with animated arrow

3D Background Options (pick one based on aesthetic):
  A) Rotating wireframe icosahedron — futuristic, geometric
  B) Floating particle field that reacts to cursor — organic, ethereal  
  C) Abstract crystal/low-poly mesh — editorial, structured
  D) Animated grid plane with wave distortion — cyberpunk
```

**Three.js Hero Pattern:**
```jsx
import * as THREE from 'three';

const ThreeHero = () => {
  const mountRef = useRef(null);
  
  useEffect(() => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);
    
    // Wireframe icosahedron
    const geometry = new THREE.IcosahedronGeometry(2, 1);
    const material = new THREE.MeshBasicMaterial({
      color: 0x6c63ff,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    camera.position.z = 5;
    
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      mesh.rotation.x += 0.003;
      mesh.rotation.y += 0.005;
      renderer.render(scene, camera);
    };
    animate();
    
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);
    
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      mountRef.current?.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);
  
  return <div ref={mountRef} className="absolute inset-0 pointer-events-none" />;
};
```

### 4.2 About Section — 3D Floating Card

```
Layout: Two-column (text left, 3D card right) or centered with depth layers
3D element: CSS perspective card that rotates on mouse enter
Content:
  - 2–3 sentence intro: who they are, what they build, what drives them
  - "Currently Building" → animated pill badges
  - Stat counters: projects shipped, hours saved, clients helped
  - NO generic phrases: no "passionate", no "love to code"
```

**3D Card Pattern (no library needed):**
```jsx
const Card3D = ({ children }) => {
  const cardRef = useRef(null);
  
  const handleMouseMove = (e) => {
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1000px) rotateY(${x * 20}deg) rotateX(${-y * 20}deg) scale3d(1.02, 1.02, 1.02)`;
  };
  
  const handleMouseLeave = () => {
    cardRef.current.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) scale3d(1,1,1)';
  };
  
  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transition: 'transform 0.1s ease', transformStyle: 'preserve-3d' }}
      className="relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6"
    >
      {children}
    </div>
  );
};
```

### 4.3 Projects Section — 3D Tilt Cards (most important section)

```
Layout: Filterable card grid (1 col mobile → 2 col tablet → 3 col desktop)
Filters: All | AI | Full-Stack | Automation — animated pill with slide indicator

Each ProjectCard3D shows:
  - Gradient mesh background (unique per project, uses project.color)
  - Project name + one-line description
  - Tech stack badges
  - Category pill
  - 3D tilt on mouse move (perspective transform, no library)
  - Glowing border that follows cursor (CSS radial gradient on ::before)
  - "View Project →" appears on hover with slide-up animation

Click → ProjectModal:
  - Problem → Solution → Impact narrative
  - Tech stack visualization
  - Live link + GitHub (if provided)
  - Smooth spring animation
```

**Glowing cursor-follow border:**
```jsx
const GlowCard = ({ children, color = '#6c63ff' }) => {
  const cardRef = useRef(null);
  
  const handleMouseMove = (e) => {
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty('--mouse-x', `${x}px`);
    cardRef.current.style.setProperty('--mouse-y', `${y}px`);
    cardRef.current.style.setProperty('--glow-color', color);
  };
  
  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className="glow-card group relative rounded-2xl overflow-hidden cursor-pointer"
    >
      {children}
    </div>
  );
};

// CSS (in style tag):
// .glow-card::before {
//   content: '';
//   position: absolute;
//   inset: -1px;
//   border-radius: inherit;
//   background: radial-gradient(300px circle at var(--mouse-x) var(--mouse-y), var(--glow-color, #6c63ff), transparent 70%);
//   opacity: 0;
//   transition: opacity 0.3s;
//   z-index: 0;
// }
// .glow-card:hover::before { opacity: 0.3; }
```

### 4.4 RAG Chatbot Widget — Anthropic API Powered

This is the **key upgrade from v1**. Replace keyword matching with a real RAG implementation.
See `references/rag-chatbot.md` for the full implementation spec.

```
Architecture:
  1. Build a portfolioKnowledgeBase array (chunks of structured text about the developer)
  2. On user message: find top-N relevant chunks (cosine similarity or keyword scoring)
  3. Send those chunks + user message to Anthropic API as context
  4. Stream the response back into the chat UI

UI (same as v1, upgraded):
  - Floating button (bottom-right): animated ring pulse, gradient icon
  - Opens glass panel (340px wide, ~520px tall)
  - Messages: user (right, accent gradient), bot (left, glass morphism)
  - Typing indicator: 3-dot bounce
  - Input with send button + clear conversation option
  - "Powered by Claude" attribution in footer

Response quality:
  - Gives specific, accurate answers about the developer's actual work
  - Knows project details, tech stack, timeline, and contact info
  - Handles follow-up questions (maintains conversation history)
  - Never hallucinates — only answers from knowledge base context
```

### 4.5 Skills Section — 3D Visualization

```
Layout: Three columns (Frontend / Backend / AI)
3D element option A — Animated CSS 3D cube per skill category:
  - Each category has a mini rotating cube with the category icon
  - Skills listed below with animated progress bars

3D element option B — Floating skill orbs:
  - Skills as circles in a CSS 3D space, rotating slowly
  - Hover to expand with proficiency %

Preferred: Option B for modern aesthetic
```

**CSS 3D Orb cluster:**
```css
.skill-orbit {
  transform-style: preserve-3d;
  animation: orbit-rotate 20s linear infinite;
}
@keyframes orbit-rotate {
  from { transform: rotateY(0deg); }
  to { transform: rotateY(360deg); }
}
.skill-orb {
  position: absolute;
  transform: rotateY(calc(var(--i) * 60deg)) translateZ(120px);
}
```

### 4.6 Experience / Timeline — Depth Parallax

```
Layout: Vertical timeline with alternating left/right entries
3D element: Each entry card has subtle parallax (moves at different speed than timeline line)
Animate: Entries slide in from alternating sides on scroll (useInView)
Content: "What I've Built" framing — project/system names, not job titles
```

### 4.7 Contact Section

```
Layout: Split — form left, info right
Form: Name, Email, Message (all with validation)
Validation: Inline error messages with shake animation
Submit: Toast "Message sent! (demo mode)" — no real submission
Social links: Large glass-morphism icon buttons with hover 3D lift
```

---

## Phase 5: Design System — Ultra-Modern 3D Aesthetic

### CSS Variables

```css
:root {
  /* Backgrounds */
  --bg-primary: #05050f;
  --bg-secondary: #0d0d1a;
  --bg-card: rgba(255, 255, 255, 0.03);
  --bg-glass: rgba(255, 255, 255, 0.05);

  /* Text */
  --text-primary: #e8e8f0;
  --text-secondary: #7070a0;
  --text-muted: #404060;

  /* Accent palette — electric violet + cyan */
  --accent: #7c5cfc;
  --accent-rgb: 124, 92, 252;
  --accent-secondary: #00e5ff;
  --accent-secondary-rgb: 0, 229, 255;
  --accent-glow: 0 0 60px rgba(124, 92, 252, 0.5);

  /* Borders */
  --border: rgba(255, 255, 255, 0.07);
  --border-accent: rgba(124, 92, 252, 0.3);

  /* 3D / Depth */
  --shadow-depth: 0 25px 60px rgba(0, 0, 0, 0.5);
  --shadow-float: 0 10px 40px rgba(124, 92, 252, 0.2);

  /* Glass morphism */
  --glass-bg: rgba(255, 255, 255, 0.04);
  --glass-border: rgba(255, 255, 255, 0.1);
  --glass-blur: blur(20px);
}

[data-theme="light"] {
  --bg-primary: #f0f0f8;
  --bg-secondary: #e8e8f4;
  --bg-card: rgba(0, 0, 0, 0.03);
  --text-primary: #0a0a1a;
  --text-secondary: #505080;
  --border: rgba(0, 0, 0, 0.08);
}
```

### Global 3D Styles

```css
/* Noise texture overlay for depth */
.noise-overlay::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
  pointer-events: none;
  z-index: 1;
}

/* 3D card base */
.card-3d {
  transform-style: preserve-3d;
  transition: transform 0.15s ease, box-shadow 0.3s ease;
}

/* Glass morphism base */
.glass {
  background: var(--glass-bg);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-border);
}

/* Gradient text */
.gradient-text {
  background: linear-gradient(135deg, #fff 0%, var(--accent) 50%, var(--accent-secondary) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
```

### Font Pairing — Ultra-Modern Options

**Recommended for futuristic/3D aesthetic:**
- Display: `Space Grotesk` — geometric, futuristic
- Body: `DM Sans` — clean, readable
- Mono accents: `JetBrains Mono` — code-style details

**Alternative for editorial 3D:**
- Display: `Syne` — avant-garde
- Body: `Outfit` — modern, airy

**Never use**: Arial, Inter as primary display font, system-ui, or generic sans-serif.

Load via `@import` in the style tag:
```css
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=DM+Sans:ital,wght@0,400;0,500;1,400&family=JetBrains+Mono:wght@400;500&display=swap');
```

---

## Phase 6: Available Libraries

In the React artifact environment:

```jsx
// 3D — Three.js is available
import * as THREE from 'three';
// Note: OrbitControls NOT available on CDN. Use manual mouse tracking instead.
// CapsuleGeometry NOT available in r128. Use CylinderGeometry + SphereGeometry instead.

// Animation
import { motion, AnimatePresence, useInView, useScroll, useSpring, useTransform } from 'framer-motion';

// Icons
import { MessageCircle, X, Send, ExternalLink, Github, ChevronDown, ... } from 'lucide-react';

// Tailwind — core utilities only (no arbitrary values requiring compiler)
// Use inline styles for dynamic values (e.g. transform, color variables)
```

**Important Three.js constraints:**
- Use `r128` API only — no geometry types added after r128
- No `OrbitControls` — implement mouse interaction manually
- Always call `renderer.dispose()` on cleanup
- Set `alpha: true` on renderer for transparent canvas backgrounds
- Use `requestAnimationFrame` with cleanup via `cancelAnimationFrame`

---

## Phase 7: Implementation in a Single Artifact

1. Import order: React hooks → Framer Motion → Three.js → Lucide → data → components
2. Define CSS variables in a `<style>` tag via `dangerouslySetInnerHTML` at the top of App
3. Define all data (projects, skills, knowledgeBase) before components
4. Define sub-components before `App`
5. `export default function App()` at the bottom
6. Keep Tailwind as primary; use inline styles only for dynamic 3D transforms and Three.js
7. The RAG chatbot calls the Anthropic API — no API key needed (handled by artifact environment)

### Artifact API Call Template

```jsx
const sendToAI = async (userMessage, relevantContext, conversationHistory) => {
  const systemPrompt = `You are a portfolio assistant for [Developer Name]. 
Answer questions about their work, skills, and background using ONLY the context provided.
Be conversational, specific, and concise (2-4 sentences max per response).
If the context doesn't cover the question, say so honestly.

PORTFOLIO CONTEXT:
${relevantContext}`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt,
      messages: [
        ...conversationHistory,
        { role: 'user', content: userMessage }
      ],
    }),
  });
  
  const data = await response.json();
  return data.content[0].text;
};
```

---

## Phase 8: Quality Bar

The output must pass ALL of these before delivery:

- [ ] Hero has a **live Three.js scene** — something 3D is rendering and animating
- [ ] Project cards **tilt in 3D** on mouse move — the perspective effect is visible
- [ ] Glass morphism is **consistent** throughout — not just one element
- [ ] Chatbot **calls the Anthropic API** and gives accurate, contextual answers
- [ ] Chatbot has a **knowledge base** with 10+ chunks covering all major portfolio topics
- [ ] Dark mode looks **intentional** — deep blacks, accent glows, depth shadows
- [ ] Every section has a **scroll-triggered entrance** animation
- [ ] Mobile is **usable** — 3D effects degrade gracefully (reduce complexity on small screens)
- [ ] No Lorem Ipsum — use realistic placeholder content
- [ ] Gradient text, noise overlay, and blur effects are **visible and intentional**
- [ ] The overall impression is: **"This dev knows what they're doing"**

---

## Reference Files

- `references/mock-data.md` — Full data schemas + realistic example content
- `references/rag-chatbot.md` — RAG implementation: knowledge base schema, retrieval, API integration
- `references/3d-patterns.md` — Three.js scenes, CSS 3D patterns, glass morphism recipes
- `references/animation-patterns.md` — Reusable Framer Motion patterns
