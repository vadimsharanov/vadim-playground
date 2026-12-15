import type { Values } from "@lingui/core";
import { useMemo } from "react";
import {
  Platform,
  StyleSheet,
  Text as RNText,
  type TextProps,
} from "react-native";

import { Fonts, type ThemeColor } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";
import type { MessageId } from "@/locales/message-id";

export const TEXT_TYPES = [
  "default",
  "title",
  "small",
  "smallBold",
  "subtitle",
  "link",
  "linkPrimary",
  "code",
] as const;

export type TextType = (typeof TEXT_TYPES)[number];

type TextBaseProps = Omit<TextProps, "children"> & {
  type?: TextType;
  themeColor?: ThemeColor;
};

type TranslatedTextProps = TextBaseProps & {
  message: MessageId;
  values?: Values;
  raw?: false;
  children?: never;
};

type RawTextProps = TextBaseProps & {
  raw: true;
  children?: TextProps["children"];
  message?: never;
  values?: never;
};

export type AppTextProps = TranslatedTextProps | RawTextProps;

export function Text({
  style,
  type = "default",
  themeColor,
  raw,
  children,
  message,
  values,
  ...props
}: AppTextProps) {
  const theme = useTheme();
  const t = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const content = raw ? children : t(message, values);

  return (
    <RNText
      {...props}
      style={[styles[type], themeColor && { color: theme[themeColor] }, style]}
    >
      {content}
    </RNText>
  );
}

function createStyles(theme: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
    default: {
      fontFamily: Fonts.medium,
      fontSize: 16,
      lineHeight: 24,
      color: theme.text,
    },
    title: {
      fontFamily: Fonts.semiBold,
      fontSize: 48,
      lineHeight: 52,
      color: theme.text,
    },
    small: {
      fontFamily: Fonts.medium,
      fontSize: 14,
      lineHeight: 20,
      color: theme.text,
    },
    smallBold: {
      fontFamily: Fonts.bold,
      fontSize: 14,
      lineHeight: 20,
      color: theme.text,
    },
    subtitle: {
      fontFamily: Fonts.semiBold,
      fontSize: 32,
      lineHeight: 44,
      color: theme.text,
    },
    link: {
      fontFamily: Fonts.medium,
      lineHeight: 30,
      fontSize: 14,
      color: theme.text,
    },
    linkPrimary: {
      fontFamily: Fonts.medium,
      lineHeight: 30,
      fontSize: 14,
      color: theme.accent,
    },
    code: {
      fontFamily: Fonts.mono,
      fontWeight: Platform.select({ android: 700, default: 500 }),
      fontSize: 12,
      color: theme.text,
    },
  });
}
