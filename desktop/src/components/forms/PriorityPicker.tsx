import { cn } from '@/lib/utils';
import type { IssuePriority } from '@ssm/shared';

const PRIORITY_OPTIONS: { value: IssuePriority; label: string; color: string; bg: string }[] = [
  { value: 'URGENT', label: 'Urgent', color: 'text-danger-600', bg: 'bg-danger-50 border-danger-200' },
  { value: 'HIGH', label: 'Ridicată', color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200' },
  { value: 'NORMAL', label: 'Normală', color: 'text-primary-600', bg: 'bg-primary-50 border-primary-200' },
  { value: 'LOW', label: 'Scăzută', color: 'text-gray-600', bg: 'bg-gray-50 border-gray-200' },
];

interface PriorityPickerProps {
  value: IssuePriority;
  onChange: (value: IssuePriority) => void;
  label?: string;
  error?: string;
}

export function PriorityPicker({ value, onChange, label = 'Prioritate', error }: PriorityPickerProps) {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>}
      <div className="grid grid-cols-4 gap-2">
        {PRIORITY_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'px-3 py-2 rounded-xl border text-sm font-medium transition-all duration-200',
              value === opt.value
                ? `${opt.bg} ${opt.color} ring-2 ring-offset-1 ring-current`
                : 'border-gray-200 text-gray-500 hover:border-gray-300 bg-white',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}
