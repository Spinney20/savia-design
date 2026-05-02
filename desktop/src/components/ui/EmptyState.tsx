import { cn } from '@/lib/utils';
import { Inbox, type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({ title, description, icon: Icon = Inbox, actionLabel, onAction, className }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={cn('flex flex-col items-center justify-center py-20 px-8', className)}
    >
      <div className="relative mb-5">
        {/* Subtle gradient glow behind icon */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-50 blur-xl scale-150 opacity-60" />
        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 border border-gray-200/50 flex items-center justify-center shadow-sm">
          <Icon size={28} className="text-gray-400" strokeWidth={1.5} />
        </div>
      </div>
      <h3 className="text-base font-bold text-gray-900 mb-1 font-display">{title}</h3>
      {description && <p className="text-sm text-gray-500 text-center max-w-xs mb-6 leading-relaxed">{description}</p>}
      {actionLabel && onAction && <Button variant="primary" size="md" onClick={onAction}>{actionLabel}</Button>}
    </motion.div>
  );
}
