import { render } from "@testing-library/react-native";

import { TEXT_TYPES, Text } from "@/components/text";

describe("Text", () => {
  test.each(TEXT_TYPES)("renders type %s", async (type) => {
    const { getByText } = await render(
      <Text type={type} raw>
        Sample
      </Text>,
    );
    expect(getByText("Sample")).toBeTruthy();
  });

  test("translates a message id", async () => {
    const { getByText } = await render(<Text message="settings" />);
    expect(getByText("settings")).toBeTruthy();
  });

  test("applies a themeColor override", async () => {
    const { getByText } = await render(
      <Text message="calls" themeColor="textSecondary" />,
    );
    expect(getByText("calls")).toBeTruthy();
  });
});
