import { fireEvent, render } from "@testing-library/react-native";

import { LanguageSwitcher } from "@/components/language-switcher";
import { i18n, setAppLocale } from "@/i18n";

jest.mock("@/i18n", () => {
  const actual = jest.requireActual("@/i18n") as typeof import("@/i18n");
  return {
    ...actual,
    setAppLocale: jest.fn(actual.setAppLocale),
  };
});

describe("LanguageSwitcher", () => {
  test("lists locales and selects English", async () => {
    (i18n as { locale: string }).locale = "en";
    const { getByText, getByLabelText } = await render(<LanguageSwitcher />);

    expect(getByLabelText("language")).toBeTruthy();
    expect(getByText("English")).toBeTruthy();
    expect(getByText("Lietuvių")).toBeTruthy();
  });

  test("changes locale on press", async () => {
    (i18n as { locale: string }).locale = "en";
    const { getByText } = await render(<LanguageSwitcher />);
    fireEvent.press(getByText("Lietuvių"));
    expect(setAppLocale).toHaveBeenCalledWith("lt");
  });
});
