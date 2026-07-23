import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";

import BannerAdSlot from "../../src/ads/BannerAdSlot";
import { useAds } from "../../src/ads/AdsProvider";
import AppButton from "../../src/components/AppButton";
import Card from "../../src/components/Card";
import CurrencyPicker from "../../src/components/CurrencyPicker";
import FormField from "../../src/components/FormField";
import MonthCalendar from "../../src/components/MonthCalendar";
import PickerField from "../../src/components/PickerField";
import Screen from "../../src/components/Screen";
import SectionTitle from "../../src/components/SectionTitle";
import { useApp } from "../../src/context/AppContext";
import {
  calculateShift,
  createCalculationRecord,
} from "../../src/features/shift-calculator/engine";
import {
  formatDate,
  formatTime,
  fromDateKey,
  fromTimeString,
  toDateKey,
  toTimeString,
} from "../../src/utils/formatters";

function createInitialForm(settings) {
  const now = new Date();
  const start = new Date(now);
  start.setHours(9, 0, 0, 0);
  const end = new Date(now);
  end.setHours(17, 0, 0, 0);
  return {
    label: "",
    date: toDateKey(now),
    useDateRange: false,
    rangeEndDate: toDateKey(now),
    startTime: toTimeString(start),
    endTime: toTimeString(end),
    hourlyRate: settings.defaultHourlyRate,
    breakMinutes: "",
    regularHoursLimit: settings.regularHoursLimit,
    overtimeMultiplier: settings.overtimeMultiplier,
    secondTierEnabled: settings.secondTierEnabled,
    secondTierAfterHours: settings.secondTierAfterHours,
    secondTierMultiplier: settings.secondTierMultiplier,
    nightAllowance: "",
    currencySymbol: settings.currencySymbol,
    currencyCode: settings.currencyCode,
  };
}

function IconChip({ name, theme, children }) {
  return (
    <View
      style={{
        width: 36,
        height: 36,
        borderRadius: 11,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: theme.primarySoft,
        marginRight: 12,
        flexShrink: 0,
      }}
    >
      {children || <Ionicons name={name} size={18} color={theme.primary} />}
    </View>
  );
}

function ToggleRow({ title, value, onValueChange, theme }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", minHeight: 44 }}>
      <Text style={{ flex: 1, color: theme.text, fontSize: 14, fontWeight: "700" }}>
        {title}
      </Text>
      <Switch
        value={Boolean(value)}
        onValueChange={onValueChange}
        trackColor={{ false: theme.surfaceStrong, true: theme.primarySoft }}
        thumbColor={value ? theme.primary : theme.textMuted}
      />
    </View>
  );
}

function TimeField({ label, value, onPress, theme }) {
  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: "700" }}>
        {label}
      </Text>
      <Pressable onPress={onPress}>
        <View
          style={{
            marginTop: 8,
            minHeight: 52,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.surface,
            paddingHorizontal: 10,
            justifyContent: "center",
          }}
        >
          <Text style={{ color: theme.text, fontSize: 18, fontWeight: "800" }} numberOfLines={1}>
            {value}
          </Text>
          <Text style={{ color: theme.textMuted, fontSize: 11, marginTop: 2 }}>Tap to change</Text>
        </View>
      </Pressable>
    </View>
  );
}

function StickyFooter({ theme, children, bottomInset = 0 }) {
  return (
    <View
      style={{
        borderTopWidth: 1,
        borderTopColor: theme.border,
        backgroundColor: theme.surface,
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 12 + Math.max(bottomInset, 0),
      }}
    >
      {children}
    </View>
  );
}

export default function CalculatorScreen() {
  const params = useLocalSearchParams();
  const editId = typeof params.edit === "string" ? params.edit : null;
  const {
    theme,
    settings,
    getCalculation,
    saveCalculation,
    isPro,
  } = useApp();
  const { showInterstitialAfterAction } = useAds();
  const scrollRef = useRef(null);
  const paySectionY = useRef(0);
  const [form, setForm] = useState(() => createInitialForm(settings));
  const [errors, setErrors] = useState({});
  const [picker, setPicker] = useState(null);
  const [saving, setSaving] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [step, setStep] = useState(editId ? "details" : "calendar");
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const base = fromDateKey(toDateKey(new Date()));
    return new Date(base.getFullYear(), base.getMonth(), 1, 12, 0, 0, 0);
  });

  const editRecord = useMemo(
    () => (editId ? getCalculation(editId) : null),
    [editId, getCalculation],
  );

  const selectedDateLabel = formatDate(fromDateKey(form.date));
  const isTodaySelected = form.date === toDateKey(new Date());
  const keyboardOpen = keyboardHeight > 0;
  const calendarScrollPadding = 120;
  const detailsScrollPadding = keyboardOpen ? keyboardHeight + 24 : 120;

  useEffect(() => {
    if (step !== "details") {
      setKeyboardHeight(0);
      return undefined;
    }

    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [step]);

  function scrollToPaySection() {
    setTimeout(
      () => {
        scrollRef.current?.scrollTo({
          y: Math.max(paySectionY.current - 32, 0),
          animated: true,
        });
      },
      Platform.OS === "ios" ? 80 : 200,
    );
  }

  useEffect(() => {
    if (!editRecord) return;
    setForm({
      ...editRecord.input,
      label: editRecord.label,
      useDateRange: Boolean(editRecord.input.useDateRange),
      rangeEndDate: editRecord.input.rangeEndDate || editRecord.input.date,
      currencySymbol:
        editRecord.input.currencySymbol || settings.currencySymbol,
      currencyCode: editRecord.input.currencyCode || settings.currencyCode,
      hourlyRate: String(editRecord.input.hourlyRate),
      breakMinutes:
        Number(editRecord.input.breakMinutes || 0) === 0
          ? ""
          : String(editRecord.input.breakMinutes),
      regularHoursLimit: String(editRecord.input.regularHoursLimit),
      overtimeMultiplier: String(editRecord.input.overtimeMultiplier),
      secondTierAfterHours: String(editRecord.input.secondTierAfterHours),
      secondTierMultiplier: String(editRecord.input.secondTierMultiplier),
      nightAllowance:
        Number(editRecord.input.nightAllowance || 0) === 0
          ? ""
          : String(editRecord.input.nightAllowance || 0),
    });
    setErrors({});
    setStep("details");
    const dateValue = fromDateKey(editRecord.input.date || editRecord.date);
    setVisibleMonth(
      new Date(dateValue.getFullYear(), dateValue.getMonth(), 1, 12, 0, 0, 0),
    );
  }, [editRecord, settings.currencyCode, settings.currencySymbol]);

  useEffect(() => {
    if (editId) return;
    setForm((current) => ({
      ...current,
      currencySymbol: settings.currencySymbol,
      currencyCode: settings.currencyCode,
      hourlyRate:
        current.hourlyRate === "" ? settings.defaultHourlyRate : current.hourlyRate,
      regularHoursLimit: settings.regularHoursLimit,
      overtimeMultiplier: settings.overtimeMultiplier,
      secondTierEnabled: settings.secondTierEnabled,
      secondTierAfterHours: settings.secondTierAfterHours,
      secondTierMultiplier: settings.secondTierMultiplier,
      useDateRange: current.useDateRange || false,
      rangeEndDate: current.rangeEndDate || current.date,
      nightAllowance: current.nightAllowance,
    }));
  }, [editId, settings]);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
  }

  function selectCurrency(currency) {
    setForm((current) => ({
      ...current,
      currencyCode: currency.code,
      currencySymbol: currency.symbol,
    }));
  }

  function selectDate(dateKey) {
    const dateValue = fromDateKey(dateKey);
    setForm((current) => ({
      ...current,
      date: dateKey,
      rangeEndDate: current.useDateRange ? current.rangeEndDate || dateKey : dateKey,
    }));
    setVisibleMonth(
      new Date(dateValue.getFullYear(), dateValue.getMonth(), 1, 12, 0, 0, 0),
    );
  }

  function continueToDetails() {
    setErrors({});
    setStep("details");
  }

  function backToCalendar() {
    if (editId) {
      router.back();
      return;
    }
    const dateValue = fromDateKey(form.date);
    setVisibleMonth(
      new Date(dateValue.getFullYear(), dateValue.getMonth(), 1, 12, 0, 0, 0),
    );
    setStep("calendar");
  }

  function handlePickerChange(event, value) {
    if (Platform.OS === "android") setPicker(null);
    if (event.type === "dismissed" || !value) return;
    if (picker === "dateTo") updateField("rangeEndDate", toDateKey(value));
    if (picker === "start") updateField("startTime", toTimeString(value));
    if (picker === "end") updateField("endTime", toTimeString(value));
  }

  async function calculate() {
    setSaving(true);
    setErrors({});
    try {
      if (form.useDateRange) {
        const from = fromDateKey(form.date).getTime();
        const to = fromDateKey(form.rangeEndDate).getTime();
        if (to < from) {
          setErrors({
            general: "Range end date must be the same as or after the shift date.",
          });
          return;
        }
      }
      const input = {
        ...form,
        label: form.label.trim(),
        date: form.date,
        hourlyRate: Number(form.hourlyRate),
        breakMinutes: Number(form.breakMinutes || 0),
        regularHoursLimit: Number(form.regularHoursLimit),
        overtimeMultiplier: Number(form.overtimeMultiplier),
        secondTierAfterHours: Number(form.secondTierAfterHours),
        secondTierMultiplier: Number(form.secondTierMultiplier),
        nightAllowance: Number(form.nightAllowance || 0),
      };
      const result = calculateShift(input);
      const record = createCalculationRecord(input, result, editId);
      const actionIndex = await saveCalculation(record);
      showInterstitialAfterAction(actionIndex, () => {
        router.push({ pathname: "/result", params: { id: record.id } });
        if (!editId) {
          setForm(createInitialForm(settings));
          setStep("calendar");
          const now = new Date();
          setVisibleMonth(new Date(now.getFullYear(), now.getMonth(), 1, 12, 0, 0, 0));
        }
      });
    } catch (error) {
      if (error.fieldErrors) setErrors(error.fieldErrors);
      else setErrors({ general: error.message || "Unable to calculate this shift." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen edges={["top", "left", "right"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
        style={{ flex: 1 }}
      >
        {step === "calendar" ? (
          <>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingTop: 10,
                paddingBottom: calendarScrollPadding,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 18,
                }}
              >
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <Text style={{ color: theme.text, fontSize: 28, fontWeight: "900" }}>
                    Pick a date
                  </Text>
                  <Text
                    style={{
                      color: theme.textSecondary,
                      fontSize: 14,
                      marginTop: 4,
                      lineHeight: 20,
                    }}
                  >
                    Select the day you worked
                  </Text>
                </View>
                {!isPro ? (
                  <Pressable onPress={() => router.push("/pro")} hitSlop={8}>
                    <Text style={{ color: theme.warning, fontSize: 12, fontWeight: "800" }}>
                      Go Pro
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              <MonthCalendar
                theme={theme}
                visibleMonth={visibleMonth}
                selectedDateKey={form.date}
                onChangeMonth={setVisibleMonth}
                onSelectDate={(dateKey) => selectDate(dateKey)}
              />

              <View
                style={{
                  marginTop: 14,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    flex: 1,
                    minHeight: 56,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: theme.border,
                    backgroundColor: theme.surface,
                    paddingHorizontal: 14,
                    justifyContent: "center",
                    marginRight: 10,
                  }}
                >
                  <Text
                    style={{
                      color: theme.textMuted,
                      fontSize: 11,
                      fontWeight: "800",
                      letterSpacing: 0.6,
                      textTransform: "uppercase",
                    }}
                  >
                    Selected
                  </Text>
                  <Text
                    style={{
                      color: theme.text,
                      fontSize: 15,
                      fontWeight: "800",
                      marginTop: 2,
                    }}
                    numberOfLines={1}
                  >
                    {selectedDateLabel}
                  </Text>
                </View>

                <Pressable onPress={() => selectDate(toDateKey(new Date()))}>
                  <View
                    style={{
                      minHeight: 56,
                      borderRadius: 16,
                      borderWidth: 1,
                      borderColor: isTodaySelected ? theme.primary : theme.border,
                      backgroundColor: isTodaySelected
                        ? theme.primarySoft
                        : theme.surface,
                      paddingHorizontal: 14,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons
                      name="today-outline"
                      size={18}
                      color={theme.primary}
                      style={{ marginBottom: 2 }}
                    />
                    <Text
                      style={{
                        color: theme.primary,
                        fontSize: 12,
                        fontWeight: "800",
                      }}
                    >
                      Today
                    </Text>
                  </View>
                </Pressable>
              </View>

              <BannerAdSlot />
            </ScrollView>

            <StickyFooter theme={theme} bottomInset={0}>
              <AppButton
                title="Continue"
                onPress={continueToDetails}
                icon={<Ionicons name="arrow-forward" size={18} color="#FFFFFF" />}
              />
            </StickyFooter>
          </>
        ) : (
          <>
            <ScrollView
              ref={scrollRef}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              automaticallyAdjustKeyboardInsets
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingTop: 8,
                paddingBottom: detailsScrollPadding,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <Pressable
                  onPress={backToCalendar}
                  accessibilityRole="button"
                  accessibilityLabel="Go back"
                  hitSlop={8}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: theme.surfaceMuted,
                      marginRight: 12,
                    }}
                  >
                    <Ionicons name="arrow-back" size={20} color={theme.text} />
                  </View>
                </Pressable>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.text, fontSize: 22, fontWeight: "900" }}>
                    {editId ? "Edit shift" : "Shift details"}
                  </Text>
                  <Text
                    style={{ color: theme.textSecondary, fontSize: 13, marginTop: 2 }}
                    numberOfLines={1}
                  >
                    {selectedDateLabel}
                  </Text>
                </View>
                {!editId ? (
                  <Pressable onPress={backToCalendar} hitSlop={8}>
                    <Text style={{ color: theme.primary, fontSize: 13, fontWeight: "800" }}>
                      Change date
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              <SectionTitle style={{ marginTop: 4 }}>Schedule</SectionTitle>
              <Card>
                <FormField
                  label="Shift name"
                  value={form.label}
                  onChangeText={(value) => updateField("label", value)}
                  placeholder="Optional"
                  autoCapitalize="sentences"
                  maxLength={60}
                  leftIcon={
                    <Ionicons name="clipboard-outline" size={16} color={theme.primary} />
                  }
                />

                <ToggleRow
                  title="Multi-day range"
                  value={form.useDateRange}
                  onValueChange={(value) => updateField("useDateRange", value)}
                  theme={theme}
                />

                {form.useDateRange ? (
                  <View style={{ marginTop: 12 }}>
                    <PickerField
                      label="Ends on"
                      value={formatDate(fromDateKey(form.rangeEndDate))}
                      icon="calendar-outline"
                      onPress={() => setPicker("dateTo")}
                    />
                  </View>
                ) : null}

                <View
                  style={{ height: 1, backgroundColor: theme.border, marginVertical: 14 }}
                />

                <View style={{ flexDirection: "row" }}>
                  <TimeField
                    label="Start"
                    value={formatTime(fromTimeString(form.startTime))}
                    onPress={() => setPicker("start")}
                    theme={theme}
                  />
                  <View style={{ width: 12 }} />
                  <TimeField
                    label="End"
                    value={formatTime(fromTimeString(form.endTime))}
                    onPress={() => setPicker("end")}
                    theme={theme}
                  />
                </View>
              </Card>

              <SectionTitle>Pay</SectionTitle>
              <View
                onLayout={(event) => {
                  paySectionY.current = event.nativeEvent.layout.y;
                }}
              >
                <Card>
                  <CurrencyPicker
                    currencyCode={form.currencyCode}
                    onSelect={selectCurrency}
                  />
                  <FormField
                    label="Hourly rate"
                    value={form.hourlyRate}
                    onChangeText={(value) => updateField("hourlyRate", value)}
                    placeholder="Enter amount"
                    keyboardType="decimal-pad"
                    error={errors.hourlyRate}
                    onFocus={scrollToPaySection}
                    leftIcon={
                      <Text style={{ color: theme.primary, fontSize: 16, fontWeight: "800" }}>
                        {form.currencySymbol}
                      </Text>
                    }
                  />
                  <FormField
                    label="Unpaid break"
                    value={form.breakMinutes}
                    onChangeText={(value) => updateField("breakMinutes", value)}
                    placeholder="Minutes (optional)"
                    keyboardType="number-pad"
                    suffix="min"
                    error={errors.breakMinutes}
                    onFocus={scrollToPaySection}
                    leftIcon={<Ionicons name="time-outline" size={16} color={theme.primary} />}
                  />
                  <FormField
                    label="Night allowance"
                    value={form.nightAllowance}
                    onChangeText={(value) => updateField("nightAllowance", value)}
                    placeholder="Amount (optional)"
                    keyboardType="decimal-pad"
                    error={errors.nightAllowance}
                    onFocus={scrollToPaySection}
                    leftIcon={
                      <Text style={{ color: theme.primary, fontSize: 16, fontWeight: "800" }}>
                        {form.currencySymbol}
                      </Text>
                    }
                  />
                </Card>
              </View>

              <SectionTitle>Overtime</SectionTitle>
              <Card padded={false}>
                <Pressable onPress={() => router.push("/overtime-rules")}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingHorizontal: 14,
                      paddingVertical: 14,
                    }}
                  >
                    <IconChip name="trending-up-outline" theme={theme} />
                    <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                      <Text style={{ color: theme.text, fontSize: 15, fontWeight: "800" }}>
                        Rules
                      </Text>
                      <Text
                        style={{
                          color: theme.textSecondary,
                          fontSize: 12,
                          marginTop: 2,
                        }}
                        numberOfLines={1}
                      >
                        After {form.regularHoursLimit}h: {form.overtimeMultiplier}×
                        {form.secondTierEnabled
                          ? ` · ${form.secondTierAfterHours}h: ${form.secondTierMultiplier}×`
                          : ""}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
                  </View>
                </Pressable>

                <View
                  style={{
                    height: 1,
                    backgroundColor: theme.border,
                    marginLeft: 62,
                  }}
                />

                <View style={{ paddingHorizontal: 14, paddingVertical: 12 }}>
                  <ToggleRow
                    title="Second overtime tier"
                    value={form.secondTierEnabled}
                    onValueChange={(value) => updateField("secondTierEnabled", value)}
                    theme={theme}
                  />
                </View>
              </Card>

              {errors.general ? (
                <View
                  style={{
                    backgroundColor: theme.dangerSoft,
                    borderRadius: 14,
                    padding: 12,
                    marginTop: 14,
                  }}
                >
                  <Text style={{ color: theme.danger, fontSize: 13, fontWeight: "700" }}>
                    {errors.general}
                  </Text>
                </View>
              ) : null}

              <BannerAdSlot />
            </ScrollView>

            {!keyboardOpen ? (
              <StickyFooter theme={theme} bottomInset={0}>
                <AppButton
                  title={editId ? "Save changes" : "Calculate pay"}
                  onPress={calculate}
                  loading={saving}
                  icon={<Ionicons name="calculator-outline" size={20} color="#FFFFFF" />}
                />
              </StickyFooter>
            ) : null}
          </>
        )}

        {picker ? (
          <DateTimePicker
            value={
              picker === "dateTo"
                ? fromDateKey(form.rangeEndDate)
                : fromTimeString(picker === "start" ? form.startTime : form.endTime)
            }
            mode={picker === "dateTo" ? "date" : "time"}
            is24Hour={false}
            onChange={handlePickerChange}
          />
        ) : null}
      </KeyboardAvoidingView>
    </Screen>
  );
}
