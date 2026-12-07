# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build the selected `DEPLOY_TARGET` (production by default) to `./dist/` |
| `npm run build:github`    | Build the GitHub Pages preview to `./dist/`      |
| `npm run build:staging`   | Build MKhost staging to `./dist/`               |
| `npm run build:production`| Build the production site to `./dist/`           |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## Static deployment

The site URL and base path for each target are defined in `deployment-targets.mjs`. Each build is fully static; for cPanel, upload the **contents** of `dist/` into the matching directory:

| Target | Build command | Upload directory |
| --- | --- | --- |
| GitHub Pages preview | `npm run build:github` | Handled by the existing GitHub Actions workflow |
| MKhost staging | `npm run build:staging` | `/public_html/staging/` |
| MKhost production | `npm run build:production` | `/public_html/` |

GitHub Preview and staging builds include `noindex, nofollow`. Local development remains at the production root path.

### Automated MKhost staging deployment

The [staging deployment workflow](.github/workflows/deploy-staging.yml) deploys on pushes to `master`; manual runs must also use the `master` branch. It builds with Node.js 22, writes the commit SHA to `dist/version.txt`, then uploads only `dist/` through explicit FTPS to the account's staging-root directory. The FTP action uses strict certificate validation and incremental state tracking; it does not clean the remote directory, so unrelated server files are preserved. Deployments are serialized, and the workflow verifies the deployed SHA at `/staging/version.txt` and checks the staging homepage after upload.

Add these secrets to the GitHub **`staging` environment** before the first deployment:

- `FTP_SERVER`
- `FTP_USERNAME`
- `FTP_PASSWORD`

The build job uses the separate GitHub environment named `PUBLIC_COOKIEBOT_CBID` for the `PUBLIC_COOKIEBOT_CBID` and `PUBLIC_COOKIEBOT_REQUIRED` variables. It does not receive the `staging` environment or its FTP credentials.

MKhost staging and production builds generate `dist/.htaccess`; the GitHub Pages build does not. The generated file is deployed inside the selected site directory and never changes the parent WordPress `.htaccess`. It enables text compression, browser caching, directory-listing protection, access denial for the FTP sync-state file, and a base-path-aware Astro 404 page while retaining the HTTP 404 status. It does not add SPA fallback routing.

To check deployed response headers, request a page and a built asset with gzip enabled:

```sh
curl -sS -D - -o /dev/null -H 'Accept-Encoding: gzip' https://blackboxsolutions.mk/staging/
curl -sS -D - -o /dev/null -H 'Accept-Encoding: gzip' 'https://blackboxsolutions.mk/staging/_astro/ASSET.js'
```

Compressed text responses should include `Content-Encoding: gzip`. HTML and `sw.js` should return `Cache-Control: no-cache, must-revalidate`; hashed `/_astro/` assets should return `public, max-age=31536000, immutable`; non-hashed images and videos should return `public, max-age=604800`; and `version.txt` should return `no-store`. Use the corresponding production URL without `/staging` when checking production. To confirm the custom page does not mask a missing route's status, run `curl -sS -o /dev/null -w '%{http_code}\n' https://blackboxsolutions.mk/staging/not-a-real-page` and expect `404`.

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
