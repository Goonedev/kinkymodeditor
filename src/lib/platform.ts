export const isElectron = typeof window !== 'undefined' && !!window.kinkyAPI?.isElectron;

export async function getPlatform(): Promise<string | undefined> {
  if (!window.kinkyAPI?.getPaths) return undefined;
  const paths = await window.kinkyAPI.getPaths();
  return paths.platform;
}
