import "@/global.css";

import { Platform } from "react-native";

export const Colors = {
  light: {
    text: "#000000",
    background: "#ffffff",
    backgroundElement: "#F0F0F3",
    backgroundSelected: "#E0E1E6",
    textSecondary: "#60646C",
    accent: "#208AEF",
    danger: "#E5484D",
    onAccent: "#ffffff",
    control: "#2E3135",
    overlay: "rgba(0,0,0,0.55)",
  },
  dark: {
    text: "#ffffff",
    background: "#000000",
    backgroundElement: "#212225",
    backgroundSelected: "#2E3135",
    textSecondary: "#B0B4BA",
    accent: "#208AEF",
    danger: "#E5484D",
    onAccent: "#ffffff",
    control: "#2E3135",
    overlay: "rgba(0,0,0,0.55)",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = {
  extraLight: "Manrope_200ExtraLight",
  light: "Manrope_300Light",
  regular: "Manrope_400Regular",
  medium: "Manrope_500Medium",
  semiBold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
  extraBold: "Manrope_800ExtraBold",
  mono: Platform.select({
    ios: "ui-monospace",
    web: "var(--font-mono)",
    default: "monospace",
  }),
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Opacity = {
  disabled: 0.4,
  pressed: 0.8,
  opaque: 1,
} as const;

export const Radius = {
  small: 4,
  medium: 8,
  large: 16,
  full: 999,
} as const;

export const MaxContentWidth = 800;
