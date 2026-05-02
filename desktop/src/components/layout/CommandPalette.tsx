import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CommandItem {
  label: string;
  path: string;
  keywords: string;
}

const COMMANDS: CommandItem[] = [
  { label: 'Dashboard', path: '/dashboard', keywords: 'acasa home' },
  { label: 'Inspecții', path: '/inspections', keywords: 'inspectii lista' },
  { label: 'Inspecție nouă', path: '/inspections/create', keywords: 'creaza inspectie noua' },
  { label: 'Șabloane', path: '/templates', keywords: 'sabloane template' },
  { label: 'Instructaje', path: '/trainings', keywords: 'instruiri instructaje' },
  { label: 'Instructaj nou', path: '/trainings/create', keywords: 'creaza instructaj nou' },
  { label: 'Probleme', path: '/issues', keywords: 'probleme rapoarte' },
  { label: 'Problemă nouă', path: '/issues/create', keywords: 'raporteaza problema noua' },
  { label: 'Tablou Kanban', path: '/issues/board', keywords: 'kanban board' },
  { label: 'Angajați', path: '/employees', keywords: 'angajati personal' },
  { label: 'Angajat nou', path: '/employees/create', keywords: 'adauga angajat nou' },
  { label: 'Notificări', path: '/notifications', keywords: 'notificari' },
  { label: 'Profil', path: '/profile', keywords: 'profil cont' },
  { label: 'Schimbă parola', path: '/profile/change-password', keywords: 'schimba parola' },
  { label: 'Setări', path: '/settings/app', keywords: 'setari configurare' },
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(0);

  const filtered = search
    ? COMMANDS.filter(
        (c) =>
          c.label.toLowerCase().includes(search.toLowerCase()) ||
          c.keywords.includes(search.toLowerCase()),
      )
    : COMMANDS;

  useEffect(() => {
    if (open) {
      setSearch('');
      setSelected(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => { setSelected(0); }, [search]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    } else if (e.key === 'Enter' && filtered[selected]) {
      navigate(filtered[selected].path);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100/80 dark:border-gray-800/80" role="combobox" aria-expanded="true" aria-haspopup="listbox">
              <Search size={18} className="text-gray-400" aria-hidden="true" />
              <input
                ref={inputRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Caută pagini..."
                className="flex-1 text-sm outline-none placeholder:text-gray-400 bg-transparent"
                aria-label="Căutare rapidă"
                aria-autocomplete="list"
                role="searchbox"
              />
              <kbd className="text-[10px] font-mono bg-gray-100 px-1.5 py-0.5 rounded text-gray-400">ESC</kbd>
            </div>
            <div className="max-h-64 overflow-y-auto py-1" role="listbox" aria-label="Rezultate căutare">
              {filtered.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">Niciun rezultat</p>
              ) : (
                filtered.map((cmd, i) => (
                  <motion.button
                    key={cmd.path}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02, duration: 0.15 }}
                    onClick={() => { navigate(cmd.path); onClose(); }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-all duration-100 ${
                      i === selected
                        ? 'bg-primary text-white border-l-2 border-primary-300'
                        : 'text-gray-700 hover:bg-gray-50 border-l-2 border-transparent'
                    }`}
                  >
                    {cmd.label}
                  </motion.button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
