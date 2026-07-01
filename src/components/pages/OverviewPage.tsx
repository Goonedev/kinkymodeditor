import { motion } from 'framer-motion';
import { Lock, Box, MessageSquare, Settings2, FolderOpen, FileJson, ArrowRight } from 'lucide-react';
import { GlassCard, Badge } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';
import type { EditorView, ModProject } from '@/types/mod';

const quickLinks: { view: EditorView; label: string; icon: typeof Lock; desc: string; count: (p: ModProject | null) => number }[] = [
  { view: 'restraints', label: 'Restraints', icon: Lock, desc: 'Drag PNG — auto import', count: (p) => p?.restraints.length ?? 0 },
  { view: 'models', label: 'Models', icon: Box, desc: 'Sprites & layers', count: (p) => p?.models.length ?? 0 },
  { view: 'textkeys', label: 'Text Keys', icon: MessageSquare, desc: 'Translation keys', count: (p) => p?.textKeys.length ?? 0 },
  { view: 'settings', label: 'Settings', icon: Settings2, desc: 'Mod settings panel', count: (p) => p?.modSettings.length ?? 0 },
  { view: 'assets', label: 'Assets', icon: FolderOpen, desc: 'PNG, OGG, atlas', count: (p) => p?.assets.length ?? 0 },
  { view: 'manifest', label: 'Mod Info', icon: FileJson, desc: 'mod.json settings', count: () => 1 },
];

export function OverviewPage() {
  const { activeProjectId, projects, setView, refreshKey } = useEditorStore();
  // refreshKey is used to force re-render on import
  const project = projects.find(p => p.id === activeProjectId || refreshKey < 0);
  if (!project) return null;

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold mb-2">{project.manifest.modname}</h1>
          <p className="text-white/45 max-w-2xl">{project.manifest.moddesc}</p>
          <div className="flex gap-2 mt-3">
            <Badge color="purple">KD {project.manifest.gamemajor}.{project.manifest.gameminor}</Badge>
            <Badge color="pink">Priority {project.manifest.priority}</Badge>
            {project.manifest.author && <Badge color="cyan">{project.manifest.author}</Badge>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {quickLinks.map((link, i) => {
            const Icon = link.icon;
            const count = link.count(project);
            return (
              <GlassCard key={link.view} hover delay={i * 0.05} className="p-5">
                <button onClick={() => setView(link.view)} className="w-full text-left">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl glass flex items-center justify-center">
                      <Icon size={18} className="text-accent-light" />
                    </div>
                    <span className="text-2xl font-display font-bold text-white/80">{count}</span>
                  </div>
                  <h3 className="font-semibold mb-1">{link.label}</h3>
                  <p className="text-xs text-white/35">{link.desc}</p>
                </button>
              </GlassCard>
            );
          })}
        </div>

        <GlassCard className="p-6 bg-gradient-to-r from-accent/10 to-rose/5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-lg mb-1">Ready to Export Your Mod?</h3>
              <p className="text-sm text-white/45">Create ZIP and deploy directly to Mods folder</p>
            </div>
            <motion.button
              whileHover={{ x: 4 }}
              onClick={() => setView('export')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent to-rose text-sm font-medium"
            >
              Export <ArrowRight size={16} />
            </motion.button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
