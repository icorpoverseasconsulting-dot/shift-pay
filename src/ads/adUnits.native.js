import { Platform } from "react-native";
import { TestIds } from "react-native-google-mobile-ads";

const productionBannerId = Platform.select({
  android: process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID,
  ios: process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS,
});

const productionInterstitialId = Platform.select({
  android: process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ANDROID,
  ios: process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_IOS,
});

export const BANNER_AD_UNIT_ID =
  __DEV__ || !productionBannerId
    ? TestIds.ADAPTIVE_BANNER
    : productionBannerId;

export const INTERSTITIAL_AD_UNIT_ID =
  __DEV__ || !productionInterstitialId
    ? TestIds.INTERSTITIAL
    : productionInterstitialId;
