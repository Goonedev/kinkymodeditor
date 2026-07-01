import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, LayoutDashboard, FileJson, Lock, Box, MessageSquare,
  Settings2, FolderOpen, Code2, Package, Rocket, ChevronLeft,
  Sparkles, Menu,
} from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';
import type { EditorView } from '@/types/mod';

const navItems: { id: EditorView; label: string; icon: typeof Home; color: string }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, color: 'text-accent-light' },
  { id: 'manifest', label: 'Mod Info', icon: FileJson, color: 'text-cyan-300' },
  { id: 'restraints', label: 'Restraints', icon: Lock, color: 'text-rose' },
  { id: 'models', label: 'Models', icon: Box, color: 'text-purple-300' },
  { id: 'textkeys', label: 'Text Keys', icon: MessageSquare, color: 'text-pink-300' },
  { id: 'settings', label: 'Settings', icon: Settings2, color: 'text-amber-300' },
  { id: 'assets', label: 'Assets', icon: FolderOpen, color: 'text-emerald-300' },
  { id: 'preview', label: 'Code Preview', icon: Code2, color: 'text-blue-300' },
  { id: 'export', label: 'Export', icon: Package, color: 'text-orange-300' },
  { id: 'launcher', label: 'Launcher', icon: Rocket, color: 'text-red-300' },
];

export function Sidebar() {
  const { currentView, setView, sidebarCollapsed, toggleSidebar, activeProjectId, projects } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);

  if (!project) return null;

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="glass-strong h-full flex flex-col border-r border-white/5 shrink-0 z-20"
    >
      {/* Back to Home Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setView('home')}
        className="m-3 flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all group"
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent/30 to-purple-900/30 flex items-center justify-center shrink-0">
          <Home size={16} className="text-accent-light" />
        </div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex-1 text-left overflow-hidden"
            >
              <p className="text-sm font-medium text-white/70 group-hover:text-white transition-colors">Back to Home</p>
              <p className="text-[10px] text-white/30">All projects</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Current Project Info */}
      <div className="px-4 pb-3 flex items-center gap-3 border-b border-white/5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center shrink-0 border border-white/10">
          <Sparkles size={18} className="text-accent-light" />
        </div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="overflow-hidden"
            >
              <p className="font-display font-bold text-sm truncate">{project.manifest.modname}</p>
              <p className="text-[10px] text-white/40 truncate">v{project.manifest.modbuild}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item, i) => {
          const Icon = item.icon;
          const active = currentView === item.id;
          return (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 group relative ${
                active
                  ? 'bg-white/10 text-white'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-accent/20 to-rose/10 border border-accent/20"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon size={18} className={`shrink-0 relative z-10 ${active ? item.color : ''}`} />
              {!sidebarCollapsed && (
                <span className="relative z-10 truncate">{item.label}</span>
              )}
            </motion.button>
          );
        })}
      </nav>

      <div className="p-2 border-t border-white/5">
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
        >
          {sidebarCollapsed ? <Menu size={18} /> : <><ChevronLeft size={16} /> Collapse</>}
        </button>
      </div>
    </motion.aside>
  );
}
