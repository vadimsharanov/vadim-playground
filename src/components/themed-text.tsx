import type { Values } from "@lingui/core";
import { Platform, StyleSheet, Text, type TextProps } from "react-native";

import { Fonts, type ThemeColor } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";
import type { MessageId } from "@/locales/message-id";

type ThemedTextBaseProps = Omit<TextProps, "children"> & {
  type?:
    | "default"
    | "title"
    | "small"
    | "smallBold"
    | "subtitle"
    | "link"
    | "linkPrimary"
    | "code";
  themeColor?: ThemeColor;
};

type TranslatedTextProps = ThemedTextBaseProps & {
  message: MessageId;
  values?: Values;
  raw?: false;
  children?: never;
};

type RawTextProps = ThemedTextBaseProps & {
  raw: true;
  children?: TextProps["children"];
  message?: never;
  values?: never;
};

export type ThemedTextProps = TranslatedTextProps | RawTextProps;

export function ThemedText({
  style,
  type = "default",
  themeColor,
  raw,
  children,
  message,
  values,
  ...props
}: ThemedTextProps) {
  const theme = useTheme();
  const t = useTranslation();

  const content = raw ? children : t(message, values);

  return (
    <Text
      {...props}
      style={[
        { color: theme[themeColor ?? "text"] },
        type === "default" && styles.default,
        type === "title" && styles.title,
        type === "small" && styles.small,
        type === "smallBold" && styles.smallBold,
        type === "subtitle" && styles.subtitle,
        type === "link" && styles.link,
        type === "linkPrimary" && [styles.linkPrimary, { color: theme.accent }],
        type === "code" && styles.code,
        style,
      ]}
    >
      {content}
    </Text>
  );
}

const styles = StyleSheet.create({
  small: {
    fontFamily: Fonts.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  smallBold: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    lineHeight: 20,
  },
  default: {
    fontFamily: Fonts.medium,
    fontSize: 16,
    lineHeight: 24,
  },
  title: {
    fontFamily: Fonts.semiBold,
    fontSize: 48,
    lineHeight: 52,
  },
  subtitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 32,
    lineHeight: 44,
  },
  link: {
    fontFamily: Fonts.medium,
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    fontFamily: Fonts.medium,
    lineHeight: 30,
    fontSize: 14,
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700, default: 500 }),
    fontSize: 12,
  },
});
