import { motion } from 'framer-motion';
import { Monitor, Rocket, Sparkles } from 'lucide-react';
import { useEditorStore } from '@/store/editorStore';
import { isElectron } from '@/lib/platform';

export function AppHeader() {
  const { currentView, activeProjectId, projects } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  const isHome = currentView === 'home' || (!activeProjectId && currentView !== 'atlaspacker');

  return (
    <header className="relative z-30 shrink-0 border-b border-white/5 glass-strong">
      <div className="flex items-center justify-between px-4 lg:px-6 h-14">
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.05, rotate: 5 }}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent/30 to-purple-900/30 flex items-center justify-center"
          >
            <Sparkles size={18} className="text-accent-light" />
          </motion.div>
          <div>
            <h1 className="font-display font-bold text-sm leading-tight">
              Kinky<span className="gradient-text">Editor</span>
            </h1>
            <p className="text-[10px] text-white/35 hidden sm:block">
              {isElectron ? 'Mod Studio · Desktop App' : 'Mod Studio'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!isHome && project && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs text-white/50">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {project.manifest.modname}
            </div>
          )}

          {isElectron ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/10 border border-accent/20 text-[10px] text-accent-light">
              <Monitor size={10} />
              <span className="hidden sm:inline">Electron</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] text-amber-300">
              <Rocket size={10} />
              <span className="hidden sm:inline">Open with npm start</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
