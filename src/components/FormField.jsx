import { Text, TextInput, View } from "react-native";

import { useApp } from "../context/AppContext";

export default function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  error,
  helper,
  prefix,
  suffix,
  autoCapitalize = "none",
  maxLength,
  leftIcon,
  rightElement,
  onFocus,
}) {
  const { theme } = useApp();
  return (
    <View style={{ marginBottom: 16 }}>
      <Text
        style={{
          color: theme.text,
          fontSize: 14,
          fontWeight: "700",
          marginBottom: 8,
        }}
      >
        {label}
      </Text>
      <View
        style={{
          minHeight: 56,
          borderWidth: 1,
          borderColor: error ? theme.danger : theme.border,
          borderRadius: 14,
          backgroundColor: theme.surface,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 14,
        }}
      >
        {leftIcon ? (
          <View
            style={{
              width: 30,
              height: 30,
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.primarySoft,
              marginRight: 10,
            }}
          >
            {leftIcon}
          </View>
        ) : null}
        {prefix ? (
          <Text style={{ color: theme.textSecondary, fontSize: 16, marginRight: 8 }}>
            {prefix}
          </Text>
        ) : null}
        <TextInput
          value={String(value ?? "")}
          onChangeText={onChangeText}
          onFocus={onFocus}
          placeholder={placeholder}
          placeholderTextColor={theme.textMuted}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
          selectionColor={theme.primary}
          style={{
            flex: 1,
            color: theme.text,
            fontSize: 16,
            minHeight: 54,
          }}
        />
        {suffix ? (
          <Text style={{ color: theme.textSecondary, fontSize: 14, marginLeft: 8 }}>
            {suffix}
          </Text>
        ) : null}
        {rightElement || null}
      </View>
      {error ? (
        <Text style={{ color: theme.danger, fontSize: 12, marginTop: 6 }}>
          {error}
        </Text>
      ) : helper ? (
        <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 6 }}>
          {helper}
        </Text>
      ) : null}
    </View>
  );
}
