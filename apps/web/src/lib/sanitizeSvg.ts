const BLOCKED_ELEMENTS = /<\s*(script|iframe|object|embed|foreignObject)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;
const BLOCKED_SELF_CLOSING = /<\s*(script|iframe|object|embed|foreignObject)\b[^>]*\/\s*>/gi;
const EVENT_ATTRIBUTES = /\s+on[a-z0-9_-]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const UNSAFE_URI_ATTRIBUTES = /\s+(href|xlink:href)\s*=\s*("|')\s*(?:javascript:|data:(?!image\/(?:png|jpeg|gif|webp);base64,))[\s\S]*?\2/gi;

export function sanitizeSvg(svg: string): string {
  return svg
    .replace(BLOCKED_ELEMENTS, '')
    .replace(BLOCKED_SELF_CLOSING, '')
    .replace(EVENT_ATTRIBUTES, '')
    .replace(UNSAFE_URI_ATTRIBUTES, '');
}
