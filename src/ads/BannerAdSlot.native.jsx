import { useState } from "react";
import { Text, View } from "react-native";
import {
  BannerAd,
  BannerAdSize,
} from "react-native-google-mobile-ads";

import { useApp } from "../context/AppContext";
import { useAds } from "./AdsProvider";
import { BANNER_AD_UNIT_ID } from "./adUnits.native";

export default function BannerAdSlot({ compact = false }) {
  const { theme, isPro } = useApp();
  const { adsReady } = useAds();
  const [failed, setFailed] = useState(false);

  if (isPro || !adsReady || failed) return null;

  return (
    <View
      style={{
        alignItems: "center",
        justifyContent: "center",
        marginVertical: compact ? 8 : 16,
        minHeight: compact ? 58 : 72,
      }}
      accessibilityLabel="Advertisement"
    >
      <Text
        style={{
          color: theme.textMuted,
          fontSize: 10,
          letterSpacing: 0.8,
          marginBottom: 4,
          textTransform: "uppercase",
        }}
      >
        Advertisement
      </Text>
      <BannerAd
        unitId={BANNER_AD_UNIT_ID}
        size={BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  );
}
