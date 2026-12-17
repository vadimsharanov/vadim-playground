import { Appearance } from "react-native";
import { UnistylesRuntime } from "react-native-unistyles";

import { storage } from "@/lib/storage";
import {
  applyThemePreference,
  getThemePreference,
  isThemePreference,
  setThemePreference,
} from "@/lib/theme-preference";

const getString = storage.getString as jest.Mock;
const set = storage.set as jest.Mock;

describe("isThemePreference", () => {
  test("accepts system, light, and dark", () => {
    expect(isThemePreference("system")).toBe(true);
    expect(isThemePreference("light")).toBe(true);
    expect(isThemePreference("dark")).toBe(true);
  });

  test("rejects unknown values", () => {
    expect(isThemePreference("auto")).toBe(false);
    expect(isThemePreference(null)).toBe(false);
    expect(isThemePreference(undefined)).toBe(false);
  });
});

describe("getThemePreference", () => {
  beforeEach(() => {
    getString.mockReset();
    set.mockReset();
  });

  test("returns the stored preference", () => {
    getString.mockReturnValue("dark");
    expect(getThemePreference()).toBe("dark");
  });

  test("falls back to system when nothing is stored", () => {
    getString.mockReturnValue(undefined);
    expect(getThemePreference()).toBe("system");
  });

  test("falls back to system when storage throws", () => {
    getString.mockImplementation(() => {
      throw new Error("unavailable");
    });
    expect(getThemePreference()).toBe("system");
  });
});

describe("setThemePreference", () => {
  beforeEach(() => {
    getString.mockReset();
    set.mockReset();
  });

  test("persists the preference", () => {
    setThemePreference("light");
    expect(set).toHaveBeenCalledWith("theme", "light");
  });
});

describe("applyThemePreference", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Appearance, "setColorScheme").mockImplementation(() => {});
  });

  test("enables adaptive themes for system", () => {
    applyThemePreference("system");
    expect(UnistylesRuntime.setAdaptiveThemes).toHaveBeenCalledWith(true);
    expect(Appearance.setColorScheme).toHaveBeenCalledWith("unspecified");
  });

  test("locks a named theme", () => {
    applyThemePreference("dark");
    expect(UnistylesRuntime.setAdaptiveThemes).toHaveBeenCalledWith(false);
    expect(UnistylesRuntime.setTheme).toHaveBeenCalledWith("dark");
    expect(Appearance.setColorScheme).toHaveBeenCalledWith("dark");
  });
});
