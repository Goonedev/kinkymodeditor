import { motion } from 'framer-motion';
import {
  Lock, Settings2, MessageSquare, Sparkles, Trash2, Copy,
  Clock, ArrowRight, Monitor, Download, Rocket, Upload, CheckCircle, AlertCircle,
} from 'lucide-react';
import { GlassCard, GlassButton, GlassInput, Badge } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';
import { isElectron } from '@/lib/platform';
import { useState, useRef } from 'react';

const templates = [
  {
    id: 'blank' as const,
    title: 'Blank Mod',
    desc: 'Start from scratch, make it yours',
    icon: Sparkles,
    gradient: 'from-accent/30 to-purple-900/20',
    iconColor: 'text-accent-light',
  },
  {
    id: 'restraint' as const,
    title: 'Restraint Mod',
    desc: 'Add new bondage equipment',
    icon: Lock,
    gradient: 'from-rose/30 to-pink-900/20',
    iconColor: 'text-rose',
  },
  {
    id: 'settings' as const,
    title: 'Settings Panel',
    desc: 'Player preferences and toggles',
    icon: Settings2,
    gradient: 'from-amber-500/20 to-orange-900/20',
    iconColor: 'text-amber-300',
  },
  {
    id: 'text' as const,
    title: 'Text & Translation',
    desc: 'In-game texts and i18n',
    icon: MessageSquare,
    gradient: 'from-cyan-500/20 to-blue-900/20',
    iconColor: 'text-cyan-300',
  },
];

export function HomePage() {
  const { projects, createProject, loadProject, deleteProject, duplicateProject, importModFromZip, refreshKey } = useEditorStore();
  const [newName, setNewName] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Force re-render when refreshKey changes
  void refreshKey;

  const handleCreate = (template: 'blank' | 'restraint' | 'settings' | 'text') => {
    const name = newName.trim() || 'MyMod';
    createProject(name, template);
    setNewName('');
    setShowCreate(false);
  };

  const handleImportMod = async (file: File) => {
    setImporting(true);
    setImportMessage(null);
    try {
      await importModFromZip(file);
      // Force page reload to show imported mod immediately
      window.location.reload();
    } catch (err) {
      setImportMessage({ type: 'error', text: `Import failed: ${String(err)}` });
      setImporting(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 lg:p-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-5xl mx-auto"
      >
        {/* Hero Section */}
        <div className="mb-12">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-white/60 mb-6"
          >
            {isElectron ? (
              <>
                <Monitor size={12} className="text-accent-light" />
                Desktop App — create mods, launch game, deploy to Mods
              </>
            ) : (
              <>
                <Rocket size={12} className="text-amber-300" />
                Browser mode — full experience: npm start
              </>
            )}
          </motion.div>

          <h1 className="font-display text-5xl lg:text-6xl font-bold mb-4">
            <span className="gradient-text">Amazing Mods</span>
            <br />
            <span className="text-white/90">Without Code</span>
          </h1>
          <p className="text-lg text-white/45 max-w-xl leading-relaxed">
            Create mods with visual editor, pack sprites with Atlas Packer,
            {isElectron ? ' deploy to Mods folder and launch game with one click.' : ' export as ZIP.'}
          </p>

          <div className="flex flex-wrap gap-3 mt-6">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl glass text-xs text-white/50">
              <Download size={14} className="text-orange-300" />
              ZIP Export
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl glass text-xs text-white/50">
              <Sparkles size={14} className="text-accent-light" />
              No-Code Editor
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        {!showCreate && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="mb-10"
          >
            <GlassCard className="p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => setShowCreate(true)}
                  className="group relative overflow-hidden rounded-xl glass p-6 text-left hover:bg-white/5 transition-all"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-purple-900/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center shrink-0">
                      <Sparkles size={24} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-lg font-semibold mb-1">Create New Mod</h3>
                      <p className="text-sm text-white/40">Start from scratch or use a template</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={importing}
                  className="group relative overflow-hidden rounded-xl glass p-6 text-left hover:bg-white/5 transition-all disabled:opacity-50"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-blue-900/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shrink-0">
                      <Upload size={24} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-lg font-semibold mb-1">Import Mod ZIP</h3>
                      <p className="text-sm text-white/40">Load existing mod to edit</p>
                    </div>
                  </div>
                </button>
              </div>
            </GlassCard>
            <input
              ref={fileInputRef}
              type="file"
              accept=".zip,application/zip"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleImportMod(e.target.files[0])}
            />
          </motion.div>
        )}

        {/* Create New Mod Form */}
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-10"
          >
            <GlassCard className="p-6 mb-6">
              <GlassInput
                label="Mod Name"
                value={newName}
                onChange={setNewName}
                placeholder="e.g., MyAwesomeMod"
              />
            </GlassCard>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {templates.map((t, i) => {
                const Icon = t.icon;
                return (
                  <GlassCard
                    key={t.id}
                    hover
                    delay={i * 0.08}
                    className={`p-5 bg-gradient-to-br ${t.gradient}`}
                  >
                    <button
                      onClick={() => handleCreate(t.id)}
                      className="w-full text-left"
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl glass flex items-center justify-center ${t.iconColor}`}>
                          <Icon size={22} />
                        </div>
                        <div>
                          <h3 className="font-display font-semibold text-base mb-1">{t.title}</h3>
                          <p className="text-sm text-white/45">{t.desc}</p>
                        </div>
                      </div>
                    </button>
                  </GlassCard>
                );
              })}
            </div>

            <GlassButton variant="ghost" onClick={() => setShowCreate(false)}>
              Cancel
            </GlassButton>
          </motion.div>
        )}

        {importMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mb-6 flex items-center gap-2 p-4 rounded-xl text-sm ${
              importMessage.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                : 'bg-red-500/10 text-red-300 border border-red-500/20'
            }`}
          >
            {importMessage.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            {importMessage.text}
          </motion.div>
        )}

        {/* Project List */}
        {projects.length > 0 && (
          <div>
            <h2 className="font-display text-xl font-semibold mb-4 text-white/70">My Projects</h2>
            <div className="grid gap-3">
              {projects.map((p, i) => (
                <GlassCard key={p.id} hover delay={i * 0.05} className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <button
                      onClick={() => loadProject(p.id)}
                      className="flex-1 flex items-center gap-4 text-left min-w-0"
                    >
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center shrink-0 border border-white/10">
                        <Sparkles size={18} className="text-accent-light" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-medium truncate">{p.manifest.modname}</span>
                          <Badge>v{p.manifest.modbuild}</Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-white/35">
                          <span className="flex items-center gap-1">
                            <Clock size={10} />
                            {new Date(p.updatedAt).toLocaleDateString('en-US')}
                          </span>
                          <span>{p.restraints.length} restraints</span>
                          <span>{p.assets.length} files</span>
                        </div>
                      </div>
                      <ArrowRight size={16} className="text-white/20 shrink-0" />
                    </button>
                    <div className="flex gap-1 shrink-0">
                      <GlassButton variant="ghost" size="sm" onClick={() => duplicateProject(p.id)}>
                        <Copy size={14} />
                      </GlassButton>
                      <GlassButton variant="ghost" size="sm" onClick={() => deleteProject(p.id)}>
                        <Trash2 size={14} className="text-red-400" />
                      </GlassButton>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
