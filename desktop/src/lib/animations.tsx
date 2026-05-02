import { useEffect, useRef, useMemo } from 'react';
import { motion, useMotionValue, useSpring, useInView, type Variants } from 'framer-motion';

// ─── Shared easing ─────────────────────────────────────────────
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

// ─── Reusable Motion Variants ──────────────────────────────────

export const fadeIn: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT_EXPO } },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: EASE_OUT_EXPO },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.3, ease: EASE_OUT_EXPO },
  },
};

export const slideFromRight: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease: EASE_OUT_EXPO },
  },
};

export const pageTransition: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: EASE_OUT_EXPO },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2, ease: EASE_OUT_EXPO },
  },
};

// ─── Animated Number Component ─────────────────────────────────

interface AnimatedNumberProps {
  value: number;
  className?: string;
  formatFn?: (n: number) => string;
}

export function AnimatedNumber({ value, className, formatFn }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const formatFnRef = useRef(formatFn);
  formatFnRef.current = formatFn;
  const motionValue = useRef(useMotionValue(0)).current;
  const springConfig = useMemo(() => ({ stiffness: 80, damping: 20 }), []);
  const springValue = useSpring(motionValue, springConfig);
  const isInView = useInView(ref, { once: true });

  // Clamp invalid values
  const safeValue = Number.isFinite(value) ? Math.max(0, value) : 0;

  useEffect(() => {
    if (isInView) {
      motionValue.set(safeValue);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- motionValue is stable via useRef
  }, [isInView, safeValue]);

  useEffect(() => {
    const unsubscribe = springValue.on('change', (latest) => {
      if (ref.current) {
        const rounded = Math.round(latest);
        ref.current.textContent = formatFnRef.current ? formatFnRef.current(rounded) : String(rounded);
      }
    });
    return unsubscribe;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- springValue stable, formatFnRef via ref
  }, [springValue]);

  const initial = formatFn ? formatFn(0) : '0';
  return <span ref={ref} className={className}>{initial}</span>;
}

// ─── Animated Page Wrapper ─────────────────────────────────────

interface AnimatedPageProps {
  children: React.ReactNode;
  className?: string;
}

export function AnimatedPage({ children, className }: AnimatedPageProps) {
  return (
    <motion.div
      variants={pageTransition}
      initial="hidden"
      animate="visible"
      exit="exit"
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Re-export motion for convenience
export { motion, useInView, type Variants };
