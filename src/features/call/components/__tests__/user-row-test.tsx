import { fireEvent, render } from "@testing-library/react-native";

import { UserRow } from "@/features/call/components/user-row";

const user = { id: "1", name: "Ada", inCall: false };

describe("UserRow", () => {
  test("shows availability and starts a call", async () => {
    const onCall = jest.fn();
    const { getByText } = await render(
      <UserRow user={user} disabled={false} onCall={onCall} />,
    );

    expect(getByText("Ada")).toBeTruthy();
    expect(getByText("available")).toBeTruthy();
    fireEvent.press(getByText("call"));
    expect(onCall).toHaveBeenCalled();
  });

  test("shows in-call status", async () => {
    const { getByText } = await render(
      <UserRow user={{ ...user, inCall: true }} disabled onCall={jest.fn()} />,
    );
    expect(getByText("in_a_call")).toBeTruthy();
  });
});
