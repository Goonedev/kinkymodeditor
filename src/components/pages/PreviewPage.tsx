import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';
import { generateModScript, generateModJson } from '@/lib/codeGenerator';

export function PreviewPage() {
  const { activeProjectId, projects } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  const script = useMemo(() => (project ? generateModScript(project) : ''), [project]);
  const modJson = useMemo(() => (project ? generateModJson(project) : ''), [project]);

  if (!project) return null;

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full">
      <h1 className="font-display text-2xl font-bold mb-1">Code Preview</h1>
      <p className="text-white/40 text-sm mb-6">Auto-generated code from editor — edit for advanced mods if needed</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-6xl">
        <GlassCard className="overflow-hidden">
          <div className="px-4 py-2 border-b border-white/5 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
            <div className="w-3 h-3 rounded-full bg-green-400/60" />
            <span className="text-xs text-white/40 ml-2 font-mono">{project.scriptFileName}</span>
          </div>
          <motion.pre
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 text-xs leading-relaxed overflow-auto max-h-[60vh] text-white/70 font-mono"
          >
            {script}
          </motion.pre>
        </GlassCard>

        <GlassCard className="overflow-hidden">
          <div className="px-4 py-2 border-b border-white/5">
            <span className="text-xs text-white/40 font-mono">mod.json</span>
          </div>
          <pre className="p-4 text-xs leading-relaxed overflow-auto max-h-[60vh] text-emerald-300/80 font-mono">
            {modJson}
          </pre>
        </GlassCard>
      </div>

      <GlassCard className="p-4 mt-4 max-w-6xl">
        <label className="text-xs font-medium text-white/50 uppercase tracking-wider block mb-2">
          Custom Script (Advanced)
        </label>
        <textarea
          value={project.customScript}
          onChange={(e) => useEditorStore.getState().setCustomScript(e.target.value)}
          placeholder="// You can write additional JavaScript code here..."
          className="glass-input min-h-[120px] font-mono text-xs"
        />
      </GlassCard>
    </div>
  );
}
