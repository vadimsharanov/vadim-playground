import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { Spacing } from "@/constants/theme";
import type { PresenceUser } from "@/features/call/types";

type UserRowProps = {
  user: PresenceUser;
  disabled: boolean;
  onCall: () => void;
};

export function UserRow({ user, disabled, onCall }: UserRowProps) {
  return (
    <View style={styles.userRow}>
      <View style={styles.userCopy}>
        <Text type="smallBold" raw>
          {user.name}
        </Text>
        <Text
          type="small"
          themeColor="textSecondary"
          message={user.inCall ? "in_a_call" : "available"}
        />
      </View>
      <Button label="call" disabled={disabled} onPress={onCall} compact />
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  userCopy: {
    flex: 1,
    gap: Spacing.half,
  },
});
