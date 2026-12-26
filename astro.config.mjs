import netlify from "@astrojs/netlify";
import node from "@astrojs/node";
import { defineConfig } from "astro/config";

// STATIC=1 makes plain files with no server; the contact form then cannot send.
const isStatic = process.env.STATIC === "1";
// Netlify sets NETLIFY and URL by itself during a build.
const server = process.env.NETLIFY ? netlify() : node({ mode: "standalone" });

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || process.env.URL || undefined,
  output: isStatic ? "static" : "server",
  adapter: isStatic ? undefined : server,
  devToolbar: { enabled: false },
  build: { assets: "assets", inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: 0 }, define: { __CAN_SEND__: JSON.stringify(!isStatic) } },
  integrations: isStatic ? [] : [{
    name: "contact",
    hooks: { "astro:config:setup": ({ injectRoute }) => injectRoute({ pattern: "/api/contact", entrypoint: "./src/server/contact.ts" }) },
  }],
});
