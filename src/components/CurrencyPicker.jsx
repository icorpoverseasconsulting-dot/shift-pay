import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Dimensions,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "../context/AppContext";
import { CURRENCIES } from "../utils/formatters";

function getWindowHeight() {
  return Dimensions.get("window").height;
}

export default function CurrencyPicker({ currencyCode, onSelect, style }) {
  const { theme } = useApp();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [keyboardTop, setKeyboardTop] = useState(null);
  const mountedRef = useRef(true);

  const selected = useMemo(
    () => CURRENCIES.find((currency) => currency.code === currencyCode) || CURRENCIES[0],
    [currencyCode],
  );

  const filteredCurrencies = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return CURRENCIES;
    return CURRENCIES.filter(
      (currency) =>
        currency.code.toLowerCase().includes(query) ||
        currency.label.toLowerCase().includes(query) ||
        currency.symbol.toLowerCase().includes(query),
    );
  }, [search]);

  const sheetLayout = useMemo(() => {
    const windowHeight = getWindowHeight();

    if (keyboardTop != null) {
      const bottomInset = Math.max(0, windowHeight - keyboardTop);
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: insets.top,
        bottom: bottomInset,
      };
    }

    return {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      maxHeight: windowHeight * 0.8,
    };
  }, [keyboardTop, insets.top]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setKeyboardTop(null);
      return undefined;
    }

    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (event) => {
      if (mountedRef.current) {
        setKeyboardTop(event.endCoordinates.screenY);
      }
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      if (mountedRef.current) {
        setKeyboardTop(null);
      }
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [open]);

  function openPicker() {
    setSearch("");
    setKeyboardTop(null);
    setOpen(true);
  }

  function closePicker() {
    Keyboard.dismiss();
    setSearch("");
    setKeyboardTop(null);
    setOpen(false);
  }

  function handleSelect(currency) {
    onSelect(currency);
    closePicker();
  }

  return (
    <View style={[{ marginBottom: 16 }, style]}>
      <Text
        style={{
          color: theme.text,
          fontSize: 14,
          fontWeight: "700",
          marginBottom: 8,
        }}
      >
        Currency
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Currency, ${selected.label}`}
        onPress={openPicker}
      >
        <View
          style={{
            minHeight: 56,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.surface,
            paddingHorizontal: 14,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 11,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.primarySoft,
              marginRight: 12,
            }}
          >
            <Text style={{ color: theme.primary, fontSize: 17, fontWeight: "800" }}>
              {selected.symbol}
            </Text>
          </View>

          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              numberOfLines={1}
              style={{ color: theme.text, fontSize: 16, fontWeight: "700" }}
            >
              {selected.code} · {selected.label}
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 11, marginTop: 2 }}>
              Tap to change currency
            </Text>
          </View>

          <Ionicons name="chevron-down" size={18} color={theme.textMuted} />
        </View>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={closePicker}
      >
        <View style={styles.modalRoot}>
          <Pressable
            style={[StyleSheet.absoluteFillObject, { backgroundColor: theme.overlay }]}
            onPress={closePicker}
          />

          <View
            style={[
              sheetLayout,
              {
                backgroundColor: theme.surface,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                paddingTop: 12,
                paddingBottom: Math.max(insets.bottom, 12),
              },
            ]}
          >
            <View
              style={{
                width: 40,
                height: 4,
                borderRadius: 2,
                backgroundColor: theme.border,
                alignSelf: "center",
                marginBottom: 14,
              }}
            />

            <Text
              style={{
                color: theme.text,
                fontSize: 18,
                fontWeight: "800",
                paddingHorizontal: 20,
                marginBottom: 12,
              }}
            >
              Select currency
            </Text>

            <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
              <View
                style={{
                  minHeight: 48,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceMuted,
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 12,
                }}
              >
                <Ionicons name="search-outline" size={18} color={theme.textMuted} />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search by name or code"
                  placeholderTextColor={theme.textMuted}
                  selectionColor={theme.primary}
                  autoCorrect={false}
                  autoCapitalize="characters"
                  returnKeyType="search"
                  style={{
                    flex: 1,
                    marginLeft: 10,
                    color: theme.text,
                    fontSize: 15,
                    paddingVertical: 10,
                  }}
                />
                {search.length > 0 ? (
                  <Pressable onPress={() => setSearch("")} hitSlop={8}>
                    <Ionicons name="close-circle" size={18} color={theme.textMuted} />
                  </Pressable>
                ) : null}
              </View>
            </View>

            <ScrollView
              style={styles.list}
              contentContainerStyle={{ paddingBottom: 8 }}
              showsVerticalScrollIndicator
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
            >
              {filteredCurrencies.length === 0 ? (
                <View style={{ paddingHorizontal: 20, paddingVertical: 24 }}>
                  <Text
                    style={{
                      color: theme.textSecondary,
                      fontSize: 14,
                      textAlign: "center",
                    }}
                  >
                    No currency found for "{search.trim()}"
                  </Text>
                </View>
              ) : (
                filteredCurrencies.map((currency) => {
                  const isSelected = currency.code === selected.code;
                  return (
                    <Pressable
                      key={currency.code}
                      onPress={() => handleSelect(currency)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          paddingHorizontal: 20,
                          paddingVertical: 14,
                          backgroundColor: isSelected ? theme.primarySoft : "transparent",
                        }}
                      >
                        <View
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 12,
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: isSelected ? theme.surface : theme.primarySoft,
                            marginRight: 12,
                          }}
                        >
                          <Text
                            style={{
                              color: theme.primary,
                              fontSize: 18,
                              fontWeight: "800",
                            }}
                          >
                            {currency.symbol}
                          </Text>
                        </View>

                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text
                            style={{
                              color: theme.text,
                              fontSize: 15,
                              fontWeight: "700",
                            }}
                          >
                            {currency.label}
                          </Text>
                          <Text
                            style={{
                              color: theme.textSecondary,
                              fontSize: 12,
                              marginTop: 2,
                            }}
                          >
                            {currency.code}
                          </Text>
                        </View>

                        {isSelected ? (
                          <Ionicons name="checkmark-circle" size={22} color={theme.primary} />
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
});
