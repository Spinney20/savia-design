import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
}

export function SearchInput({ value, onChange, placeholder = 'Caută...', debounceMs = 300, className }: SearchInputProps) {
  const [local, setLocal] = useState(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => { setLocal(value); }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (local !== value) onChangeRef.current(local);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [local, debounceMs, value]);

  return (
    <div className={cn('relative', className)}>
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full pl-9 pr-8 py-2 text-sm rounded-xl border border-gray-200 bg-white placeholder:text-gray-400 outline-none hover:border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary-100 focus:shadow-[0_0_0_3px_rgba(16,77,120,0.08)] transition-all duration-200"
      />
      {local && (
        <button type="button" aria-label="Șterge căutarea" onClick={() => { setLocal(''); onChangeRef.current(''); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
          <X size={14} />
        </button>
      )}
    </div>
  );
}
