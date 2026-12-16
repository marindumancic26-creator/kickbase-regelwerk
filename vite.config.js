import { defineConfig } from "vite";
import { copyFileSync } from "node:fs";
if (
  process.env.REQUIRE_LIVE === "true" &&
  (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(
    process.env.VITE_SUPABASE_URL,
  ) ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(
      process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    ))
)
  throw Error("Live-Konfiguration fehlt oder ist ungültig");
export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "metadata",
      transformIndexHtml: (html) =>
        html.replaceAll("__URL__", process.env.SITE_URL || "./"),
      writeBundle({ dir }) {
        copyFileSync(dir + "/index.html", dir + "/404.html");
      },
    },
  ],
});
