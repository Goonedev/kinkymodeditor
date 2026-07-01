import { Plus, Trash2 } from 'lucide-react';
import { GlassCard, GlassButton, GlassInput, GlassSelect } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';
import type { ModSettingDef, ModSettingType } from '@/types/mod';

const settingTypes: { value: ModSettingType; label: string }[] = [
  { value: 'boolean', label: 'Toggle (Boolean)' },
  { value: 'range', label: 'Slider (Range)' },
  { value: 'list', label: 'List Selection' },
  { value: 'string', label: 'Text Input' },
  { value: 'button', label: 'Button' },
];

function emptySetting(): Omit<ModSettingDef, 'id'> {
  return {
    type: 'boolean',
    refvar: 'enabled',
    label: 'Mod Enabled',
    defaultValue: true,
  };
}

export function ModSettingsPage() {
  const { activeProjectId, projects, addModSetting, updateModSetting, removeModSetting } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  if (!project) return null;

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold mb-1">Mod Settings Panel</h1>
          <p className="text-white/40 text-sm">Settings players can change from mod menu</p>
        </div>
        <GlassButton icon={<Plus size={16} />} onClick={() => addModSetting(emptySetting())}>Add</GlassButton>
      </div>

      <GlassCard className="p-4 mb-6 bg-accent/5 border-accent/20">
        <p className="text-sm text-white/50">
          These settings appear in-game under <code className="text-accent-light">Mod Settings → {project.manifest.modname}</code>.
          KDModConfigs auto-generated.
        </p>
      </GlassCard>

      <div className="space-y-4">
        {project.modSettings.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <p className="text-white/35 mb-4">No settings yet</p>
            <GlassButton icon={<Plus size={16} />} onClick={() => addModSetting(emptySetting())}>Add Setting</GlassButton>
          </GlassCard>
        ) : (
          project.modSettings.map((s) => (
            <GlassCard key={s.id} className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <GlassSelect
                  label="Type"
                  value={s.type}
                  onChange={(v) => updateModSetting(s.id, { type: v as ModSettingType })}
                  options={settingTypes}
                />
                <GlassInput label="Variable Name (refvar)" value={s.refvar} onChange={(v) => updateModSetting(s.id, { refvar: v.replace(/\s/g, '') })} />
              </div>
              <GlassInput label="Label" value={s.label} onChange={(v) => updateModSetting(s.id, { label: v })} />

              {s.type === 'boolean' && (
                <GlassSelect
                  label="Default"
                  value={String(s.defaultValue)}
                  onChange={(v) => updateModSetting(s.id, { defaultValue: v === 'true' })}
                  options={[{ value: 'true', label: 'On' }, { value: 'false', label: 'Off' }]}
                />
              )}

              {s.type === 'range' && (
                <div className="grid grid-cols-3 gap-3">
                  <GlassInput label="Min" type="number" value={s.rangeLow ?? 0} onChange={(v) => updateModSetting(s.id, { rangeLow: parseFloat(v) })} />
                  <GlassInput label="Max" type="number" value={s.rangeHigh ?? 1} onChange={(v) => updateModSetting(s.id, { rangeHigh: parseFloat(v) })} />
                  <GlassInput label="Step" type="number" value={s.stepCount ?? 0.1} onChange={(v) => updateModSetting(s.id, { stepCount: parseFloat(v) })} />
                </div>
              )}

              {s.type === 'list' && (
                <GlassInput
                  label="Options (comma separated)"
                  value={(s.options ?? []).join(', ')}
                  onChange={(v) => updateModSetting(s.id, { options: v.split(',').map((x) => x.trim()).filter(Boolean) })}
                />
              )}

              {(s.type === 'range' || s.type === 'string' || s.type === 'list') && (
                <GlassInput
                  label="Default Value"
                  value={String(s.defaultValue)}
                  onChange={(v) => updateModSetting(s.id, { defaultValue: s.type === 'range' ? parseFloat(v) || 0 : v })}
                />
              )}

              <GlassButton variant="ghost" size="sm" onClick={() => removeModSetting(s.id)}>
                <Trash2 size={14} className="text-red-400" /> Delete
              </GlassButton>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}
