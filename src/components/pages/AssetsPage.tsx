import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Trash2, Image, Music, FileText, File, AlertCircle, CheckCircle2, Box } from 'lucide-react';
import { GlassCard, GlassButton, GlassInput, Badge } from '@/components/ui/Glass';
import { useEditorStore } from '@/store/editorStore';
import type { AssetFile } from '@/types/mod';

function detectAssetType(path: string, mime: string): AssetFile['type'] {
  if (path.includes('TextureAtlas') || path.endsWith('.json')) return 'atlas';
  if (path.includes('Translations') || path.endsWith('.csv')) return 'translation';
  if (mime.startsWith('audio/') || path.endsWith('.ogg')) return 'audio';
  if (mime.startsWith('image/') || path.endsWith('.png')) return 'image';
  return 'other';
}

const typeIcons = {
  image: Image,
  audio: Music,
  atlas: FileText,
  translation: FileText,
  other: File,
};

export function AssetsPage() {
  const { activeProjectId, projects, addAsset, updateAsset, removeAsset } = useEditorStore();
  const project = projects.find(p => p.id === activeProjectId);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [view, setView] = useState<'layers' | 'all'>('layers');

  const processFiles = useCallback(async (files: FileList | File[]) => {
    if (!project) return;
    for (const file of Array.from(files)) {
      let path = file.name;
      
      // Auto-detect path based on file type
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.ogg')) {
        path = `Audio/${file.name}`;
      } else if (lower.endsWith('.png')) {
        // Try to match with a model folder
        const fileName = file.name.replace('.png', '');
        const matchingModel = project.models.find(m => 
          m.layers.some(l => l.sprite === fileName || l.name === fileName)
        );
        if (matchingModel) {
          path = `Models/${matchingModel.folder}/${file.name}`;
        } else {
          path = `Models/${file.name}`;
        }
      } else if (lower.endsWith('.json')) {
        path = `TextureAtlas/${file.name}`;
      } else if (lower.endsWith('.csv')) {
        path = `Translations/${file.name}`;
      }
      
      const dataUrl = file.type.startsWith('image/') ? await fileToDataUrl(file) : undefined;
      addAsset({
        path,
        name: file.name,
        type: detectAssetType(path, file.type),
        blob: file,
        dataUrl,
      });
    }
  }, [project, addAsset]);

  if (!project) return null;

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) processFiles(e.dataTransfer.files);
  };

  // Build layer-asset mapping
  const layerAssets = project.models.flatMap(model => 
    model.layers.map(layer => {
      const expectedPath = `Models/${layer.folder}/${layer.sprite}.png`;
      const asset = project.assets.find(a => a.path === expectedPath);
      return {
        modelName: model.name,
        modelFolder: model.folder,
        layerName: layer.name,
        layerSprite: layer.sprite,
        expectedPath,
        asset,
        missing: !asset,
      };
    })
  );

  // Other assets not tied to layers
  const layerPaths = new Set(layerAssets.map(la => la.expectedPath));
  const otherAssets = project.assets.filter(a => !layerPaths.has(a.path));

  const missingCount = layerAssets.filter(la => la.missing).length;

  return (
    <div className="p-6 lg:p-8 overflow-y-auto h-full">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold mb-1">Assets & Files</h1>
        <p className="text-white/40 text-sm">Sprites linked to models + additional files</p>
        <div className="flex gap-2 mt-3">
          <Badge color={view === 'layers' ? 'purple' : undefined}>
            <button onClick={() => setView('layers')}>
              By Model Layers ({layerAssets.length})
            </button>
          </Badge>
          <Badge color={view === 'all' ? 'purple' : undefined}>
            <button onClick={() => setView('all')}>
              All Files ({project.assets.length})
            </button>
          </Badge>
          {missingCount > 0 && (
            <Badge color="pink">
              <AlertCircle size={12} className="mr-1" />
              {missingCount} Missing
            </Badge>
          )}
        </div>
      </div>

      <motion.div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        animate={{ borderColor: dragOver ? 'rgba(168, 85, 247, 0.6)' : 'rgba(255,255,255,0.08)' }}
        className={`glass rounded-2xl border-2 border-dashed p-8 text-center mb-6 transition-colors ${dragOver ? 'bg-accent/10' : ''}`}
      >
        <Upload size={28} className="mx-auto mb-2 text-accent-light opacity-60" />
        <p className="text-white/50 mb-3 text-sm">Drag PNG, OGG, JSON files or click to browse</p>
        <GlassButton variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
          Select Files
        </GlassButton>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".png,.ogg,.json,.csv"
          className="hidden"
          onChange={(e) => e.target.files && processFiles(e.target.files)}
        />
      </motion.div>

      {view === 'layers' ? (
        <div className="space-y-6 max-w-4xl">
          {project.models.length === 0 ? (
            <GlassCard className="p-8 text-center text-white/35">
              <Box size={32} className="mx-auto mb-2 opacity-50" />
              No models yet — add models first, then upload sprites
            </GlassCard>
          ) : (
            project.models.map(model => (
              <div key={model.id} className="space-y-2">
                <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider flex items-center gap-2">
                  <Box size={14} />
                  {model.name} → Models/{model.folder}/
                </h3>
                <div className="grid gap-2">
                  {model.layers.map(layer => {
                    const expectedPath = `Models/${layer.folder}/${layer.sprite}.png`;
                    const asset = project.assets.find(a => a.path === expectedPath);
                    const missing = !asset;

                    return (
                      <GlassCard key={layer.id} className={`p-3 ${missing ? 'border border-red-500/20' : 'border border-emerald-500/20'}`}>
                        <div className="flex items-center gap-3">
                          {missing ? (
                            <div className="w-12 h-12 rounded-lg glass flex items-center justify-center">
                              <AlertCircle size={20} className="text-red-400" />
                            </div>
                          ) : asset?.dataUrl ? (
                            <img src={asset.dataUrl} alt={layer.name} className="w-12 h-12 rounded-lg object-cover glass" />
                          ) : (
                            <div className="w-12 h-12 rounded-lg glass flex items-center justify-center">
                              <CheckCircle2 size={20} className="text-emerald-400" />
                            </div>
                          )}
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-sm">{layer.name}</p>
                              {missing ? (
                                <Badge color="pink">Missing</Badge>
                              ) : (
                                <Badge color="green">Linked</Badge>
                              )}
                            </div>
                            <p className="text-xs text-white/30 font-mono">{expectedPath}</p>
                          </div>

                          {!missing && asset && (
                            <GlassButton variant="ghost" size="sm" onClick={() => removeAsset(asset.id)}>
                              <Trash2 size={14} className="text-red-400" />
                            </GlassButton>
                          )}
                        </div>
                      </GlassCard>
                    );
                  })}
                </div>
              </div>
            ))
          )}

          {otherAssets.length > 0 && (
            <div className="space-y-2 pt-4 border-t border-white/5">
              <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider">
                Other Files ({otherAssets.length})
              </h3>
              <div className="grid gap-2">
                {otherAssets.map(asset => {
                  const Icon = typeIcons[asset.type];
                  return (
                    <GlassCard key={asset.id} className="p-3">
                      <div className="flex items-center gap-3">
                        {asset.dataUrl ? (
                          <img src={asset.dataUrl} alt={asset.name} className="w-12 h-12 rounded-lg object-cover glass" />
                        ) : (
                          <div className="w-12 h-12 rounded-lg glass flex items-center justify-center">
                            <Icon size={20} className="text-white/30" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{asset.name}</p>
                          <GlassInput
                            label=""
                            value={asset.path}
                            onChange={(v) => updateAsset(asset.id, { path: v })}
                            className="mt-1 text-xs"
                          />
                        </div>
                        <GlassButton variant="ghost" size="sm" onClick={() => removeAsset(asset.id)}>
                          <Trash2 size={14} className="text-red-400" />
                        </GlassButton>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-3 max-w-3xl">
          {project.assets.length === 0 ? (
            <GlassCard className="p-6 text-center text-white/35">
              No files yet — upload sprites, audio, or other assets
            </GlassCard>
          ) : (
            project.assets.map((asset) => {
              const Icon = typeIcons[asset.type];
              return (
                <GlassCard key={asset.id} className="p-4">
                  <div className="flex items-start gap-4">
                    {asset.dataUrl ? (
                      <img src={asset.dataUrl} alt={asset.name} className="w-16 h-16 rounded-lg object-cover glass" />
                    ) : (
                      <div className="w-16 h-16 rounded-lg glass flex items-center justify-center">
                        <Icon size={24} className="text-white/30" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{asset.name}</p>
                      <GlassInput
                        label="ZIP Path"
                        value={asset.path}
                        onChange={(v) => updateAsset(asset.id, { path: v })}
                        className="mt-2"
                      />
                    </div>
                    <GlassButton variant="ghost" size="sm" onClick={() => removeAsset(asset.id)}>
                      <Trash2 size={16} className="text-red-400" />
                    </GlassButton>
                  </div>
                </GlassCard>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}
