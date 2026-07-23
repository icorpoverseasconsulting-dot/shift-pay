# One-time setup: Android SDK path without spaces (fixes Windows C++ linker errors).
# Run from project root: powershell -ExecutionPolicy Bypass -File scripts/setup-android-sdk.ps1

$SdkSource = Join-Path $env:LOCALAPPDATA "Android\Sdk"
$SdkJunction = "D:\Dev\AndroidSdk"

if (-not (Test-Path $SdkSource)) {
  Write-Error "Android SDK not found at $SdkSource. Install Android Studio first."
  exit 1
}

if (Test-Path $SdkJunction) {
  $item = Get-Item $SdkJunction -Force
  if ($item.LinkType -eq 'Junction' -and $item.Target -contains $SdkSource) {
    Write-Host "SDK junction already configured at $SdkJunction"
    exit 0
  }

  if ($item.LinkType -eq 'Junction') {
    Write-Error "D:\Dev\AndroidSdk exists as a junction to a different path. Remove it manually first."
    exit 1
  }

  if ((Get-ChildItem $SdkJunction -Force | Measure-Object).Count -eq 0) {
    Remove-Item $SdkJunction -Force
  } else {
    Write-Error "D:\Dev\AndroidSdk exists and is not empty. Move or remove it, then rerun this script."
    exit 1
  }
}

New-Item -ItemType Directory -Force -Path (Split-Path $SdkJunction) | Out-Null
cmd /c mklink /J "$SdkJunction" "$SdkSource"
Write-Host "Created SDK junction: $SdkJunction -> $SdkSource"
Write-Host "Rebuild with: npx expo run:android"
