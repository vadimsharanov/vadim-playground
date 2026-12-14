export type PresenceUser = {
  id: string;
  name: string;
  inCall: boolean;
};

export type CallStatus =
  | "disconnected"
  | "connecting"
  | "ready"
  | "calling"
  | "incoming"
  | "in-call";

export type IncomingCall = {
  from: string;
  name: string;
};
