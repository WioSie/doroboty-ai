# Repair PostHog telemetry for the embedded demo

## Intent

Make PostHog events work on the actual DoRoboty.ai entry screen, which renders the static candidate demo inside a same-origin iframe. Keep browser analytics limited to synthetic demo behavior and do not identify candidates or transmit their content.

## Acceptance criteria

- The React app initializes PostHog from the Vite project token and host.
- Link/button autocapture is available in the React app with UI text and element attributes masked; session recording, exception capture, performance metrics, heatmaps, dead clicks, rage clicks, URL hashes, referrers and campaign parameters are disabled.
- The embedded static pages emit page, control-click and form-submit events through the parent PostHog client. Event properties contain only an allowlisted static page filename and a generic control kind; no text, field values, query strings, hashes, CVs, answers or audio.
- Profile names and roles are not sent through `identify`; anonymous visitors do not receive person profiles, and a fresh persistence namespace prevents reusing earlier identified demo state.
- The static demo footer and React privacy page disclose the limited analytics behavior.
- `FEATURES.md` matches the changed behavior and `./scripts/verify` is run; results distinguish local verification from actual hosted delivery.

## Validation evidence (2026-12-02)

- `./scripts/verify` passed formatting, design-system checks, lint, type checks, 28 unit tests, participant-package verification and the production build.
- Playwright browser journeys could not run because the configured Chromium executable is not installed. Project instructions prohibit installing browser binaries automatically.
- GitHub `main` was at `c243683` before publication. The local fix commit was created, but `git push origin HEAD:main` was rejected with HTTP 403 for the authenticated account `wiolettasierpien`. No GitHub update or Netlify deployment was confirmed.
