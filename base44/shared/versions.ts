export const DEFAULT_VERSION_NAME = '1.0.0';
export const DEFAULT_VERSION_CODE = 1;

/**
 * The version the next build of this app will carry. Apps created before
 * versions existed fall back to 1.0.0 / build 1.
 */
export function versionOf(project) {
  const rawName = typeof project?.version_name === 'string' ? project.version_name.trim() : '';
  const name = /^\d+\.\d+\.\d+$/.test(rawName) ? rawName : DEFAULT_VERSION_NAME;
  const rawCode = Number(project?.version_code);
  const code = Number.isFinite(rawCode) && rawCode > 0 ? Math.floor(rawCode) : DEFAULT_VERSION_CODE;
  return { name, code };
}

/** 1.4.2 (build 9) -> 1.4.3 (build 10). Keeps the owner's numbering scheme. */
export function bumpVersion(version) {
  const rawName = typeof version?.name === 'string' ? version.name.trim() : '';
  const name = /^\d+\.\d+\.\d+$/.test(rawName) ? rawName : DEFAULT_VERSION_NAME;
  const rawCode = Number(version?.code);
  const code = Number.isFinite(rawCode) && rawCode > 0 ? Math.floor(rawCode) : DEFAULT_VERSION_CODE;
  const parts = name.split('.').map((part) => parseInt(part, 10) || 0);
  return {
    name: `${parts[0]}.${parts[1]}.${(parts[2] || 0) + 1}`,
    code: code + 1,
  };
}

export function versionLabel(name, code) {
  if (!name) return '';
  return code ? `v${name} (${code})` : `v${name}`;
}