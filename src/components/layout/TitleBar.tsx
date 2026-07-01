import { useEffect, useState } from 'react';
import { Minus, Square, X, Copy, Sparkles } from 'lucide-react';
import { isElectron } from '@/lib/platform';
import { useEditorStore } from '@/store/editorStore';

export function TitleBar() {
  const { currentView, activeProjectId, projects } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  const [maximized, setMaximized] = useState(false);
  const [platform, setPlatform] = useState<string>('win32');
  const showControls = platform === 'win32' || platform === 'linux';

  useEffect(() => {
    if (!isElectron || !window.kinkyAPI?.getPaths) return;
    window.kinkyAPI.getPaths().then((p) => setPlatform(p.platform));
    window.kinkyAPI.getWindowState?.().then((s) => setMaximized(s.maximized));
    window.kinkyAPI.onWindowStateChange?.((s) => setMaximized(s.maximized));
  }, []);

  if (!isElectron || !showControls) return null;

  const isHome = currentView === 'home' || (!activeProjectId && currentView !== 'atlaspacker');

  return (
    <div className="app-drag h-9 shrink-0 flex items-center justify-between px-3 bg-[#050308]/90 border-b border-white/5 select-none z-50">
      <div className="flex items-center gap-2 min-w-0">
        <div className="app-no-drag w-6 h-6 rounded-lg bg-gradient-to-br from-accent to-rose flex items-center justify-center">
          <Sparkles size={12} className="text-white" />
        </div>
        <span className="text-xs text-white/50 truncate">
          KinkyEditor
          {!isHome && project ? ` — ${project.manifest.modname}` : ''}
        </span>
      </div>

      <div className="app-no-drag flex items-center">
        <button
          type="button"
          onClick={() => window.kinkyAPI?.windowMinimize?.()}
          className="w-11 h-9 flex items-center justify-center text-white/45 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Minimize"
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          onClick={() => window.kinkyAPI?.windowMaximize?.()}
          className="w-11 h-9 flex items-center justify-center text-white/45 hover:text-white hover:bg-white/10 transition-colors"
          aria-label={maximized ? 'Restore' : 'Maximize'}
        >
          {maximized ? <Copy size={12} className="rotate-180" /> : <Square size={12} />}
        </button>
        <button
          type="button"
          onClick={() => window.kinkyAPI?.windowClose?.()}
          className="w-11 h-9 flex items-center justify-center text-white/45 hover:text-white hover:bg-red-500 transition-colors"
          aria-label="Close"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
