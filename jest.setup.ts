import { createElement, type ReactNode } from "react";
import { View } from "react-native";

const mockCreateElement = createElement;
const mockView = View;

const mockTheme = {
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
};

// Lingui 6 is ESM-only (.mjs). Jest 29 loads tests as CJS, so importing
// @lingui/core throws "Cannot use import statement outside a module".
jest.mock("@lingui/core", () => {
  const i18n = {
    locale: "en",
    load: jest.fn(),
    activate: jest.fn((locale: string) => {
      i18n.locale = locale;
    }),
    _: jest.fn(
      (id: string, _values?: unknown, options?: { message?: string }) =>
        options?.message ?? id,
    ),
  };

  return { i18n };
});

jest.mock("@lingui/message-utils/generateMessageId", () => ({
  generateMessageId: (id: string) => id,
}));

jest.mock("@lingui/react", () => ({
  I18nProvider: ({ children }: { children: unknown }) => children,
  useLingui: () => ({
    i18n: {
      locale: "en",
    },
  }),
}));

jest.mock("react-native-mmkv", () => ({
  createMMKV: () => ({
    getString: jest.fn(),
    set: jest.fn(),
  }),
}));

jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en" }],
}));

jest.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock("expo-keep-awake", () => ({
  useKeepAwake: jest.fn(),
}));

// RN Modal runs enter animations inside act(); RNTL 14's async render then
// overlaps that with a second act(). Render children when visible instead.
jest.mock("react-native/Libraries/Modal/Modal", () => {
  function MockModal({
    children,
    visible = true,
  }: {
    children?: ReactNode;
    visible?: boolean;
  }) {
    if (!visible) {
      return null;
    }

    return mockCreateElement(mockView, null, children);
  }

  return { __esModule: true, default: MockModal };
});

jest.mock("expo-constants", () => ({
  __esModule: true,
  default: {
    expoConfig: {
      hostUri: "192.168.1.10:8081",
    },
  },
}));

jest.mock("expo-router", () => {
  return {
    Link: ({ children }: { children: ReactNode }) => children,
    router: {
      back: jest.fn(),
    },
    Stack: () => null,
    ThemeProvider: ({ children }: { children: ReactNode }) => children,
    DarkTheme: {},
    DefaultTheme: {},
  };
});

jest.mock("react-native-unistyles", () => ({
  StatusBarStyle: {
    Light: "light",
    Dark: "dark",
  },
  StyleSheet: {
    create: (styles: unknown) =>
      typeof styles === "function" ? styles(mockTheme) : styles,
    configure: jest.fn(),
  },
  useUnistyles: () => ({
    theme: mockTheme,
    rt: { themeName: "light" },
  }),
  UnistylesRuntime: {
    themeName: "light" as string | undefined,
    setAdaptiveThemes: jest.fn(),
    setTheme: jest.fn(),
    getTheme: jest.fn(() => mockTheme),
    setRootViewBackgroundColor: jest.fn(),
    statusBar: {
      setStyle: jest.fn(),
    },
  },
}));
