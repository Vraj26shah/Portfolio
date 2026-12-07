import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import type { Plugin as PostcssPlugin } from "postcss";

/**
 * Every CSS px length (over 2px) becomes rem, so the whole layout follows the root font size.
 * Desktop sets that to 80% (index.css), which gives the look of the browser at 80% zoom.
 * Media query conditions are untouched (they are at-rule params, not declarations); write PX to keep a length in pixels.
 */
const pxToRem = (): PostcssPlugin => ({
  postcssPlugin: "px-to-rem",
  Declaration(decl) {
    if (!decl.value.includes("px")) return;
    decl.value = decl.value.replace(/(-?\d*\.?\d+)px\b/g, (m, n) => (Math.abs(+n) <= 2 ? m : `${+(+n / 16).toFixed(4)}rem`));
  },
});

/**
 * Runs the Vercel function in api/contact.ts inside `npm run dev`, with the values from .env,
 * so the contact form can be tested on localhost exactly as it runs on Vercel.
 */
function localApi(): Plugin {
  return {
    name: "local-api",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/api/contact", async (req, res) => {
        // re-read .env on every request, so a changed password works without a restart
        try {
          for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
            const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
            if (m) process.env[m[1]] = m[2];
          }
        } catch {
          /* no .env: the function reports that mail isn't configured */
        }
        let raw = "";
        for await (const chunk of req) raw += chunk;
        let body: unknown = {};
        try { body = raw ? JSON.parse(raw) : {}; } catch { body = {}; }
        const { default: handler } = await server.ssrLoadModule("/api/contact.ts");
        const shim = {
          status(code: number) { res.statusCode = code; return shim; },
          json(data: unknown) { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(data)); return shim; },
        };
        await handler(Object.assign(req, { body }), shim);
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), localApi()],
  css: { postcss: { plugins: [pxToRem()] } },
  build: {
    rollupOptions: {
      output: {
        // Vendor code in its own long-cached chunks; the page code stays small.
        manualChunks: {
          react: ["react", "react-dom"],
          gsap: ["gsap", "@gsap/react"],
        },
      },
    },
  },
});
