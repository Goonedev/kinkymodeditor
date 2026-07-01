import { useCallback, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers, Upload, Trash2, Download, PackagePlus, ZoomIn, ZoomOut,
  Grid3X3, Sparkles, Image as ImageIcon, FileJson, RefreshCw, ArrowLeft,
} from 'lucide-react';
import { GlassCard, GlassButton, GlassInput, GlassSelect, GlassToggle } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';
import {
  type AtlasSpriteInput,
  type PackedAtlas,
  prepareSprites,
  packAtlas,
  downloadAtlasFiles,
} from '@/lib/atlasPacker';

export function AtlasPackerPage() {
  const { activeProjectId, projects, addAsset, setView } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sprites, setSprites] = useState<AtlasSpriteInput[]>([]);
  const [atlases, setAtlases] = useState<PackedAtlas[]>([]);
  const [packing, setPacking] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(0.5);
  const [selectedAtlas, setSelectedAtlas] = useState(0);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [atlasName, setAtlasName] = useState('texture-0');
  const [maxSize, setMaxSize] = useState('2048');
  const [sourceW, setSourceW] = useState('641');
  const [sourceH, setSourceH] = useState('664');
  const [trimTransparency, setTrimTransparency] = useState(true);
  const [padding, setPadding] = useState('2');

  const processFiles = useCallback(async (files: FileList | File[]) => {
    try {
      const newSprites = await prepareSprites(Array.from(files), {
        sourceWidth: parseInt(sourceW) || 641,
        sourceHeight: parseInt(sourceH) || 664,
        trimTransparency,
      });
      setSprites((prev) => [...prev, ...newSprites]);
      setAtlases([]);
      setMessage(null);
    } catch (err) {
      setMessage({ type: 'error', text: String(err) });
    }
  }, [sourceW, sourceH, trimTransparency]);

  const handlePack = async () => {
    if (sprites.length === 0) return;
    setPacking(true);
    setMessage(null);
    try {
      const result = await packAtlas(sprites, {
        atlasName,
        maxWidth: parseInt(maxSize) || 2048,
        maxHeight: parseInt(maxSize) || 2048,
        padding: parseInt(padding) || 2,
        sourceWidth: parseInt(sourceW) || 641,
        sourceHeight: parseInt(sourceH) || 664,
        trimTransparency,
      });
      setAtlases(result);
      setSelectedAtlas(0);
      setMessage({ type: 'success', text: `${result.length} atlases created — ${sprites.length} sprites packed` });
    } catch (err) {
      setMessage({ type: 'error', text: String(err) });
    } finally {
      setPacking(false);
    }
  };

  const handleAddToProject = () => {
    if (!project || atlases.length === 0) return;
    for (const atlas of atlases) {
      addAsset({
        path: `TextureAtlas/${atlas.name}.png`,
        name: `${atlas.name}.png`,
        type: 'image',
        blob: atlas.pngBlob,
        dataUrl: atlas.canvas.toDataURL('image/png'),
      });
      addAsset({
        path: `TextureAtlas/${atlas.name}.json`,
        name: `${atlas.name}.json`,
        type: 'atlas',
        blob: atlas.jsonBlob,
      });
    }
    setMessage({ type: 'success', text: `${atlases.length * 2} files added to project (TextureAtlas/)` });
  };

  const currentAtlas = atlases[selectedAtlas];

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            {!activeProjectId && (
              <GlassButton variant="ghost" size="sm" onClick={() => setView('home')}>
                <ArrowLeft size={16} />
              </GlassButton>
            )}
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/30 to-cyan-500/20 flex items-center justify-center">
              <Layers size={24} className="text-emerald-300" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold">Atlas Packer</h1>
              <p className="text-white/40 text-sm">Convert PNG sprites to PixiJS texture atlas</p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <GlassButton
              variant="secondary"
              icon={<RefreshCw size={16} />}
              onClick={handlePack}
              loading={packing}
              disabled={sprites.length === 0}
            >
              Pack
            </GlassButton>
            {atlases.length > 0 && (
              <>
                <GlassButton
                  variant="secondary"
                  icon={<Download size={16} />}
                  onClick={() => atlases.forEach(downloadAtlasFiles)}
                >
                  Download
                </GlassButton>
                {project && (
                  <GlassButton
                    icon={<PackagePlus size={16} />}
                    onClick={handleAddToProject}
                  >
                    Add to Project
                  </GlassButton>
                )}
              </>
            )}
          </div>
        </div>

        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`mb-4 p-3 rounded-xl text-sm ${
                message.type === 'success' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-red-500/10 text-red-300 border border-red-500/20'
              }`}
            >
              {message.text}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1 space-y-4">
            <GlassCard className="p-5 space-y-4">
              <h3 className="font-semibold text-white/70 flex items-center gap-2">
                <Grid3X3 size={16} className="text-accent-light" />
                Settings
              </h3>
              <GlassInput label="Atlas Name" value={atlasName} onChange={setAtlasName} hint="texture-0, mod-atlas-0..." />
              <GlassSelect
                label="Max Atlas Size"
                value={maxSize}
                onChange={setMaxSize}
                options={[
                  { value: '1024', label: '1024 × 1024' },
                  { value: '2048', label: '2048 × 2048' },
                  { value: '4096', label: '4096 × 4096' },
                ]}
              />
              <div className="grid grid-cols-2 gap-3">
                <GlassInput label="Source Width" value={sourceW} onChange={setSourceW} type="number" />
                <GlassInput label="Source Height" value={sourceH} onChange={setSourceH} type="number" />
              </div>
              <GlassInput label="Padding (px)" value={padding} onChange={setPadding} type="number" />
              <GlassToggle label="Trim transparency" checked={trimTransparency} onChange={setTrimTransparency} />
            </GlassCard>

            <motion.div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                if (e.dataTransfer.files.length) processFiles(e.dataTransfer.files);
              }}
              animate={{ borderColor: dragOver ? 'rgba(52, 211, 153, 0.6)' : 'rgba(255,255,255,0.08)' }}
              className={`glass rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${dragOver ? 'bg-emerald-500/10' : ''}`}
            >
              <Upload size={28} className="mx-auto mb-2 text-emerald-400 opacity-60" />
              <p className="text-white/45 text-sm mb-3">Drag PNG sprites or select</p>
              <GlassButton variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                Select Files
              </GlassButton>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && processFiles(e.target.files)}
              />
            </motion.div>
          </div>

          <div className="xl:col-span-2 space-y-4">
            <GlassCard className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white/70">
                  Sprite List
                  <span className="ml-2 text-accent-light">{sprites.length}</span>
                </h3>
                {sprites.length > 0 && (
                  <GlassButton variant="ghost" size="sm" onClick={() => { setSprites([]); setAtlases([]); }}>
                    <Trash2 size={14} className="text-red-400" /> Clear
                  </GlassButton>
                )}
              </div>

              {sprites.length === 0 ? (
                <div className="text-center py-8 text-white/30">
                  <ImageIcon size={32} className="mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No sprites yet</p>
                  <p className="text-xs mt-1">Upload PNG files from Models/ folder</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-64 overflow-y-auto">
                  {sprites.map((sprite) => (
                    <div key={sprite.id} className="glass rounded-xl p-2 group relative">
                      <div className="aspect-square rounded-lg bg-black/30 flex items-center justify-center overflow-hidden mb-2">
                        <img
                          src={sprite.image.src}
                          alt={sprite.name}
                          className="max-w-full max-h-full object-contain"
                          style={{ imageRendering: 'pixelated' }}
                        />
                      </div>
                      <p className="text-[10px] truncate text-white/50">{sprite.name}</p>
                      <p className="text-[9px] text-white/25">{sprite.width}×{sprite.height}</p>
                      <button
                        onClick={() => setSprites((s) => s.filter((x) => x.id !== sprite.id))}
                        className="absolute top-1 right-1 w-6 h-6 rounded-lg bg-red-500/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                      >
                        <Trash2 size={12} className="text-red-300" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            {currentAtlas && (
              <GlassCard className="p-5">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                  <div>
                    <h3 className="font-semibold text-white/70 flex items-center gap-2">
                      <Sparkles size={16} className="text-cyan-300" />
                      Atlas Preview
                    </h3>
                    <p className="text-xs text-white/35 mt-1">
                      {currentAtlas.name} — {currentAtlas.width}×{currentAtlas.height}px
                      · {Object.keys(currentAtlas.json.frames).length} frame
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {atlases.length > 1 && (
                      <div className="flex gap-1">
                        {atlases.map((a, i) => (
                          <button
                            key={a.name}
                            onClick={() => setSelectedAtlas(i)}
                            className={`px-2 py-1 rounded-lg text-xs ${selectedAtlas === i ? 'bg-accent/30 text-accent-light' : 'glass text-white/40'}`}
                          >
                            {a.name}
                          </button>
                        ))}
                      </div>
                    )}
                    <GlassButton variant="ghost" size="sm" onClick={() => setPreviewZoom((z) => Math.max(0.15, z - 0.1))}>
                      <ZoomOut size={14} />
                    </GlassButton>
                    <span className="text-xs text-white/40 w-10 text-center">{Math.round(previewZoom * 100)}%</span>
                    <GlassButton variant="ghost" size="sm" onClick={() => setPreviewZoom((z) => Math.min(2, z + 0.1))}>
                      <ZoomIn size={14} />
                    </GlassButton>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0a0612] border border-white/5 overflow-auto max-h-[420px] p-4">
                  <div
                    className="inline-block checkerboard rounded-lg"
                    style={{
                      transform: `scale(${previewZoom})`,
                      transformOrigin: 'top left',
                    }}
                  >
                    <img
                      src={currentAtlas.canvas.toDataURL('image/png')}
                      alt="Atlas preview"
                      className="rounded-lg"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex gap-4 text-xs text-white/35">
                  <span className="flex items-center gap-1"><ImageIcon size={12} /> {currentAtlas.name}.png</span>
                  <span className="flex items-center gap-1"><FileJson size={12} /> {currentAtlas.name}.json</span>
                </div>
              </GlassCard>
            )}

            {!currentAtlas && sprites.length > 0 && (
              <GlassCard className="p-8 text-center bg-gradient-to-br from-emerald-500/5 to-cyan-500/5">
                <Layers size={40} className="mx-auto mb-3 text-emerald-400/50" />
                <p className="text-white/50 mb-4">{sprites.length} sprites ready — Click Pack button</p>
                <GlassButton icon={<Layers size={16} />} onClick={handlePack} loading={packing}>
                  Create Atlas
                </GlassButton>
              </GlassCard>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
