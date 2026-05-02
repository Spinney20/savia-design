import { cn } from '@/lib/utils';
import { motion, useSpring, useMotionValue, useInView } from 'framer-motion';
import { useEffect, useRef, useMemo } from 'react';
import { staggerItem, AnimatedNumber } from '@/lib/animations';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface ComplianceScoreCardProps {
  score: number;
  trend: number;
  className?: string;
}

const RADIUS = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function AnimatedRing({ score, color }: { score: number; color: string }) {
  const ref = useRef<SVGCircleElement>(null);
  const containerRef = useRef<SVGSVGElement>(null);
  const isInView = useInView(containerRef, { once: true });
  const motionValue = useRef(useMotionValue(CIRCUMFERENCE)).current;
  const springConfig = useMemo(() => ({ stiffness: 40, damping: 15 }), []);
  const springValue = useSpring(motionValue, springConfig);

  const clampedScore = Math.max(0, Math.min(100, score));

  useEffect(() => {
    if (isInView) {
      const offset = CIRCUMFERENCE - (clampedScore / 100) * CIRCUMFERENCE;
      motionValue.set(offset);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- motionValue is stable via useRef
  }, [isInView, clampedScore]);

  useEffect(() => {
    const unsubscribe = springValue.on('change', (latest) => {
      if (ref.current) {
        ref.current.style.strokeDashoffset = String(latest);
      }
    });
    return unsubscribe;
  }, [springValue]);

  return (
    <svg ref={containerRef} width="80" height="80" viewBox="0 0 80 80" className="shrink-0 -rotate-90">
      <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="6" />
      <circle
        ref={ref}
        cx="40"
        cy="40"
        r="34"
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE}
      />
    </svg>
  );
}

export function ComplianceScoreCard({ score, trend, className }: ComplianceScoreCardProps) {
  const safeScore = Number.isFinite(score) ? Math.max(0, Math.min(100, score)) : 0;
  const gradient =
    safeScore >= 80 ? 'gradient-emerald' : safeScore >= 50 ? 'gradient-amber' : 'gradient-red';

  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={cn(
        'relative overflow-hidden rounded-2xl p-5 text-white shadow-elevated',
        gradient,
        className,
      )}
    >
      <div className="relative z-10 flex items-center gap-4">
        <div className="relative">
          <AnimatedRing score={safeScore} color="#ffffff" />
          <div className="absolute inset-0 flex items-center justify-center rotate-90">
            <span className="text-lg font-bold">
              <AnimatedNumber value={Math.round(safeScore)} formatFn={(n) => `${n}%`} />
            </span>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white/70">Scor conformitate</p>
          {trend !== 0 && (
            <div className="flex items-center gap-1 mt-1">
              {trend > 0 ? <TrendingUp size={14} className="text-white/80" /> : <TrendingDown size={14} className="text-white/70" />}
              <span className="text-xs font-medium text-white/80">
                {trend > 0 ? '+' : ''}{trend.toFixed(1)}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Subtle shine */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
    </motion.div>
  );
}
