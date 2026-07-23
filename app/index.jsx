import { Redirect } from "expo-router";

import LoadingScreen from "../src/components/LoadingScreen";
import { useApp } from "../src/context/AppContext";

export default function IndexScreen() {
  const { ready, onboardingComplete } = useApp();
  if (!ready) return <LoadingScreen />;
  return onboardingComplete ? (
    <Redirect href="/(tabs)/calculator" />
  ) : (
    <Redirect href="/onboarding" />
  );
}
