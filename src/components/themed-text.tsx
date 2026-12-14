import type { Values } from "@lingui/core";
import { Platform, StyleSheet, Text, type TextProps } from "react-native";

import { Fonts, ThemeColor } from "@/constants/theme";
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
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 500,
  },
  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 700,
  },
  default: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  title: {
    fontSize: 48,
    fontWeight: 600,
    lineHeight: 52,
  },
  subtitle: {
    fontSize: 32,
    lineHeight: 44,
    fontWeight: 600,
  },
  link: {
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    lineHeight: 30,
    fontSize: 14,
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
