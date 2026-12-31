import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("@dimforge/rapier") || id.includes("@react-three/rapier")) {
            return "rapier-vendor";
          }
          if (
            id.includes("@react-three/fiber") ||
            id.includes("@react-three/drei") ||
            id.includes("@react-three/postprocessing") ||
            id.includes("@react-three/cannon")
          ) {
            return "r3f-vendor";
          }
          if (id.includes("three-stdlib") || id.includes("/three/")) {
            return "three-vendor";
          }
          if (id.includes("gsap")) {
            return "gsap-vendor";
          }
          if (id.includes("react-dom") || id.includes("react/")) {
            return "react-vendor";
          }
        },
      },
    },
  },
});
