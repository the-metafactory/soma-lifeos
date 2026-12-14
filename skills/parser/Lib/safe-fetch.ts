import { lookup as dnsLookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import { isIP } from "node:net";
import { isBlockedAddress } from "./address.ts";
import { validateUrl } from "./detect.ts";

export const MAX_HOPS = 5;
export const MAX_BYTES = 20 * 1024 * 1024;

export type Resolver = (host: string) => Promise<string[]>;

export interface Reply {
  status: number;
  headers: Record<string, string>;
  body: Uint8Array;
  truncated: boolean;
}

/** Sends one request to `address` only, carrying the original host name for TLS and the Host header. */
export type Transport = (url: URL, address: string, limits: { maxBytes: number; timeoutMs: number }) => Promise<Reply>;

export interface Fetched extends Reply {
  finalUrl: URL;
}

export const systemResolver: Resolver = async (host) => (await dnsLookup(host, { all: true })).map((a) => a.address);

export const systemTransport: Transport = (url, address, { maxBytes, timeoutMs }) =>
  new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const pinned = (_host: string, options: { all?: boolean }, done: (...args: unknown[]) => void) => {
      const family = isIP(address);
      if (options?.all) done(null, [{ address, family }]);
      else done(null, address, family);
    };
    const request = client.request(
      url,
      { method: "GET", lookup: pinned, timeout: timeoutMs, headers: { "user-agent": "soma-parser/2", accept: "*/*" } } as http.RequestOptions,
      (response) => {
        const chunks: Buffer[] = [];
        let size = 0;
        let truncated = false;
        response.on("data", (chunk: Buffer) => {
          if (truncated) return;
          size += chunk.length;
          if (size > maxBytes) {
            truncated = true;
            chunks.push(chunk.subarray(0, chunk.length - (size - maxBytes)));
            response.destroy();
            return;
          }
          chunks.push(chunk);
        });
        const finish = () => {
          const headers: Record<string, string> = {};
          for (const [key, value] of Object.entries(response.headers)) headers[key] = Array.isArray(value) ? value.join(", ") : String(value ?? "");
          resolve({ status: response.statusCode ?? 0, headers, body: new Uint8Array(Buffer.concat(chunks)), truncated });
        };
        response.on("end", finish);
        response.on("close", () => truncated && finish());
        response.on("error", reject);
      },
    );
    request.on("timeout", () => request.destroy(new Error(`Request to ${url.hostname} timed out`)));
    request.on("error", reject);
    request.end();
  });

async function checkedAddress(url: URL, resolve: Resolver): Promise<string> {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host) ? [host] : await resolve(host);
  if (addresses.length === 0) throw new Error(`${host} did not resolve`);
  const bad = addresses.find(isBlockedAddress);
  if (bad) throw new Error(`Refusing ${host}: it resolves to ${bad}, a local or private address`);
  return addresses[0];
}

/** GET with every redirect handled here: each hop is validated, its host resolved, every address checked, and only a checked address is contacted. At most MAX_HOPS redirects. */
export async function safeGet(
  start: URL,
  options: { resolve?: Resolver; transport?: Transport; maxBytes?: number; timeoutMs?: number } = {},
): Promise<Fetched> {
  const resolve = options.resolve ?? systemResolver;
  const transport = options.transport ?? systemTransport;
  const limits = { maxBytes: options.maxBytes ?? MAX_BYTES, timeoutMs: options.timeoutMs ?? 30_000 };
  let url = validateUrl(start.toString());
  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    const address = await checkedAddress(url, resolve);
    const reply = await transport(url, address, limits);
    if (reply.status >= 300 && reply.status < 400 && reply.headers.location) {
      if (hop === MAX_HOPS) break;
      url = validateUrl(new URL(reply.headers.location, url).toString());
      continue;
    }
    if (reply.status < 200 || reply.status >= 300) throw new Error(`Fetching ${url} failed: HTTP ${reply.status}`);
    return { ...reply, finalUrl: url };
  }
  throw new Error(`More than ${MAX_HOPS} redirects from ${start}`);
}
