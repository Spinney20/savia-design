import { forwardRef, useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  addDays, addMonths, subMonths, isSameMonth, isSameDay, isToday,
  format, getYear, setYear, setMonth, getMonth,
} from 'date-fns';
import { ro } from 'date-fns/locale';

interface DateInputProps {
  label?: string;
  error?: string;
  value?: string; // ISO format: YYYY-MM-DD
  onChange?: (isoDate: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  min?: string;
  max?: string;
}

const MONTHS_RO = [
  'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
  'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie',
];

const DAYS_RO = ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du'];

/** Convert ISO (YYYY-MM-DD) to Romanian display (DD.MM.YYYY) */
function isoToDisplay(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}.${m}.${y}`;
}

/** Convert Romanian display (DD.MM.YYYY) to ISO (YYYY-MM-DD) */
function displayToIso(display: string): string {
  if (!display) return '';
  const cleaned = display.replace(/\//g, '.');
  const [d, m, y] = cleaned.split('.');
  if (!d || !m || !y || y.length !== 4) return '';
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

/** Auto-format as user types: add dots after DD and MM */
function autoFormat(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4, 8)}`;
}

function parseIsoToDate(iso: string): Date | null {
  if (!iso) return null;
  const d = new Date(iso + 'T00:00:00');
  return isNaN(d.getTime()) ? null : d;
}

function dateToIso(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
  ({ label, error, value, onChange, placeholder = 'ZZ.LL.AAAA', className, disabled, ...props }, ref) => {
    const [display, setDisplay] = useState(() => isoToDisplay(value ?? ''));
    const [open, setOpen] = useState(false);
    const [viewDate, setViewDate] = useState(() => {
      const d = parseIsoToDate(value ?? '');
      return d ?? new Date();
    });
    const [showYearSelect, setShowYearSelect] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Sync from parent value changes
    useEffect(() => {
      const newDisplay = isoToDisplay(value ?? '');
      if (newDisplay !== display && value !== displayToIso(display)) {
        setDisplay(newDisplay);
      }
      const d = parseIsoToDate(value ?? '');
      if (d) setViewDate(d);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    // Close on click outside
    useEffect(() => {
      if (!open) return;
      const handleClick = (e: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
          setOpen(false);
          setShowYearSelect(false);
        }
      };
      document.addEventListener('mousedown', handleClick);
      return () => document.removeEventListener('mousedown', handleClick);
    }, [open]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const formatted = autoFormat(e.target.value);
      setDisplay(formatted);
      if (formatted.length === 10) {
        const iso = displayToIso(formatted);
        if (iso && iso.length === 10) {
          onChange?.(iso);
          const d = parseIsoToDate(iso);
          if (d) setViewDate(d);
        }
      } else if (formatted === '') {
        onChange?.('');
      }
    };

    const handleBlur = () => {
      if (display.length === 10) {
        const iso = displayToIso(display);
        if (iso) onChange?.(iso);
      } else if (display === '') {
        onChange?.('');
      }
    };

    const selectDate = useCallback((d: Date) => {
      const iso = dateToIso(d);
      onChange?.(iso);
      setDisplay(isoToDisplay(iso));
      setViewDate(d);
      setOpen(false);
      setShowYearSelect(false);
    }, [onChange]);

    const selectToday = useCallback(() => {
      selectDate(new Date());
    }, [selectDate]);

    const clearDate = useCallback(() => {
      onChange?.('');
      setDisplay('');
      setOpen(false);
    }, [onChange]);

    // Build calendar grid
    const monthStart = startOfMonth(viewDate);
    const monthEnd = endOfMonth(viewDate);
    const calStart = startOfWeek(monthStart, { locale: ro });
    const calEnd = endOfWeek(monthEnd, { locale: ro });
    const days: Date[] = [];
    let cursor = calStart;
    while (cursor <= calEnd) {
      days.push(cursor);
      cursor = addDays(cursor, 1);
    }

    const selectedDate = parseIsoToDate(value ?? '');

    // Year range for selector
    const currentYear = getYear(viewDate);
    const years: number[] = [];
    for (let y = currentYear - 10; y <= currentYear + 10; y++) years.push(y);

    return (
      <div className="w-full field-group" ref={containerRef}>
        {label && (
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 transition-colors duration-200 field-label">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={(node) => {
              (inputRef as React.MutableRefObject<HTMLInputElement | null>).current = node;
              if (typeof ref === 'function') ref(node);
              else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
            }}
            value={display}
            onChange={handleInputChange}
            onBlur={handleBlur}
            onFocus={() => !disabled && setOpen(true)}
            placeholder={placeholder}
            maxLength={10}
            inputMode="numeric"
            disabled={disabled}
            className={cn(
              'w-full rounded-xl border bg-white px-4 py-2.5 pr-10 text-sm text-gray-900 placeholder:text-gray-400',
              'dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500',
              'transition-all duration-200 ease-out outline-none',
              'focus:border-primary focus:ring-2 focus:ring-primary-100 focus:shadow-[0_0_0_3px_rgba(16,77,120,0.08)]',
              'dark:focus:ring-primary-900',
              error ? 'border-danger ring-2 ring-danger-100 dark:ring-danger-900' : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
              disabled && 'opacity-50 cursor-not-allowed',
              className,
            )}
            {...props}
          />
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            onClick={() => { setOpen(!open); setShowYearSelect(false); }}
            className="absolute right-0 top-0 h-full w-10 flex items-center justify-center text-gray-400 hover:text-primary transition-colors"
          >
            <Calendar size={16} />
          </button>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="absolute z-50 top-full left-0 mt-1.5 w-[300px] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden"
              >
                {/* Header — month/year navigation */}
                <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
                  <button
                    type="button"
                    onClick={() => setViewDate(subMonths(viewDate, 1))}
                    className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowYearSelect(!showYearSelect)}
                    className="text-sm font-semibold text-gray-800 dark:text-gray-200 hover:text-primary dark:hover:text-primary-400 transition-colors px-2 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    {MONTHS_RO[getMonth(viewDate)]} {currentYear}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewDate(addMonths(viewDate, 1))}
                    className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {showYearSelect ? (
                    <motion.div
                      key="year-select"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="p-2 max-h-[240px] overflow-y-auto grid grid-cols-4 gap-1"
                    >
                      {years.map((y) => (
                        <button
                          key={y}
                          type="button"
                          onClick={() => {
                            setViewDate(setYear(viewDate, y));
                            setShowYearSelect(false);
                          }}
                          className={cn(
                            'px-2 py-1.5 text-sm rounded-lg transition-colors',
                            y === currentYear
                              ? 'bg-primary text-white font-semibold'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800',
                          )}
                        >
                          {y}
                        </button>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="calendar"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="p-2"
                    >
                      {/* Day headers */}
                      <div className="grid grid-cols-7 mb-1">
                        {DAYS_RO.map((d) => (
                          <div key={d} className="text-center text-[11px] font-semibold text-gray-400 dark:text-gray-500 py-1">
                            {d}
                          </div>
                        ))}
                      </div>

                      {/* Day grid */}
                      <div className="grid grid-cols-7 gap-0.5">
                        {days.map((day, i) => {
                          const inMonth = isSameMonth(day, viewDate);
                          const selected = selectedDate && isSameDay(day, selectedDate);
                          const today = isToday(day);

                          return (
                            <button
                              key={i}
                              type="button"
                              onClick={() => selectDate(day)}
                              className={cn(
                                'relative h-9 w-full rounded-lg text-sm transition-all duration-150',
                                !inMonth && 'text-gray-300 dark:text-gray-600',
                                inMonth && !selected && 'text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary dark:hover:text-primary-300',
                                selected && 'bg-primary text-white font-semibold shadow-sm',
                                today && !selected && 'font-bold',
                              )}
                            >
                              {format(day, 'd')}
                              {today && !selected && (
                                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Footer — Today + Clear */}
                <div className="flex items-center justify-between px-3 py-2 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
                  <button
                    type="button"
                    onClick={selectToday}
                    className="text-xs font-medium text-primary hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                  >
                    Astăzi
                  </button>
                  <button
                    type="button"
                    onClick={clearDate}
                    className="text-xs font-medium text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    Șterge
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {error && <p className="mt-1.5 text-xs text-danger font-medium" role="alert">{error}</p>}
      </div>
    );
  },
);
DateInput.displayName = 'DateInput';
