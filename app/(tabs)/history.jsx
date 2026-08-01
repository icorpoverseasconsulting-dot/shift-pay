import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useRef } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import { RectButton, Swipeable } from "react-native-gesture-handler";

import BannerAdSlot from "../../src/ads/BannerAdSlot";
import AppButton from "../../src/components/AppButton";
import Card from "../../src/components/Card";
import EmptyState from "../../src/components/EmptyState";
import Screen from "../../src/components/Screen";
import { useApp } from "../../src/context/AppContext";
import {
  formatDate,
  formatHours,
  formatMoney,
  fromDateKey,
} from "../../src/utils/formatters";

function ShiftHistoryCard({ item, theme, onOpen, onEdit, onDelete, onDuplicate }) {
  const swipeRef = useRef(null);

  const renderLeft = useCallback(
    () => (
      <RectButton
        onPress={() => {
          swipeRef.current?.close();
          onEdit(item);
        }}
        style={{
          backgroundColor: theme.primary,
          justifyContent: "center",
          alignItems: "center",
          width: 84,
          marginVertical: 2,
          borderRadius: 20,
          marginRight: 8,
        }}
      >
        <Ionicons name="create-outline" size={22} color="#FFFFFF" />
        <Text style={{ color: "#FFFFFF", fontSize: 11, fontWeight: "800", marginTop: 4 }}>
          Edit
        </Text>
      </RectButton>
    ),
    [item, onEdit, theme.primary],
  );

  const renderRight = useCallback(
    () => (
      <RectButton
        onPress={() => {
          swipeRef.current?.close();
          onDelete(item);
        }}
        style={{
          backgroundColor: theme.danger,
          justifyContent: "center",
          alignItems: "center",
          width: 84,
          marginVertical: 2,
          borderRadius: 20,
          marginLeft: 8,
        }}
      >
        <Ionicons name="trash-outline" size={22} color="#FFFFFF" />
        <Text style={{ color: "#FFFFFF", fontSize: 11, fontWeight: "800", marginTop: 4 }}>
          Delete
        </Text>
      </RectButton>
    ),
    [item, onDelete, theme.danger],
  );

  return (
    <Swipeable
      ref={swipeRef}
      renderLeftActions={renderLeft}
      renderRightActions={renderRight}
      overshootLeft={false}
      overshootRight={false}
    >
      <Pressable
        onPress={() => onOpen(item)}
        onLongPress={() => onDuplicate(item)}
        delayLongPress={350}
      >
        {({ pressed }) => (
          <Card style={{ opacity: pressed ? 0.85 : 1, borderRadius: 20, marginBottom: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 15,
                  backgroundColor: theme.primarySoft,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name={item.crossesMidnight ? "moon-outline" : "sunny-outline"}
                  size={21}
                  color={theme.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ color: theme.text, fontSize: 16, fontWeight: "800" }}>
                  {item.shiftName}
                </Text>
                <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 4 }}>
                  {formatDate(fromDateKey(item.date))} · {formatHours(item.totalHours)}
                </Text>
              </View>
              <Text style={{ color: theme.primary, fontSize: 18, fontWeight: "900" }}>
                {formatMoney(item.grossPay, item.currency)}
              </Text>
            </View>

            <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 12 }} />
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <View>
                <Text style={{ color: theme.textMuted, fontSize: 10, fontWeight: "700" }}>
                  REGULAR
                </Text>
                <Text style={{ color: theme.text, fontSize: 13, fontWeight: "700", marginTop: 2 }}>
                  {formatMoney(item.regularPay, item.currency)}
                </Text>
              </View>
              <View>
                <Text style={{ color: theme.textMuted, fontSize: 10, fontWeight: "700" }}>OT</Text>
                <Text style={{ color: theme.text, fontSize: 13, fontWeight: "700", marginTop: 2 }}>
                  {formatMoney(item.overtimePay, item.currency)}
                </Text>
              </View>
              <View>
                <Text style={{ color: theme.textMuted, fontSize: 10, fontWeight: "700" }}>
                  ALLOWANCE
                </Text>
                <Text style={{ color: theme.text, fontSize: 13, fontWeight: "700", marginTop: 2 }}>
                  {formatMoney(item.allowancePay || 0, item.currency)}
                </Text>
              </View>
            </View>
            <Text style={{ color: theme.textMuted, fontSize: 11, marginTop: 10 }}>
              Swipe to edit/delete · Long press to duplicate
            </Text>
          </Card>
        )}
      </Pressable>
    </Swipeable>
  );
}

export default function HistoryScreen() {
  const {
    theme,
    visibleShifts,
    hiddenShiftsCount,
    deleteShift,
    duplicateShift,
    isPro,
  } = useApp();

  function confirmDelete(item) {
    Alert.alert("Delete shift?", `Remove “${item.shiftName}” from your history?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteShift(item.id),
      },
    ]);
  }

  function handleDuplicate(item) {
    Alert.alert("Duplicate shift?", `Create a copy of “${item.shiftName}”?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Duplicate",
        onPress: async () => {
          const copy = await duplicateShift(item.id);
          if (copy) {
            router.push({ pathname: "/result", params: { id: copy.id, from: "history" } });
          }
        },
      },
    ]);
  }

  return (
    <Screen edges={["top", "right", "bottom", "left"]}>
      <FlatList
        data={visibleShifts}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 28, flexGrow: 1 }}
        ListHeaderComponent={
          <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 18 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontSize: 28, fontWeight: "900" }}>
                Shift history
              </Text>
              <Text
                style={{
                  color: theme.textSecondary,
                  fontSize: 14,
                  lineHeight: 21,
                  marginTop: 5,
                }}
              >
                Review, edit, duplicate, or remove saved shifts.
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
        }
        ListEmptyComponent={
          <Card style={{ borderRadius: 20 }}>
            <EmptyState
              icon="time-outline"
              title="No shifts yet"
              message="Your completed shift estimates will appear here automatically."
              actionTitle="Calculate a shift"
              onAction={() => router.push("/(tabs)/calculator")}
            />
          </Card>
        }
        renderItem={({ item }) => (
          <ShiftHistoryCard
            item={item}
            theme={theme}
            onOpen={(shift) =>
              router.push({
                pathname: "/result",
                params: { id: shift.id, from: "history" },
              })
            }
            onEdit={(shift) =>
              router.push({
                pathname: "/(tabs)/calculator",
                params: { edit: shift.id },
              })
            }
            onDelete={confirmDelete}
            onDuplicate={handleDuplicate}
          />
        )}
        ListFooterComponent={
          <View>
            {hiddenShiftsCount > 0 && !isPro ? (
              <Card style={{ marginTop: 2, backgroundColor: theme.warningSoft, borderRadius: 20 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Ionicons name="lock-closed-outline" size={23} color={theme.warning} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.text, fontSize: 14, fontWeight: "800" }}>
                      {hiddenShiftsCount} older{" "}
                      {hiddenShiftsCount === 1 ? "shift" : "shifts"} saved
                    </Text>
                    <Text
                      style={{
                        color: theme.textSecondary,
                        fontSize: 12,
                        lineHeight: 18,
                        marginTop: 3,
                      }}
                    >
                      Upgrade to Pro to view your full history and remove ads.
                    </Text>
                  </View>
                </View>
                <AppButton
                  title="View Pro"
                  onPress={() => router.push("/pro")}
                  variant="secondary"
                  compact
                  style={{ marginTop: 14 }}
                />
              </Card>
            ) : null}
            <BannerAdSlot />
          </View>
        }
      />
    </Screen>
  );
}
