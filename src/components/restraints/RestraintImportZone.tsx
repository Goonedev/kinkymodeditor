import { useCallback, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Wand2, CheckCircle, AlertCircle, FileImage, Archive } from 'lucide-react';
import { GlassCard, GlassButton } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';
import { importRestraintsFromFiles } from '@/lib/restraintImporter';

export function RestraintImportZone() {
  const { activeProjectId, projects, importRestraintBundle } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleImport = useCallback(async (files: FileList | File[]) => {
    if (!project) return;
    setLoading(true);
    setMessage(null);
    try {
      const result = await importRestraintsFromFiles(Array.from(files), {
        modName: project.manifest.modname,
      });
      importRestraintBundle(result);
      setMessage({ type: 'success', text: result.summary });
    } catch (err) {
      setMessage({ type: 'error', text: String(err) });
    } finally {
      setLoading(false);
    }
  }, [project, importRestraintBundle]);

  if (!project) return null;

  return (
    <GlassCard className="p-0 overflow-hidden mb-6 bg-gradient-to-br from-accent/10 via-transparent to-emerald-500/5 border-accent/20">
      <div className="p-5 border-b border-white/5">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent/40 to-emerald-500/30 flex items-center justify-center">
            <Wand2 size={20} className="text-accent-light" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-lg">Auto Import</h2>
            <p className="text-xs text-white/40">One file is enough — restraint, model and atlas auto-generated</p>
          </div>
        </div>
      </div>

      <motion.div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length) handleImport(e.dataTransfer.files);
        }}
        animate={{ backgroundColor: dragOver ? 'rgba(168, 85, 247, 0.12)' : 'rgba(0,0,0,0)' }}
        className="p-8 text-center"
      >
        <Upload size={36} className="mx-auto mb-3 text-accent-light opacity-70" />
        <p className="text-white/60 mb-1 font-medium">Drag PNG sprite or ZIP file</p>
        <p className="text-xs text-white/35 mb-5 max-w-md mx-auto">
          No need for Atlas Packer — restraint type guessed from filename,
          texture atlas packed and game-ready code generated.
        </p>

        <div className="flex items-center justify-center gap-4 text-[10px] text-white/30 mb-5">
          <span className="flex items-center gap-1"><FileImage size={12} /> MyGag.png</span>
          <span className="flex items-center gap-1"><Archive size={12} /> sprites.zip</span>
        </div>

        <GlassButton
          variant="secondary"
          loading={loading}
          icon={<Upload size={16} />}
          onClick={() => fileInputRef.current?.click()}
        >
          Select Files
        </GlassButton>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/webp,.zip,application/zip"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && handleImport(e.target.files)}
        />
      </motion.div>

      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`mx-5 mb-5 flex items-center gap-2 p-3 rounded-xl text-sm ${
              message.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                : 'bg-red-500/10 text-red-300 border border-red-500/20'
            }`}
          >
            {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
