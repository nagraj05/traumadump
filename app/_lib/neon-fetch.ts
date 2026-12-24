import { lookup, promises as dns, type LookupAddress } from "node:dns";
import { request } from "node:https";
import type { LookupFunction } from "node:net";

const publicDns = new dns.Resolver({ timeout: 3000, tries: 2 });
publicDns.setServers(["8.8.8.8", "1.1.1.1"]);

const KEEP_FOR = 5 * 60_000;
const found = new Map<string, { addresses: LookupAddress[]; until: number }>();

const lookupAnyway: LookupFunction = (hostname, options, callback) => {
  const answer = (addresses: LookupAddress[]) =>
    options.all
      ? callback(null, addresses)
      : callback(null, addresses[0].address, addresses[0].family);

  const known = found.get(hostname);
  if (known && known.until > Date.now()) return answer(known.addresses);

  lookup(hostname, { all: true }, (error, addresses) => {
    if (!error) return answer(addresses);
    publicDns.resolve4(hostname).then(
      (ips) => {
        const resolved = ips.map((address) => ({ address, family: 4 }));
        found.set(hostname, { addresses: resolved, until: Date.now() + KEEP_FOR });
        answer(resolved);
      },
      () => callback(error, []),
    );
  });
};

/** Covers what the Neon driver uses of fetch: a string body in, a Response out. */
export function neonFetch(
  url: string,
  { method, headers, body }: { method: string; headers: Record<string, string>; body: string },
) {
  return new Promise<Response>((resolve, reject) => {
    const req = request(url, { method, headers, lookup: lookupAnyway, timeout: 20_000 }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (chunk: Buffer) => chunks.push(chunk));
      res.on("error", reject);
      res.on("end", () =>
        resolve(
          new Response(Buffer.concat(chunks), {
            status: res.statusCode,
            statusText: res.statusMessage,
          }),
        ),
      );
    });
    req.on("timeout", () => req.destroy(new Error("Neon took too long to answer")));
    req.on("error", reject);
    req.end(body);
  });
}
