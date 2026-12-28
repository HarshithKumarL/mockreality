# Release Instructions

## Before publishing

Run:

```bash
npm ci
npm run validate
npm pack --dry-run
npm publish --dry-run
```

Do not publish until the package name, version, documentation, and archive contents are verified.

## Configure the existing GitHub repository

The project repository is:

https://github.com/HarshithKumarL/mockreality

The local `origin` remote already points to this repository. For a fresh clone, verify or configure it with:

```bash
git init
git add .
git commit -m "chore: prepare MockReality 0.1.0"
git branch -M main
git remote add origin https://github.com/HarshithKumarL/mockreality.git
git push -u origin main
```

## npm account

1. Create an npm account.
2. Enable account security such as passkey or two-factor authentication.
3. Confirm your email address.
4. Verify the package name:

```bash
npm view mockreality version
```

The registry lookup returned 404, indicating `mockreality` was not registered at the time checked. This is not a reservation; recheck before publishing.

## Trusted publishing

Configure an npm trusted publisher for the GitHub repository and the `publish.yml` workflow. Add the package owner and repository owner details on npm's trusted publishing setup page. The workflow must remain allowed to request OIDC with `id-token: write`.

No npm token is required for trusted publishing.

## Initial publish

To publish interactively:

```bash
npm publish --access public
```

To publish through GitHub, create a GitHub release after pushing the release commit. The workflow is also available through manual dispatch.

## Future versions

Update `package.json` and `CHANGELOG.md`, then:

```bash
npm version patch  # or minor or major
git push --follow-tags
npm publish --access public
```

## Deprecating a release

```bash
npm deprecate mockreality@<problematic-version> "<reason>"
```
