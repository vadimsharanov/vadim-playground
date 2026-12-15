import { Link } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Fonts, MaxContentWidth, Spacing } from "@/constants/theme";
import { PrimaryButton } from "@/features/call/components/buttons";
import { InCallModal } from "@/features/call/components/in-call-modal";
import { IncomingCallModal } from "@/features/call/components/incoming-call-modal";
import { UserRow } from "@/features/call/components/user-row";
import { type CallStatus } from "@/features/call/types";
import { useCall } from "@/features/call/use-call";
import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";

export default function HomeScreen() {
  const t = useTranslation();
  const theme = useTheme();
  const call = useCall();
  const [name, setName] = useState("");
  const inCall = call.status === "calling" || call.status === "in-call";

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <ThemedText type="subtitle" message="calls" />
            <Link href="./settings" accessibilityRole="link">
              <ThemedText type="linkPrimary" message="settings" />
            </Link>
          </View>
          <ThemedText themeColor="textSecondary" message="join_with_name" />

          <ThemedText
            type="small"
            themeColor="textSecondary"
            message="signaling_url"
            values={{ 0: call.signalingUrl }}
          />
          <StatusLine status={call.status} connected={Boolean(call.selfId)} />

          {call.error ? (
            <ThemedView type="backgroundElement" style={styles.banner}>
              <ThemedText
                type="small"
                message={call.error.message}
                values={call.error.values}
              />
            </ThemedView>
          ) : null}

          {!call.selfId ? (
            <ThemedView type="backgroundElement" style={styles.card}>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder={t("your_name")}
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="words"
                returnKeyType="join"
                onSubmitEditing={() => call.register(name)}
                style={[
                  styles.input,
                  { color: theme.text, borderColor: theme.backgroundSelected },
                ]}
              />
              <PrimaryButton
                label="join"
                disabled={call.status === "disconnected"}
                onPress={() => call.register(name)}
              />
            </ThemedView>
          ) : (
            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText
                type="smallBold"
                message="online_as"
                values={{ 0: call.selfName }}
              />
              {call.users.length === 0 ? (
                <ThemedText
                  type="small"
                  themeColor="textSecondary"
                  message="waiting_for_someone"
                />
              ) : (
                call.users.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    disabled={inCall || user.inCall}
                    onCall={() => call.startCall(user)}
                  />
                ))
              )}
            </ThemedView>
          )}
        </ScrollView>
      </SafeAreaView>

      <IncomingCallModal
        visible={call.status === "incoming"}
        name={call.incoming?.name ?? null}
        onAccept={call.acceptCall}
        onDecline={call.rejectCall}
      />

      <InCallModal
        visible={inCall}
        status={call.status}
        peerName={call.peerName}
        muted={call.muted}
        onMute={call.toggleMute}
        onHangUp={call.hangUp}
      />
    </ThemedView>
  );
}

type StatusLineProps = {
  status: CallStatus;
  connected: boolean;
};

function StatusLine({ status, connected }: StatusLineProps) {
  const label =
    status === "disconnected"
      ? "signaling_offline"
      : status === "connecting"
        ? "connecting"
        : connected
          ? "online"
          : "connected_join_list";

  return <ThemedText type="smallBold" message={label} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    flexDirection: "row",
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    width: "100%",
  },
  scroll: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  card: {
    borderRadius: Spacing.four,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  banner: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontFamily: Fonts.medium,
    fontSize: 16,
  },
});
