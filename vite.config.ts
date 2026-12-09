import dns, { type LookupAddress } from "node:dns";
import http from "node:http";
import https from "node:https";
import { defineConfig, loadEnv, type Plugin, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react";

/* ------------------------------------------------------------ Supabase proxy */
// The browser calls /supabase/auth/v1/… and /supabase/rest/v1/… on our own site (see src/lib/supabase.ts),
// because some internet providers block *.supabase.co. In production vercel.json passes these on; in
// npm run dev the proxy below does. Those providers also answer ordinary DNS lookups for supabase.co with a
// fake address, so the dev proxy looks the address up over encrypted DNS (Cloudflare, DNS over HTTPS).

const dohCache = new Map<string, { address: string; expires: number }>();

function resolveOverHttps(hostname: string): Promise<string> {
  const cached = dohCache.get(hostname);
  if (cached && cached.expires > Date.now()) return Promise.resolve(cached.address);
  return new Promise((resolve, reject) => {
    const request = https.get(
      { host: "1.1.1.1", path: `/dns-query?name=${encodeURIComponent(hostname)}&type=A`, headers: { accept: "application/dns-json" }, timeout: 5000 },
      (response) => {
        let body = "";
        response.on("data", (chunk) => (body += chunk));
        response.on("end", () => {
          try {
            const answers = (JSON.parse(body).Answer ?? []) as { type: number; data: string; TTL: number }[];
            const record = answers.find((answer) => answer.type === 1);
            if (!record) return reject(new Error(`No address for ${hostname}`));
            dohCache.set(hostname, { address: record.data, expires: Date.now() + Math.max(60, record.TTL) * 1000 });
            resolve(record.data);
          } catch (error) {
            reject(error as Error);
          }
        });
      },
    );
    request.on("timeout", () => request.destroy(new Error("DNS over HTTPS timed out")));
    request.on("error", reject);
  });
}

/** A lookup for Node's https.Agent: encrypted DNS first, the computer's normal DNS if that fails. */
function secureLookup(hostname: string, options: dns.LookupOptions, callback: (...args: unknown[]) => void) {
  resolveOverHttps(hostname)
    .then((address) => (options.all ? callback(null, [{ address, family: 4 } satisfies LookupAddress]) : callback(null, address, 4)))
    .catch(() => dns.lookup(hostname, options, callback as never));
}

function supabaseProxy(target: string): Record<string, ProxyOptions> {
  const url = new URL(target);
  const isIp = /^[\d.]+$/.test(url.hostname) || url.hostname === "localhost";
  const agent = url.protocol === "https:" && !isIp ? new https.Agent({ keepAlive: true, lookup: secureLookup as never }) : new http.Agent({ keepAlive: true });
  const options: ProxyOptions = {
    target: url.origin,
    changeOrigin: true,
    agent,
    rewrite: (path) => path.replace(/^\/supabase/, ""),
  };
  // Only sign-in and the database: the site doesn't use realtime or storage.
  return { "/supabase/auth/v1": options, "/supabase/rest/v1": options };
}

/**
 * Dev only (npm run dev): answers POST /api/student-login with the same handler Vercel runs
 * (api/student-login.ts), so the NIAT ID sign-in can be tested without "vercel dev".
 * `apply: "serve"` keeps it out of the production build.
 */
function studentLoginDevApi(env: Record<string, string>): Plugin {
  return {
    name: "student-login-dev-api",
    apply: "serve",
    configureServer(server) {
      // Server-side only: these have no VITE_ prefix, so Vite never sends them to the browser.
      if (env.SUPABASE_URL) process.env.SUPABASE_URL = env.SUPABASE_URL;
      if (env.SUPABASE_SERVICE_ROLE_KEY) process.env.SUPABASE_SERVICE_ROLE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;

      server.middlewares.use("/api/student-login", async (req, res) => {
        // Local testing only: say exactly which setting is missing instead of the general error.
        const missing = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"].filter((key) => !process.env[key]?.trim());
        if (missing.length) {
          res.statusCode = 500;
          res.setHeader("content-type", "application/json");
          res.end(JSON.stringify({ ok: false, error: `Local setup: add ${missing.join(" and ")} to .env.local, then restart npm run dev.` }));
          return;
        }
        // Locally the function reaches Supabase through the dev proxy above, so a provider's block on
        // supabase.co doesn't stop it. (On Vercel it calls Supabase directly.)
        const project = env.SUPABASE_URL?.trim().replace(/\/+$/, "");
        if (project && req.headers.host && project === env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, "")) {
          process.env.SUPABASE_URL = `http://${req.headers.host}/supabase`;
        }
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const method = req.method ?? "GET";
          // Keep the query string (for ?debug=1), as on Vercel.
          const query = (req.url ?? "").split("?")[1];
          const request = new Request(`http://localhost/api/student-login${query ? `?${query}` : ""}`, {
            method,
            headers: { "content-type": "application/json", "x-forwarded-for": req.socket.remoteAddress ?? "local" },
            body: method === "POST" ? Buffer.concat(chunks).toString("utf8") : undefined,
          });
          // Loaded through Vite on each request, so edits to the handler apply without a restart.
          const handler = (await server.ssrLoadModule("/api/student-login.ts")) as {
            POST: (request: Request) => Promise<Response>;
            GET: () => Response;
          };
          // Catch what the handler logs, so a local failure shows its real reason on the sign-in page.
          const logged: string[] = [];
          const original = console.error;
          console.error = (...args: unknown[]) => {
            logged.push(
              args
                .map((arg) => {
                  if (!arg || typeof arg !== "object") return String(arg);
                  const { message, code } = arg as { message?: unknown; code?: unknown };
                  return [message, code && `(${code})`].filter(Boolean).join(" ") || JSON.stringify(arg);
                })
                .join(" "),
            );
            original(...args);
          };
          let response: Response;
          try {
            response = method === "POST" ? await handler.POST(request) : handler.GET();
          } finally {
            console.error = original;
          }
          let text = await response.text();
          // With ?debug=1 the function's own answer is kept, so local shows exactly what Vercel would.
          if (response.status >= 500 && logged.length && !/(^|&)debug=1(&|$)/.test(query ?? "")) {
            text = JSON.stringify({ ok: false, error: `Local test: ${logged.join(" | ")}` });
          }
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.setHeader("content-length", Buffer.byteLength(text));
          res.end(text);
        } catch (error) {
          server.config.logger.error(`student-login (dev): ${(error as Error).message}`);
          res.statusCode = 500;
          res.setHeader("content-type", "application/json");
          res.end(JSON.stringify({ ok: false, error: "Sign-in isn't working right now. Please try again in a few minutes." }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // "" loads every variable from .env / .env.local, not only VITE_ ones; used here in Node only.
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), studentLoginDevApi(env)],
    server: {
      host: "127.0.0.1",
      port: 5173,
      proxy: env.VITE_SUPABASE_URL ? supabaseProxy(env.VITE_SUPABASE_URL.trim()) : undefined,
    },
  };
});
