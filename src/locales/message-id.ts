// Generated from src/locales/en/messages.po. Do not edit.
export const MESSAGE_IDS = [
  "accept",
  "available",
  "back",
  "call",
  "call_declined",
  "call_ended",
  "calling",
  "calls",
  "cancel",
  "connected_join_list",
  "connecting",
  "could_not_answer_call",
  "could_not_reach_signaling",
  "could_not_start_call",
  "decline",
  "end",
  "enter_name",
  "font_weights",
  "fonts",
  "in_a_call",
  "is_calling_you",
  "join",
  "join_with_name",
  "language",
  "microphone",
  "microphone_blocked",
  "microphone_denied",
  "microphone_usage",
  "mute",
  "ok",
  "on_the_call",
  "online",
  "online_as",
  "person_in_call",
  "person_offline",
  "ringing",
  "settings",
  "signaling_offline",
  "signaling_url",
  "someone",
  "text_styles",
  "unmute",
  "waiting_for_someone",
  "your_name",
] as const;

export type MessageId = (typeof MESSAGE_IDS)[number];

const messageIdSet = new Set<string>(MESSAGE_IDS);

export function isMessageId(value: string): value is MessageId {
  return messageIdSet.has(value);
}
