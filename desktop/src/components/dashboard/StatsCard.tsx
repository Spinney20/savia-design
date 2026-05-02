import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { staggerItem, AnimatedNumber } from '@/lib/animations';
import type { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  gradient?: string;
  trend?: { value: number; positive: boolean };
  className?: string;
  children?: React.ReactNode;
  href?: string;
}

export function StatsCard({ label, value, icon: Icon, gradient = 'gradient-blue', trend, className, children, href }: StatsCardProps) {
  const isNumeric = typeof value === 'number';
  const navigate = useNavigate();

  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={href ? { scale: 0.98 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      onClick={href ? () => navigate(href) : undefined}
      className={cn(
        'relative overflow-hidden rounded-2xl p-5 text-white shadow-elevated',
        href ? 'cursor-pointer' : 'cursor-default',
        gradient,
        className,
      )}
    >
      {/* Background glow circle behind icon */}
      <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/[0.06] blur-md" />

      {/* Watermark icon */}
      <Icon
        size={72}
        className="absolute right-2 top-1 text-white/[0.1]"
        strokeWidth={1}
      />

      {/* Content */}
      <div className="relative z-10">
        <p className="text-[13px] font-medium text-white/60 mb-0.5 uppercase tracking-wide">{label}</p>
        <p className="text-3xl font-extrabold tracking-tight font-display">
          {isNumeric ? <AnimatedNumber value={value} /> : value}
        </p>
        {children}
        {trend && (
          <div className={cn(
            'inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-xs font-semibold',
            trend.positive ? 'bg-white/20 text-white' : 'bg-black/10 text-white/80',
          )}>
            {trend.positive ? '↑' : '↓'} {trend.positive ? '+' : ''}{trend.value}%
          </div>
        )}
      </div>

      {/* Top-left shine */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.12] via-transparent to-transparent pointer-events-none" />
    </motion.div>
  );
}
