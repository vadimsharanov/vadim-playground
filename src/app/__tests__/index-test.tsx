import { fireEvent, render } from "@testing-library/react-native";

import HomeScreen from "@/app/index";
import { useCall } from "@/features/call/use-call";

jest.mock("@/features/call/use-call", () => ({
  useCall: jest.fn(),
}));

const useCallMock = useCall as jest.Mock;

function callState(overrides: Record<string, unknown> = {}) {
  return {
    signalingUrl: "http://localhost:3001",
    status: "ready",
    selfId: null,
    selfName: null,
    users: [],
    error: null,
    incoming: null,
    peerName: null,
    muted: false,
    register: jest.fn(),
    startCall: jest.fn(),
    acceptCall: jest.fn(),
    rejectCall: jest.fn(),
    toggleMute: jest.fn(),
    hangUp: jest.fn(),
    ...overrides,
  };
}

describe("HomeScreen", () => {
  test("joins with a name", async () => {
    const register = jest.fn();
    useCallMock.mockReturnValue(callState({ register }));
    const { getByPlaceholderText, getByText } = await render(<HomeScreen />);

    expect(getByText("calls")).toBeTruthy();
    await fireEvent.changeText(getByPlaceholderText("your_name"), "Vadim");
    await fireEvent.press(getByText("join"));
    expect(register).toHaveBeenCalledWith("Vadim");
  });

  test("lists online users", async () => {
    useCallMock.mockReturnValue(
      callState({
        selfId: "me",
        selfName: "Vadim",
        users: [{ id: "2", name: "Ada", inCall: false }],
      }),
    );
    const { getByText } = await render(<HomeScreen />);
    expect(getByText("online_as")).toBeTruthy();
    expect(getByText("Ada")).toBeTruthy();
  });

  test("shows an error banner", async () => {
    useCallMock.mockReturnValue(
      callState({
        error: { message: "could_not_reach_signaling" },
      }),
    );
    const { getByText } = await render(<HomeScreen />);
    expect(getByText("could_not_reach_signaling")).toBeTruthy();
  });

  test("shows disconnected status", async () => {
    useCallMock.mockReturnValue(callState({ status: "disconnected" }));
    const { getByText } = await render(<HomeScreen />);
    expect(getByText("signaling_offline")).toBeTruthy();
  });
});
