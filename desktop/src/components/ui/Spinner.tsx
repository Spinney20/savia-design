import { useId } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface SpinnerProps {
  size?: number;
  className?: string;
  message?: string;
}

export function Spinner({ size = 24, className, message }: SpinnerProps) {
  const gradientId = `spinner-${useId().replace(/:/g, '')}`;

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" className="text-gray-200" />
          <path
            d="M12 2a10 10 0 0 1 10 10"
            stroke={`url(#${gradientId})`}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id={gradientId} x1="12" y1="2" x2="22" y2="12">
              <stop stopColor="#104d78" />
              <stop offset="1" stopColor="#2188de" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>
      {message && <p className="text-sm text-gray-500 font-medium">{message}</p>}
    </div>
  );
}
