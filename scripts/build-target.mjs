import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { getDeploymentTarget } from '../deployment-targets.mjs';

const target = process.argv[2] || process.env.DEPLOY_TARGET || 'production';

try {
  const deployment = getDeploymentTarget(target);

  const astroCli = fileURLToPath(
    new URL('../node_modules/astro/bin/astro.mjs', import.meta.url),
  );
  const result = spawnSync(process.execPath, [astroCli, 'build'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env: { ...process.env, DEPLOY_TARGET: target },
    stdio: 'inherit',
  });

  if (result.error) {
    throw new Error('Unable to run the Astro build.', { cause: result.error });
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }

  if (deployment.noIndex) {
    await addNoFollowToRedirectPages(
      fileURLToPath(new URL('../dist/', import.meta.url)),
    );
  }
} catch (error) {
  console.error(error);
  process.exit(1);
}

async function addNoFollowToRedirectPages(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      await addNoFollowToRedirectPages(path);
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;

    const html = await readFile(path, 'utf8');
    const updatedHtml = html.replaceAll(
      '<meta name="robots" content="noindex">',
      '<meta name="robots" content="noindex, nofollow">',
    );

    if (updatedHtml !== html) {
      await writeFile(path, updatedHtml);
    }
  }
}
