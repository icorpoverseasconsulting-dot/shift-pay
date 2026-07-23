import { createContext, useContext } from "react";

const AdsContext = createContext({
  adsReady: false,
  showInterstitialAfterAction: (_, callback) => callback?.(),
});

export function AdsProvider({ children }) {
  return <AdsContext.Provider value={{ adsReady: false, showInterstitialAfterAction: (_, callback) => callback?.() }}>{children}</AdsContext.Provider>;
}

export function useAds() {
  return useContext(AdsContext);
}
