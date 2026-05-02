import { forwardRef, useState, useEffect, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: LucideIcon;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, icon: Icon, className, ...props }, ref) => {
    const [shaking, setShaking] = useState(false);

    useEffect(() => {
      if (error) {
        setShaking(true);
        const timer = setTimeout(() => setShaking(false), 400);
        return () => clearTimeout(timer);
      }
    }, [error]);

    return (
      <div className="w-full field-group">
        {label && (
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 transition-colors duration-200 field-label">
            {label}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <Icon
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-200 pointer-events-none"
            />
          )}
          <input
            ref={ref}
            className={cn(
              'w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400',
              'dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500',
              'transition-all duration-200 ease-out outline-none',
              'focus:border-primary focus:ring-2 focus:ring-primary-100 focus:shadow-[0_0_0_3px_rgba(16,77,120,0.08)]',
              'dark:focus:ring-primary-900 dark:focus:shadow-[0_0_0_3px_rgba(16,77,120,0.2)]',
              'disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed dark:disabled:bg-gray-800 dark:disabled:text-gray-500',
              error
                ? 'border-danger ring-2 ring-danger-100 dark:ring-danger-900'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
              shaking && 'animate-shake',
              Icon && 'pl-10',
              className,
            )}
            aria-invalid={error ? 'true' : undefined}
            {...props}
          />
        </div>
        {error && <p className="mt-1.5 text-xs text-danger font-medium" role="alert">{error}</p>}
        {!error && hint && <p className="mt-1.5 text-xs text-gray-400">{hint}</p>}
      </div>
    );
  },
);
Input.displayName = 'Input';
