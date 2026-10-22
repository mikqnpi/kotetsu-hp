import { defineConfig } from "vite";

export default defineConfig({
  server: {
    watch: {
      // DSH performs atomic edits in transient dot-directories on Windows.
      ignored: ["**/*.tmpdir/**"],
    },
  },
});
