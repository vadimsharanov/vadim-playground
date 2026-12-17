import { renderHook } from "@testing-library/react-native";

import { getAppLocale, i18n, setAppLocale, t, useTranslation } from "@/i18n";
import { storage } from "@/lib/storage";

function setLocale(locale: string) {
  (i18n as { locale: string }).locale = locale;
}

describe("getAppLocale", () => {
  test("returns the active locale", () => {
    setLocale("en");
    expect(getAppLocale()).toBe("en");
  });

  test("falls back when the runtime locale is unknown", () => {
    setLocale("de");
    expect(getAppLocale()).toBe("en");
  });
});

describe("setAppLocale", () => {
  beforeEach(() => {
    setLocale("en");
    jest.clearAllMocks();
  });

  test("activates and persists a new locale", () => {
    setAppLocale("lt");
    expect(i18n.activate).toHaveBeenCalledWith("lt");
    expect(storage.set).toHaveBeenCalledWith("locale", "lt");
  });

  test("does nothing when the locale is already active", () => {
    setAppLocale("en");
    expect(i18n.activate).not.toHaveBeenCalled();
  });
});

describe("t", () => {
  test("returns the message id from the Lingui mock", () => {
    expect(t("settings")).toBe("settings");
  });
});

describe("useTranslation", () => {
  test("returns a translator bound to the current locale", async () => {
    const { result } = await renderHook(() => useTranslation());
    expect(result.current("back")).toBe("back");
  });
});
