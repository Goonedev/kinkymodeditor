import JSZip from 'jszip';
import type { AssetFile, ModelDef, RestraintDef } from '@/types/mod';
import { packAtlas, prepareSprites } from '@/lib/atlasPacker';

export interface RestraintImportOptions {
  modName: string;
  group?: string;
  atlasName?: string;
}

export interface RestraintImportResult {
  restraints: Omit<RestraintDef, 'id'>[];
  models: (Omit<ModelDef, 'id' | 'layers'> & { layers: Omit<ModelDef['layers'][number], 'id'>[] })[];
  assets: Omit<AssetFile, 'id'>[];
  atlasLoaderScript: string;
  summary: string;
}

interface SpriteEntry {
  file: File;
  codeName: string;
  displayName: string;
  folder: string;
  spriteName: string;
  meta: ReturnType<typeof inferMeta>;
}

function sanitizeCodeName(raw: string): string {
  const cleaned = raw.replace(/\.(png|webp)$/i, '').replace(/[^a-zA-Z0-9_]/g, '');
  return cleaned || 'CustomRestraint';
}

function humanizeName(codeName: string): string {
  return codeName
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .trim();
}

function inferFolder(codeName: string): string {
  if (codeName.endsWith('s')) return codeName;
  if (/gag|Gag/.test(codeName)) return codeName.replace(/Gag.*/, 'Gags') || `${codeName}s`;
  return `${codeName}s`;
}

function inferMeta(codeName: string, filename: string) {
  const text = `${codeName} ${filename}`.toLowerCase();

  if (/gag|ball|ring|muzzle|panel|bit|plug|tape|wrap|mouth|collar.*gag/.test(text)) {
    return {
      group: 'ItemMouth',
      modelGroup: 'Mouth',
      layer: 'Gag',
      addPose: ['FaceGag'] as string[],
      gag: 0.45,
      categories: ['Restraints', 'Gags'],
    };
  }
  if (/cuff|arm|elbow|binder|strait/.test(text)) {
    return { group: 'ItemArms', modelGroup: 'Arms', layer: 'Arms', addPose: [] as string[], gag: 0, categories: ['Restraints'] };
  }
  if (/leg|ankle|thigh|knee|hobble/.test(text)) {
    return { group: 'ItemLegs', modelGroup: 'Legs', layer: 'Legs', addPose: [] as string[], gag: 0, categories: ['Restraints'] };
  }
  if (/boot|foot|shoe/.test(text)) {
    return { group: 'ItemFeet', modelGroup: 'Feet', layer: 'Feet', addPose: [] as string[], gag: 0, categories: ['Restraints'] };
  }
  if (/glove|hand|mitt/.test(text)) {
    return { group: 'ItemHands', modelGroup: 'Hands', layer: 'Hands', addPose: [] as string[], gag: 0, categories: ['Restraints'] };
  }
  if (/hood|mask|blind|head/.test(text)) {
    return { group: 'ItemHead', modelGroup: 'OverHead', layer: 'Mask', addPose: [] as string[], gag: 0, categories: ['Restraints'] };
  }
  if (/collar|neck|choker/.test(text)) {
    return { group: 'ItemNeck', modelGroup: 'Neck', layer: 'Torso', addPose: [] as string[], gag: 0, categories: ['Restraints'] };
  }
  if (/harness|torso|corset|binder/.test(text)) {
    return { group: 'ItemTorso', modelGroup: 'Torso', layer: 'Torso', addPose: [] as string[], gag: 0, categories: ['Restraints'] };
  }

  return { group: 'ItemMouth', modelGroup: 'Mouth', layer: 'Gag', addPose: ['FaceGag'], gag: 0, categories: ['Restraints'] };
}

function buildAtlasLoader(modName: string, atlasName: string): string {
  const alias = `${modName.replace(/\s+/g, '')}_${atlasName.replace(/[^a-zA-Z0-9]/g, '_')}`;
  return (
    `// === Atlas: ${atlasName} (auto-import) ===\n` +
    `try {\n` +
    `\tvar _ke_${alias} = PIXI.Assets.load({\n` +
    `\t\talias: "${alias}",\n` +
    `\t\tsrc: "TextureAtlas/${atlasName}.json",\n` +
    `\t\tloadParser: 'modAtlasLoader',\n` +
    `\t});\n` +
    `\tif (_ke_${alias} && typeof _ke_${alias}.catch === "function") {\n` +
    `\t\t_ke_${alias}.catch(function(ex) {\n` +
    `\t\t\tvoid 0&&console.warn("[${modName}] atlas preload rejected (non-fatal):", ex && ex.message);\n` +
    `\t\t});\n` +
    `\t}\n` +
    `} catch (ex) {\n` +
    `\tvoid 0&&console.warn("[${modName}] atlas preload threw (non-fatal):", ex && ex.message);\n` +
    `}\n`
  );
}

async function collectImageFiles(files: File[]): Promise<File[]> {
  const images: File[] = [];

  for (const file of files) {
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.png') || lower.endsWith('.webp')) {
      images.push(file);
      continue;
    }
    if (lower.endsWith('.zip')) {
      const zip = await JSZip.loadAsync(file);
      for (const [path, entry] of Object.entries(zip.files)) {
        if (entry.dir) continue;
        const entryLower = path.toLowerCase();
        if (entryLower.endsWith('.png') || entryLower.endsWith('.webp')) {
          const blob = await entry.async('blob');
          const baseName = path.split('/').pop() ?? path;
          images.push(new File([blob], baseName, { type: blob.type || 'image/png' }));
        }
      }
    }
  }

  return images;
}

function buildSpriteEntries(files: File[], overrideGroup?: string): SpriteEntry[] {
  return files.map((file) => {
    const codeName = sanitizeCodeName(file.name);
    const folder = inferFolder(codeName);
    const meta = inferMeta(codeName, file.name);
    if (overrideGroup) meta.group = overrideGroup;
    return {
      file,
      codeName,
      displayName: humanizeName(codeName),
      folder,
      spriteName: file.name.replace(/\.(png|webp)$/i, ''),
      meta,
    };
  });
}

export async function importRestraintsFromFiles(
  files: File[],
  options: RestraintImportOptions
): Promise<RestraintImportResult> {
  const imageFiles = await collectImageFiles(files);
  if (imageFiles.length === 0) {
    throw new Error('PNG, WEBP veya içinde sprite olan ZIP dosyası gerekli');
  }

  const modKey = options.modName.replace(/\s+/g, '');
  const atlasName = options.atlasName ?? `${modKey}-texture-0`;
  const entries = buildSpriteEntries(imageFiles, options.group);

  const sprites = await prepareSprites(
    entries.map((e) => e.file),
    { trimTransparency: true, sourceWidth: 641, sourceHeight: 664 }
  );

  for (let i = 0; i < sprites.length; i++) {
    sprites[i].path = `Models/${entries[i].folder}/${entries[i].file.name.replace(/\.webp$/i, '.png')}`;
    if (entries[i].file.name.toLowerCase().endsWith('.webp')) {
      sprites[i].name = entries[i].file.name.replace(/\.webp$/i, '.png');
    }
  }

  const atlases = await packAtlas(sprites, {
    atlasName,
    trimTransparency: true,
    sourceWidth: 641,
    sourceHeight: 664,
  });

  const assets: Omit<AssetFile, 'id'>[] = [];
  for (const atlas of atlases) {
    assets.push({
      path: `TextureAtlas/${atlas.name}.png`,
      name: `${atlas.name}.png`,
      type: 'image',
      blob: atlas.pngBlob,
      dataUrl: atlas.canvas.toDataURL('image/png'),
    });
    assets.push({
      path: `TextureAtlas/${atlas.name}.json`,
      name: `${atlas.name}.json`,
      type: 'atlas',
      blob: atlas.jsonBlob,
    });
  }

  const restraints: Omit<RestraintDef, 'id'>[] = [];
  const models: RestraintImportResult['models'] = [];

  for (const entry of entries) {
    const modelName = `${entry.codeName}Model`;
    restraints.push({
      name: entry.codeName,
      displayName: entry.displayName,
      flavorText: `A custom ${entry.displayName.toLowerCase()} added by your mod.`,
      functionText: 'Provides unique bondage properties.',
      group: entry.meta.group,
      model: modelName,
      asset: entry.codeName,
      preview: entry.codeName,
      power: 4,
      weight: 3,
      gag: entry.meta.gag,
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

    models.push({
      name: modelName,
      folder: entry.folder,
      group: entry.meta.modelGroup,
      topLevel: true,
      restraint: true,
      categories: entry.meta.categories,
      addPose: entry.meta.addPose,
      layers: [{
        name: entry.spriteName,
        sprite: entry.spriteName,
        folder: entry.folder,
        layer: entry.meta.layer,
        priority: 1,
        offsetX: 942,
        offsetY: 200,
      }],
    });
  }

  const atlasLoaderScript = buildAtlasLoader(options.modName, atlases[0]?.name ?? atlasName);

  return {
    restraints,
    models,
    assets,
    atlasLoaderScript,
    summary: `${restraints.length} kısıtlama, ${models.length} model, atlas paketlendi (${atlases[0]?.width}×${atlases[0]?.height})`,
  };
}
