import { useColorScheme } from "@/hooks/use-color-scheme";

describe("useColorScheme", () => {
  test("re-exports React Native useColorScheme", () => {
    expect(typeof useColorScheme).toBe("function");
  });
});
