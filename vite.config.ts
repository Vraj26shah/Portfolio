import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Runs the Vercel function in api/contact.ts inside `npm run dev`, with the values from .env,
 * so the contact form can be tested on localhost exactly as it runs on Vercel.
 */
function localApi(): Plugin {
  return {
    name: "local-api",
    apply: "serve",
    configureServer(server) {
      Object.assign(process.env, loadEnv("development", process.cwd(), ""));
      server.middlewares.use("/api/contact", async (req, res) => {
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
