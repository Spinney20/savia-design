import { useId } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface Tab {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export function Tabs({ tabs, activeTab, onChange, className }: TabsProps) {
  const instanceId = useId();

  return (
    <div className={cn('flex border-b border-gray-200', className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'relative px-4 py-2.5 text-sm font-medium transition-colors duration-200 -mb-px',
            activeTab === tab.id
              ? 'text-primary'
              : 'text-gray-500 hover:text-gray-700',
          )}
        >
          {tab.label}
          {activeTab === tab.id && (
            <motion.div
              layoutId={`tab-indicator-${instanceId}`}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-primary-500 rounded-full"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
        </button>
      ))}
    </div>
  );
}
