import { router } from "expo-router";

import Card from "../src/components/Card";
import EmptyState from "../src/components/EmptyState";
import Screen from "../src/components/Screen";

export default function NotFoundScreen() {
  return (
    <Screen>
      <Card style={{ margin: 16, marginTop: 40 }}>
        <EmptyState
          icon="compass-outline"
          title="Page not found"
          message="The requested ShiftPay screen does not exist."
          actionTitle="Open calculator"
          onAction={() => router.replace("/(tabs)/calculator")}
        />
      </Card>
    </Screen>
  );
}
