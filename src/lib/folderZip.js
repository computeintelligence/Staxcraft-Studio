/**
 * Turns a folder chosen in the browser into a plain .zip archive, so the build
 * runner receives the same package it already knows how to unpack. Dependencies
 * and build caches never leave the machine, and the archive is built
 * uncompressed in the browser — no upload of the folder file by file.
 */

const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.git',
  '.svn',
  '.hg',
  'dist',
  'build',
  'out',
  '.next',
  '.nuxt',
  '.output',
  '.cache',
  '.parcel-cache',
  '.turbo',
  '.svelte-kit',
  '.angular',
  'coverage',
  '__pycache__',
  '.venv',
  'venv',
  '.idea',
  '.vscode',
  '.gradle',
  '.expo',
  'Pods',
  'tmp',
  '.tmp',
]);

const EXCLUDED_FILES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

export const MAX_FOLDER_FILES = 20000;
export const MAX_PACKED_FOLDER_BYTES = 4 * 1024 * 1024;

/** Reads the selected folder, keeping relative paths and dropping dependency folders. */
export function collectFolderFiles(fileList) {
  const files = [];
  let skipped = 0;
  let folderName = '';

  for (const file of Array.from(fileList || [])) {
    const raw = String(file.webkitRelativePath || file.name).replace(/^\/+/, '');
    const parts = raw.split('/');
    const name = parts[parts.length - 1];
    if (parts.length < 2) continue;
    if (!folderName) folderName = parts[0];

    if (EXCLUDED_FILES.has(name) || parts.slice(0, -1).some((segment) => EXCLUDED_DIRS.has(segment))) {
      skipped += 1;
      continue;
    }

    // The chosen folder itself becomes the archive root, so index.html and
    // package.json sit exactly where the runner looks for them.
    const path = parts.slice(1).join('/');
    // A relative path never climbs out of the archive root (zip-slip guard).
    if (path && !path.split('/').some((segment) => segment === '..')) files.push({ path, file });
  }

  return {
    folderName,
    files,
    skipped,
    count: files.length,
    totalBytes: files.reduce((sum, item) => sum + item.file.size, 0),
    hasEntry: files.some((item) => /(^|\/)index\.html$/i.test(item.path)),
    hasManifest: files.some((item) => /(^|\/)package\.json$/i.test(item.path)),
  };
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    table[index] = value >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let index = 0; index < bytes.length; index += 1) {
    crc = CRC_TABLE[(crc ^ bytes[index]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function dosStamp(date) {
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1),
    date: ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  };
}

/** Base64 body for sending a packed archive to the server, chunked to stay off the call stack. */
export async function blobToBase64(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

/** Writes an uncompressed (stored) ZIP archive from the collected folder files. */
export async function buildZip(files) {
  const encoder = new TextEncoder();
  const stamp = dosStamp(new Date());
  const body = [];
  const directory = [];
  let offset = 0;

  for (const entry of files) {
    const nameBytes = encoder.encode(entry.path);
    const data = new Uint8Array(await entry.file.arrayBuffer());
    const crc = crc32(data);

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true);
    local.setUint16(8, 0, true);
    local.setUint16(10, stamp.time, true);
    local.setUint16(12, stamp.date, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, nameBytes.length, true);
    local.setUint16(28, 0, true);
    body.push(new Uint8Array(local.buffer), nameBytes, data);

    const header = new DataView(new ArrayBuffer(46));
    header.setUint32(0, 0x02014b50, true);
    header.setUint16(4, 20, true);
    header.setUint16(6, 20, true);
    header.setUint16(8, 0x0800, true);
    header.setUint16(10, 0, true);
    header.setUint16(12, stamp.time, true);
    header.setUint16(14, stamp.date, true);
    header.setUint32(16, crc, true);
    header.setUint32(20, data.length, true);
    header.setUint32(24, data.length, true);
    header.setUint16(28, nameBytes.length, true);
    header.setUint16(30, 0, true);
    header.setUint16(32, 0, true);
    header.setUint16(34, 0, true);
    header.setUint16(36, 0, true);
    header.setUint32(38, 0, true);
    header.setUint32(42, offset, true);
    directory.push(new Uint8Array(header.buffer), nameBytes);

    offset += 30 + nameBytes.length + data.length;
  }

  const directorySize = directory.reduce((sum, chunk) => sum + chunk.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(4, 0, true);
  end.setUint16(6, 0, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, directorySize, true);
  end.setUint32(16, offset, true);
  end.setUint16(20, 0, true);

  return new Blob([...body, ...directory, new Uint8Array(end.buffer)], { type: 'application/zip' });
}