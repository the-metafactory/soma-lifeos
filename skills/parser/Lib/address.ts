import { isIP } from "node:net";

export const hostPart = (address: string): string => address.replace(/^\[|\]$/g, "").replace(/%.*$/, "");

function v4Octets(address: string): number[] | null {
  const parts = address.split(".");
  if (parts.length !== 4) return null;
  const octets = parts.map((p) => (/^\d{1,3}$/.test(p) ? Number(p) : NaN));
  return octets.some((o) => !(o >= 0 && o <= 255)) ? null : octets;
}

function blockedV4([a, b, c]: number[]): boolean {
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 0 && c === 0) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19))
  );
}

function groupsV6(address: string): number[] | null {
  let text = address;
  const tail = text.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (tail) {
    const o = v4Octets(tail[1]);
    if (!o) return null;
    text = text.slice(0, -tail[1].length) + ((o[0] << 8) | o[1]).toString(16) + ":" + ((o[2] << 8) | o[3]).toString(16);
  }
  const halves = text.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const rest = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const fill = halves.length === 2 ? 8 - head.length - rest.length : 0;
  if (fill < 0 || (halves.length === 1 && head.length !== 8)) return null;
  const groups = [...head, ...Array(fill).fill("0"), ...rest].map((g) => parseInt(g, 16));
  return groups.length === 8 && groups.every((g) => g >= 0 && g <= 0xffff) ? groups : null;
}

const v4FromGroups = (hi: number, lo: number): number[] => [hi >> 8, hi & 255, lo >> 8, lo & 255];

/** True for an address a fetch must never reach: loopback, private, link-local, CGNAT, unspecified, multicast, reserved, cloud metadata, and IPv4-mapped, NAT64, 6to4 or v4-compatible forms of these. Unparseable input is blocked. */
export function isBlockedAddress(raw: string): boolean {
  const address = hostPart(raw);
  const family = isIP(address);
  if (family === 4) {
    const octets = v4Octets(address);
    return !octets || blockedV4(octets);
  }
  if (family !== 6) return true;
  const g = groupsV6(address);
  if (!g) return true;
  if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) return blockedV4(v4FromGroups(g[6], g[7]));
  if (g.slice(0, 6).every((x) => x === 0)) return true;
  if (g[0] === 0x64 && g[1] === 0xff9b) {
    if (g.slice(2, 6).every((x) => x === 0)) return blockedV4(v4FromGroups(g[6], g[7]));
    return g[2] === 1;
  }
  if (g[0] === 0x2002) return blockedV4(v4FromGroups(g[1], g[2]));
  if (g[0] === 0x2001 && g[1] === 0) return true;
  return (g[0] & 0xfe00) === 0xfc00 || (g[0] & 0xffc0) === 0xfe80 || (g[0] & 0xffc0) === 0xfec0 || (g[0] & 0xff00) === 0xff00;
}
