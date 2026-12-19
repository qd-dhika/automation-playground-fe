# Changelog (front end)

The version is in `package.json` and shown in the footer. A release is a git tag `vX.Y.Z` that matches it; the tag builds the image `ghcr.io/qd-dhika/automation-playground-fe:X.Y.Z`.
Patch = fix, minor = new feature, major = a change that breaks existing test scripts (for example a changed flow).

## 1.2.0
- Coupon box on the checkout review step, discount on the order page.
- Reviews and star ratings on product pages, rating on product cards, rating filter and sort.
- Simulation mode: `?delay=` and `?fail=` on any page, with a banner to turn it off.
- Guide section for all three.

## 1.1.0
- The Lab at `/lab`: 15 practice exercises, no login needed, nothing sent to the server.
  - Interactions: drag and drop, slider, date picker, hover tooltip, alert / confirm / prompt, new window.
  - Page structure: shadow DOM, nested iframes, ids that change on every load, file upload.
  - Timing: delayed and hidden elements, infinite scroll, progress bar, counting text, moving button.
- "Lab" link in the header and footer, and a Lab section in the guide.

## 1.0.0
First numbered release.
- New look, step-by-step checkout, filters kept in the address, practice guide at `/guide`.
- Demo admin notices and the nightly reset notice.
- For CI: `ci/docker-compose.yml`, example workflow and example live tests.
