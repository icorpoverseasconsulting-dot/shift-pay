# Validation Report

Validated on July 18, 2026.

## Passed

- Dependency installation completed with React and React DOM pinned to `19.2.3`.
- `npx expo install --check` reported dependencies up to date using Expo SDK 57's local dependency map.
- Shift calculation test suite passed all 6 scenarios:
  - normal eight-hour shift
  - first-tier overtime
  - overnight shift with break
  - second-tier overtime
  - night allowance
  - invalid break rejection
- Expo Android JavaScript bundle exported successfully.
- Expo continuous native generation completed successfully for Android.
- The generated Android manifest contained the Google test Mobile Ads App ID and optimization metadata.
- Expo Doctor passed all local project, package-version, peer-dependency, Metro, and native-module checks.

## Environment-limited checks

Two Expo Doctor checks could not reach Expo's online API / React Native Directory because the validation environment had no outbound network access. They did not report a local source or dependency mismatch.

A full Gradle APK compile could not be completed in the validation environment because Gradle's distribution download was blocked by the same network restriction. Expo prebuild and Android bundle compilation both passed. Run `npx expo run:android` on your connected development machine to complete the native build.

## Safety notes

- Google official test ad identifiers are used.
- `node_modules`, generated Android/iOS folders, and build output are excluded from the ZIP.
- Do not use `npm audit fix --force`, `--force`, or `--legacy-peer-deps` on this Expo dependency tree.
