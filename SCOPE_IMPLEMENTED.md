# ShiftPay Scope Review and Implementation Map

## Original scope covered

| Requirement | Implementation |
|---|---|
| Hourly pay rate | Calculator form and Pay Defaults |
| Start and end time | Native Android/iOS time pickers |
| Overnight shifts | End time earlier than/equal to start time rolls into the next day |
| Unpaid break | Minutes deducted before pay-tier allocation |
| Regular-hours limit | Configurable in Overtime Rules |
| Overtime multiplier | Configurable first tier |
| Optional second overtime tier | Enable/disable switch, threshold, and multiplier |
| Night-shift allowance | Optional fixed allowance per shift |
| Total worked hours | Gross and paid durations on Result |
| Regular pay | Detailed Result breakdown |
| Overtime pay | Tier 1, Tier 2, and combined overtime values |
| Estimated earnings | Primary Result summary |
| Saved history | AsyncStorage-backed History tab |
| Shareable result | Android/iOS system share sheet |
| Dark and light themes | System, Light, and Dark options |
| Basic onboarding | First-launch onboarding flow |
| Settings | Pay, overtime, appearance, data, Pro, and legal sections |
| Disclaimer | Dedicated disclaimer screen and result reminder |
| AdMob test integration | Native module, config plugin, test IDs, UMP flow |
| One-time Pro entitlement structure | Persisted entitlement plus development simulator |

## Navigation flow

```text
First launch
  → Onboarding
  → Calculator
  → Result
      → Share
      → Edit → Calculator → Updated Result
      → New Shift → Calculator
      → Delete → History

Bottom tabs
  → Calculator
  → History → Result detail
  → Settings
      → Pay Defaults
      → Overtime Rules
      → Appearance
      → ShiftPay Pro
      → Disclaimer
      → Privacy
      → About
```

## Ad placement plan

- **Calculator:** one adaptive banner after the completed form actions and disclaimer.
- **Result:** one adaptive banner after the pay breakdown and before action buttons.
- **History:** one adaptive banner after history content.
- **Interstitial:** only after every fourth successful calculation, at the natural transition to the Result screen.
- **No ads:** onboarding, settings, Pro, appearance, pay defaults, overtime rules, disclaimer, privacy, and about screens.
- **Pro:** all banner and interstitial placements are disabled.

No app-open ad, no ad before the user can see the first result, and no ad beside destructive or primary form controls.
