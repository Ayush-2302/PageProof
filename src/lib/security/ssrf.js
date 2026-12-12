import dns from 'node:dns/promises';
import net from 'node:net';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata',
  'instance-data',
]);

const BLOCKED_PORTS = new Set([
  21, 22, 23, 25, 53, 110, 111, 135, 139, 143, 389, 445, 465, 587, 636, 993,
  995, 1433, 1521, 2049, 2375, 2376, 3306, 3389, 5432, 5900, 6379, 8500, 9200,
  11211, 27017, 27018,
]);

export class SsrfValidationError extends Error {
  constructor(message, code = 'SSRF_BLOCKED') {
    super(message);
    this.name = 'SsrfValidationError';
    this.code = code;
  }
}

function ipv4ToInt(ip) {
  const parts = ip.split('.').map((part) => Number(part));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return null;
  }
  return ((parts[0] << 24) >>> 0) + ((parts[1] << 16) >>> 0) + ((parts[2] << 8) >>> 0) + parts[3];
}

function inCidr4(ipInt, baseStr, prefixBits) {
  const baseInt = ipv4ToInt(baseStr);
  if (baseInt === null || ipInt === null) return false;
  const mask = prefixBits === 0 ? 0 : (~((1 << (32 - prefixBits)) - 1)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

const BLOCKED_IPV4_CIDRS = [
  ['0.0.0.0', 8],       // Current network
  ['10.0.0.0', 8],      // RFC1918 private
  ['100.64.0.0', 10],   // CGNAT / shared address space
  ['127.0.0.0', 8],     // Loopback
  ['169.254.0.0', 16],  // Link-local & cloud metadata
  ['172.16.0.0', 12],   // RFC1918 private
  ['192.0.0.0', 24],    // IETF protocol assignments
  ['192.0.2.0', 24],    // TEST-NET-1
  ['192.88.99.0', 24],  // 6to4 relay anycast
  ['192.168.0.0', 16],  // RFC1918 private
  ['198.18.0.0', 15],   // Benchmarking
  ['198.51.100.0', 24], // TEST-NET-2
  ['203.0.113.0', 24],  // TEST-NET-3
  ['224.0.0.0', 4],     // Multicast
  ['240.0.0.0', 4],     // Reserved / broadcast
];

function expandIpv6(ip) {
  let clean = ip.toLowerCase().split('%')[0];
  if (clean.includes('.')) {
    const lastColon = clean.lastIndexOf(':');
    const ipv4Part = clean.slice(lastColon + 1);
    const ipInt = ipv4ToInt(ipv4Part);
    if (ipInt === null) return null;
    const hi = ((ipInt >>> 16) & 0xffff).toString(16);
    const lo = (ipInt & 0xffff).toString(16);
    clean = `${clean.slice(0, lastColon)}:${hi}:${lo}`;
  }

  const sides = clean.split('::');
  if (sides.length > 2) return null;
  const left = sides[0] ? sides[0].split(':') : [];
  const right = sides[1] ? sides[1].split(':') : [];
  const missing = 8 - (left.length + right.length);
  if (missing < 0) return null;
  const full = [...left, ...Array(missing).fill('0'), ...right];
  if (full.length !== 8) return null;
  return full.map((h) => parseInt(h || '0', 16));
}

export function isBlockedIp(ip) {
  if (!ip || typeof ip !== 'string') return true;
  const cleaned = ip.trim().replace(/^\[|\]$/g, '');
  const version = net.isIP(cleaned);

  if (version === 4) {
    const ipInt = ipv4ToInt(cleaned);
    if (ipInt === null) return true;
    return BLOCKED_IPV4_CIDRS.some(([base, bits]) => inCidr4(ipInt, base, bits));
  }

  if (version === 6) {
    const hextets = expandIpv6(cleaned);
    if (!hextets) return true;

    const isZero = hextets.every((h) => h === 0);
    if (isZero) return true; // :: unspecified

    const isLoopback =
      hextets.slice(0, 7).every((h) => h === 0) && hextets[7] === 1;
    if (isLoopback) return true; // ::1

    // IPv4-mapped IPv6 ::ffff:0:0/96
    const isV4Mapped =
      hextets[0] === 0 &&
      hextets[1] === 0 &&
      hextets[2] === 0 &&
      hextets[3] === 0 &&
      hextets[4] === 0 &&
      hextets[5] === 0xffff;
    if (isV4Mapped) {
      const v4 = `${(hextets[6] >> 8) & 0xff}.${hextets[6] & 0xff}.${(hextets[7] >> 8) & 0xff}.${hextets[7] & 0xff}`;
      return isBlockedIp(v4);
    }

    // fc00::/7 Unique Local Address
    if ((hextets[0] & 0xfe00) === 0xfc00) return true;

    // fe80::/10 Link-local
    if ((hextets[0] & 0xffc0) === 0xfe80) return true;

    // ff00::/8 Multicast
    if ((hextets[0] & 0xff00) === 0xff00) return true;

    // 100::/64 Discard-only
    if (
      hextets[0] === 0x0100 &&
      hextets[1] === 0 &&
      hextets[2] === 0 &&
      hextets[3] === 0
    ) {
      return true;
    }

    return false;
  }

  return true;
}

export function parseAndValidateUrlSyntax(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    throw new SsrfValidationError('Please provide a valid website URL.', 'INVALID_URL');
  }

  const trimmed = rawUrl.trim();
  if (trimmed.length > 2048) {
    throw new SsrfValidationError('URL exceeds maximum allowed length.', 'INVALID_URL');
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new SsrfValidationError(
      'Invalid URL format. Include https:// or http:// (e.g. https://example.com).',
      'INVALID_URL'
    );
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new SsrfValidationError(
      `Unsupported URL scheme "${parsed.protocol}". Only http:// and https:// are permitted.`,
      'INVALID_PROTOCOL'
    );
  }

  if (parsed.username || parsed.password) {
    throw new SsrfValidationError(
      'URLs containing embedded credentials are not permitted.',
      'CREDENTIALS_NOT_ALLOWED'
    );
  }

  if (parsed.port) {
    const portNum = Number(parsed.port);
    if (Number.isNaN(portNum) || portNum < 1 || portNum > 65535 || BLOCKED_PORTS.has(portNum)) {
      throw new SsrfValidationError(
        `Port ${parsed.port} is not permitted for accessibility scans.`,
        'BLOCKED_PORT'
      );
    }
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
  if (!hostname) {
    throw new SsrfValidationError('URL must include a valid hostname.', 'INVALID_HOSTNAME');
  }

  if (
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.arpa')
  ) {
    throw new SsrfValidationError(
      `Hostname "${hostname}" is a local or internal address and is blocked.`,
      'PRIVATE_HOST_BLOCKED'
    );
  }

  const unbracketed = hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(unbracketed)) {
    if (isBlockedIp(unbracketed)) {
      throw new SsrfValidationError(
        `IP address "${unbracketed}" belongs to a private, loopback, or reserved network.`,
        'PRIVATE_IP_BLOCKED'
      );
    }
  }

  return parsed;
}

export async function validateSafePublicUrl(rawUrl, options = {}) {
  const lookupFn =
    options.lookupFn ||
    ((hostname) => dns.lookup(hostname, { all: true, verbatim: true }));

  const parsed = parseAndValidateUrlSyntax(rawUrl);
  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '').replace(/^\[|\]$/g, '');

  if (net.isIP(hostname)) {
    return {
      url: parsed.toString(),
      hostname,
      resolvedAddresses: [hostname],
    };
  }

  let records;
  try {
    records = await lookupFn(hostname);
  } catch {
    throw new SsrfValidationError(
      `Could not resolve DNS for "${hostname}". Verify the domain exists and is publicly reachable.`,
      'DNS_RESOLUTION_FAILED'
    );
  }

  if (!Array.isArray(records) || records.length === 0) {
    throw new SsrfValidationError(
      `No public DNS records found for "${hostname}".`,
      'DNS_NO_RECORDS'
    );
  }

  const addresses = [];
  for (const record of records) {
    const address = typeof record === 'string' ? record : record?.address;
    if (!address || isBlockedIp(address)) {
      throw new SsrfValidationError(
        `Hostname "${hostname}" resolved to a private, loopback, or reserved IP address (${address || 'unknown'}).`,
        'PRIVATE_IP_BLOCKED'
      );
    }
    addresses.push(address);
  }

  return {
    url: parsed.toString(),
    hostname,
    resolvedAddresses: addresses,
  };
}
