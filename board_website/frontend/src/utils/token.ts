/**
 * Safe client-side JWT token utilities for expiration detection.
 */

export interface JwtPayload {
  id?: number | string;
  email?: string;
  exp?: number;
  iat?: number;
  [key: string]: any;
}

/**
 * Safely parses base64url-encoded JWT payload without external dependencies.
 */
export function parseJwtPayload(token: string | null | undefined): JwtPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.trim().split('.');
  if (parts.length !== 3) return null;

  try {
    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

/**
 * Checks whether a JWT is expired or malformed.
 * Includes a 5-second buffer to accommodate clock skew.
 */
export function isJwtExpired(token: string | null | undefined): boolean {
  if (!token || typeof token !== 'string') return true;
  const payload = parseJwtPayload(token);
  if (!payload || !payload.exp) return true;

  const nowInSeconds = Math.floor(Date.now() / 1000);
  return nowInSeconds >= (payload.exp - 5);
}

/**
 * Returns remaining lifetime of the token in milliseconds (0 if expired).
 */
export function getTimeUntilTokenExpiry(token: string | null | undefined): number {
  if (!token || typeof token !== 'string') return 0;
  const payload = parseJwtPayload(token);
  if (!payload || !payload.exp) return 0;

  const diffMs = (payload.exp * 1000) - Date.now();
  return diffMs > 0 ? diffMs : 0;
}
