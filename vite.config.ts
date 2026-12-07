import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Vendor code in its own long-cached chunks; the page code stays small.
        manualChunks: {
          react: ["react", "react-dom"],
          motion: ["gsap", "@gsap/react", "lenis", "motion"],
        },
      },
    },
  },
});
