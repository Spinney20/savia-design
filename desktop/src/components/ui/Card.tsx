import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  padded?: boolean;
  variant?: 'default' | 'glass' | 'featured';
}

const variantClasses = {
  default: 'bg-white border border-gray-100 shadow-card dark:bg-gray-900 dark:border-gray-800',
  glass: 'bg-white/80 backdrop-blur-xl border border-white/20 shadow-glass dark:bg-gray-900/80 dark:border-gray-700/30',
  featured: 'bg-white border border-gray-100 shadow-elevated dark:bg-gray-900 dark:border-gray-800',
};

export function Card({ children, onClick, className, padded = true, variant = 'default' }: CardProps) {
  const padding = padded ? (variant === 'featured' ? 'p-6' : 'p-5') : '';
  const base = cn('rounded-2xl transition-all duration-200 ease-out', variantClasses[variant], padding);

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(base, 'text-left w-full hover:-translate-y-0.5 hover:shadow-elevated hover:border-gray-200 dark:hover:border-gray-700 cursor-pointer', className)}
      >
        {children}
      </button>
    );
  }

  return (
    <div className={cn(base, className)}>
      {children}
    </div>
  );
}
