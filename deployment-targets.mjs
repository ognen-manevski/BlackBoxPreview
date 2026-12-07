const deploymentTargets = {
  github: {
    site: 'https://ognen-manevski.github.io',
    base: null,
    noIndex: true,
  },
  staging: {
    site: 'https://blackboxsolutions.mk',
    base: '/staging/',
    noIndex: true,
  },
  production: {
    site: 'https://blackboxsolutions.mk',
    base: '/',
    noIndex: false,
  },
};

export function getDeploymentTarget(targetName, repository = process.env.GITHUB_REPOSITORY) {
  const name = targetName || 'production';
  const target = deploymentTargets[name];

  if (!target) {
    throw new Error(
      `Unknown deployment target "${name}". Choose github, staging, or production.`,
    );
  }

  const repositoryName = repository?.split('/')[1] || 'BlackBoxPreview';
  const base = target.base ?? `/${repositoryName}/`;

  return { ...target, name, base };
}
