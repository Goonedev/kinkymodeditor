import { Plus, Trash2 } from 'lucide-react';
import { GlassCard, GlassButton, GlassInput } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';

export function TextKeysPage() {
  const { activeProjectId, projects, addTextKey, updateTextKey, removeTextKey } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  if (!project) return null;

  const modKey = project.manifest.modname.replace(/\s+/g, '');

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold mb-1">Texts & Translation</h1>
          <p className="text-white/40 text-sm">In-game texts — also exported as CSV</p>
        </div>
        <GlassButton
          icon={<Plus size={16} />}
          onClick={() => addTextKey({ key: `KDMod${modKey}`, text: 'New Text' })}
        >
          Add
        </GlassButton>
      </div>

      <div className="space-y-3">
        {project.textKeys.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <p className="text-white/35 mb-4">Add text key — addTextKey() auto-generated</p>
            <GlassButton
              icon={<Plus size={16} />}
              onClick={() => addTextKey({ key: `KDModButton${modKey}`, text: `${project.manifest.modname} Settings` })}
            >
              Add First Text
            </GlassButton>
          </GlassCard>
        ) : (
          project.textKeys.map((tk) => (
            <GlassCard key={tk.id} className="p-4">
              <div className="grid grid-cols-1 gap-3">
                <GlassInput label="Key" value={tk.key} onChange={(v) => updateTextKey(tk.id, { key: v })} />
                <GlassInput label="Display Text" value={tk.text} onChange={(v) => updateTextKey(tk.id, { text: v })} />
              </div>
              <GlassButton variant="ghost" size="sm" className="mt-3" onClick={() => removeTextKey(tk.id)}>
                <Trash2 size={14} className="text-red-400" /> Delete
              </GlassButton>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}
