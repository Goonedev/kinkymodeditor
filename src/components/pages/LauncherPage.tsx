import { useState } from 'react';
import { motion } from 'framer-motion';
import { Rocket, FolderOpen, Play, Settings, CheckCircle, AlertCircle, Monitor } from 'lucide-react';
import { GlassCard, GlassButton, GlassInput, GlassToggle } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';
import { isElectron } from '@/lib/platform';

export function LauncherPage() {
  const { appSettings, updateAppSettings, setView } = useEditorStore();
  const [launchResult, setLaunchResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [launching, setLaunching] = useState(false);

  const handleLaunch = async () => {
    setLaunching(true);
    setLaunchResult(null);
    try {
      if (isElectron) {
        const res = await window.kinkyAPI!.launchGame(appSettings.gamePath);
        if (res.success) {
          setLaunchResult({ type: 'success', message: `Game launched: ${res.path}` });
        } else {
          setLaunchResult({ type: 'error', message: res.error ?? 'Game not found' });
        }
      } else {
        setLaunchResult({
          type: 'error',
          message: 'Game launch only works in desktop app. Open with npm start or KinkyEditor.bat.',
        });
      }
    } finally {
      setLaunching(false);
    }
  };

  const handlePickGame = async () => {
    if (window.kinkyAPI?.pickFolder) {
      const folder = await window.kinkyAPI.pickFolder();
      if (folder) updateAppSettings({ gamePath: folder });
    }
  };

  const handleOpenMods = () => {
    window.kinkyAPI?.openFolder(appSettings.modsPath);
  };

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500/30 to-orange-500/20 flex items-center justify-center">
            <Rocket size={24} className="text-orange-300" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold">Launcher</h1>
            <p className="text-white/40 text-sm">Launch Kinky Dungeon, manage mods folder</p>
          </div>
        </div>

        {isElectron ? (
          <>
            <GlassCard className="p-6 mb-4 bg-gradient-to-br from-accent/10 to-transparent">
              <GlassButton
                size="lg"
                className="w-full mb-4"
                icon={<Play size={20} />}
                loading={launching}
                onClick={handleLaunch}
              >
                Launch Game
              </GlassButton>

              {launchResult && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`flex items-center gap-2 p-3 rounded-xl text-sm mb-4 ${
                    launchResult.type === 'success' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-red-500/10 text-red-300'
                  }`}
                >
                  {launchResult.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                  {launchResult.message}
                </motion.div>
              )}

              <p className="text-xs text-white/30 text-center">
                If game not found, you'll be asked to select exe file
              </p>
            </GlassCard>

            <GlassCard className="p-5 space-y-4 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Settings size={16} className="text-white/40" />
                <h3 className="font-semibold text-white/70">Paths</h3>
              </div>

              <GlassInput
                label="Game Folder"
                value={appSettings.gamePath}
                onChange={(v) => updateAppSettings({ gamePath: v })}
                hint="Kinky_Dungeon_v5.5.0-win_64 folder"
              />

              <GlassButton variant="secondary" size="sm" onClick={handlePickGame}>
                Select Folder
              </GlassButton>

              <GlassInput
                label="Mods Folder"
                value={appSettings.modsPath}
                onChange={(v) => updateAppSettings({ modsPath: v })}
              />

              <GlassButton variant="secondary" size="sm" icon={<FolderOpen size={14} />} onClick={handleOpenMods}>
                Open Mods Folder
              </GlassButton>

              <GlassToggle
                label="Auto-deploy on export to Mods"
                checked={appSettings.autoDeploy}
                onChange={(v) => updateAppSettings({ autoDeploy: v })}
              />
            </GlassCard>
          </>
        ) : (
          <GlassCard className="p-6 mb-4 bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20">
            <div className="flex items-start gap-3">
              <Monitor size={20} className="text-amber-300 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-200 mb-1">Desktop App Required</h3>
                <p className="text-sm text-white/50 mb-4">
                  To launch game and deploy directly to Mods folder, use Electron version.
                  Double-click <code className="text-accent-light">KinkyEditor.bat</code> file in project folder
                  or run <code className="text-accent-light">npm start</code> in terminal.
                </p>
                <GlassButton variant="secondary" icon={<FolderOpen size={16} />} onClick={() => setView('export')}>
                  Export as ZIP
                </GlassButton>
              </div>
            </div>
          </GlassCard>
        )}

        <GlassCard className="p-5">
          <h3 className="font-semibold text-white/70 mb-3">Installation Guide</h3>
          <ol className="space-y-2 text-sm text-white/45 list-decimal list-inside">
            <li>Create your mod in editor (restraints, models, sprites...)</li>
            <li>Convert PNG sprites to texture atlas with Atlas Packer</li>
            <li>Export → Save ZIP or deploy to Mods folder</li>
            <li>Launch game from Launcher — mod loads automatically</li>
          </ol>
        </GlassCard>
      </motion.div>
    </div>
  );
}
