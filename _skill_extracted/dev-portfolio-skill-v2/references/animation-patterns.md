# Reusable Animation Patterns — Framer Motion

Copy these patterns directly into portfolio components.

---

## Scroll-Triggered Section Reveal

```jsx
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const FadeInSection = ({ children, delay = 0, direction = 'up' }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  
  const variants = {
    hidden: {
      opacity: 0,
      y: direction === 'up' ? 40 : direction === 'down' ? -40 : 0,
      x: direction === 'left' ? 40 : direction === 'right' ? -40 : 0,
    },
    visible: { opacity: 1, y: 0, x: 0 },
  };

  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};
```

---

## Staggered Children (Hero Text, Skill Lists)

```jsx
const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.2 },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

// Usage
<motion.ul variants={staggerContainer} initial="hidden" animate="visible">
  {items.map(item => (
    <motion.li key={item.id} variants={staggerItem}>{item.name}</motion.li>
  ))}
</motion.ul>
```

---

## Modal (AnimatePresence)

```jsx
import { AnimatePresence, motion } from 'framer-motion';

<AnimatePresence>
  {isOpen && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={e => e.stopPropagation()}
        className="bg-[--bg-secondary] rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[85vh] overflow-y-auto"
      >
        {children}
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>
```

---

## Animated Gradient Background (Hero)

```jsx
// CSS keyframe approach (no JS overhead)
const gradientCSS = `
  @keyframes gradient-shift {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
  .hero-gradient {
    background: linear-gradient(-45deg, #0a0a0f, #1a0a2e, #0a1628, #0a2218);
    background-size: 400% 400%;
    animation: gradient-shift 15s ease infinite;
  }
`;

// Floating orbs (decorative)
const FloatingOrb = ({ size, color, x, y, duration = 8 }) => (
  <motion.div
    className="absolute rounded-full blur-3xl opacity-20 pointer-events-none"
    style={{ width: size, height: size, background: color, left: x, top: y }}
    animate={{ y: [0, -30, 0], x: [0, 15, 0] }}
    transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
  />
);
```

---

## Scroll Progress Bar

```jsx
import { motion, useScroll, useSpring } from 'framer-motion';

const ScrollProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <motion.div
      style={{ scaleX, transformOrigin: '0%' }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-[var(--accent)] z-[100]"
    />
  );
};
```

---

## Toast Notification

```jsx
const [toasts, setToasts] = useState([]);

const addToast = (message, type = 'success') => {
  const id = Date.now();
  setToasts(prev => [...prev, { id, message, type }]);
  setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
};

// Toast container (fixed position)
<div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-2">
  <AnimatePresence>
    {toasts.map(toast => (
      <motion.div
        key={toast.id}
        initial={{ opacity: 0, x: 100, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 100 }}
        className="px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-white/10 
                   text-sm shadow-xl backdrop-blur-sm flex items-center gap-2"
      >
        <span>{toast.type === 'success' ? '✓' : '!'}</span>
        {toast.message}
      </motion.div>
    ))}
  </AnimatePresence>
</div>
```

---

## Animated Skill Bar

```jsx
const SkillBar = ({ name, level, delay = 0 }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <div ref={ref} className="space-y-1">
      <div className="flex justify-between text-sm">
        <span>{name}</span>
        <span className="text-[var(--text-secondary)]">{level}%</span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)] rounded-full"
          initial={{ width: 0 }}
          animate={{ width: isInView ? `${level}%` : 0 }}
          transition={{ duration: 1.2, delay, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
};
```

---

## Custom Cursor

```jsx
const CustomCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const move = e => setPosition({ x: e.clientX, y: e.clientY });
    const over = e => setIsHovering(!!e.target.closest('a, button, [data-cursor]'));
    
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseover', over);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseover', over); };
  }, []);

  return (
    <>
      {/* Dot */}
      <motion.div
        className="fixed top-0 left-0 w-2 h-2 bg-[var(--accent)] rounded-full pointer-events-none z-[999]"
        animate={{ x: position.x - 4, y: position.y - 4 }}
        transition={{ type: 'spring', damping: 50, stiffness: 800 }}
      />
      {/* Ring */}
      <motion.div
        className="fixed top-0 left-0 rounded-full border border-[var(--accent)] pointer-events-none z-[998]"
        animate={{
          x: position.x - (isHovering ? 24 : 16),
          y: position.y - (isHovering ? 24 : 16),
          width: isHovering ? 48 : 32,
          height: isHovering ? 48 : 32,
          opacity: isHovering ? 0.5 : 0.3,
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      />
    </>
  );
};
```

---

## Skeleton Loader

```jsx
const Skeleton = ({ className = '' }) => (
  <div className={`relative overflow-hidden bg-white/5 rounded-lg ${className}`}>
    <motion.div
      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
      animate={{ x: ['-100%', '100%'] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
    />
  </div>
);

// Usage
const ProjectCardSkeleton = () => (
  <div className="p-6 rounded-2xl border border-white/10 space-y-4">
    <Skeleton className="h-48 w-full" />
    <Skeleton className="h-5 w-3/4" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-2/3" />
  </div>
);
```
