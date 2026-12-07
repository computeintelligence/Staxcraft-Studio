import { base44 } from '@/api/base44Client';
import codebaseRequestError from '@/lib/codebaseRequestError';

/** One call into the GitHub source function; throws the readable message. */
export default async function githubInvoke(action, payload = {}) {
  const response = await base44.functions.invoke('githubSource', { action, ...payload }).catch((error) => {
    throw new Error(codebaseRequestError(error, 'GitHub could not be reached. Please try again.'));
  });
  const data = response?.data || {};
  if (data.error) throw new Error(data.error);
  return data;
}