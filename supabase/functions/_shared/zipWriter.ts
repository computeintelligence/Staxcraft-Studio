/**
 * Minimal ZIP writer (stored, uncompressed) for the offline app bundle.
 *
 * Deno's edge runtime has no zip API, and the bundle is two small text files, so
 * a store-only archive avoids pulling in a dependency. The output is a normal
 * .zip that `unzip` and every build runner can read.
 */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  return table;
})();

// 2026-01-01 00:00:00 in DOS date/time format; a fixed stamp keeps the bytes
// deterministic for a given project.
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let index = 0; index < bytes.length; index += 1) {
    crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ bytes[index]) & 0xff];
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pushU16(target: number[], value: number) {
  target.push(value & 0xff, (value >>> 8) & 0xff);
}

function pushU32(target: number[], value: number) {
  target.push(value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff);
}

export function createZip(files: Array<{ name: string; data: string | Uint8Array }>): Uint8Array {
  const encoder = new TextEncoder();
  const entries = files.map((file) => ({
    name: encoder.encode(file.name),
    data: typeof file.data === 'string' ? encoder.encode(file.data) : file.data,
  }));

  const local: number[] = [];
  const central: number[] = [];
  let offset = 0;

  for (const entry of entries) {
    const crc = crc32(entry.data);
    const headerOffset = offset;

    pushU32(local, 0x04034b50);
    pushU16(local, 20);
    pushU16(local, 0x0800); // UTF-8 file names
    pushU16(local, 0); // stored
    pushU16(local, 0); // time
    pushU16(local, DOS_DATE);
    pushU32(local, crc);
    pushU32(local, entry.data.length);
    pushU32(local, entry.data.length);
    pushU16(local, entry.name.length);
    pushU16(local, 0);
    local.push(...entry.name, ...entry.data);
    offset += 30 + entry.name.length + entry.data.length;

    pushU32(central, 0x02014b50);
    pushU16(central, 20); // version made by
    pushU16(central, 20); // version needed
    pushU16(central, 0x0800);
    pushU16(central, 0);
    pushU16(central, 0);
    pushU16(central, DOS_DATE);
    pushU32(central, crc);
    pushU32(central, entry.data.length);
    pushU32(central, entry.data.length);
    pushU16(central, entry.name.length);
    pushU16(central, 0); // extra
    pushU16(central, 0); // comment
    pushU16(central, 0); // disk
    pushU16(central, 0); // internal attrs
    pushU32(central, 0); // external attrs
    pushU32(central, headerOffset);
    central.push(...entry.name);
  }

  const output = [...local, ...central];
  pushU32(output, 0x06054b50);
  pushU16(output, 0);
  pushU16(output, 0);
  pushU16(output, entries.length);
  pushU16(output, entries.length);
  pushU32(output, central.length);
  pushU32(output, offset);
  pushU16(output, 0);

  return new Uint8Array(output);
}
