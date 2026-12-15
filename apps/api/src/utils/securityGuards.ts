import { AppError } from '../middleware/errorHandler';

/** Pilar 9 #807: Magic-bytes signature validation for uploaded images */
export function verifyImageMagicBytes(buffer: Buffer, declaredMime: string): { valid: boolean; detectedType: string } {
  if (!buffer || buffer.length < 4) {
    return { valid: false, detectedType: 'EMPTY_OR_TOO_SMALL' };
  }

  const mime = (declaredMime || '').toLowerCase();
  const isPng = buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  const isGif = buffer.subarray(0, 4).toString('ascii') === 'GIF8';
  const headText = buffer.subarray(0, Math.min(buffer.length, 256)).toString('utf8').trimStart();
  const isSvg = headText.startsWith('<svg') || (headText.startsWith('<?xml') && headText.includes('<svg'));

  if (mime === 'image/png') return { valid: isPng, detectedType: isPng ? 'PNG' : 'MISMATCH' };
  if (mime === 'image/jpeg' || mime === 'image/jpg') return { valid: isJpeg, detectedType: isJpeg ? 'JPEG' : 'MISMATCH' };
  if (mime === 'image/webp') return { valid: isWebp, detectedType: isWebp ? 'WEBP' : 'MISMATCH' };
  if (mime === 'image/gif') return { valid: isGif, detectedType: isGif ? 'GIF' : 'MISMATCH' };
  if (mime === 'image/svg+xml') return { valid: isSvg, detectedType: isSvg ? 'SVG' : 'MISMATCH' };

  return { valid: false, detectedType: 'UNSUPPORTED_MIME' };
}

/** Pilar 9 #828: SSRF protection for outbound webhook or external URLs */
export function validateExternalWebhookUrl(rawUrl: string, options?: { allowLocalhost?: boolean }): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new AppError(400, 'INVALID_URL', 'Malformed URL.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new AppError(400, 'UNSAFE_URL_PROTOCOL', 'Only http and https URLs are permitted.');
  }

  const host = parsed.hostname.toLowerCase();
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1';
  if (isLocal && options?.allowLocalhost) {
    return parsed;
  }

  const blockedPatterns = [
    /^localhost$/i,
    /^127\./,
    /^10\./,
    /^192\.168\./,
    /^172\.(1[6-9]|2\d|3[0-1])\./,
    /^169\.254\./,
    /^0\.0\.0\.0$/,
    /^::1$/,
    /\.local$/i,
    /\.internal$/i,
  ];

  if (blockedPatterns.some((rx) => rx.test(host))) {
    throw new AppError(403, 'SSRF_BLOCKED', `Target host "${host}" is blocked by SSRF policy.`);
  }

  return parsed;
}

/** Pilar 9 #840: Recursive prototype-pollution sanitizer for untrusted JSON payloads */
export function stripDangerousObjectKeys<T>(input: T): T {
  if (input === null || input === undefined) return input;
  if (Array.isArray(input)) {
    return input.map((item) => stripDangerousObjectKeys(item)) as unknown as T;
  }
  if (typeof input === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue;
      }
      clean[key] = stripDangerousObjectKeys(val);
    }
    return clean as T;
  }
  return input;
}
