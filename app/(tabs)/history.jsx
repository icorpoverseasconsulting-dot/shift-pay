import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";

import BannerAdSlot from "../../src/ads/BannerAdSlot";
import AppButton from "../../src/components/AppButton";
import Card from "../../src/components/Card";
import EmptyState from "../../src/components/EmptyState";
import Screen from "../../src/components/Screen";
import { useApp } from "../../src/context/AppContext";
import { formatDate, formatHours, formatMoney, fromDateKey } from "../../src/utils/formatters";

export default function HistoryScreen() {
  const {
    theme,
    visibleHistory,
    hiddenHistoryCount,
    deleteCalculation,
    isPro,
  } = useApp();

  function confirmDelete(item) {
    Alert.alert(
      "Delete calculation?",
      `Remove “${item.label}” from your history?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteCalculation(item.id) },
      ],
    );
  }

  return (
    <Screen edges={["top", "right", "bottom", "left"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.text, fontSize: 28, fontWeight: "900" }}>Shift history</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 5 }}>
              Review, edit, share, or remove your saved estimates.
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/(tabs)/calculator")}
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              borderRadius: 15,
              backgroundColor: pressed ? theme.primary : theme.primarySoft,
              alignItems: "center",
              justifyContent: "center",
            })}
          >
            <Ionicons name="add" size={24} color={theme.primary} />
          </Pressable>
        </View>

        {visibleHistory.length === 0 ? (
          <Card style={{ marginTop: 20 }}>
            <EmptyState
              icon="time-outline"
              title="No calculations yet"
              message="Your completed shift estimates will appear here automatically."
              actionTitle="Calculate a shift"
              onAction={() => router.push("/(tabs)/calculator")}
            />
          </Card>
        ) : (
          <View style={{ marginTop: 18, gap: 12 }}>
            {visibleHistory.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => router.push({ pathname: "/result", params: { id: item.id, from: "history" } })}
              >
                {({ pressed }) => (
                  <Card style={{ opacity: pressed ? 0.82 : 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
                      <View style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: theme.primarySoft, alignItems: "center", justifyContent: "center" }}>
                        <Ionicons name={item.result.crossesMidnight ? "moon-outline" : "sunny-outline"} size={21} color={theme.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text numberOfLines={1} style={{ color: theme.text, fontSize: 16, fontWeight: "800" }}>
                          {item.label}
                        </Text>
                        <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 4 }}>
                          {formatDate(fromDateKey(item.date))} • {formatHours(item.result.paidHours)} paid
                        </Text>
                      </View>
                      <Pressable onPress={() => confirmDelete(item)} hitSlop={10}>
                        <Ionicons name="trash-outline" size={20} color={theme.textMuted} />
                      </Pressable>
                    </View>

                    <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 14 }} />
                    <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: theme.textMuted, fontSize: 11, textTransform: "uppercase", letterSpacing: 0.7 }}>Estimated pay</Text>
                        <Text style={{ color: theme.primary, fontSize: 23, fontWeight: "900", marginTop: 3 }}>
                          {formatMoney(item.result.totalPay, item.input.currencySymbol)}
                        </Text>
                      </View>
                      <View style={{ alignItems: "flex-end" }}>
                        <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
                          OT {formatHours(item.result.overtimeHours)}
                        </Text>
                        <Text style={{ color: theme.textMuted, fontSize: 11, marginTop: 4 }}>
                          Tap for details
                        </Text>
                      </View>
                    </View>
                  </Card>
                )}
              </Pressable>
            ))}
          </View>
        )}

        {hiddenHistoryCount > 0 && !isPro ? (
          <Card style={{ marginTop: 14, backgroundColor: theme.warningSoft }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Ionicons name="lock-closed-outline" size={23} color={theme.warning} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontSize: 14, fontWeight: "800" }}>
                  {hiddenHistoryCount} older {hiddenHistoryCount === 1 ? "calculation" : "calculations"} saved
                </Text>
                <Text style={{ color: theme.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 3 }}>
                  Upgrade to Pro to view your full history and remove ads.
                </Text>
              </View>
            </View>
            <AppButton title="View Pro" onPress={() => router.push("/pro")} variant="secondary" compact style={{ marginTop: 14 }} />
          </Card>
        ) : null}

        <BannerAdSlot />
      </ScrollView>
    </Screen>
  );
}
