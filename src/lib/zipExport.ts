import JSZip from 'jszip';
import type { ModProject } from '@/types/mod';
import { generateModJson, generateModScript } from './codeGenerator';

export interface ExportResult {
  blob: Blob;
  filename: string;
  fileCount: number;
}

export async function exportModZip(project: ModProject): Promise<ExportResult> {
  const zip = new JSZip();
  const script = generateModScript(project);
  const modJson = generateModJson(project);

  zip.file('mod.json', modJson);
  zip.file(project.scriptFileName, script);

  // Add metadata for re-import
  const metadata = {
    __kinkyeditor_metadata: true,
    version: '1.0',
    project: {
      id: project.id,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      scriptFileName: project.scriptFileName,
      manifest: project.manifest,
      restraints: project.restraints,
      models: project.models,
      textKeys: project.textKeys,
      modSettings: project.modSettings,
      customScript: project.customScript,
      assetPaths: project.assets.map(a => a.path),
    },
  };
  zip.file('.kinkyeditor-metadata.json', JSON.stringify(metadata, null, 2));

  for (const asset of project.assets) {
    if (asset.blob) {
      zip.file(asset.path, asset.blob);
    } else if (asset.dataUrl) {
      const res = await fetch(asset.dataUrl);
      const blob = await res.blob();
      zip.file(asset.path, blob);
    }
  }

  const translationKeys = project.textKeys.filter((k) => k.key && k.text);
  if (translationKeys.length > 0) {
    const csv = translationKeys.map((k) => `${k.key},${k.text}`).join('\n');
    zip.file(`Translations/${project.manifest.modname}EN.csv`, csv);
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const safeName = project.manifest.modname.replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `${safeName}-v${project.manifest.modbuild}.zip`;

  return {
    blob,
    filename,
    fileCount: Object.keys(zip.files).length,
  };
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportAndDownload(project: ModProject): Promise<ExportResult> {
  const result = await exportModZip(project);

  if (window.kinkyAPI?.isElectron && window.kinkyAPI.saveFile) {
    const buffer = await result.blob.arrayBuffer();
    const saved = await window.kinkyAPI.saveFile({
      defaultPath: result.filename,
      buffer,
    });
    if (saved.success) return result;
    throw new Error('Save cancelled');
  }

  downloadBlob(result.blob, result.filename);
  return result;
}
