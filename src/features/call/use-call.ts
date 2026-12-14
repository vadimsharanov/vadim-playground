import { useCallback, useEffect, useRef, useState } from "react";
import { PermissionsAndroid, Platform } from "react-native";
import {
  mediaDevices,
  MediaStream,
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
} from "react-native-webrtc";
import { io, type Socket } from "socket.io-client";

import type { CallStatus, IncomingCall, PresenceUser } from "@/features/call/types";
import { getSignalingUrl } from "@/lib/signaling-url";

async function requestAndroidMicrophone() {
  if (Platform.OS !== "android") {
    return;
  }

  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    {
      title: "Microphone",
      message: "Used so the other person can hear you on calls.",
      buttonPositive: "OK",
      buttonNegative: "Cancel",
    },
  );
  if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
    throw new Error(
      "Microphone is blocked. Enable it in Settings → Apps → vadim-playground → Permissions.",
    );
  }
  if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
    throw new Error("Microphone permission was denied.");
  }
}

const ICE_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];

export function useCall() {
  const socketRef = useRef<Socket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const peerIdRef = useRef<string | null>(null);
  const pendingIceRef = useRef<object[]>([]);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<CallStatus>("connecting");
  const [selfId, setSelfId] = useState<string | null>(null);
  const [selfName, setSelfName] = useState("");
  const [users, setUsers] = useState<PresenceUser[]>([]);
  const [incoming, setIncoming] = useState<IncomingCall | null>(null);
  const [peerName, setPeerName] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signalingUrl] = useState(getSignalingUrl);

  const stopLocalStream = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    remoteStreamRef.current?.getTracks().forEach((track) => track.stop());
    remoteStreamRef.current = null;
  }, []);

  const closePeerConnection = useCallback(() => {
    const pc = pcRef.current;
    pcRef.current = null;
    pendingIceRef.current = [];
    if (pc) {
      pc.getSenders().forEach((sender) => {
        try {
          pc.removeTrack(sender);
        } catch {
          // Already closed.
        }
      });
      pc.close();
    }
  }, []);

  const resetCallState = useCallback(() => {
    peerIdRef.current = null;
    setIncoming(null);
    setPeerName(null);
    setMuted(false);
    closePeerConnection();
    stopLocalStream();
    setStatus((current) => (current === "disconnected" ? current : "ready"));
  }, [closePeerConnection, stopLocalStream]);

  const ensureLocalStream = useCallback(async () => {
    if (localStreamRef.current) {
      return localStreamRef.current;
    }

    await requestAndroidMicrophone();

    const stream = await mediaDevices.getUserMedia({
      audio: true,
      video: false,
    });
    localStreamRef.current = stream;
    return stream;
  }, []);

  const addIce = useCallback(
    async (pc: RTCPeerConnection, candidate: object) => {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {
        // Dropped m-lines (simulator audio strip) can leave unused candidates.
      }
    },
    [],
  );

  const flushIce = useCallback(
    async (pc: RTCPeerConnection) => {
      const queued = pendingIceRef.current;
      pendingIceRef.current = [];
      for (const candidate of queued) {
        await addIce(pc, candidate);
      }
    },
    [addIce],
  );

  const ensurePeerConnection = useCallback(async () => {
    if (pcRef.current) {
      return pcRef.current;
    }

    const stream = await ensureLocalStream();
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

    stream.getTracks().forEach((track) => {
      pc.addTrack(track, stream);
    });

    pc.addEventListener("track", (event) => {
      const track = event.track;
      if (!track) {
        return;
      }
      track.enabled = true;
      const inbound = event.streams[0];
      if (inbound) {
        remoteStreamRef.current = inbound;
        return;
      }
      const remote = remoteStreamRef.current ?? new MediaStream();
      remote.addTrack(track);
      remoteStreamRef.current = remote;
    });

    pc.addEventListener("icecandidate", (event) => {
      const peerId = peerIdRef.current;
      const socket = socketRef.current;
      if (!event.candidate || !peerId || !socket) {
        return;
      }
      socket.emit("ice", { to: peerId, candidate: event.candidate.toJSON() });
    });

    pc.addEventListener("connectionstatechange", () => {
      if (pcRef.current !== pc) {
        return;
      }
      if (pc.connectionState === "failed") {
        const peerId = peerIdRef.current;
        if (peerId) {
          socketRef.current?.emit("hangup", { to: peerId });
        }
        setError("The call ended unexpectedly.");
        resetCallState();
      }
    });

    pcRef.current = pc;
    return pc;
  }, [ensureLocalStream, resetCallState]);

  useEffect(() => {
    const socket = io(signalingUrl, {
      transports: ["websocket"],
      autoConnect: true,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setStatus("ready");
      setError(null);
    });

    socket.on("disconnect", () => {
      setSelfId(null);
      setUsers([]);
      resetCallState();
      setStatus("disconnected");
    });

    socket.on("connect_error", () => {
      setStatus("disconnected");
      setError(
        `Could not reach the signaling server at ${signalingUrl}. Start it with bun run signaling.`,
      );
    });

    socket.on("registered", ({ id, name }: { id: string; name: string }) => {
      setSelfId(id);
      setSelfName(name);
      setError(null);
    });

    socket.on("register-failed", () => {
      setError("Enter a name so people know who is calling.");
    });

    socket.on("users", (nextUsers: PresenceUser[]) => {
      setUsers(nextUsers);
    });

    socket.on("incoming-call", ({ from, name }: IncomingCall) => {
      peerIdRef.current = from;
      setIncoming({ from, name });
      setPeerName(name);
      setStatus("incoming");
    });

    socket.on(
      "call-accepted",
      async ({ from, name }: { from: string; name: string }) => {
        try {
          peerIdRef.current = from;
          setPeerName(name);
          setStatus("in-call");
          const pc = await ensurePeerConnection();
          const offer = await pc.createOffer({
            offerToReceiveAudio: true,
            offerToReceiveVideo: false,
          });
          await pc.setLocalDescription(offer);
          socket.emit("offer", {
            to: from,
            sdp: pc.localDescription?.toJSON(),
          });
        } catch (cause) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not start the call.",
          );
          socket.emit("hangup", { to: from });
          resetCallState();
        }
      },
    );

    socket.on("call-rejected", () => {
      setError("The other person declined the call.");
      resetCallState();
    });

    socket.on("call-failed", ({ reason }: { reason: string }) => {
      setError(
        reason === "busy"
          ? "That person is already in a call."
          : "That person is no longer online.",
      );
      resetCallState();
    });

    socket.on(
      "offer",
      async ({
        from,
        sdp,
      }: {
        from: string;
        sdp: { sdp: string; type: string | null };
      }) => {
        try {
          peerIdRef.current = from;
          setStatus("in-call");
          const pc = await ensurePeerConnection();
          await pc.setRemoteDescription(new RTCSessionDescription(sdp));
          await flushIce(pc);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit("answer", {
            to: from,
            sdp: pc.localDescription?.toJSON(),
          });
        } catch (cause) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not answer the call.",
          );
          socket.emit("hangup", { to: from });
          resetCallState();
        }
      },
    );

    socket.on(
      "answer",
      async ({ sdp }: { sdp: { sdp: string; type: string | null } }) => {
        const pc = pcRef.current;
        if (!pc) {
          return;
        }
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        await flushIce(pc);
      },
    );

    socket.on("ice", async ({ candidate }: { candidate: object }) => {
      const pc = pcRef.current;
      if (!pc?.remoteDescription) {
        pendingIceRef.current.push(candidate);
        return;
      }
      await addIce(pc, candidate);
    });

    socket.on("hangup", () => {
      resetCallState();
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
      closePeerConnection();
      stopLocalStream();
    };
  }, [
    addIce,
    closePeerConnection,
    ensurePeerConnection,
    flushIce,
    resetCallState,
    signalingUrl,
    stopLocalStream,
  ]);

  const register = useCallback(async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Enter a name so people know who is calling.");
      return;
    }
    try {
      setError(null);
      await requestAndroidMicrophone();
      socketRef.current?.emit("register", { name: trimmed });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Microphone permission was denied.",
      );
    }
  }, []);

  const startCall = useCallback(
    async (user: PresenceUser) => {
      try {
        setError(null);
        peerIdRef.current = user.id;
        setPeerName(user.name);
        setStatus("calling");
        await ensureLocalStream();
        socketRef.current?.emit("call", { to: user.id });
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Microphone permission was denied.",
        );
        resetCallState();
      }
    },
    [ensureLocalStream, resetCallState],
  );

  const acceptCall = useCallback(async () => {
    const incomingCall = incoming;
    if (!incomingCall) {
      return;
    }
    try {
      setError(null);
      await ensureLocalStream();
      setIncoming(null);
      setStatus("in-call");
      socketRef.current?.emit("call-accepted", { to: incomingCall.from });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Microphone permission was denied.",
      );
      socketRef.current?.emit("call-rejected", { to: incomingCall.from });
      resetCallState();
    }
  }, [ensureLocalStream, incoming, resetCallState]);

  const rejectCall = useCallback(() => {
    const incomingCall = incoming;
    if (incomingCall) {
      socketRef.current?.emit("call-rejected", { to: incomingCall.from });
    }
    resetCallState();
  }, [incoming, resetCallState]);

  const hangUp = useCallback(() => {
    const peerId = peerIdRef.current;
    if (peerId) {
      socketRef.current?.emit("hangup", { to: peerId });
    }
    resetCallState();
  }, [resetCallState]);

  const toggleMute = useCallback(() => {
    const next = !muted;
    localStreamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = !next;
    });
    setMuted(next);
  }, [muted]);

  return {
    status,
    selfId,
    selfName,
    users: users.filter((user) => user.id !== selfId),
    incoming,
    peerName,
    muted,
    error,
    signalingUrl,
    register,
    startCall,
    acceptCall,
    rejectCall,
    hangUp,
    toggleMute,
  };
}
