# ShiftPay — Complete Expo SDK 57 JavaScript App

ShiftPay is an offline-first shift-hours and overtime pay calculator built with React Native, Expo SDK 57, JavaScript, Expo Router, NativeWind, AsyncStorage, and Google Mobile Ads test integration.

This is the complete application source, not the earlier two-screen starter.

## Implemented screens

1. Onboarding
2. Shift calculator
3. Calculation result and pay breakdown
4. Saved history
5. Settings
6. Pay defaults
7. Overtime rules
8. Appearance
9. ShiftPay Pro
10. Calculation disclaimer
11. Privacy policy
12. About ShiftPay
13. Not-found fallback

The result screen is also reused as the detail screen for any saved history item.

## Implemented features

- Day and overnight shifts
- Shift date, start time, and end time
- Unpaid breaks
- Hourly rate and selectable default currency
- Configurable regular-hours threshold
- First overtime multiplier
- Optional second overtime tier
- Optional fixed night-shift allowance
- Detailed regular/overtime/allowance breakdown
- Local history persistence
- Edit, recalculate, share, and delete flows
- Free history limit with a Pro entitlement structure
- System, light, and dark themes
- Banner ads on calculator, result, and history screens
- Interstitial ad after every fourth completed calculation
- Google UMP consent helper before ad initialization
- Development Pro simulator to test ad-free and unlimited-history behavior
- Six automated calculation scenarios

## Requirements

- Node.js 20 LTS or Node.js 22 LTS
- npm
- Android Studio with an emulator, or an Android device configured for USB debugging
- Java/Android tooling required by Expo Android builds

## Run the project

Extract the ZIP to a new folder. Do not copy it over the earlier generated `android` folder.

Open PowerShell inside the project folder:

```powershell
npm install
npm run test:logic
npx expo run:android
```

`react-native-google-mobile-ads` contains native code, so Expo Go is not supported. Use `npx expo run:android` as shown above.

For later runs, once the Android development build is installed, you can use:

```powershell
npx expo start --clear
```

## AdMob development configuration

The project intentionally uses Google's official test App IDs and test ad units. Test ads can safely be viewed and clicked during development.

Before publishing:

1. Create the Android app in AdMob.
2. Replace the test `androidAppId` inside `app.json`.
3. Copy `.env.example` to `.env`.
4. Add your production banner and interstitial ad-unit IDs.
5. Complete the AdMob privacy/consent message configuration.
6. In Play Console, declare that the app contains ads.

Never publish with test IDs if you expect ad revenue, and never test using live ad units.

## Pro purchase status

The complete entitlement flow and all Pro behavior are implemented. In development builds, the Pro screen provides a local simulator so you can verify:

- Ads disappear
- Full history becomes available
- Pro status persists locally

A real one-time purchase cannot be activated until a Play Console product ID and a billing provider are created. Connect those production credentials before publishing the paid upgrade. The app clearly labels this state and does not pretend that a real payment occurred.

## Package identifier

The included Android package is:

```text
com.maharaja.shiftpay
```

Change it before the first Play Store release if you want to publish under a company-specific namespace. It cannot be changed after the app is published under that identifier.

## Validation commands

```powershell
npm run test:logic
npx expo install --check
npx expo-doctor@latest
npx expo export --platform android
npx expo prebuild --platform android --clean --no-install
```

Do not run `npm audit fix --force`, and do not install packages using `--force` or `--legacy-peer-deps`.
