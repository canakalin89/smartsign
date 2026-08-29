const FALLBACK_ORIGIN = 'https://www.pikselpano.com';

export function getRequestSearchParam(request, name) {
  try {
    return new URL(request?.url || '/', FALLBACK_ORIGIN).searchParams.get(name) || '';
  } catch {
    return '';
  }
}
