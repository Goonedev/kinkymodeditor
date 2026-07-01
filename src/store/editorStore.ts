import type {
  ModManifest,
  ModProject,
  ModSettingDef,
  ModelDef,
  RestraintDef,
  TextKeyDef,
  AssetFile,
  AppSettings,
  EditorView,
} from '@/types/mod';
import type { RestraintImportResult } from '@/lib/restraintImporter';
import { DEFAULT_APP_SETTINGS, DEFAULT_MANIFEST } from '@/types/mod';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

function uid() {
  return crypto.randomUUID();
}

export function createEmptyProject(name = 'MyMod'): ModProject {
  const scriptName = `${name.replace(/\s+/g, '')}.ks`;
  return {
    id: uid(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    scriptFileName: scriptName,
    manifest: {
      ...DEFAULT_MANIFEST,
      modname: name,
      fileorder: [scriptName],
    },
    restraints: [],
    models: [],
    textKeys: [],
    modSettings: [],
    assets: [],
    customScript: '',
  };
}

interface EditorState {
  projects: ModProject[];
  activeProjectId: string | null;
  currentView: EditorView;
  appSettings: AppSettings;
  sidebarCollapsed: boolean;
  refreshKey: number;

  setView: (view: EditorView) => void;
  toggleSidebar: () => void;
  createProject: (name: string, template?: 'blank' | 'restraint' | 'settings' | 'text') => void;
  loadProject: (id: string) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string) => void;
  updateManifest: (manifest: Partial<ModManifest>) => void;
  setScriptFileName: (name: string) => void;
  setCustomScript: (script: string) => void;

  addRestraint: (restraint: Omit<RestraintDef, 'id'>) => void;
  updateRestraint: (id: string, data: Partial<RestraintDef>) => void;
  removeRestraint: (id: string) => void;

  addModel: (model: Omit<ModelDef, 'id'>) => void;
  updateModel: (id: string, data: Partial<ModelDef>) => void;
  removeModel: (id: string) => void;

  addTextKey: (key: Omit<TextKeyDef, 'id'>) => void;
  updateTextKey: (id: string, data: Partial<TextKeyDef>) => void;
  removeTextKey: (id: string) => void;

  addModSetting: (setting: Omit<ModSettingDef, 'id'>) => void;
  updateModSetting: (id: string, data: Partial<ModSettingDef>) => void;
  removeModSetting: (id: string) => void;

  addAsset: (asset: Omit<AssetFile, 'id'>) => void;
  updateAsset: (id: string, data: Partial<AssetFile>) => void;
  removeAsset: (id: string) => void;

  importRestraintBundle: (result: RestraintImportResult) => void;
  importModFromZip: (file: File) => Promise<void>;

  updateAppSettings: (settings: Partial<AppSettings>) => void;
  getActiveProject: () => ModProject | null;
  touchProject: () => void;
}

function withTemplate(project: ModProject, template: string): ModProject {
  const modKey = project.manifest.modname.replace(/\s+/g, '');
  if (template === 'restraint') {
    project.restraints.push({
      id: uid(),
      name: `${modKey}Restraint`,
      displayName: 'Custom Restraint',
      flavorText: 'A custom restraint added by your mod.',
      functionText: 'Provides unique bondage properties.',
      group: 'ItemMouth',
      model: `${modKey}Model`,
      asset: modKey,
      preview: modKey,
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
    });
    project.models.push({
      id: uid(),
      name: `${modKey}Model`,
      folder: modKey,
      group: 'Mouth',
      topLevel: true,
      restraint: true,
      categories: ['Restraints'],
      addPose: ['FaceGag'],
      layers: [{
        id: uid(),
        name: 'MainLayer',
        sprite: 'MainSprite',
        folder: modKey,
        layer: 'Gag',
        priority: 1,
        offsetX: 942,
        offsetY: 200,
      }],
    });
  }
  if (template === 'settings') {
    project.modSettings.push({
      id: uid(),
      type: 'boolean',
      refvar: 'enabled',
      label: 'Mod Enabled',
      defaultValue: true,
    });
    project.modSettings.push({
      id: uid(),
      type: 'range',
      refvar: 'intensity',
      label: 'Effect Intensity',
      defaultValue: 0.5,
      rangeLow: 0,
      rangeHigh: 1,
      stepCount: 0.05,
    });
  }
  if (template === 'text') {
    project.textKeys.push({
      id: uid(),
      key: `KDModButton${modKey}`,
      text: `${project.manifest.modname} Settings`,
    });
  }
  return project;
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      projects: [],
      activeProjectId: null,
      currentView: 'home',
      appSettings: DEFAULT_APP_SETTINGS,
      sidebarCollapsed: false,
      refreshKey: 0,

      setView: (view) => set({ currentView: view }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      createProject: (name, template = 'blank') => {
        let project = createEmptyProject(name);
        if (template !== 'blank') {
          project = withTemplate(project, template);
        }
        
        const newState = {
          projects: [project, ...get().projects],
          activeProjectId: project.id,
          currentView: 'overview' as EditorView,
          refreshKey: get().refreshKey + 1,
        };
        
        set(newState);
        
        // Manually save to localStorage immediately
        try {
          const stateToSave = {
            projects: newState.projects.map((p) => ({
              ...p,
              assets: p.assets.map(({ blob, ...rest }) => rest),
            })),
            appSettings: get().appSettings,
          };
          localStorage.setItem('kinkyeditor-storage', JSON.stringify({ state: stateToSave, version: 0 }));
        } catch (e) {
          console.error('Failed to save to localStorage:', e);
        }
      },

      loadProject: (id) => set({ activeProjectId: id, currentView: 'overview' }),

      deleteProject: (id) =>
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          activeProjectId: s.activeProjectId === id ? null : s.activeProjectId,
          currentView: s.activeProjectId === id ? 'home' : s.currentView,
        })),

      duplicateProject: (id) => {
        const source = get().projects.find((p) => p.id === id);
        if (!source) return;
        const copy: ModProject = {
          ...structuredClone(source),
          id: uid(),
          manifest: { ...source.manifest, modname: `${source.manifest.modname} Copy` },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({
          projects: [copy, ...s.projects],
          activeProjectId: copy.id,
          currentView: 'overview',
        }));
      },

      updateManifest: (manifest) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, manifest: { ...p.manifest, ...manifest }, updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      setScriptFileName: (name) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? {
                  ...p,
                  scriptFileName: name,
                  manifest: { ...p.manifest, fileorder: [name] },
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
        }));
      },

      setCustomScript: (script) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, customScript: script, updatedAt: new Date().toISOString() } : p
          ),
        }));
      },

      addRestraint: (restraint) => {
        const id = get().activeProjectId;
        if (!id) return;
        
        const restraintId = uid();
        const modelId = uid();
        const layerId = uid();
        
        // Create the restraint
        const newRestraint = { ...restraint, id: restraintId };
        
        // Auto-create corresponding model
        const modelName = `${restraint.name}Model`;
        const folder = restraint.name.endsWith('s') ? restraint.name : `${restraint.name}s`;
        
        // Determine layer and group from restraint group
        let layer = 'Gag';
        let modelGroup = 'Mouth';
        let addPose: string[] = ['FaceGag'];
        
        if (restraint.group === 'ItemArms') {
          layer = 'Arms';
          modelGroup = 'Arms';
          addPose = [];
        } else if (restraint.group === 'ItemLegs') {
          layer = 'Legs';
          modelGroup = 'Legs';
          addPose = [];
        } else if (restraint.group === 'ItemFeet') {
          layer = 'Feet';
          modelGroup = 'Feet';
          addPose = [];
        } else if (restraint.group === 'ItemHands') {
          layer = 'Hands';
          modelGroup = 'Hands';
          addPose = [];
        } else if (restraint.group === 'ItemHead') {
          layer = 'Mask';
          modelGroup = 'OverHead';
          addPose = [];
        } else if (restraint.group === 'ItemNeck') {
          layer = 'Collar';
          modelGroup = 'Neck';
          addPose = [];
        } else if (restraint.group === 'ItemTorso') {
          layer = 'Torso';
          modelGroup = 'Torso';
          addPose = [];
        }
        
        const newModel = {
          id: modelId,
          name: modelName,
          folder,
          group: modelGroup,
          topLevel: true,
          restraint: true,
          categories: ['Restraints'],
          addPose,
          layers: [{
            id: layerId,
            name: restraint.name,
            sprite: restraint.name,
            folder,
            layer,
            priority: 1,
            offsetX: 942,
            offsetY: 200,
          }],
        };
        
        // Update the restraint to reference the new model
        newRestraint.model = modelName;
        
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { 
                  ...p, 
                  restraints: [...p.restraints, newRestraint],
                  models: [...p.models, newModel],
                  updatedAt: new Date().toISOString() 
                }
              : p
          ),
        }));
      },

      updateRestraint: (rid, data) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? {
                  ...p,
                  restraints: p.restraints.map((r) => (r.id === rid ? { ...r, ...data } : r)),
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
        }));
      },

      removeRestraint: (rid) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, restraints: p.restraints.filter((r) => r.id !== rid), updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      addModel: (model) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, models: [...p.models, { ...model, id: uid(), layers: model.layers.map((l) => ({ ...l, id: uid() })) }], updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      updateModel: (mid, data) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? {
                  ...p,
                  models: p.models.map((m) => (m.id === mid ? { ...m, ...data } : m)),
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
        }));
      },

      removeModel: (mid) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, models: p.models.filter((m) => m.id !== mid), updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      addTextKey: (key) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, textKeys: [...p.textKeys, { ...key, id: uid() }], updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      updateTextKey: (kid, data) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? {
                  ...p,
                  textKeys: p.textKeys.map((k) => (k.id === kid ? { ...k, ...data } : k)),
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
        }));
      },

      removeTextKey: (kid) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, textKeys: p.textKeys.filter((k) => k.id !== kid), updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      addModSetting: (setting) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, modSettings: [...p.modSettings, { ...setting, id: uid() }], updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      updateModSetting: (sid, data) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? {
                  ...p,
                  modSettings: p.modSettings.map((ms) => (ms.id === sid ? { ...ms, ...data } : ms)),
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
        }));
      },

      removeModSetting: (sid) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, modSettings: p.modSettings.filter((ms) => ms.id !== sid), updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      addAsset: (asset) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, assets: [...p.assets, { ...asset, id: uid() }], updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      updateAsset: (aid, data) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? {
                  ...p,
                  assets: p.assets.map((a) => (a.id === aid ? { ...a, ...data } : a)),
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
        }));
      },

      removeAsset: (aid) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, assets: p.assets.filter((a) => a.id !== aid), updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      importRestraintBundle: (result) => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) => {
            if (p.id !== id) return p;
            const loaderMarker = result.atlasLoaderScript.split('\n')[0];
            const hasLoader = p.customScript.includes(loaderMarker);
            return {
              ...p,
              restraints: [
                ...p.restraints,
                ...result.restraints.map((r) => ({ ...r, id: uid() })),
              ],
              models: [
                ...p.models,
                ...result.models.map((m) => ({
                  ...m,
                  id: uid(),
                  layers: m.layers.map((l) => ({ ...l, id: uid() })),
                })),
              ],
              assets: [
                ...p.assets,
                ...result.assets.map((a) => ({ ...a, id: uid() })),
              ],
              customScript: hasLoader ? p.customScript : `${result.atlasLoaderScript}\n${p.customScript}`.trim(),
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      importModFromZip: async (file: File) => {
        const JSZip = (await import('jszip')).default;
        const { parseModels, parseTextKeys, convertToModelDef, convertToTextKeyDef } = await import('@/lib/ksParser');
        const zip = await JSZip.loadAsync(file);
        
        // Check for KinkyEditor metadata
        const metadataFile = zip.file('.kinkyeditor-metadata.json');
        if (metadataFile) {
          // Import from KinkyEditor export
          const metadataText = await metadataFile.async('text');
          const metadata = JSON.parse(metadataText);
          
          if (metadata.__kinkyeditor_metadata && metadata.project) {
            const projectData = metadata.project;
            const project = createEmptyProject(projectData.manifest.modname);
            
            // Restore project data
            project.manifest = projectData.manifest;
            project.scriptFileName = projectData.scriptFileName;
            project.restraints = projectData.restraints || [];
            project.models = projectData.models || [];
            project.textKeys = projectData.textKeys || [];
            project.modSettings = projectData.modSettings || [];
            project.customScript = projectData.customScript || '';
            
            // Load assets
            const assets: Omit<AssetFile, 'id'>[] = [];
            for (const assetPath of projectData.assetPaths || []) {
              const zipEntry = zip.file(assetPath);
              if (!zipEntry) continue;
              
              const blob = await zipEntry.async('blob');
              const type = assetPath.toLowerCase().endsWith('.png') ? 'image' :
                           assetPath.toLowerCase().endsWith('.ogg') ? 'audio' :
                           assetPath.toLowerCase().endsWith('.json') ? 'atlas' :
                           assetPath.toLowerCase().endsWith('.csv') ? 'translation' : 'other';
              
              let dataUrl: string | undefined;
              if (type === 'image') {
                dataUrl = await new Promise((resolve) => {
                  const reader = new FileReader();
                  reader.onload = () => resolve(reader.result as string);
                  reader.readAsDataURL(blob);
                });
              }
              
              assets.push({
                path: assetPath,
                name: assetPath.split('/').pop() || assetPath,
                type,
                blob,
                dataUrl,
              });
            }
            
            project.assets = assets.map(a => ({ ...a, id: uid() }));
            
            // Force immediate persist to localStorage
            const newState = {
              projects: [project, ...get().projects],
              activeProjectId: project.id,
              currentView: 'overview' as EditorView,
              refreshKey: get().refreshKey + 1,
            };
            
            set(newState);
            
            // Manually save to localStorage immediately
            try {
              const stateToSave = {
                projects: newState.projects.map((p) => ({
                  ...p,
                  assets: p.assets.map(({ blob, ...rest }) => rest),
                })),
                appSettings: get().appSettings,
              };
              localStorage.setItem('kinkyeditor-storage', JSON.stringify({ state: stateToSave, version: 0 }));
            } catch (e) {
              console.error('Failed to save to localStorage:', e);
            }
            return;
          }
        }
        
        // Fallback: Import from generic mod.json with KS parsing
        const modJsonFile = zip.file('mod.json');
        if (!modJsonFile) throw new Error('mod.json not found in ZIP');
        
        const modJsonText = await modJsonFile.async('text');
        const modJson = JSON.parse(modJsonText);
        
        const project = createEmptyProject(modJson.modname || 'ImportedMod');
        project.manifest = {
          modname: modJson.modname || 'ImportedMod',
          moddesc: modJson.moddesc || '',
          author: modJson.author || '',
          modbuild: modJson.modbuild || '1.0.0',
          gamemajor: modJson.gamemajor || 5,
          gameminor: modJson.gameminor || 5,
          gamepatch_min: modJson.gamepatch_min || -1,
          gamepatch_max: modJson.gamepatch_max || -1,
          priority: modJson.priority || 0,
          fileorder: modJson.fileorder || [],
        };
        
        // Read and parse ALL .ks script files
        let allKsContent = '';
        for (const [path, zipEntry] of Object.entries(zip.files)) {
          if (!zipEntry.dir && path.toLowerCase().endsWith('.ks')) {
            const content = await zipEntry.async('text');
            allKsContent += `\n${content}`;
            
            // Keep custom script from main file
            if (path === modJson.fileorder?.[0]) {
              project.customScript = content;
              project.scriptFileName = path;
            }
          }
        }
        
        // Parse models and text keys from KS files
        try {
          const parsedModels = parseModels(allKsContent);
          project.models = parsedModels.map(m => ({
            ...convertToModelDef(m),
            id: uid(),
            layers: convertToModelDef(m).layers.map(l => ({ ...l, id: uid() }))
          }));
          
          const parsedTextKeys = parseTextKeys(allKsContent);
          project.textKeys = parsedTextKeys.map(tk => ({
            ...convertToTextKeyDef(tk),
            id: uid()
          }));
        } catch (e) {
          console.warn('Failed to parse KS files:', e);
        }
        
        // Load all assets (preserve file paths)
        const assets: Omit<AssetFile, 'id'>[] = [];
        for (const [path, zipEntry] of Object.entries(zip.files)) {
          if (zipEntry.dir || path === 'mod.json' || path.toLowerCase().endsWith('.ks') || path === '.kinkyeditor-metadata.json') continue;
          
          const blob = await zipEntry.async('blob');
          const type = path.toLowerCase().endsWith('.png') ? 'image' :
                       path.toLowerCase().endsWith('.ogg') ? 'audio' :
                       path.toLowerCase().endsWith('.json') ? 'atlas' :
                       path.toLowerCase().endsWith('.csv') ? 'translation' : 'other';
          
          let dataUrl: string | undefined;
          if (type === 'image') {
            dataUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.readAsDataURL(blob);
            });
          }
          
          assets.push({
            path,
            name: path.split('/').pop() || path,
            type,
            blob,
            dataUrl,
          });
        }
        
        project.assets = assets.map(a => ({ ...a, id: uid() }));
        
        // Force immediate persist to localStorage
        const newState = {
          projects: [project, ...get().projects],
          activeProjectId: project.id,
          currentView: 'overview' as EditorView,
          refreshKey: get().refreshKey + 1,
        };
        
        set(newState);
        
        // Manually save to localStorage immediately
        try {
          const stateToSave = {
            projects: newState.projects.map((p) => ({
              ...p,
              assets: p.assets.map(({ blob, ...rest }) => rest),
            })),
            appSettings: get().appSettings,
          };
          localStorage.setItem('kinkyeditor-storage', JSON.stringify({ state: stateToSave, version: 0 }));
        } catch (e) {
          console.error('Failed to save to localStorage:', e);
        }
      },

      updateAppSettings: (settings) =>
        set((s) => ({ appSettings: { ...s.appSettings, ...settings } })),

      getActiveProject: () => {
        const { projects, activeProjectId } = get();
        return projects.find((p) => p.id === activeProjectId) ?? null;
      },

      touchProject: () => {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, updatedAt: new Date().toISOString() } : p
          ),
        }));
      },
    }),
    {
      name: 'kinkyeditor-storage',
      partialize: (state) => ({
        projects: state.projects.map((p) => ({
          ...p,
          assets: p.assets.map(({ blob, ...rest }) => rest),
        })),
        appSettings: state.appSettings,
      }),
    }
  )
);
