import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface SidebarNavItemProps {
  href: string;
  label: string;
  icon: LucideIcon;
  collapsed?: boolean;
  badge?: number;
}

export function SidebarNavItem({ href, label, icon: Icon, collapsed, badge }: SidebarNavItemProps) {
  const location = useLocation();
  const isActive = location.pathname === href || location.pathname.startsWith(href + '/');

  return (
    <Link
      to={href}
      aria-current={isActive ? 'page' : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        'relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
        isActive
          ? 'text-white'
          : 'text-gray-400 hover:bg-white/[0.04] hover:text-gray-200',
        collapsed && 'justify-center px-2',
      )}
    >
      {/* Animated active background */}
      {isActive && (
        <motion.div
          layoutId="sidebar-active-bg"
          className="absolute inset-0 rounded-lg bg-white/[0.08]"
          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        />
      )}

      {/* Active left accent */}
      {isActive && (
        <motion.div
          layoutId="sidebar-active-accent"
          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-gradient-to-b from-primary-300 to-primary-500"
          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        />
      )}

      <Icon
        size={20}
        className={cn('shrink-0 relative z-10', isActive && 'text-primary-300')}
      />
      {!collapsed && (
        <>
          <span className="flex-1 truncate relative z-10">{label}</span>
          {badge !== undefined && badge > 0 && (
            <span className="relative z-10 min-w-[20px] h-5 flex items-center justify-center rounded-full bg-danger text-white text-xs font-semibold px-1.5">
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </>
      )}
    </Link>
  );
}
