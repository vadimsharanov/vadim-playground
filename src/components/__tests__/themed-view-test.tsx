import { render } from "@testing-library/react-native";
import { Text } from "react-native";

import { ThemedView } from "@/components/themed-view";

describe("ThemedView", () => {
  test("renders children", async () => {
    const { getByText } = await render(
      <ThemedView>
        <Text>Inside</Text>
      </ThemedView>,
    );
    expect(getByText("Inside")).toBeTruthy();
  });

  test("accepts a background type", async () => {
    const { getByText } = await render(
      <ThemedView type="backgroundElement">
        <Text>Card</Text>
      </ThemedView>,
    );
    expect(getByText("Card")).toBeTruthy();
  });
});
