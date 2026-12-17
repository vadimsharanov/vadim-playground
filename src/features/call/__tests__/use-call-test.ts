import { act, renderHook } from "@testing-library/react-native";
import { PermissionsAndroid, Platform } from "react-native";

import { useCall } from "@/features/call/use-call";

type Handler = (payload?: unknown) => unknown;

type MockSocket = {
  on: jest.Mock;
  emit: jest.Mock;
  removeAllListeners: jest.Mock;
  disconnect: jest.Mock;
  fire: (event: string, payload?: unknown) => Promise<void>;
};

type MockTrack = {
  stop: jest.Mock;
  enabled: boolean;
};

type MockStream = {
  getTracks: () => MockTrack[];
  getAudioTracks: () => MockTrack[];
  addTrack: jest.Mock;
};

type MockPeerConnection = {
  connectionState: string;
  localDescription: { toJSON: () => { type: string; sdp: string } };
  remoteDescription: unknown;
  addTrack: jest.Mock;
  removeTrack: jest.Mock;
  close: jest.Mock;
  getSenders: () => object[];
  addEventListener: jest.Mock;
  createOffer: jest.Mock;
  createAnswer: jest.Mock;
  setLocalDescription: jest.Mock;
  setRemoteDescription: jest.Mock;
  addIceCandidate: jest.Mock;
  dispatch: (event: string, payload?: unknown) => void;
};

const mockGetUserMedia = jest.fn();
const mockCreatePeerConnection = jest.fn();
const mockIo = jest.fn();

jest.mock("socket.io-client", () => ({
  io: (...args: unknown[]) => mockIo(...args),
}));

jest.mock("react-native-webrtc", () => ({
  mediaDevices: {
    getUserMedia: (...args: unknown[]) => mockGetUserMedia(...args),
  },
  MediaStream: jest.fn((tracks: unknown[] = []) => ({
    getTracks: () => tracks,
    getAudioTracks: () => tracks,
    addTrack: jest.fn((track: unknown) => {
      tracks.push(track);
    }),
  })),
  RTCIceCandidate: jest.fn((candidate: object) => candidate),
  RTCPeerConnection: jest.fn(() => mockCreatePeerConnection()),
  RTCSessionDescription: jest.fn((sdp: object) => sdp),
}));

function createTrack(): MockTrack {
  return { stop: jest.fn(), enabled: true };
}

function createStream(tracks: MockTrack[] = [createTrack()]): MockStream {
  return {
    getTracks: () => tracks,
    getAudioTracks: () => tracks,
    addTrack: jest.fn((track: MockTrack) => {
      tracks.push(track);
    }),
  };
}

function createPeerConnection(): MockPeerConnection {
  const listeners: Record<string, Handler[]> = {};
  const senders = [{ id: "sender" }];
  const pc: MockPeerConnection = {
    connectionState: "new",
    localDescription: { toJSON: () => ({ type: "offer", sdp: "local-sdp" }) },
    remoteDescription: null,
    addTrack: jest.fn(),
    removeTrack: jest.fn(),
    close: jest.fn(),
    getSenders: () => senders,
    addEventListener: jest.fn((event: string, handler: Handler) => {
      listeners[event] = listeners[event] ?? [];
      listeners[event].push(handler);
    }),
    createOffer: jest.fn(async () => ({ type: "offer", sdp: "offer-sdp" })),
    createAnswer: jest.fn(async () => ({ type: "answer", sdp: "answer-sdp" })),
    setLocalDescription: jest.fn(async () => undefined),
    setRemoteDescription: jest.fn(async (sdp: unknown) => {
      pc.remoteDescription = sdp;
    }),
    addIceCandidate: jest.fn(async () => undefined),
    dispatch(event: string, payload?: unknown) {
      for (const handler of listeners[event] ?? []) {
        handler(payload);
      }
    },
  };
  return pc;
}

function createSocket(): MockSocket {
  const handlers: Record<string, Handler[]> = {};
  return {
    on: jest.fn((event: string, handler: Handler) => {
      handlers[event] = handlers[event] ?? [];
      handlers[event].push(handler);
    }),
    emit: jest.fn(),
    removeAllListeners: jest.fn(),
    disconnect: jest.fn(),
    async fire(event: string, payload?: unknown) {
      for (const handler of handlers[event] ?? []) {
        await handler(payload);
      }
    },
  };
}

let socket: MockSocket;
let pc: MockPeerConnection;
let stream: MockStream;

async function mount() {
  return renderHook(() => useCall());
}

async function connect(result: { current: ReturnType<typeof useCall> }) {
  await act(async () => {
    await socket.fire("connect");
  });
  expect(result.current.status).toBe("ready");
}

describe("useCall", () => {
  const originalOs = Platform.OS;

  beforeEach(() => {
    (Platform as { OS: string }).OS = "ios";
    socket = createSocket();
    pc = createPeerConnection();
    stream = createStream();
    mockIo.mockReset();
    mockIo.mockReturnValue(socket);
    mockGetUserMedia.mockReset();
    mockGetUserMedia.mockResolvedValue(stream);
    mockCreatePeerConnection.mockReset();
    mockCreatePeerConnection.mockImplementation(() => {
      pc = createPeerConnection();
      return pc;
    });
  });

  afterEach(() => {
    (Platform as { OS: string }).OS = originalOs;
  });

  test("connects to signaling over websocket", async () => {
    const { result } = await mount();

    expect(result.current.status).toBe("connecting");
    expect(mockIo).toHaveBeenCalledWith(result.current.signalingUrl, {
      transports: ["websocket"],
      autoConnect: true,
    });

    await connect(result);
    expect(result.current.error).toBeNull();
  });

  test("reports a signaling connect error", async () => {
    const { result } = await mount();

    await act(async () => {
      await socket.fire("connect_error");
    });

    expect(result.current.status).toBe("disconnected");
    expect(result.current.error).toEqual({
      message: "could_not_reach_signaling",
      values: { signalingUrl: result.current.signalingUrl },
    });
  });

  test("clears presence on disconnect", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("registered", { id: "me", name: "Vadim" });
      await socket.fire("users", [
        { id: "me", name: "Vadim", inCall: false },
        { id: "2", name: "Ada", inCall: false },
      ]);
    });

    await act(async () => {
      await socket.fire("disconnect");
    });

    expect(result.current.status).toBe("disconnected");
    expect(result.current.selfId).toBeNull();
    expect(result.current.users).toEqual([]);
  });

  test("registers a trimmed name and stores identity", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await result.current.register("  Vadim  ");
      await socket.fire("registered", { id: "me", name: "Vadim" });
    });

    expect(socket.emit).toHaveBeenCalledWith("register", { name: "Vadim" });
    expect(result.current.selfId).toBe("me");
    expect(result.current.selfName).toBe("Vadim");
    expect(result.current.error).toBeNull();
  });

  test("rejects an empty name without emitting", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await result.current.register("   ");
    });

    expect(socket.emit).not.toHaveBeenCalled();
    expect(result.current.error).toEqual({ message: "enter_name" });
  });

  test("maps register-failed to enter_name", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("register-failed");
    });

    expect(result.current.error).toEqual({ message: "enter_name" });
  });

  test("hides the local user from the online list", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("registered", { id: "me", name: "Vadim" });
      await socket.fire("users", [
        { id: "me", name: "Vadim", inCall: false },
        { id: "2", name: "Ada", inCall: true },
      ]);
    });

    expect(result.current.users).toEqual([
      { id: "2", name: "Ada", inCall: true },
    ]);
  });

  test("places an outgoing call after capturing audio", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await result.current.startCall({
        id: "2",
        name: "Ada",
        inCall: false,
      });
    });

    expect(mockGetUserMedia).toHaveBeenCalledWith({
      audio: true,
      video: false,
    });
    expect(socket.emit).toHaveBeenCalledWith("call", { to: "2" });
    expect(result.current.status).toBe("calling");
    expect(result.current.peerName).toBe("Ada");
  });

  test("reuses the local stream when the callee accepts", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await result.current.startCall({
        id: "2",
        name: "Ada",
        inCall: false,
      });
      await socket.fire("call-accepted", { from: "2", name: "Ada" });
    });

    expect(mockGetUserMedia).toHaveBeenCalledTimes(1);
  });

  test("resets when getUserMedia fails on startCall", async () => {
    mockGetUserMedia.mockRejectedValue(new Error("microphone_denied"));
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await result.current.startCall({
        id: "2",
        name: "Ada",
        inCall: false,
      });
    });

    expect(result.current.error).toEqual({ message: "microphone_denied" });
    expect(result.current.status).toBe("ready");
    expect(socket.emit).not.toHaveBeenCalledWith("call", { to: "2" });
  });

  test("surfaces an incoming call", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("incoming-call", { from: "2", name: "Ada" });
    });

    expect(result.current.status).toBe("incoming");
    expect(result.current.incoming).toEqual({ from: "2", name: "Ada" });
    expect(result.current.peerName).toBe("Ada");
  });

  test("accepts an incoming call", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("incoming-call", { from: "2", name: "Ada" });
    });
    await act(async () => {
      await result.current.acceptCall();
    });

    expect(socket.emit).toHaveBeenCalledWith("call-accepted", { to: "2" });
    expect(result.current.status).toBe("in-call");
    expect(result.current.incoming).toBeNull();
  });

  test("does nothing when acceptCall has no incoming call", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await result.current.acceptCall();
    });

    expect(socket.emit).not.toHaveBeenCalled();
  });

  test("rejects an incoming call", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("incoming-call", { from: "2", name: "Ada" });
    });
    await act(async () => {
      result.current.rejectCall();
    });

    expect(socket.emit).toHaveBeenCalledWith("call-rejected", { to: "2" });
    expect(result.current.status).toBe("ready");
    expect(result.current.incoming).toBeNull();
  });

  test("rejects getUserMedia failure while accepting", async () => {
    mockGetUserMedia.mockRejectedValue(new Error("no mic"));
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("incoming-call", { from: "2", name: "Ada" });
    });
    await act(async () => {
      await result.current.acceptCall();
    });

    expect(socket.emit).toHaveBeenCalledWith("call-rejected", { to: "2" });
    expect(result.current.error).toEqual({ message: "microphone_denied" });
    expect(result.current.status).toBe("ready");
  });

  test("creates an offer after the callee accepts", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await result.current.startCall({
        id: "2",
        name: "Ada",
        inCall: false,
      });
      await socket.fire("call-accepted", { from: "2", name: "Ada" });
    });

    expect(result.current.status).toBe("in-call");
    expect(pc.createOffer).toHaveBeenCalledWith({
      offerToReceiveAudio: true,
      offerToReceiveVideo: false,
    });
    expect(socket.emit).toHaveBeenCalledWith("offer", {
      to: "2",
      sdp: { type: "offer", sdp: "local-sdp" },
    });
    expect(pc.addTrack).toHaveBeenCalled();
  });

  test("hangs up when creating an offer fails", async () => {
    mockGetUserMedia.mockRejectedValue(new Error("could_not_start_call"));
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("call-accepted", { from: "2", name: "Ada" });
    });

    expect(socket.emit).toHaveBeenCalledWith("hangup", { to: "2" });
    expect(result.current.error).toEqual({ message: "could_not_start_call" });
    expect(result.current.status).toBe("ready");
  });

  test("answers a remote offer and flushes queued ICE", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("ice", { candidate: { candidate: "queued" } });
      await socket.fire("offer", {
        from: "2",
        sdp: { sdp: "remote-offer", type: "offer" },
      });
    });

    expect(result.current.status).toBe("in-call");
    expect(pc.setRemoteDescription).toHaveBeenCalled();
    expect(pc.addIceCandidate).toHaveBeenCalledWith({ candidate: "queued" });
    expect(socket.emit).toHaveBeenCalledWith("answer", {
      to: "2",
      sdp: { type: "offer", sdp: "local-sdp" },
    });

    await act(async () => {
      await socket.fire("offer", {
        from: "2",
        sdp: { sdp: "renegotiate", type: "offer" },
      });
    });
    expect(mockCreatePeerConnection).toHaveBeenCalledTimes(1);
  });

  test("hangs up when answering fails", async () => {
    mockGetUserMedia.mockRejectedValue(new Error("could_not_answer_call"));
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("offer", {
        from: "2",
        sdp: { sdp: "remote-offer", type: "offer" },
      });
    });

    expect(socket.emit).toHaveBeenCalledWith("hangup", { to: "2" });
    expect(result.current.error).toEqual({ message: "could_not_answer_call" });
  });

  test("applies an answer and later ICE on the existing peer connection", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("call-accepted", { from: "2", name: "Ada" });
    });
    const offerPc = pc;

    await act(async () => {
      await socket.fire("answer", {
        sdp: { sdp: "remote-answer", type: "answer" },
      });
      await socket.fire("ice", { candidate: { candidate: "live" } });
    });

    expect(offerPc.setRemoteDescription).toHaveBeenCalled();
    expect(offerPc.addIceCandidate).toHaveBeenCalledWith({
      candidate: "live",
    });
    expect(mockCreatePeerConnection).toHaveBeenCalledTimes(1);
  });

  test("ignores an answer when no peer connection exists", async () => {
    await mount();

    await act(async () => {
      await socket.fire("answer", {
        sdp: { sdp: "remote-answer", type: "answer" },
      });
    });

    expect(mockCreatePeerConnection).not.toHaveBeenCalled();
  });

  test("swallows ICE candidates that the peer connection rejects", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("call-accepted", { from: "2", name: "Ada" });
    });
    pc.addIceCandidate.mockRejectedValue(new Error("unused m-line"));

    await act(async () => {
      await socket.fire("ice", { candidate: { candidate: "bad" } });
    });

    expect(result.current.status).toBe("in-call");
  });

  test("maps call-failed busy and offline", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("call-failed", { reason: "busy" });
    });
    expect(result.current.error).toEqual({ message: "person_in_call" });

    await act(async () => {
      await socket.fire("connect");
      await socket.fire("call-failed", { reason: "offline" });
    });
    expect(result.current.error).toEqual({ message: "person_offline" });
  });

  test("maps call-rejected to call_declined", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("call-rejected");
    });

    expect(result.current.error).toEqual({ message: "call_declined" });
    expect(result.current.status).toBe("ready");
  });

  test("resets on remote hangup", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("incoming-call", { from: "2", name: "Ada" });
      await socket.fire("hangup");
    });

    expect(result.current.status).toBe("ready");
    expect(result.current.incoming).toBeNull();
  });

  test("emits hangup and stops tracks", async () => {
    const { result } = await mount();
    await connect(result);
    const tracks = stream.getTracks();

    await act(async () => {
      await result.current.startCall({
        id: "2",
        name: "Ada",
        inCall: false,
      });
      result.current.hangUp();
    });

    expect(socket.emit).toHaveBeenCalledWith("hangup", { to: "2" });
    expect(tracks[0]?.stop).toHaveBeenCalled();
    expect(result.current.status).toBe("ready");
  });

  test("closes the peer connection even if removeTrack throws", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("call-accepted", { from: "2", name: "Ada" });
    });
    const livePc = pc;
    livePc.removeTrack.mockImplementation(() => {
      throw new Error("already closed");
    });

    await act(async () => {
      result.current.hangUp();
    });

    expect(livePc.close).toHaveBeenCalled();
  });

  test("toggles mute on local audio tracks", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await result.current.startCall({
        id: "2",
        name: "Ada",
        inCall: false,
      });
    });

    await act(async () => {
      result.current.toggleMute();
    });
    expect(result.current.muted).toBe(true);
    expect(stream.getAudioTracks()[0]?.enabled).toBe(false);

    await act(async () => {
      result.current.toggleMute();
    });
    expect(result.current.muted).toBe(false);
    expect(stream.getAudioTracks()[0]?.enabled).toBe(true);
  });

  test("sends ICE when a candidate appears", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await result.current.startCall({
        id: "2",
        name: "Ada",
        inCall: false,
      });
      await socket.fire("call-accepted", { from: "2", name: "Ada" });
    });

    await act(async () => {
      pc.dispatch("icecandidate", {
        candidate: { toJSON: () => ({ candidate: "trickle" }) },
      });
    });

    expect(socket.emit).toHaveBeenCalledWith("ice", {
      to: "2",
      candidate: { candidate: "trickle" },
    });
  });

  test("ignores empty ICE candidates", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("call-accepted", { from: "2", name: "Ada" });
    });
    const emitCalls = socket.emit.mock.calls.length;

    await act(async () => {
      pc.dispatch("icecandidate", { candidate: null });
    });

    expect(socket.emit.mock.calls).toHaveLength(emitCalls);
  });

  test("attaches inbound tracks from the stream or as a fallback", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("call-accepted", { from: "2", name: "Ada" });
    });

    const inboundTrack = createTrack();
    const inboundStream = createStream([inboundTrack]);
    await act(async () => {
      pc.dispatch("track", { track: inboundTrack, streams: [inboundStream] });
    });

    const orphan = createTrack();
    await act(async () => {
      pc.dispatch("track", { track: orphan, streams: [] });
      pc.dispatch("track", { streams: [] });
    });

    expect(inboundTrack.enabled).toBe(true);
    expect(orphan.enabled).toBe(true);
  });

  test("ends the call when the peer connection fails", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await result.current.startCall({
        id: "2",
        name: "Ada",
        inCall: false,
      });
      await socket.fire("call-accepted", { from: "2", name: "Ada" });
    });
    const livePc = pc;
    livePc.connectionState = "failed";

    await act(async () => {
      livePc.dispatch("connectionstatechange");
    });

    expect(socket.emit).toHaveBeenCalledWith("hangup", { to: "2" });
    expect(result.current.error).toEqual({ message: "call_ended" });
    expect(result.current.status).toBe("ready");
  });

  test("ignores connectionstatechange after the pc is replaced", async () => {
    const { result } = await mount();
    await connect(result);

    await act(async () => {
      await socket.fire("call-accepted", { from: "2", name: "Ada" });
    });
    const stalePc = pc;
    stalePc.connectionState = "failed";

    await act(async () => {
      result.current.hangUp();
    });
    const emitCalls = socket.emit.mock.calls.length;

    await act(async () => {
      stalePc.dispatch("connectionstatechange");
    });

    expect(socket.emit.mock.calls).toHaveLength(emitCalls);
  });

  test("disconnects the socket on unmount", async () => {
    const { unmount } = await mount();
    await unmount();

    expect(socket.removeAllListeners).toHaveBeenCalled();
    expect(socket.disconnect).toHaveBeenCalled();
  });

  test("requests the Android microphone and maps denials", async () => {
    (Platform as { OS: string }).OS = "android";
    const request = jest.spyOn(PermissionsAndroid, "request");
    request
      .mockResolvedValueOnce(PermissionsAndroid.RESULTS.GRANTED)
      .mockResolvedValueOnce(PermissionsAndroid.RESULTS.DENIED)
      .mockResolvedValueOnce(PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN);

    const granted = await mount();
    await connect(granted.result);
    await act(async () => {
      await granted.result.current.register("Vadim");
    });
    expect(socket.emit).toHaveBeenCalledWith("register", { name: "Vadim" });
    await granted.unmount();

    const denied = await mount();
    await connect(denied.result);
    await act(async () => {
      await denied.result.current.register("Vadim");
    });
    expect(denied.result.current.error).toEqual({
      message: "microphone_denied",
    });
    await denied.unmount();

    const blocked = await mount();
    await connect(blocked.result);
    await act(async () => {
      await blocked.result.current.register("Vadim");
    });
    expect(blocked.result.current.error).toEqual({
      message: "microphone_blocked",
    });
    request.mockRestore();
  });
});
