# ShiftPay — Offline Shift & Earnings Tracker

ShiftPay is an offline-first shift earnings tracker built with React Native, Expo SDK 57, JavaScript, Expo Router, AsyncStorage, and Google Mobile Ads.

Calculate hourly, daily, or weekly shifts, then track earnings with charts, reports, history, and local exports — no account or backend required.

## Screens

1. Onboarding
2. Shift calculator (hourly / daily / weekly)
3. Earnings dashboard
4. Shift history
5. Calculation result
6. Settings
7. Pay defaults
8. Overtime rules
9. Appearance
10. Statistics
11. Export (CSV / PDF / share)
12. ShiftPay Pro
13. Disclaimer / Privacy / About

## Features

- Hourly, daily, and weekly pay types
- Automatic and manual overtime modes
- Live estimate summary before save
- Earnings analytics with weekly / monthly / yearly charts
- Filterable date ranges and search
- Swipeable history cards with edit, delete, and duplicate
- Local CSV and PDF export
- Offline AsyncStorage persistence with legacy history migration
- Free history limit with Pro entitlement structure
- System, light, and dark themes
- Banner and interstitial ads (hidden for Pro)

## Requirements

- Node.js 20 LTS or Node.js 22 LTS
- npm
- Android Studio with an emulator, or a USB-debuggable Android device
- Java/Android tooling required by Expo Android builds

## Run the project

```powershell
npm install
npm run test:logic
npx expo run:android
```

`react-native-google-mobile-ads`, `react-native-svg`, and related native modules require a development build. Expo Go is not supported.

For later runs after the Android development build is installed:

```powershell
npx expo start --clear
```

## Storage keys

- `@shiftpay/onboarding`
- `@shiftpay/settings`
- `@shiftpay/shifts`
- `@shiftpay/pro`
- `@shiftpay/action-count`

Legacy `@shiftpay/history` records are migrated into `@shiftpay/shifts` on first launch.

## Scripts

- `npm run test:logic` — calculation engine scenarios
- `npm run validate` — logic tests + Android export
- `npx expo run:android` — native Android build and run
