import { useEffect, useRef } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/stores';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { UpdateBanner } from './UpdateBanner';
import { CommandPalette } from './CommandPalette';
import { ErrorBoundary } from './ErrorBoundary';
import { Spinner } from '@/components/ui';
import { AnimatedPage } from '@/lib/animations';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';

export default function MainLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const navigate = useNavigate();
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const { commandPaletteOpen, setCommandPaletteOpen } = useKeyboardShortcuts();

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isHydrated, isAuthenticated, navigate]);

  // Scroll to top on page navigation
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [location.pathname]);

  if (!isHydrated) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <Spinner size={32} message="Se încarcă..." />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <UpdateBanner />
        <Header onSearchClick={() => setCommandPaletteOpen(true)} />
        <main ref={mainRef} className="flex-1 overflow-y-auto">
          <ErrorBoundary>
            <AnimatePresence mode="wait">
              <AnimatedPage key={location.pathname} className="min-h-full">
                <Outlet />
              </AnimatedPage>
            </AnimatePresence>
          </ErrorBoundary>
        </main>
      </div>
      <CommandPalette open={commandPaletteOpen} onClose={() => setCommandPaletteOpen(false)} />
    </div>
  );
}
