import { base44 } from '@/api/base44Client';
import { buildZip, MAX_PACKED_FOLDER_BYTES } from '@/lib/folderZip';
import { formatBytes } from '@/lib/codebasePlatforms';

export default async function uploadProjectFolder(folder, onStage) {
  if (!folder) throw new Error('Choose the project folder you want to compile.');
  onStage('Packing the folder');
  const blob = await buildZip(folder.files);
  if (blob.size > MAX_PACKED_FOLDER_BYTES) {
    throw new Error(`The packed folder is ${formatBytes(blob.size)}. The limit is ${formatBytes(MAX_PACKED_FOLDER_BYTES)} — use the desktop companion for bigger projects.`);
  }
  onStage('Uploading the folder');
  const file = new File([blob], 'project-folder.zip', { type: 'application/zip' });
  // Send the binary file, not a large Base64 JSON body. Storage remains private.
  const response = await base44.functions.invoke('folderSource', { file });
  const stored = response?.data || {};
  if (stored.error) throw new Error(stored.error);
  if (!stored.file_uri) throw new Error('The folder could not be stored. Please try again.');
  onStage('Preparing the folder download');
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
    file_uri: stored.file_uri,
    expires_in: 3600,
  });
  if (!signed_url) throw new Error('The temporary folder download link could not be created.');
  return { zip_url: signed_url, source_kind: 'folder' };
}