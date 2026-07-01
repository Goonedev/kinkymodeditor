import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { GlassCard, GlassButton, GlassInput, GlassTextarea, GlassSelect, GlassToggle } from '@/components/ui/Glass';
import { RestraintImportZone } from '@/components/restraints/RestraintImportZone';
import { useEditorStore } from '@/store/editorStore';
import { RESTRAINT_GROUPS } from '@/types/mod';
import type { RestraintDef } from '@/types/mod';

function emptyRestraint(): Omit<RestraintDef, 'id'> {
  return {
    name: 'NewRestraint',
    displayName: 'New Restraint',
    flavorText: 'A custom restraint.',
    functionText: 'Provides unique properties.',
    group: 'ItemMouth',
    model: 'NewModel',
    asset: 'NewAsset',
    preview: 'NewAsset',
    power: 4,
    weight: 3,
    gag: 0,
    strictness: 0.1,
    maxwill: 0.6,
    inventory: true,
    trappable: false,
    allFloors: true,
    minLevel: 0,
    escapeStruggle: 0.15,
    escapeCut: 0.2,
    escapeRemove: 0.5,
    escapePick: 0.2,
    shrine: ['Leather'],
    enemyTags: 'leatherRestraints: 1',
  };
}

function RestraintEditor({ restraint }: { restraint: RestraintDef }) {
  const { updateRestraint, removeRestraint } = useEditorStore();
  const [expanded, setExpanded] = useState(true);

  const update = (data: Partial<RestraintDef>) => updateRestraint(restraint.id, data);

  return (
    <GlassCard className="overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
      >
        <div className="text-left">
          <h3 className="font-semibold">{restraint.displayName}</h3>
          <p className="text-xs text-white/35 font-mono">{restraint.name} · {restraint.group}</p>
        </div>
        {expanded ? <ChevronUp size={18} className="text-white/30" /> : <ChevronDown size={18} className="text-white/30" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/5"
          >
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <GlassInput label="Code Name" value={restraint.name} onChange={(v) => update({ name: v.replace(/\s/g, '') })} />
                <GlassInput label="Display Name" value={restraint.displayName} onChange={(v) => update({ displayName: v })} />
              </div>
              <GlassTextarea label="Description (Flavor)" value={restraint.flavorText} onChange={(v) => update({ flavorText: v })} rows={2} />
              <GlassTextarea label="Function Text" value={restraint.functionText} onChange={(v) => update({ functionText: v })} rows={2} />

              <GlassSelect
                label="Group"
                value={restraint.group}
                onChange={(v) => update({ group: v })}
                options={RESTRAINT_GROUPS.map((g) => ({ value: g, label: g }))}
              />

              <div className="grid grid-cols-3 gap-3">
                <GlassInput label="Model" value={restraint.model} onChange={(v) => update({ model: v })} />
                <GlassInput label="Asset" value={restraint.asset} onChange={(v) => update({ asset: v })} />
                <GlassInput label="Preview" value={restraint.preview} onChange={(v) => update({ preview: v })} />
              </div>

              <div className="grid grid-cols-4 gap-3">
                <GlassInput label="Power" type="number" value={restraint.power} onChange={(v) => update({ power: parseFloat(v) || 0 })} />
                <GlassInput label="Weight" type="number" value={restraint.weight} onChange={(v) => update({ weight: parseFloat(v) || 0 })} />
                <GlassInput label="Gag" type="number" value={restraint.gag} onChange={(v) => update({ gag: parseFloat(v) || 0 })} />
                <GlassInput label="Strictness" type="number" value={restraint.strictness} onChange={(v) => update({ strictness: parseFloat(v) || 0 })} />
              </div>

              <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider pt-2">Escape Chances</h4>
              <div className="grid grid-cols-4 gap-3">
                <GlassInput label="Struggle" type="number" value={restraint.escapeStruggle} onChange={(v) => update({ escapeStruggle: parseFloat(v) || 0 })} />
                <GlassInput label="Cut" type="number" value={restraint.escapeCut} onChange={(v) => update({ escapeCut: parseFloat(v) || 0 })} />
                <GlassInput label="Remove" type="number" value={restraint.escapeRemove} onChange={(v) => update({ escapeRemove: parseFloat(v) || 0 })} />
                <GlassInput label="Pick" type="number" value={restraint.escapePick} onChange={(v) => update({ escapePick: parseFloat(v) || 0 })} />
              </div>

              <GlassInput
                label="Shrine (comma separated)"
                value={restraint.shrine.join(', ')}
                onChange={(v) => update({ shrine: v.split(',').map((s) => s.trim()).filter(Boolean) })}
              />
              <GlassInput label="Enemy Tags" value={restraint.enemyTags} onChange={(v) => update({ enemyTags: v })} hint="e.g., leatherRestraints: 1, leatherGags: 10" />

              <div className="flex flex-wrap gap-4 pt-2">
                <GlassToggle label="Show in inventory" checked={restraint.inventory} onChange={(v) => update({ inventory: v })} />
                <GlassToggle label="Trappable" checked={restraint.trappable} onChange={(v) => update({ trappable: v })} />
                <GlassToggle label="All floors" checked={restraint.allFloors} onChange={(v) => update({ allFloors: v })} />
              </div>

              <GlassButton variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => removeRestraint(restraint.id)}>
                Delete
              </GlassButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}

export function RestraintsPage() {
  const { activeProjectId, projects, addRestraint } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  if (!project) return null;

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold mb-1">Restraints</h1>
          <p className="text-white/40 text-sm">Bondage equipment — code auto-generated</p>
        </div>
        <GlassButton icon={<Plus size={16} />} onClick={() => addRestraint(emptyRestraint())}>
          Add
        </GlassButton>
      </div>

      <RestraintImportZone />

      <div className="space-y-4">
        {project.restraints.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <p className="text-white/35 mb-4">No restraints yet</p>
            <GlassButton icon={<Plus size={16} />} onClick={() => addRestraint(emptyRestraint())}>
              Add First Restraint
            </GlassButton>
          </GlassCard>
        ) : (
          project.restraints.map((r) => <RestraintEditor key={r.id} restraint={r} />)
        )}
      </div>
    </div>
  );
}
