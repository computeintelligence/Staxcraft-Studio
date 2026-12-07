export const ARTWORK_TARGETS = {
  square: { width: 1024, height: 1024, label: '1024 × 1024' },
  portrait: { width: 1080, height: 1920, label: '1080 × 1920' },
  desktop: { width: 1200, height: 800, label: '1200 × 800' },
  tv: { width: 1920, height: 1080, label: '1920 × 1080' },
};

/** Reads the real pixel size of an image (local blob or remote URL). */
export function readImageSize(src) {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Checks an uploaded image against the recommended input size. */
export function describeArtwork(size, aspect) {
  if (!size || !size.width || !size.height) return null;
  const { width, height } = size;
  const dims = `${width} × ${height}`;
  const target = ARTWORK_TARGETS[aspect] || ARTWORK_TARGETS.square;

  if (aspect === 'portrait') {
    if (height <= width) {
      return { tone: 'warn', text: `${dims} — portrait images suit the launch screen best; this one will be cropped.` };
    }
    if (height < target.height) {
      return { tone: 'warn', text: `${dims} — under the recommended ${target.label}, so it may look soft on large screens.` };
    }
    return { tone: 'ok', text: `${dims} — good for a splash screen.` };
  }

  if (aspect === 'desktop' || aspect === 'tv') {
    const screen = aspect === 'tv' ? 'TV' : 'desktop';
    if (width <= height) {
      return { tone: 'warn', text: `${dims} — ${screen} splash screens are landscape; this one will be cropped.` };
    }
    if (width < target.width) {
      return { tone: 'warn', text: `${dims} — under the recommended ${target.label}, so it may look soft on large screens.` };
    }
    return { tone: 'ok', text: `${dims} — good for a ${screen} splash screen.` };
  }

  if (Math.abs(width - height) > Math.max(2, width * 0.02)) {
    return { tone: 'warn', text: `${dims} — an app icon needs to be square; this one will be cropped.` };
  }
  if (width < target.width) {
    return { tone: 'warn', text: `${dims} — under the recommended ${target.label}, so it may look soft on modern screens.` };
  }
  return { tone: 'ok', text: `${dims} — good for an app icon.` };
}