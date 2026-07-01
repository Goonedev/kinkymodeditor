import { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Download, FolderOpen, CheckCircle, AlertCircle } from 'lucide-react';
import { GlassCard, GlassButton } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';
import { exportAndDownload, exportModZip } from '@/lib/zipExport';
import { generateModScript } from '@/lib/codeGenerator';

export function ExportPage() {
  const { activeProjectId, projects, appSettings } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!project) return null;

  const stats = {
    restraints: project.restraints.length,
    models: project.models.length,
    textKeys: project.textKeys.length,
    settings: project.modSettings.length,
    assets: project.assets.length,
    scriptLines: generateModScript(project).split('\n').length,
  };

  const handleExport = async (deploy = false) => {
    setLoading(true);
    setResult(null);
    try {
      const exported = await exportModZip(project);

      if (deploy && window.kinkyAPI?.isElectron) {
        const buffer = await exported.blob.arrayBuffer();
        const res = await window.kinkyAPI.deployMod({
          modsPath: appSettings.modsPath,
          filename: exported.filename,
          buffer,
        });
        if (res.success) {
          setResult({ type: 'success', message: `Deployed to Mods: ${res.path}` });
        } else {
          setResult({ type: 'error', message: 'Deploy failed' });
        }
      } else {
        await exportAndDownload(project);
        setResult({ type: 'success', message: `Downloaded ${exported.filename} (${exported.fileCount} files)` });
      }
    } catch (err) {
      setResult({ type: 'error', message: String(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold mb-1">Export</h1>
        <p className="text-white/40 text-sm mb-6">
          {window.kinkyAPI?.isElectron
            ? 'Save mod as ZIP or deploy directly to Mods folder'
            : 'Package mod as ZIP — drop it in Kinky Dungeon Mods folder'}
        </p>

        <GlassCard className="p-6 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-rose flex items-center justify-center">
              <Package size={28} />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold">{project.manifest.modname}</h2>
              <p className="text-sm text-white/40">v{project.manifest.modbuild}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            {Object.entries(stats).map(([key, val]) => (
              <div key={key} className="glass rounded-xl p-3 text-center">
                <p className="text-lg font-bold text-white/80">{val}</p>
                <p className="text-[10px] text-white/35 uppercase">{key}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <GlassButton
              size="lg"
              className="w-full"
              icon={<Download size={18} />}
              loading={loading}
              onClick={() => handleExport(false)}
            >
              {window.kinkyAPI?.isElectron ? 'Save ZIP...' : 'Download ZIP'}
            </GlassButton>

            {window.kinkyAPI?.isElectron && (
              <GlassButton
                size="lg"
                variant="secondary"
                className="w-full"
                icon={<FolderOpen size={18} />}
                loading={loading}
                onClick={() => handleExport(true)}
              >
                Deploy to Mods Folder
              </GlassButton>
            )}
          </div>

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-4 flex items-center gap-2 p-3 rounded-xl text-sm ${
                result.type === 'success' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-red-500/10 text-red-300'
              }`}
            >
              {result.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
              {result.message}
            </motion.div>
          )}
        </GlassCard>

        <GlassCard className="p-5">
          <h3 className="font-semibold mb-3 text-white/70">ZIP Contents</h3>
          <ul className="space-y-1.5 text-sm text-white/40 font-mono">
            <li>📄 mod.json</li>
            <li>📄 {project.scriptFileName}</li>
            {project.assets.map((a) => (
              <li key={a.id}>📁 {a.path}</li>
            ))}
            {project.textKeys.length > 0 && (
              <li>📄 Translations/{project.manifest.modname}EN.csv</li>
            )}
          </ul>
        </GlassCard>
      </motion.div>
    </div>
  );
}
