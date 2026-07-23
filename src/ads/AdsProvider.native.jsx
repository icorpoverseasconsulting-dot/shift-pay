import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import mobileAds, {
  AdsConsent,
  AdEventType,
  InterstitialAd,
  MaxAdContentRating,
} from "react-native-google-mobile-ads";

import { useApp } from "../context/AppContext";
import { INTERSTITIAL_AD_UNIT_ID } from "./adUnits.native";

const AdsContext = createContext(null);
const interstitial = InterstitialAd.createForAdRequest(INTERSTITIAL_AD_UNIT_ID, {
  requestNonPersonalizedAdsOnly: true,
});

export function AdsProvider({ children }) {
  const { ready, onboardingComplete, isPro } = useApp();
  const [adsReady, setAdsReady] = useState(false);
  const [interstitialLoaded, setInterstitialLoaded] = useState(false);
  const pendingCallbackRef = useRef(null);

  useEffect(() => {
    let active = true;

    const unsubscribeLoaded = interstitial.addAdEventListener(
      AdEventType.LOADED,
      () => {
        if (active) setInterstitialLoaded(true);
      },
    );
    const unsubscribeClosed = interstitial.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        if (!active) return;
        setInterstitialLoaded(false);
        interstitial.load();
        const callback = pendingCallbackRef.current;
        pendingCallbackRef.current = null;
        callback?.();
      },
    );
    const unsubscribeError = interstitial.addAdEventListener(
      AdEventType.ERROR,
      () => {
        if (!active) return;
        setInterstitialLoaded(false);
        const callback = pendingCallbackRef.current;
        pendingCallbackRef.current = null;
        callback?.();
      },
    );

    async function initializeAds() {
      if (!ready || !onboardingComplete || isPro) {
        setAdsReady(false);
        return;
      }

      try {
        await AdsConsent.gatherConsent();
      } catch (error) {
        console.warn("Ad consent flow was unavailable:", error?.message || error);
      }

      try {
        await mobileAds().setRequestConfiguration({
          maxAdContentRating: MaxAdContentRating.PG,
          tagForChildDirectedTreatment: false,
          tagForUnderAgeOfConsent: false,
          testDeviceIdentifiers: ["EMULATOR"],
        });
        await mobileAds().initialize();
        if (active) {
          setAdsReady(true);
          interstitial.load();
        }
      } catch (error) {
        console.warn("AdMob initialization failed:", error?.message || error);
        if (active) setAdsReady(false);
      }
    }

    initializeAds();

    return () => {
      active = false;
      unsubscribeLoaded();
      unsubscribeClosed();
      unsubscribeError();
    };
  }, [isPro, onboardingComplete, ready]);

  const showInterstitialAfterAction = useCallback(
    (actionIndex, onComplete) => {
      const shouldShow =
        !isPro &&
        adsReady &&
        interstitialLoaded &&
        actionIndex > 0 &&
        actionIndex % 4 === 0;

      if (!shouldShow) {
        onComplete?.();
        return;
      }

      pendingCallbackRef.current = onComplete;
      try {
        interstitial.show();
      } catch (error) {
        console.warn("Interstitial could not be shown:", error?.message || error);
        pendingCallbackRef.current = null;
        setInterstitialLoaded(false);
        interstitial.load();
        onComplete?.();
      }
    },
    [adsReady, interstitialLoaded, isPro],
  );

  const value = useMemo(
    () => ({ adsReady: adsReady && !isPro, showInterstitialAfterAction }),
    [adsReady, isPro, showInterstitialAfterAction],
  );

  return <AdsContext.Provider value={value}>{children}</AdsContext.Provider>;
}

export function useAds() {
  const value = useContext(AdsContext);
  return value || { adsReady: false, showInterstitialAfterAction: (_, cb) => cb?.() };
}
