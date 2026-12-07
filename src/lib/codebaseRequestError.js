export default function codebaseRequestError(error, fallback) {
  const data = error?.data || error?.response?.data || error?.originalError?.response?.data;
  const detail = typeof data?.error === 'string'
    ? data.error
    : data?.error?.message || data?.detail || data?.message;
  if (typeof detail === 'string' && detail.trim()) return detail;
  return error?.message || fallback;
}