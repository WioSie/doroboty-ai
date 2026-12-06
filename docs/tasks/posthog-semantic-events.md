# Add semantic events to PostHog demo telemetry

## Intent

Make the PostHog activity easier to read by recording when a participant selects a prepared candidate or recruiter persona and when the static demo saves a candidate application. These are simulated browser-local actions, not production authentication or delivery to an employer.

## Acceptance criteria

- Selecting a prepared candidate or recruiter persona emits `demo_sign_in_completed` with only the allowlisted `persona_type` value (`candidate` or `recruiter`).
- A newly saved demo application emits `demo_application_submitted` with only the boolean `ai_interview_included` property. A duplicate application is not counted as a new submission.
- The static iframe forwards semantic events to the existing PostHog client, which independently allowlists event names and property values.
- Events contain no names, profile/job/application IDs, field values, CV content, answers, or audio; they do not call `identify`.
- `FEATURES.md` reflects the events and simulation limits. Run `./scripts/verify` and record the actual result.

## Implementation notes

- Added `demo_sign_in_completed` at the candidate and recruiter demo-session selection points, with the role reduced to `candidate` or `recruiter`.
- Added `demo_application_submitted` after the browser-local application save succeeds. Its only property is whether the prepared AI interview was included; the existing duplicate-application path does not emit a new submission.
- Forwarded events from the same-origin static iframe through a custom DOM event. The parent accepts only the two fixed event names and allowlisted enum/boolean properties before calling PostHog.
- Updated the SYS-12 behavior register and clarified that persona selection is not actual authentication.

## Validation and review

- `git diff --check` passed.
- `./scripts/verify` passed formatting, design-system checks, lint, type checks, 28 unit tests, participant-packet verification (120 synthetic journeys), and the production build.
- The Playwright stage started after rerunning outside the sandbox, but all 35 browser journeys failed to launch because the Playwright Chromium executable is not installed. Browser binaries/system tools were not installed.
- Review confirmed that only fixed event names plus the candidate/recruiter enum or AI-interview boolean reach PostHog. No identity API, profile/job/application identifiers, names, field values, CVs, answers, or audio are included. No hosted deployment was checked.
