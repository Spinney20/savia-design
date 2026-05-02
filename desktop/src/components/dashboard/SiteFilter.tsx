import { useId } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/stores';

interface SiteFilterProps {
  value: string | undefined;
  onChange: (siteUuid: string | undefined) => void;
}

export function SiteFilter({ value, onChange }: SiteFilterProps) {
  const user = useAuthStore((s) => s.user);
  const sites = user?.allocatedSites ?? [];

  const instanceId = useId();

  if (sites.length <= 1) return null;

  const allOptions = [
    { uuid: undefined as string | undefined, name: 'Toate' },
    ...sites.map((s) => ({ uuid: s.uuid as string | undefined, name: s.name })),
  ];

  return (
    <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-gray-100/80" role="tablist" aria-label="Filtru punct de lucru">
      {allOptions.map((option) => {
        const isActive = value === option.uuid;
        return (
          <button
            key={option.uuid ?? 'all'}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.uuid)}
            className={cn(
              'relative px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-150 z-10',
              isActive ? 'text-white' : 'text-gray-600 hover:text-gray-900',
            )}
          >
            {isActive && (
              <motion.div
                layoutId={`site-filter-pill-${instanceId}`}
                className="absolute inset-0 rounded-lg bg-gradient-to-r from-primary to-primary-600 shadow-sm"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">{option.name}</span>
          </button>
        );
      })}
    </div>
  );
}
