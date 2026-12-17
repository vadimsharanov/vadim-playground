import { renderHook } from "@testing-library/react-native";

import { Colors } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

describe("useTheme", () => {
  test("returns the Unistyles theme", async () => {
    const { result } = await renderHook(() => useTheme());
    expect(result.current).toEqual(Colors.light);
  });
});
