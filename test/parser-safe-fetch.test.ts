import { expect, test } from "bun:test";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isBlockedAddress } from "../skills/parser/Lib/address.ts";
import { validateUrl } from "../skills/parser/Lib/detect.ts";
import { clampScore } from "../skills/parser/Lib/document.ts";
import { companyId, emptyIndex, linkId, loadIndex, personId, saveIndex } from "../skills/parser/Lib/entities.ts";
import { MAX_HOPS, safeGet, systemTransport, type Reply, type Transport } from "../skills/parser/Lib/safe-fetch.ts";

const ok = (text = "hello"): Reply => ({ status: 200, headers: { "content-type": "text/html" }, body: new TextEncoder().encode(text), truncated: false });
const redirect = (to: string): Reply => ({ status: 302, headers: { location: to }, body: new Uint8Array(), truncated: false });

function scripted(replies: Record<string, Reply>, dns: Record<string, string[]> = {}) {
  const calls: { url: string; address: string }[] = [];
  const transport: Transport = async (url, address) => {
    calls.push({ url: url.toString(), address });
    const reply = replies[url.toString()];
    if (!reply) throw new Error("unexpected request " + url);
    return reply;
  };
  const resolve = async (host: string) => dns[host] ?? ["93.184.216.34"];
  return { calls, options: { transport, resolve } };
}

test.each([
  "127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "169.254.170.2", "100.64.0.1",
  "100.100.100.200", "0.0.0.0", "224.0.0.1", "255.255.255.255", "::", "::1", "fe80::1", "fc00::1", "fd00:ec2::254", "ff02::1",
  "::ffff:7f00:1", "::ffff:127.0.0.1", "[::ffff:a00:1]", "::ffff:169.254.169.254", "64:ff9b::7f00:1", "64:ff9b::a9fe:a9fe",
  "64:ff9b:1::1", "2002:7f00:1::", "::127.0.0.1", "not-an-ip",
])("%s is blocked", (address) => expect(isBlockedAddress(address)).toBe(true));

test.each(["93.184.216.34", "8.8.8.8", "172.32.0.1", "100.128.0.1", "2606:4700:4700::1111", "::ffff:5db8:d822", "64:ff9b::5db8:d822"])(
  "%s is allowed",
  (address) => expect(isBlockedAddress(address)).toBe(false),
);

test("URL literals for private and mapped addresses are refused before any lookup", () => {
  for (const url of ["http://127.0.0.1/", "http://[::ffff:7f00:1]/", "http://[::ffff:127.0.0.1]/", "http://169.254.169.254/latest/meta-data/", "http://[::1]:8080/", "http://2130706433/"]) {
    expect(() => validateUrl(url)).toThrow("private host");
  }
  expect(validateUrl("https://example.org/a").hostname).toBe("example.org");
});

test("a redirect to 127.0.0.1 is refused and never requested", async () => {
  const { calls, options } = scripted({ "https://example.org/": redirect("http://127.0.0.1:8080/admin") });
  await expect(safeGet(new URL("https://example.org/"), options)).rejects.toThrow("private host");
  expect(calls.map((c) => c.url)).toEqual(["https://example.org/"]);
});

test("a redirect to the cloud metadata address is refused and never requested", async () => {
  const { calls, options } = scripted({ "https://example.org/": redirect("http://169.254.169.254/latest/meta-data/") });
  await expect(safeGet(new URL("https://example.org/"), options)).rejects.toThrow("private host");
  expect(calls).toHaveLength(1);
});

test("a redirect to an IPv4-mapped loopback literal is refused", async () => {
  const { calls, options } = scripted({ "https://example.org/": redirect("http://[::ffff:7f00:1]/") });
  await expect(safeGet(new URL("https://example.org/"), options)).rejects.toThrow("private host");
  expect(calls).toHaveLength(1);
});

test("a name that resolves to a 10.x address is refused without a request", async () => {
  const { calls, options } = scripted({}, { "intranet.example.org": ["10.0.0.7"] });
  await expect(safeGet(new URL("https://intranet.example.org/"), options)).rejects.toThrow("resolves to 10.0.0.7");
  expect(calls).toEqual([]);
});

test("a redirect to a name that resolves privately is refused", async () => {
  const { calls, options } = scripted({ "https://example.org/": redirect("https://sneaky.example.net/x") }, { "sneaky.example.net": ["93.184.216.34", "::ffff:7f00:1"] });
  await expect(safeGet(new URL("https://example.org/"), options)).rejects.toThrow("resolves to ::ffff:7f00:1");
  expect(calls).toHaveLength(1);
});

test("a public page is requested at the checked address, and relative redirects are followed", async () => {
  const { calls, options } = scripted(
    { "https://example.org/a": redirect("/b"), "https://example.org/b": ok("done") },
    { "example.org": ["93.184.216.34"] },
  );
  const fetched = await safeGet(new URL("https://example.org/a"), options);
  expect(new TextDecoder().decode(fetched.body)).toBe("done");
  expect(fetched.finalUrl.toString()).toBe("https://example.org/b");
  expect(calls.map((c) => c.address)).toEqual(["93.184.216.34", "93.184.216.34"]);
});

test("redirects stop after the hop limit", async () => {
  const replies: Record<string, Reply> = {};
  for (let i = 0; i <= MAX_HOPS + 1; i++) replies[`https://example.org/${i}`] = redirect(`/${i + 1}`);
  const { calls, options } = scripted(replies);
  await expect(safeGet(new URL("https://example.org/0"), options)).rejects.toThrow("redirects");
  expect(calls).toHaveLength(MAX_HOPS + 1);
});

test("the real transport connects to the checked address, not to whatever the name resolves to", async () => {
  const server = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: (request) => new Response("pinned:" + request.headers.get("host")) });
  try {
    const url = new URL(`http://pinned.example.test:${server.port}/`);
    const reply = await systemTransport(url, "127.0.0.1", { maxBytes: 1024, timeoutMs: 5000 });
    expect(new TextDecoder().decode(reply.body)).toBe(`pinned:pinned.example.test:${server.port}`);
    const capped = await systemTransport(url, "127.0.0.1", { maxBytes: 5, timeoutMs: 5000 });
    expect(capped.truncated).toBe(true);
    expect(capped.body.length).toBe(5);
  } finally {
    server.stop(true);
  }
});

test("clampScore keeps model scores inside 1 to 10", () => {
  expect([clampScore(0, 5), clampScore(11, 5), clampScore(7.5, 5), clampScore(-3, 5), clampScore(4, 5)]).toEqual([1, 10, 8, 1, 4]);
  expect([clampScore(undefined, 5), clampScore(Number.NaN, 5), clampScore("9", 5), clampScore(Infinity, 3)]).toEqual([5, 5, 5, 3]);
});

test.each(["constructor", "__proto__", "toString", "hasOwnProperty"])("the entity index handles the key %s", (name) => {
  const index = emptyIndex();
  const id = personId({ name }, index, "c1");
  expect(personId({ name }, index, "c2")).toBe(id);
  expect(companyId({ name, domain: null }, index, "c1")).toBe(companyId({ name, domain: null }, index, "c2"));
  expect(linkId({ url: name }, index, "c1")).toBe(linkId({ url: name }, index, "c3"));
  const path = join(mkdtempSync(join(tmpdir(), "parser-proto-")), "index.json");
  saveIndex(path, index);
  const again = loadIndex(path);
  expect(personId({ name }, again, "c4")).toBe(id);
  expect(Object.getPrototypeOf(again.people)).toBeNull();
});

test("an index file that already holds a __proto__ key loads as data", () => {
  const path = join(mkdtempSync(join(tmpdir(), "parser-proto-")), "index.json");
  writeFileSync(path, '{"version":"2.0.0","people":{"__proto__":{"id":"3f2b8f58-6a45-4a8e-9c1f-0d9e2a7b1c11","name":"__proto__","first_seen":"x","occurrences":1,"content_ids":["c0"]}}}');
  const index = loadIndex(path);
  expect(personId({ name: "__proto__" }, index, "c1")).toBe("3f2b8f58-6a45-4a8e-9c1f-0d9e2a7b1c11");
});
