import { SafeAreaView } from "react-native-safe-area-context";

import { useApp } from "../context/AppContext";

export default function Screen({ children, edges = ["top", "right", "bottom", "left"], style }) {
  const { theme } = useApp();
  return (
    <SafeAreaView
      edges={edges}
      style={[{ flex: 1, backgroundColor: theme.background }, style]}
    >
      {children}
    </SafeAreaView>
  );
}
