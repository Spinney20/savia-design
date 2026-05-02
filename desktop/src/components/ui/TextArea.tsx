import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, error, className, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>}
        <textarea
          ref={ref}
          className={cn(
            'w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400',
            'dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500',
            'transition-all duration-200 outline-none resize-y min-h-[80px]',
            'focus:border-primary focus:ring-2 focus:ring-primary-100 focus:shadow-[0_0_0_3px_rgba(16,77,120,0.08)]',
            'dark:focus:ring-primary-900',
            'disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed dark:disabled:bg-gray-800',
            error ? 'border-danger ring-2 ring-danger-100 dark:ring-danger-900' : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
            className,
          )}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-danger" role="alert">{error}</p>}
      </div>
    );
  },
);
TextArea.displayName = 'TextArea';
