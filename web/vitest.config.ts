import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["./src/tests/setup.ts"],
    include: ["src/tests/**/*.test.ts", "src/tests/**/*.test.tsx"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      reportsDirectory: "./coverage",
      include: [
        "src/lib/auth-errors.ts",
        "src/lib/booking-utils.ts",
        "src/lib/middleware-utils.ts",
        "src/middleware.ts",
        "src/components/auth/**/*.tsx",
        "src/components/booking/**/*.tsx",
        "src/components/site/auth-actions.tsx",
        "src/components/site/gallery-masthead.tsx",
        "src/components/site/nav.ts",
        "src/components/site/site-footer.tsx",
        "src/components/site/site-header.tsx",
        "src/components/liquid-canvas.tsx",
        "src/components/home/pf-3d-feature.tsx",
        "src/components/home/pf-front-section.tsx",
        "src/components/home/pf-reviews-section.tsx",
        "src/app/dat-ve/page.tsx",
        "src/app/kham-pha/page.tsx",
        "src/app/quen-mat-khau/page.tsx",
        "src/app/dat-lai-mat-khau/page.tsx",
      ],
    },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
})
