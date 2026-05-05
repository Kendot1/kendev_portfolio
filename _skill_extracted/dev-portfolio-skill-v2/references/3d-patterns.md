# 3D Design Patterns — Three.js, CSS 3D, Glass Morphism

Ultra-modern portfolio 3D recipe book. Copy and adapt these patterns.

---

## Three.js Scenes

### A) Rotating Wireframe Icosahedron (Hero — Futuristic)

```jsx
const ThreeHeroIcosahedron = () => {
  const mountRef = useRef(null);
  
  useEffect(() => {
    if (!mountRef.current) return;
    const w = mountRef.current.offsetWidth;
    const h = mountRef.current.offsetHeight;
    
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);
    
    // Main mesh
    const geo = new THREE.IcosahedronGeometry(1.8, 1);
    const mat = new THREE.MeshBasicMaterial({ color: 0x7c5cfc, wireframe: true, transparent: true, opacity: 0.25 });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    
    // Inner mesh (smaller, different speed)
    const innerGeo = new THREE.IcosahedronGeometry(1.0, 0);
    const innerMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.15 });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerMesh);
    
    camera.position.z = 4.5;
    
    // Mouse parallax
    let mouseX = 0, mouseY = 0;
    const onMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.5;
    };
    window.addEventListener('mousemove', onMouseMove);
    
    let animId;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      mesh.rotation.x = t * 0.15 + mouseY * 0.5;
      mesh.rotation.y = t * 0.2 + mouseX * 0.5;
      innerMesh.rotation.x = -t * 0.25;
      innerMesh.rotation.y = -t * 0.18;
      renderer.render(scene, camera);
    };
    animate();
    
    const onResize = () => {
      const w2 = mountRef.current?.offsetWidth ?? window.innerWidth;
      const h2 = mountRef.current?.offsetHeight ?? window.innerHeight;
      camera.aspect = w2 / h2;
      camera.updateProjectionMatrix();
      renderer.setSize(w2, h2);
    };
    window.addEventListener('resize', onResize);
    
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      mountRef.current?.removeChild(renderer.domElement);
      renderer.dispose();
      geo.dispose(); mat.dispose();
      innerGeo.dispose(); innerMat.dispose();
    };
  }, []);
  
  return <div ref={mountRef} className="absolute inset-0" style={{ pointerEvents: 'none' }} />;
};
```

### B) Particle Field (Hero — Ethereal)

```jsx
const ThreeParticles = () => {
  const mountRef = useRef(null);
  
  useEffect(() => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0, 0);
    mountRef.current.appendChild(renderer.domElement);
    
    // Create particle system
    const COUNT = 800;
    const positions = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 10;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0x7c5cfc, size: 0.02, transparent: true, opacity: 0.6 });
    const particles = new THREE.Points(geo, mat);
    scene.add(particles);
    camera.position.z = 3;
    
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      particles.rotation.y += 0.001;
      particles.rotation.x += 0.0005;
      renderer.render(scene, camera);
    };
    animate();
    
    return () => {
      cancelAnimationFrame(animId);
      mountRef.current?.removeChild(renderer.domElement);
      renderer.dispose(); geo.dispose(); mat.dispose();
    };
  }, []);
  
  return <div ref={mountRef} className="absolute inset-0" style={{ pointerEvents: 'none' }} />;
};
```

### C) Floating Torus Knot (About / Section accent)

```jsx
const ThreeTorusKnot = ({ color = '#7c5cfc', size = 200 }) => {
  const mountRef = useRef(null);
  
  useEffect(() => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(size, size);
    renderer.setClearColor(0, 0);
    mountRef.current.appendChild(renderer.domElement);
    
    const geo = new THREE.TorusKnotGeometry(0.7, 0.25, 100, 16);
    const mat = new THREE.MeshBasicMaterial({ color: parseInt(color.replace('#', '0x')), wireframe: true, transparent: true, opacity: 0.4 });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    camera.position.z = 3;
    
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      mesh.rotation.x += 0.008;
      mesh.rotation.y += 0.012;
      renderer.render(scene, camera);
    };
    animate();
    
    return () => { cancelAnimationFrame(animId); mountRef.current?.removeChild(renderer.domElement); renderer.dispose(); };
  }, []);
  
  return <div ref={mountRef} style={{ width: size, height: size }} />;
};
```

---

## CSS 3D Patterns

### Mouse-Tilt Card (Project Cards)

```jsx
const useTilt = (intensity = 15) => {
  const ref = useRef(null);
  
  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * intensity;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -intensity;
    el.style.transform = `perspective(1000px) rotateY(${x}deg) rotateX(${y}deg) translateZ(10px)`;
  };
  
  const handleMouseLeave = () => {
    if (ref.current) ref.current.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0)';
  };
  
  return { ref, onMouseMove: handleMouseMove, onMouseLeave: handleMouseLeave };
};

// Usage
const ProjectCard = ({ project }) => {
  const tilt = useTilt(12);
  return (
    <div {...tilt} style={{ transition: 'transform 0.15s ease', transformStyle: 'preserve-3d' }}
      className="rounded-2xl glass p-6 cursor-pointer">
      {/* Inner element for extra depth */}
      <div style={{ transform: 'translateZ(20px)' }} className="relative z-10">
        <h3>{project.title}</h3>
      </div>
    </div>
  );
};
```

### CSS 3D Floating Orbs (Skills / Decorative)

```css
/* In your style tag */
.orbit-container {
  position: relative;
  width: 200px;
  height: 200px;
  transform-style: preserve-3d;
  animation: slow-rotate 20s linear infinite;
}
@keyframes slow-rotate {
  0% { transform: rotateY(0deg) rotateX(15deg); }
  100% { transform: rotateY(360deg) rotateX(15deg); }
}
.orbit-item {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 48px;
  height: 48px;
  margin: -24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  /* Each item positioned using rotateY + translateZ */
}
/* For 6 items: i=0..5, each rotated 60deg * i */
.orbit-item:nth-child(1) { transform: rotateY(0deg) translateZ(90px); }
.orbit-item:nth-child(2) { transform: rotateY(60deg) translateZ(90px); }
.orbit-item:nth-child(3) { transform: rotateY(120deg) translateZ(90px); }
.orbit-item:nth-child(4) { transform: rotateY(180deg) translateZ(90px); }
.orbit-item:nth-child(5) { transform: rotateY(240deg) translateZ(90px); }
.orbit-item:nth-child(6) { transform: rotateY(300deg) translateZ(90px); }
```

### Perspective Grid (Background Accent)

```css
.perspective-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(124, 92, 252, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(124, 92, 252, 0.1) 1px, transparent 1px);
  background-size: 60px 60px;
  transform: perspective(500px) rotateX(60deg);
  transform-origin: 50% 0%;
  mask-image: linear-gradient(to bottom, transparent 0%, black 30%, black 70%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 30%, black 70%, transparent 100%);
}
```

---

## Glass Morphism Recipes

### Standard Glass Card

```css
.glass-card {
  background: rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  box-shadow: 
    0 4px 24px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}
```

### Navbar Glass

```css
.navbar-glass {
  background: rgba(5, 5, 15, 0.7);
  backdrop-filter: blur(24px) saturate(200%);
  -webkit-backdrop-filter: blur(24px) saturate(200%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}
```

### Glow Border on Hover (Cursor-Follow)

```css
/* Applied to a wrapper div */
.glow-border {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
}
.glow-border::before {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  background: radial-gradient(
    350px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
    var(--glow-color, rgba(124, 92, 252, 0.4)),
    transparent 70%
  );
  opacity: 0;
  transition: opacity 0.4s;
  z-index: 0;
  pointer-events: none;
}
.glow-border:hover::before {
  opacity: 1;
}
```

### Inner Glass Panel (Chatbot, Modals)

```css
.glass-panel {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.06) 0%,
    rgba(255, 255, 255, 0.02) 100%
  );
  backdrop-filter: blur(40px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.05) inset,
    0 20px 60px rgba(0, 0, 0, 0.4);
}
```

---

## Noise Texture Overlay

Add depth and prevent flat/digital look:

```jsx
// SVG noise as a data URI (use in CSS or as an img overlay)
const NoiseOverlay = () => (
  <div
    className="absolute inset-0 pointer-events-none z-10 opacity-[0.03] mix-blend-overlay"
    style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
      backgroundRepeat: 'repeat',
      backgroundSize: '256px 256px',
    }}
  />
);
```

---

## Depth Parallax Layers (Scroll)

```jsx
// Uses Framer Motion's useScroll + useTransform for multi-speed layers
const ParallaxSection = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  
  const slowY = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);    // slow layer
  const fastY = useTransform(scrollYProgress, [0, 1], ['-15%', '15%']);  // fast layer
  const midY  = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);    // mid layer
  
  return (
    <section ref={ref} className="relative overflow-hidden">
      {/* Background — slowest */}
      <motion.div style={{ y: slowY }} className="absolute inset-0 opacity-20">
        {/* bg grid or orbs */}
      </motion.div>
      
      {/* Mid decorative elements */}
      <motion.div style={{ y: midY }} className="absolute right-10 top-20">
        <ThreeTorusKnot size={160} />
      </motion.div>
      
      {/* Foreground content — no transform (normal scroll speed) */}
      <div className="relative z-10">
        {/* section content */}
      </div>
    </section>
  );
};
```

---

## Magnetic Button Effect

```jsx
const MagneticButton = ({ children, className, ...props }) => {
  const btnRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  
  const handleMouseMove = (e) => {
    const rect = btnRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = (e.clientX - centerX) * 0.35;
    const y = (e.clientY - centerY) * 0.35;
    setPosition({ x, y });
  };
  
  const handleMouseLeave = () => setPosition({ x: 0, y: 0 });
  
  return (
    <motion.button
      ref={btnRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
};
```

---

## Animated Gradient Text

```jsx
// Works with Tailwind — use inline style for gradient
const GradientText = ({ children, className = '' }) => (
  <span
    className={`font-bold ${className}`}
    style={{
      background: 'linear-gradient(135deg, #fff 0%, var(--accent) 40%, var(--accent-secondary) 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
    }}
  >
    {children}
  </span>
);

// Animated version (gradient shifts on hover)
const AnimatedGradientText = ({ children }) => {
  return (
    <span
      style={{
        background: 'linear-gradient(270deg, var(--accent), var(--accent-secondary), var(--accent))',
        backgroundSize: '200% 200%',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        animation: 'gradient-flow 4s ease infinite',
      }}
    >
      {children}
    </span>
  );
};
// @keyframes gradient-flow { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
```
