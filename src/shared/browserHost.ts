/** A wildcard listener has no browser address. Desktop and the CLI open loopback. */
export function browserHostForBind(host: string): string {
  const hostname = host.replace(/^\[|\]$/g, '');
  if (hostname === '0.0.0.0') return '127.0.0.1';
  if (hostname === '::') return '[::1]';
  return hostname.includes(':') ? `[${hostname}]` : hostname;
}
