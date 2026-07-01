import { motion } from 'framer-motion';
import { GlassCard, GlassInput, GlassTextarea } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';

export function ManifestPage() {
  const { activeProjectId, projects, updateManifest, setScriptFileName } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  if (!project) return null;

  const m = project.manifest;

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full max-w-3xl">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-2xl font-bold mb-1">Mod Info</h1>
        <p className="text-white/40 text-sm mb-6">Content of mod.json — game displays this info in mod list</p>

        <div className="space-y-4">
          <GlassCard className="p-5 space-y-4">
            <GlassInput label="Mod Name" value={m.modname} onChange={(v) => updateManifest({ modname: v })} placeholder="MyMod" />
            <GlassTextarea label="Description" value={m.moddesc} onChange={(v) => updateManifest({ moddesc: v })} rows={3} />
            <GlassInput label="Author" value={m.author} onChange={(v) => updateManifest({ author: v })} placeholder="Your name" />
            <GlassInput label="Version" value={String(m.modbuild)} onChange={(v) => updateManifest({ modbuild: v })} />
            <GlassInput
              label="Script File Name"
              value={project.scriptFileName}
              onChange={setScriptFileName}
              hint="e.g., MyMod.ks — used in mod.json fileorder"
            />
          </GlassCard>

          <GlassCard className="p-5 space-y-4">
            <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Game Compatibility</h3>
            <div className="grid grid-cols-2 gap-4">
              <GlassInput label="Major" type="number" value={m.gamemajor} onChange={(v) => updateManifest({ gamemajor: parseInt(v) || 5 })} />
              <GlassInput label="Minor" type="number" value={m.gameminor} onChange={(v) => updateManifest({ gameminor: parseInt(v) || -1 })} />
              <GlassInput label="Patch Min" type="number" value={m.gamepatch_min} onChange={(v) => updateManifest({ gamepatch_min: parseInt(v) || -1 })} />
              <GlassInput label="Patch Max" type="number" value={m.gamepatch_max} onChange={(v) => updateManifest({ gamepatch_max: parseInt(v) || -1 })} />
            </div>
            <GlassInput
              label="Priority"
              type="number"
              value={m.priority}
              onChange={(v) => updateManifest({ priority: parseInt(v) || 0 })}
              hint="Higher = loads first. Important for conflicting mods."
            />
          </GlassCard>
        </div>
      </motion.div>
    </div>
  );
}
