export const lightTheme = {
  mode: "light",
  background: "#F5F7FB",
  surface: "#FFFFFF",
  surfaceMuted: "#EEF3F9",
  surfaceStrong: "#E3ECF7",
  text: "#101828",
  textSecondary: "#667085",
  textMuted: "#98A2B3",
  border: "#DDE4EE",
  primary: "#1473D4",
  primaryPressed: "#0F5DAA",
  primarySoft: "#E8F2FF",
  success: "#15803D",
  successSoft: "#EAF8EF",
  warning: "#B45309",
  warningSoft: "#FFF5E7",
  danger: "#B42318",
  dangerSoft: "#FDECEC",
  tabBar: "#FFFFFF",
  overlay: "rgba(16, 24, 40, 0.45)",
  radius: 20,
};

export const darkTheme = {
  mode: "dark",
  background: "#0B1220",
  surface: "#111B2E",
  surfaceMuted: "#18243A",
  surfaceStrong: "#22304A",
  text: "#F5F7FA",
  textSecondary: "#C4CDDB",
  textMuted: "#8D99AA",
  border: "#2D3B52",
  primary: "#5CA7F2",
  primaryPressed: "#7DB9F5",
  primarySoft: "#173554",
  success: "#4ADE80",
  successSoft: "#153D28",
  warning: "#FDBA74",
  warningSoft: "#4A2E14",
  danger: "#FDA29B",
  dangerSoft: "#4A1F23",
  tabBar: "#111B2E",
  overlay: "rgba(0, 0, 0, 0.62)",
  radius: 20,
};

export function resolveTheme(mode, systemColorScheme) {
  if (mode === "dark") return darkTheme;
  if (mode === "light") return lightTheme;
  return systemColorScheme === "dark" ? darkTheme : lightTheme;
}
