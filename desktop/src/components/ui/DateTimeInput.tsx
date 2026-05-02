import { forwardRef, useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  addDays, addMonths, subMonths, isSameMonth, isSameDay, isToday,
  format, getYear, setYear, getMonth,
} from 'date-fns';
import { ro } from 'date-fns/locale';

interface DateTimeInputProps {
  label?: string;
  error?: string;
  value?: string; // ISO string (2024-03-21T14:30:00.000Z) or datetime-local (2024-03-21T14:30)
  onChange?: (isoString: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

const MONTHS_RO = [
  'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
  'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie',
];

const DAYS_RO = ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du'];

function parseValue(val: string): { date: Date | null; hours: string; minutes: string } {
  if (!val) return { date: null, hours: '09', minutes: '00' };
  const d = new Date(val);
  if (isNaN(d.getTime())) return { date: null, hours: '09', minutes: '00' };
  return {
    date: d,
    hours: String(d.getHours()).padStart(2, '0'),
    minutes: String(d.getMinutes()).padStart(2, '0'),
  };
}

function formatDisplay(val: string): string {
  if (!val) return '';
  const d = new Date(val);
  if (isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year}  ${hours}:${minutes}`;
}

function buildIso(date: Date, hours: string, minutes: string): string {
  const d = new Date(date);
  d.setHours(parseInt(hours) || 0, parseInt(minutes) || 0, 0, 0);
  return d.toISOString();
}

function dateToIso(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const DateTimeInput = forwardRef<HTMLInputElement, DateTimeInputProps>(
  ({ label, error, value, onChange, placeholder = 'ZZ.LL.AAAA  HH:MM', className, disabled }, ref) => {
    const parsed = parseValue(value ?? '');
    const [open, setOpen] = useState(false);
    const [viewDate, setViewDate] = useState(() => parsed.date ?? new Date());
    const [hours, setHours] = useState(parsed.hours);
    const [minutes, setMinutes] = useState(parsed.minutes);
    const [showYearSelect, setShowYearSelect] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const p = parseValue(value ?? '');
      if (p.date) {
        setViewDate(p.date);
        setHours(p.hours);
        setMinutes(p.minutes);
      }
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

    const selectDate = useCallback((d: Date) => {
      const iso = buildIso(d, hours, minutes);
      onChange?.(iso);
      setViewDate(d);
      setShowYearSelect(false);
    }, [onChange, hours, minutes]);

    const updateTime = useCallback((h: string, m: string) => {
      setHours(h);
      setMinutes(m);
      const baseDate = parsed.date ?? new Date();
      const iso = buildIso(baseDate, h, m);
      onChange?.(iso);
    }, [onChange, parsed.date]);

    const selectNow = useCallback(() => {
      const now = new Date();
      onChange?.(now.toISOString());
      setViewDate(now);
      setHours(String(now.getHours()).padStart(2, '0'));
      setMinutes(String(now.getMinutes()).padStart(2, '0'));
      setOpen(false);
    }, [onChange]);

    const clearDate = useCallback(() => {
      onChange?.('');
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

    const currentYear = getYear(viewDate);
    const years: number[] = [];
    for (let y = currentYear - 10; y <= currentYear + 10; y++) years.push(y);

    const displayValue = formatDisplay(value ?? '');

    return (
      <div className="w-full field-group" ref={containerRef}>
        {label && (
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 transition-colors duration-200 field-label">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            value={displayValue}
            readOnly
            onClick={() => !disabled && setOpen(true)}
            placeholder={placeholder}
            disabled={disabled}
            className={cn(
              'w-full rounded-xl border bg-white px-4 py-2.5 pr-10 text-sm text-gray-900 placeholder:text-gray-400 cursor-pointer',
              'dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500',
              'transition-all duration-200 ease-out outline-none',
              'focus:border-primary focus:ring-2 focus:ring-primary-100 focus:shadow-[0_0_0_3px_rgba(16,77,120,0.08)]',
              'dark:focus:ring-primary-900',
              error ? 'border-danger ring-2 ring-danger-100 dark:ring-danger-900' : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
              disabled && 'opacity-50 cursor-not-allowed',
              className,
            )}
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
                      <div className="grid grid-cols-7 mb-1">
                        {DAYS_RO.map((d) => (
                          <div key={d} className="text-center text-[11px] font-semibold text-gray-400 dark:text-gray-500 py-1">
                            {d}
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-0.5">
                        {days.map((day, i) => {
                          const inMonth = isSameMonth(day, viewDate);
                          const selected = parsed.date && isSameDay(day, parsed.date);
                          const todayFlag = isToday(day);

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
                                todayFlag && !selected && 'font-bold',
                              )}
                            >
                              {format(day, 'd')}
                              {todayFlag && !selected && (
                                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Time picker */}
                <div className="flex items-center gap-2 px-3 py-2.5 border-t border-gray-100 dark:border-gray-800">
                  <Clock size={14} className="text-gray-400" />
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Ora:</span>
                  <input
                    type="text"
                    value={hours}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '').slice(0, 2);
                      const clamped = Math.min(parseInt(v) || 0, 23);
                      const h = v.length > 0 ? String(clamped).padStart(v.length > 1 ? 2 : 1, '0') : '';
                      setHours(v);
                    }}
                    onBlur={() => {
                      const h = String(Math.min(parseInt(hours) || 0, 23)).padStart(2, '0');
                      updateTime(h, minutes);
                    }}
                    maxLength={2}
                    className="w-10 text-center text-sm font-mono font-semibold rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 py-1 text-gray-800 dark:text-gray-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary-100"
                  />
                  <span className="text-sm font-bold text-gray-400">:</span>
                  <input
                    type="text"
                    value={minutes}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '').slice(0, 2);
                      setMinutes(v);
                    }}
                    onBlur={() => {
                      const m = String(Math.min(parseInt(minutes) || 0, 59)).padStart(2, '0');
                      updateTime(hours, m);
                    }}
                    maxLength={2}
                    className="w-10 text-center text-sm font-mono font-semibold rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 py-1 text-gray-800 dark:text-gray-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary-100"
                  />
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-3 py-2 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
                  <button
                    type="button"
                    onClick={selectNow}
                    className="text-xs font-medium text-primary hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                  >
                    Acum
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
DateTimeInput.displayName = 'DateTimeInput';
