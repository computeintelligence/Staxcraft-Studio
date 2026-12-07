import { serve } from '../_shared/serve.ts';

import { createClientFromRequest } from '../_shared/supabaseShim.ts';

/** Largest packed folder the browser may hand over in one request. */
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_BASE64 = Math.ceil(MAX_BYTES * 4 / 3) + 8;
const FILE_NAME_RE = /^[\w .-]{1,80}\.zip$/i;

function fail(message, status = 400) {
  return Response.json({ error: message }, { status });
}

function decodeBase64(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

/** Store a bounded folder archive privately. New callers send a binary File. */
async function handler(req) {
  let stage = 'checking the upload';
  try {
    const base44 = await createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((error) => (error.status === 401 ? null : Promise.reject(error)));
    if (!user) return fail('Please sign in to compile a folder.', 401);

    const multipart = (req.headers.get('content-type') || '').includes('multipart/form-data');
    let file;
    if (multipart) {
      const form = await req.formData().catch(() => null);
      if (!form) return fail('The folder transfer could not be read. Please select the folder again.');
      file = form.get('file');
      if (!(file instanceof File)) return fail('Attach the packed project folder.');
    } else {
      // Keep already-open clients working while the binary-upload update rolls out.
      const body = await req.json().catch(() => ({}));
      const name = String(body.name || 'project-folder.zip').trim();
      const data = typeof body.data === 'string' ? body.data.replace(/^data:[^,]*,/, '') : '';
      if (!FILE_NAME_RE.test(name)) return fail('The folder archive name was not valid.');
      if (!data) return fail('The folder archive was empty. Pick the folder again.');
      if (data.length > MAX_BASE64) return fail('That folder is larger than 4 MB once packed. Use the desktop companion for bigger projects.', 413);
      let bytes;
      try {
        bytes = decodeBase64(data);
      } catch {
        return fail('The folder archive could not be read. Pick the folder again.');
      }
      file = new File([bytes], name, { type: 'application/zip' });
    }
    if (!FILE_NAME_RE.test(file.name)) return fail('The folder archive name was not valid.');
    if (file.size === 0) return fail('The folder archive was empty. Pick the folder again.');
    if (file.size > MAX_BYTES) return fail('That folder is larger than 4 MB once packed. Use the desktop companion for bigger projects.', 413);

    stage = 'storing the folder';
    const uploaded = await base44.asServiceRole.integrations.Core.UploadPrivateFile({ file });
    const fileUri = uploaded?.file_uri;
    if (!fileUri) return fail('The folder archive could not be stored.', 500);
    if (multipart) return Response.json({ file_uri: fileUri, size: file.size });

    // Compatibility for clients opened before the binary-upload update.
    stage = 'creating the download link';
    const signed = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
      file_uri: fileUri,
      expires_in: 3600,
    });
    if (!signed?.signed_url) return fail('The folder archive link could not be created.', 500);

    return Response.json({ zip_url: signed.signed_url, size: file.size });
  } catch (error) {
    const data = error?.data || error?.response?.data;
    const detail = typeof data?.error === 'string' ? data.error : data?.error?.message || data?.detail || data?.message || error.message;
    console.error('Folder transfer failed', { stage, status: error?.status || 500 });
    return fail(`Failed while ${stage}: ${detail || 'The folder could not be uploaded.'}`, 500);
  }
}
serve(handler);
