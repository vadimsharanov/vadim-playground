import { renderHook } from "@testing-library/react-native";

import { useColorScheme } from "@/hooks/use-color-scheme.web";

describe("useColorScheme (web)", () => {
  test("returns a scheme after hydrate", async () => {
    const { result } = await renderHook(() => useColorScheme());
    expect(["light", "dark", "unspecified", null]).toContain(result.current);
  });
});
