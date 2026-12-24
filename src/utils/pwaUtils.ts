/**
 * Pure PWA detection & Barber Admin deep-link helpers.
 */

export function shouldAutoOpenBarberArea(search: string): boolean {
  if (!search) return false;
  try {
    const params = new URLSearchParams(search);
    const area = params.get('area');
    return area?.trim().toLowerCase() === 'barbeiro';
  } catch {
    return false;
  }
}

export function detectIOSPlatform(userAgent: string, maxTouchPoints: number = 0): boolean {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) {
    return true;
  }
  // iPadOS 13+ reports Macintosh in UA with multi-touch support
  if (ua.includes('macintosh') && maxTouchPoints > 1) {
    return true;
  }
  return false;
}

export function detectStandaloneDisplay(
  matchMediaStandalone: boolean,
  navigatorStandalone?: boolean
): boolean {
  return Boolean(matchMediaStandalone || navigatorStandalone === true);
}
