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
import PayTypeControl from "../../src/components/PayTypeControl";
import Screen from "../../src/components/Screen";
import SectionTitle from "../../src/components/SectionTitle";
import { useApp } from "../../src/context/AppContext";
import {
  calculateShiftPay,
  createShiftRecord,
  parseTimeToMinutes,
} from "../../src/features/shift-calculator/engine";
import {
  formatDate,
  formatTime,
  fromDateKey,
  fromTimeString,
  toDateKey,
  toTimeString,
} from "../../src/utils/formatters";

function hoursFromStartEnd(startTime, endTime) {
  try {
    const startMinutes = parseTimeToMinutes(startTime);
    const endMinutes = parseTimeToMinutes(endTime);
    const grossMinutes =
      endMinutes <= startMinutes
        ? endMinutes + 24 * 60 - startMinutes
        : endMinutes - startMinutes;
    const hours = grossMinutes / 60;
    const whole = Math.floor(hours);
    const mins = Math.round((hours - whole) * 60);
    if (mins === 0) return String(whole);
    return String(Math.round(hours * 100) / 100);
  } catch {
    return "8";
  }
}

function createInitialForm(settings) {
  const now = new Date();
  const start = new Date(now);
  start.setHours(9, 0, 0, 0);
  const end = new Date(now);
  end.setHours(17, 0, 0, 0);
  const startTime = toTimeString(start);
  const endTime = toTimeString(end);
  return {
    payType: "hourly",
    shiftName: "",
    date: toDateKey(now),
    isMultiDay: false,
    rangeEndDate: toDateKey(now),
    startTime,
    endTime,
    hourlyRate: settings.defaultHourlyRate,
    dailyRate: settings.defaultDailyRate || "",
    weeklyRate: settings.defaultWeeklyRate || "",
    weeklyWorkingDays: settings.defaultWeeklyWorkingDays || "6",
    daysWorked: "1",
    breakMinutes: "0",
    regularHoursLimit: settings.regularHoursLimit,
    overtimeMultiplier: settings.overtimeMultiplier,
    secondTierEnabled: false,
    secondTierAfterHours: settings.secondTierAfterHours,
    secondTierMultiplier: settings.secondTierMultiplier,
    nightAllowance: "0",
    currencySymbol: settings.currencySymbol,
    currencyCode: settings.currencyCode,
    otEnabled: true,
    overtimeMode: "automatic",
    overtimeHours: "",
    overtimeRate: "",
    totalHoursWorked: hoursFromStartEnd(startTime, endTime),
  };
}

function formFromShift(shift, settings) {
  return {
    payType: shift.payType || "hourly",
    shiftName: shift.shiftName || "",
    date: shift.date,
    isMultiDay: Boolean(shift.isMultiDay),
    rangeEndDate: shift.rangeEndDate || shift.date,
    startTime: shift.startTime || "09:00",
    endTime: shift.endTime || "17:00",
    hourlyRate: shift.hourlyRate ? String(shift.hourlyRate) : "",
    dailyRate: shift.dailyRate ? String(shift.dailyRate) : "",
    weeklyRate: shift.weeklyRate ? String(shift.weeklyRate) : "",
    weeklyWorkingDays: String(shift.weeklyWorkingDays || 6),
    daysWorked: String(shift.daysWorked || 1),
    breakMinutes: "0",
    regularHoursLimit: String(
      shift.overtimeRule?.regularHoursLimit ||
        shift.normalHours ||
        settings.regularHoursLimit,
    ),
    overtimeMultiplier: String(
      shift.overtimeRule?.overtimeMultiplier || settings.overtimeMultiplier,
    ),
    secondTierEnabled: false,
    secondTierAfterHours: String(
      shift.overtimeRule?.secondTierAfterHours || settings.secondTierAfterHours,
    ),
    secondTierMultiplier: String(
      shift.overtimeRule?.secondTierMultiplier || settings.secondTierMultiplier,
    ),
    nightAllowance: "0",
    currencySymbol: shift.currency || settings.currencySymbol,
    currencyCode: shift.currencyCode || settings.currencyCode,
    otEnabled: shift.otEnabled !== false,
    overtimeMode: shift.overtimeMode || "automatic",
    overtimeHours:
      Number(shift.overtimeHours || 0) === 0 ? "" : String(shift.overtimeHours),
    overtimeRate:
      Number(shift.overtimeRate || 0) === 0 ? "" : String(shift.overtimeRate),
    totalHoursWorked: String(shift.totalHoursWorked || shift.totalHours || "8"),
  };
}

function buildCalcInput(form) {
  const overtimeMode = form.overtimeMode || "automatic";
  return {
    ...form,
    label: form.shiftName.trim(),
    shiftName: form.shiftName.trim(),
    currency: form.currencySymbol,
    useDateRange: form.isMultiDay,
    hourlyRate: Number(form.hourlyRate || 0),
    dailyRate: Number(form.dailyRate || 0),
    weeklyRate: Number(form.weeklyRate || 0),
    weeklyWorkingDays: Number(form.weeklyWorkingDays || 6),
    daysWorked: Number(form.daysWorked || 1),
    breakMinutes: 0,
    regularHoursLimit: Number(form.regularHoursLimit),
    normalHours: Number(form.regularHoursLimit),
    overtimeMultiplier: Number(form.overtimeMultiplier),
    secondTierEnabled: false,
    secondTierAfterHours: Number(form.secondTierAfterHours),
    secondTierMultiplier: Number(form.secondTierMultiplier),
    nightAllowance: 0,
    overtimeHours: Number(form.overtimeHours || 0),
    overtimeRate: Number(form.overtimeRate || 0),
    totalHoursWorked:
      overtimeMode === "automatic" ? Number(form.totalHoursWorked || 0) : undefined,
    otEnabled: Boolean(form.otEnabled),
    overtimeMode,
  };
}

function IconChip({ name, theme }) {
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
      <Ionicons name={name} size={18} color={theme.primary} />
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

function StickyFooter({ theme, children }) {
  return (
    <View
      style={{
        borderTopWidth: 1,
        borderTopColor: theme.border,
        backgroundColor: theme.surface,
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 12,
      }}
    >
      {children}
    </View>
  );
}

function Segmented({ options, value, onChange, theme }) {
  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: theme.surfaceMuted,
        borderRadius: 12,
        padding: 3,
        marginTop: 8,
      }}
    >
      {options.map((option) => {
        const active = value === option.key;
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            style={{
              flex: 1,
              minHeight: 36,
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: active ? theme.primary : "transparent",
            }}
          >
            <Text
              style={{
                color: active ? "#FFFFFF" : theme.textSecondary,
                fontSize: 12,
                fontWeight: "800",
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function CalculatorScreen() {
  const params = useLocalSearchParams();
  const editId = typeof params.edit === "string" ? params.edit : null;
  const { theme, settings, getShift, saveShift, isPro } = useApp();
  const { showInterstitialAfterAction } = useAds();
  const scrollRef = useRef(null);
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
    () => (editId ? getShift(editId) : null),
    [editId, getShift],
  );

  const selectedDateLabel = formatDate(fromDateKey(form.date));
  const isTodaySelected = form.date === toDateKey(new Date());
  const keyboardOpen = keyboardHeight > 0;
  const calendarScrollPadding = 120;
  const detailsScrollPadding = keyboardOpen ? keyboardHeight + 24 : 140;

  const derivedDailyRate = useMemo(() => {
    const weekly = Number(form.weeklyRate || 0);
    const days = Number(form.weeklyWorkingDays || 0);
    if (!weekly || !days) return 0;
    return weekly / days;
  }, [form.weeklyRate, form.weeklyWorkingDays]);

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
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [step]);

  useEffect(() => {
    if (!editRecord) return;
    setForm(formFromShift(editRecord, settings));
    setErrors({});
    setStep("details");
    const dateValue = fromDateKey(editRecord.date);
    setVisibleMonth(
      new Date(dateValue.getFullYear(), dateValue.getMonth(), 1, 12, 0, 0, 0),
    );
  }, [editRecord, settings]);

  useEffect(() => {
    if (editId) return;
    setForm((current) => ({
      ...current,
      currencySymbol: settings.currencySymbol,
      currencyCode: settings.currencyCode,
      hourlyRate:
        current.hourlyRate === "" ? settings.defaultHourlyRate : current.hourlyRate,
      dailyRate:
        current.dailyRate === ""
          ? settings.defaultDailyRate || ""
          : current.dailyRate,
      weeklyRate:
        current.weeklyRate === ""
          ? settings.defaultWeeklyRate || ""
          : current.weeklyRate,
      weeklyWorkingDays:
        current.weeklyWorkingDays || settings.defaultWeeklyWorkingDays || "6",
      regularHoursLimit: settings.regularHoursLimit,
      overtimeMultiplier: settings.overtimeMultiplier,
      secondTierEnabled: false,
      secondTierAfterHours: settings.secondTierAfterHours,
      secondTierMultiplier: settings.secondTierMultiplier,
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
      rangeEndDate: dateKey,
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
    if (picker === "start") {
      const nextStart = toTimeString(value);
      setForm((current) => ({
        ...current,
        startTime: nextStart,
        totalHoursWorked: hoursFromStartEnd(nextStart, current.endTime),
      }));
      if (errors.startTime || errors.totalHoursWorked) {
        setErrors((current) => ({
          ...current,
          startTime: undefined,
          totalHoursWorked: undefined,
        }));
      }
    }
    if (picker === "end") {
      const nextEnd = toTimeString(value);
      setForm((current) => ({
        ...current,
        endTime: nextEnd,
        totalHoursWorked: hoursFromStartEnd(current.startTime, nextEnd),
      }));
      if (errors.endTime || errors.totalHoursWorked) {
        setErrors((current) => ({
          ...current,
          endTime: undefined,
          totalHoursWorked: undefined,
        }));
      }
    }
  }

  async function calculate() {
    setSaving(true);
    setErrors({});
    try {
      if (
        form.otEnabled &&
        form.overtimeMode === "automatic" &&
        !(Number(form.totalHoursWorked) > 0)
      ) {
        setErrors({
          totalHoursWorked: "Enter total hours worked greater than 0.",
        });
        return;
      }
      const input = buildCalcInput(form);
      const result = calculateShiftPay(input);
      const record = createShiftRecord(input, result, editId);
      const actionIndex = await saveShift(record);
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

  const showTimes = form.payType !== "weekly";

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

              <View style={{ marginTop: 14, flexDirection: "row", alignItems: "center" }}>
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
                    style={{ color: theme.text, fontSize: 15, fontWeight: "800", marginTop: 2 }}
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
                      backgroundColor: isTodaySelected ? theme.primarySoft : theme.surface,
                      paddingHorizontal: 14,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name="today-outline" size={18} color={theme.primary} />
                    <Text style={{ color: theme.primary, fontSize: 12, fontWeight: "800" }}>
                      Today
                    </Text>
                  </View>
                </Pressable>
              </View>
              <BannerAdSlot />
            </ScrollView>
            <StickyFooter theme={theme}>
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
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
                <Pressable onPress={backToCalendar} hitSlop={8}>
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
              </View>

              <Card style={{ borderRadius: 20 }}>
                <PayTypeControl
                  value={form.payType}
                  onChange={(value) => {
                    updateField("payType", value);
                    if (value === "daily" || value === "weekly") {
                      updateField("overtimeMode", "manual");
                    }
                  }}
                />
                <FormField
                  label="Shift name"
                  value={form.shiftName}
                  onChangeText={(value) => updateField("shiftName", value)}
                  placeholder="Optional"
                  autoCapitalize="sentences"
                  maxLength={60}
                  leftIcon={
                    <Ionicons name="clipboard-outline" size={16} color={theme.primary} />
                  }
                />
              </Card>

              <SectionTitle style={{ marginTop: 16 }}>Schedule</SectionTitle>
              <Card style={{ borderRadius: 20 }}>
                {showTimes ? (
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
                ) : null}

                {form.payType === "weekly" ? (
                  <View style={{ marginTop: showTimes ? 14 : 0 }}>
                    <FormField
                      label="Working days (contract)"
                      value={form.weeklyWorkingDays}
                      onChangeText={(value) => updateField("weeklyWorkingDays", value)}
                      keyboardType="decimal-pad"
                      placeholder="e.g. 6"
                      error={errors.weeklyWorkingDays}
                      leftIcon={
                        <Ionicons name="calendar-outline" size={16} color={theme.primary} />
                      }
                    />
                    <FormField
                      label="Days worked"
                      value={form.daysWorked}
                      onChangeText={(value) => updateField("daysWorked", value)}
                      keyboardType="decimal-pad"
                      placeholder="e.g. 5"
                      error={errors.daysWorked}
                      leftIcon={
                        <Ionicons name="checkmark-done-outline" size={16} color={theme.primary} />
                      }
                    />
                  </View>
                ) : null}
              </Card>

              <SectionTitle>Pay</SectionTitle>
              <Card style={{ borderRadius: 20 }}>
                <CurrencyPicker
                  currencyCode={form.currencyCode}
                  onSelect={selectCurrency}
                />
                {form.payType === "hourly" ? (
                  <FormField
                    label="Hourly rate"
                    value={form.hourlyRate}
                    onChangeText={(value) => updateField("hourlyRate", value)}
                    placeholder="Enter amount"
                    keyboardType="decimal-pad"
                    error={errors.hourlyRate}
                    leftIcon={
                      <Text style={{ color: theme.primary, fontSize: 16, fontWeight: "800" }}>
                        {form.currencySymbol}
                      </Text>
                    }
                  />
                ) : null}
                {form.payType === "daily" ? (
                  <FormField
                    label="Daily pay"
                    value={form.dailyRate}
                    onChangeText={(value) => updateField("dailyRate", value)}
                    placeholder="e.g. 1800"
                    keyboardType="decimal-pad"
                    error={errors.dailyRate}
                    leftIcon={
                      <Text style={{ color: theme.primary, fontSize: 16, fontWeight: "800" }}>
                        {form.currencySymbol}
                      </Text>
                    }
                  />
                ) : null}
                {form.payType === "weekly" ? (
                  <>
                    <FormField
                      label="Weekly salary"
                      value={form.weeklyRate}
                      onChangeText={(value) => updateField("weeklyRate", value)}
                      placeholder="e.g. 18000"
                      keyboardType="decimal-pad"
                      error={errors.weeklyRate}
                      leftIcon={
                        <Text style={{ color: theme.primary, fontSize: 16, fontWeight: "800" }}>
                          {form.currencySymbol}
                        </Text>
                      }
                    />
                    {derivedDailyRate > 0 ? (
                      <Text
                        style={{
                          color: theme.textSecondary,
                          fontSize: 12,
                          marginBottom: 10,
                          marginTop: -4,
                        }}
                      >
                        Derived daily rate: {form.currencySymbol}
                        {derivedDailyRate.toFixed(2)}
                      </Text>
                    ) : null}
                  </>
                ) : null}
              </Card>

              <SectionTitle>Overtime</SectionTitle>
              <Card style={{ borderRadius: 20 }} padded={false}>
                <View style={{ paddingHorizontal: 14, paddingVertical: 12 }}>
                  <ToggleRow
                    title="OT Enabled"
                    value={form.otEnabled}
                    onValueChange={(value) => updateField("otEnabled", value)}
                    theme={theme}
                  />
                  {form.otEnabled ? (
                    <>
                      <Text
                        style={{
                          color: theme.textMuted,
                          fontSize: 12,
                          fontWeight: "700",
                          marginTop: 8,
                        }}
                      >
                        OT Mode
                      </Text>
                      <Segmented
                        theme={theme}
                        value={form.overtimeMode}
                        onChange={(value) => updateField("overtimeMode", value)}
                        options={[
                          { key: "automatic", label: "Automatic" },
                          { key: "manual", label: "Manual" },
                        ]}
                      />
                    </>
                  ) : null}
                </View>

                {form.otEnabled && form.overtimeMode === "automatic" ? (
                  <>
                    <View style={{ height: 1, backgroundColor: theme.border, marginLeft: 14 }} />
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
                            style={{ color: theme.textSecondary, fontSize: 12, marginTop: 2 }}
                            numberOfLines={1}
                          >
                            After {form.regularHoursLimit}h: {form.overtimeMultiplier}×
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
                      </View>
                    </Pressable>
                    <View style={{ paddingHorizontal: 14, paddingBottom: 14 }}>
                      <FormField
                        label="Total hours worked"
                        value={form.totalHoursWorked}
                        onChangeText={(value) => updateField("totalHoursWorked", value)}
                        placeholder="e.g. 10"
                        keyboardType="decimal-pad"
                        suffix="hours"
                        error={errors.totalHoursWorked}
                        leftIcon={
                          <Ionicons name="time-outline" size={16} color={theme.primary} />
                        }
                      />
                      <Text
                        style={{
                          color: theme.textSecondary,
                          fontSize: 12,
                          lineHeight: 18,
                          marginTop: -4,
                        }}
                      >
                        Hours beyond {form.regularHoursLimit || 8}h are paid as OT at{" "}
                        {form.overtimeMultiplier || 1.5}×. Example: worked 10h → enter 10
                        (2h OT).
                      </Text>
                    </View>
                  </>
                ) : null}

                {form.otEnabled && form.overtimeMode === "manual" ? (
                  <View style={{ paddingHorizontal: 14, paddingBottom: 14 }}>
                    <FormField
                      label="OT Hours"
                      value={form.overtimeHours}
                      onChangeText={(value) => updateField("overtimeHours", value)}
                      placeholder="e.g. 2"
                      keyboardType="decimal-pad"
                      error={errors.overtimeHours}
                      leftIcon={<Ionicons name="timer-outline" size={16} color={theme.primary} />}
                    />
                    <FormField
                      label="OT Rate per Hour"
                      value={form.overtimeRate}
                      onChangeText={(value) => updateField("overtimeRate", value)}
                      placeholder="e.g. 350"
                      keyboardType="decimal-pad"
                      error={errors.overtimeRate}
                      leftIcon={
                        <Text style={{ color: theme.primary, fontSize: 16, fontWeight: "800" }}>
                          {form.currencySymbol}
                        </Text>
                      }
                    />
                  </View>
                ) : null}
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
              <StickyFooter theme={theme}>
                <AppButton
                  title={editId ? "Save changes" : "Calculate"}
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
            value={fromTimeString(picker === "start" ? form.startTime : form.endTime)}
            mode="time"
            is24Hour={false}
            onChange={handlePickerChange}
          />
        ) : null}
      </KeyboardAvoidingView>
    </Screen>
  );
}
