import { AppProvider } from "./AppContext";
import { AdsProvider } from "../ads/AdsProvider";

export default function AppProviders({ children }) {
  return (
    <AppProvider>
      <AdsProvider>{children}</AdsProvider>
    </AppProvider>
  );
}
