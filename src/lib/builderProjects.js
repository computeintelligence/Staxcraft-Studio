import { base44 } from '@/api/base44Client';

/** Public bucket that holds logos, photos and media used by builder projects. */
export const BUILDER_BUCKET = 'builder-assets';

export const BUILD_TARGETS = {
  mobile: {
    label: 'Mobile',
    hint: 'Android APK + AAB',
    statusKey: 'mobile_build_status',
    event: 'build_app',
  },
  desktop: {
    label: 'Desktop',
    hint: 'Windows, macOS, Linux',
    statusKey: 'desktop_build_status',
    event: 'build_desktop_app',
  },
};

export const ARTIFACT_LABELS = {
  android: 'Android APK',
  aab: 'Android AAB',
  ios: 'iOS IPA',
  windows: 'Windows .exe',
  macos: 'macOS .dmg',
  linux: 'Linux .AppImage',
};

/** "My Shop 2" -> "my-shop-2", matching the database slug check. */
export function slugify(value) {
  const slug = String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56)
    .replace(/-+$/g, '');
  return slug || 'my-app';
}

/** The live address shown to the user and sent to the build pipeline. */
export function siteUrlFor(slug) {
  return `${window.location.origin}/site/${slug}`;
}

/**
 * Slug uniqueness is enforced by a database index. The owner can only see their
 * own rows, so a collision with another account's private project is handled by
 * retrying the insert with a suffix.
 */
export async function createBuilderProject({ appName, userId, template, blank = false }) {
  const name = String(appName || '').trim() || 'Untitled app';
  const root = slugify(name);
  let lastError = null;

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const slug = attempt === 0 ? root : `${root}-${attempt + 1}`;
    try {
      return await base44.entities.BuilderProject.create({
        user_id: userId,
        app_name: name,
        slug,
        // `blank` tells the editor to open an empty canvas instead of the starter page.
        project_json: blank ? { blank: true } : {},
        compiled_html: template?.html || '',
        compiled_css: template?.css || '',
        mobile_build_status: 'idle',
        desktop_build_status: 'idle',
        artifact_urls: {},
      });
    } catch (error) {
      lastError = error;
      if (String(error?.code || '') !== '23505') throw error;
    }
  }
  throw lastError || new Error('That address is already taken. Try another name.');
}

/** Saves the slug only when it is free for this project. */
export async function saveSlug(projectId, value) {
  const slug = slugify(value);
  const page = await base44.entities.BuilderProject.filter({ slug }, { limit: 1 });
  const taken = page.items.some((item) => item.id !== projectId);
  if (taken) throw new Error(`"${slug}" is already used by another app. Pick a different address.`);
  return slug;
}

export async function uploadBuilderAsset(file) {
  const { file_url } = await base44.integrations.Core.UploadPublicFile({ file, bucket: BUILDER_BUCKET });
  return file_url;
}

/** Only https links are offered as downloads. */
export function artifactLinks(artifactUrls) {
  const urls = artifactUrls && typeof artifactUrls === 'object' ? artifactUrls : {};
  return Object.entries(ARTIFACT_LABELS)
    .filter(([key]) => /^https:\/\//i.test(String(urls[key] || '')))
    .map(([key, label]) => ({ key, label, url: urls[key] }));
}

export function publishedHref(project) {
  if (!project?.published_url) return '';
  return project.published_url;
}
