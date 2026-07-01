import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { GlassCard, GlassButton, GlassInput, GlassSelect, GlassToggle } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';
import { MODEL_LAYERS } from '@/types/mod';
import type { ModelDef, ModelLayer } from '@/types/mod';

function emptyModel(): Omit<ModelDef, 'id'> {
  return {
    name: 'NewModel',
    folder: 'NewFolder',
    group: 'Mouth',
    topLevel: true,
    restraint: true,
    categories: ['Restraints'],
    addPose: ['FaceGag'],
    layers: [{
      id: '',
      name: 'MainLayer',
      sprite: 'MainSprite',
      folder: 'NewFolder',
      layer: 'Gag',
      priority: 1,
      offsetX: 942,
      offsetY: 200,
    }],
  };
}

function ModelEditor({ model }: { model: ModelDef }) {
  const { updateModel, removeModel } = useEditorStore();
  const [expanded, setExpanded] = useState(true);

  const update = (data: Partial<ModelDef>) => updateModel(model.id, data);

  const updateLayer = (layerId: string, data: Partial<ModelLayer>) => {
    update({
      layers: model.layers.map((l) => (l.id === layerId ? { ...l, ...data } : l)),
    });
  };

  const addLayer = () => {
    update({
      layers: [...model.layers, {
        id: crypto.randomUUID(),
        name: 'NewLayer',
        sprite: 'NewSprite',
        folder: model.folder,
        layer: 'Gag',
        priority: model.layers.length + 1,
        offsetX: 942,
        offsetY: 200,
      }],
    });
  };

  const removeLayer = (layerId: string) => {
    update({ layers: model.layers.filter((l) => l.id !== layerId) });
  };

  return (
    <GlassCard className="overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
      >
        <div className="text-left">
          <h3 className="font-semibold">{model.name}</h3>
          <p className="text-xs text-white/35">Models/{model.folder} · {model.layers.length} katman</p>
        </div>
        {expanded ? <ChevronUp size={18} className="text-white/30" /> : <ChevronDown size={18} className="text-white/30" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="border-t border-white/5 p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <GlassInput label="Model Name" value={model.name} onChange={(v) => update({ name: v })} />
              <GlassInput label="Folder" value={model.folder} onChange={(v) => update({ folder: v })} hint="Models/{folder}/ sprites here" />
            </div>
            <GlassInput label="Group" value={model.group} onChange={(v) => update({ group: v })} />
            <GlassInput
              label="Categories (comma separated)"
              value={model.categories.join(', ')}
              onChange={(v) => update({ categories: v.split(',').map((s) => s.trim()).filter(Boolean) })}
            />
            <GlassInput
              label="AddPose (comma separated)"
              value={model.addPose.join(', ')}
              onChange={(v) => update({ addPose: v.split(',').map((s) => s.trim()).filter(Boolean) })}
            />
            <div className="flex gap-4">
              <GlassToggle label="TopLevel" checked={model.topLevel} onChange={(v) => update({ topLevel: v })} />
              <GlassToggle label="Restraint" checked={model.restraint} onChange={(v) => update({ restraint: v })} />
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider">Layers</h4>
                <GlassButton variant="ghost" size="sm" icon={<Plus size={14} />} onClick={addLayer}>Layer</GlassButton>
              </div>
              <div className="space-y-3">
                {model.layers.map((layer) => (
                  <div key={layer.id} className="glass rounded-xl p-3 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <GlassInput label="Layer Name" value={layer.name} onChange={(v) => updateLayer(layer.id, { name: v })} />
                      <GlassSelect
                        label="Render Layer"
                        value={layer.layer}
                        onChange={(v) => updateLayer(layer.id, { layer: v })}
                        options={MODEL_LAYERS.map((l) => ({ value: l, label: l }))}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <GlassInput label="Sprite" value={layer.sprite} onChange={(v) => updateLayer(layer.id, { sprite: v })} />
                      <GlassInput label="Folder" value={layer.folder} onChange={(v) => updateLayer(layer.id, { folder: v })} />
                      <GlassInput label="Priority" type="number" value={layer.priority} onChange={(v) => updateLayer(layer.id, { priority: parseInt(v) || 0 })} />
                    </div>
                    {model.layers.length > 1 && (
                      <GlassButton variant="ghost" size="sm" onClick={() => removeLayer(layer.id)}>
                        <Trash2 size={12} className="text-red-400" /> Remove Layer
                      </GlassButton>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <GlassButton variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => removeModel(model.id)}>
              Delete Model
            </GlassButton>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}

export function ModelsPage() {
  const { activeProjectId, projects, addModel } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  if (!project) return null;

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold mb-1">Models</h1>
          <p className="text-white/40 text-sm">Sprite layers visible on character</p>
        </div>
        <GlassButton icon={<Plus size={16} />} onClick={() => addModel(emptyModel())}>Add</GlassButton>
      </div>

      <div className="space-y-4">
        {project.models.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <p className="text-white/35 mb-4">No models yet — restraint template auto-adds them</p>
            <GlassButton icon={<Plus size={16} />} onClick={() => addModel(emptyModel())}>Add Model</GlassButton>
          </GlassCard>
        ) : (
          project.models.map((m) => <ModelEditor key={m.id} model={m} />)
        )}
      </div>
    </div>
  );
}
