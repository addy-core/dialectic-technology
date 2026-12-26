import netlify from "@astrojs/netlify";
import node from "@astrojs/node";
import vercel from "@astrojs/vercel";
import { defineConfig } from "astro/config";

// STATIC=1 makes plain files with no server; the contact form then cannot send.
const isStatic = process.env.STATIC === "1";
// Vercel and Netlify each announce themselves during a build. Anywhere else, run on Node.
const env = process.env;
const server = env.VERCEL ? vercel() : env.NETLIFY ? netlify() : node({ mode: "standalone" });
const host = env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : env.URL;

export default defineConfig({
  site: env.PUBLIC_SITE_URL || host || undefined,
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
