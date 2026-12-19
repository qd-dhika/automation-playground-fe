# Changelog (front end)

The version is in `package.json` and shown in the footer. A release is a git tag `vX.Y.Z` that matches it; the tag builds the image `ghcr.io/qd-dhika/automation-playground-fe:X.Y.Z`.
Patch = fix, minor = new feature, major = a change that breaks existing test scripts (for example a changed flow).

## 1.0.0
First numbered release.
- New look, step-by-step checkout, filters kept in the address, practice guide at `/guide`.
- Demo admin notices and the nightly reset notice.
- For CI: `ci/docker-compose.yml`, example workflow and example live tests.
