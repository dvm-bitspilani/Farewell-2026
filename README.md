# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Live chat

Chat runs on a Cloudflare Worker with a Durable Object (`worker/`). Every visitor connects to one chat room over a WebSocket. The room keeps the latest 50 messages in Durable Object storage, so they survive restarts and deploys.

Run `npm run dev` for local development. The Worker and Durable Object run locally too, so you can open two tabs and chat between them. `npm run preview` builds the site and serves the production build locally.

Chat is anonymous. Messages can be deleted from the browser that sent them; the browser keeps each deletion key locally, so clearing site data removes access to those controls. Cheat codes only affect the browser that enters them.

### Test on a phone

Connect your computer and phone to the same Wi-Fi and run `npm run dev:lan`. Open the Wi-Fi IPv4 address printed by Vite on port 5174 on **both** devices. If the LAN address is unreachable, try a network that allows devices to communicate, such as a personal hotspot.

### Deploy

`npm run deploy` builds and deploys to Cloudflare with Wrangler (`npx wrangler login` first). The Worker is named `farewell-2026` and is served at `farewell.bits-dvm.org` (set in `wrangler.jsonc`).

For automatic deploys, connect the repository in the Cloudflare dashboard under **Workers & Pages → farewell-2026 → Settings → Builds**. Use `npm run build` as the build command and `npx wrangler deploy` as the deploy command. Pushes to `main` deploy to production, and other branches get preview URLs.

Deployed on Cloudflare Workers.
