import { Search, Moon, Sun } from 'lucide-react';
import { NotificationPopover } from './NotificationPopover';
import { UserMenu } from './UserMenu';
import { useThemeStore } from '@/stores';

interface HeaderProps {
  onSearchClick: () => void;
}

export function Header({ onSearchClick }: HeaderProps) {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <header className="flex items-center justify-between h-14 px-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onSearchClick}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200/60 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/50 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-white dark:hover:bg-gray-800 transition-all duration-150 cursor-pointer group"
          aria-label="Căutare rapidă (Ctrl+K)"
        >
          <Search size={14} className="text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300" />
          <span className="text-xs text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300">Căutare rapidă</span>
          <kbd className="text-[10px] font-mono bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded text-gray-400">
            ⌘K
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
          aria-label={theme === 'light' ? 'Activează modul întunecat' : 'Activează modul luminos'}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
        <NotificationPopover />
        <UserMenu />
      </div>
    </header>
  );
}
