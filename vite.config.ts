import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import path from "node:path";

// https://vite.dev/config/
// Dev/preview only — prod CSP/HSTS ship via vercel.json + netlify.toml
// (headers can't carry CSP hashes for Vite dev HMR inline modules).
const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
} as const;

export default defineConfig({
  // Relative base = one `dist/` ships to Vercel/Netlify AND Capacitor.
  // Absolute "/" breaks `capacitor://` / `file://`; "./" works everywhere
  // because routing is hash-based (#/garden) with no server rewrites.
  base: "./",
  plugins: [
    tailwindcss(),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        manualChunks: (id: string) => {
          if (id.includes("node_modules/react")) return "vendor";
          if (id.includes("node_modules/motion")) return "motion";
          return undefined;
        },
      },
    },
  },
  server: {
    headers: { ...securityHeaders },
    watch: {
      // Self-hosted font binaries and mascot art are written whole (swapping a
      // set, running the asset pipeline). Watching them crashes the dev server
      // with EBUSY on Windows if a file is still being written; HMR has nothing
      // to do for them anyway, and a restart picks up a new set.
      ignored: ["**/src/assets/fonts/**", "**/public/mascots/**"],
    },
  },
  preview: {
    headers: { ...securityHeaders },
  },
});
