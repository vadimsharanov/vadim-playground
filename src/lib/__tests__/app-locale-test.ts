import { APP_LOCALES, DEFAULT_LOCALE, isAppLocale } from "@/i18n";

describe("isAppLocale", () => {
  test("accepts supported locales", () => {
    expect(isAppLocale("en")).toBe(true);
    expect(isAppLocale("lt")).toBe(true);
    expect(APP_LOCALES).toEqual(["en", "lt"]);
  });

  test("rejects unsupported locales", () => {
    expect(isAppLocale("de")).toBe(false);
    expect(isAppLocale(null)).toBe(false);
    expect(isAppLocale(undefined)).toBe(false);
    expect(DEFAULT_LOCALE).toBe("en");
  });
});
