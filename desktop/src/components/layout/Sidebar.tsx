import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useAppStore, useAuthStore } from '@/stores';
import { isRoleAtLeast } from '@ssm/shared';
import {
  LayoutDashboard,
  Building2,
  ClipboardCheck,
  GraduationCap,
  AlertTriangle,
  Users,
  FileText,
  UserCog,
  Tags,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { SidebarNavItem } from './SidebarNavItem';
import { SidebarNavGroup } from './SidebarNavGroup';
import { Avatar } from '@/components/ui';
import { ROLE_LABELS_RO } from '@ssm/shared';

export function Sidebar() {
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const user = useAuthStore((s) => s.user);
  const role = user?.user.role;
  const fullName = user
    ? `${user.user.employee.firstName} ${user.user.employee.lastName}`
    : '';

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-gray-950 border-r border-white/[0.06] relative overflow-hidden"
    >
      {/* Subtle gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] via-transparent to-black/[0.05] pointer-events-none" />

      {/* Logo area */}
      <div className={cn('relative flex items-center h-16 border-b border-white/[0.06] px-4', collapsed && 'justify-center px-2')}>
        {!collapsed ? (
          <img src="/src/assets/logo-white.png" alt="Viarom" className="h-8 object-contain" />
        ) : (
          <img src="/src/assets/logo-white.png" alt="Viarom" className="h-7 w-9 object-contain object-left" />
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1 scrollbar-thin">
        <SidebarNavItem href="/dashboard" label="Dashboard" icon={LayoutDashboard} collapsed={collapsed} />

        <SidebarNavGroup label="Management" collapsed={collapsed}>
          <SidebarNavItem href="/sites" label="Puncte de lucru" icon={Building2} collapsed={collapsed} />
          <SidebarNavItem href="/inspections" label="Inspecții" icon={ClipboardCheck} collapsed={collapsed} />
          <SidebarNavItem href="/trainings" label="Instruiri" icon={GraduationCap} collapsed={collapsed} />
          <SidebarNavItem href="/issues" label="Probleme" icon={AlertTriangle} collapsed={collapsed} />
          {role && isRoleAtLeast(role, 'SEF_SANTIER') && (
            <SidebarNavItem href="/employees" label="Angajați" icon={Users} collapsed={collapsed} />
          )}
        </SidebarNavGroup>

        {role && isRoleAtLeast(role, 'MANAGER_SSM') && (
          <SidebarNavGroup label="Admin" collapsed={collapsed}>
            <SidebarNavItem href="/templates" label="Șabloane" icon={FileText} collapsed={collapsed} />
            {isRoleAtLeast(role, 'SEF_AGENTIE') && (
              <SidebarNavItem href="/settings/users" label="Utilizatori" icon={UserCog} collapsed={collapsed} />
            )}
            <SidebarNavItem href="/settings/categories" label="Categorii" icon={Tags} collapsed={collapsed} />
            <SidebarNavItem href="/settings/app" label="Setări" icon={Settings} collapsed={collapsed} />
          </SidebarNavGroup>
        )}
      </nav>

      {/* User info + collapse toggle */}
      <div className="border-t border-white/[0.06] p-2 space-y-1">
        {!collapsed && fullName && (
          <div className="flex items-center gap-2.5 px-2 py-2">
            <Avatar name={fullName} size={28} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-200 truncate">{fullName}</p>
              {role && <p className="text-[10px] text-gray-500">{ROLE_LABELS_RO[role]}</p>}
            </div>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center w-full p-2 rounded-lg text-gray-500 hover:bg-white/[0.04] hover:text-gray-300 transition-colors duration-150"
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>
    </motion.aside>
  );
}
