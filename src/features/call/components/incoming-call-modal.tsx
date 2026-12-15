import { Modal, StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type IncomingCallModalProps = {
  visible: boolean;
  name: string | null;
  onAccept: () => void;
  onDecline: () => void;
};

export function IncomingCallModal({
  visible,
  name,
  onAccept,
  onDecline,
}: IncomingCallModalProps) {
  const theme = useTheme();

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]}>
        <ThemedView type="backgroundElement" style={styles.incomingCard}>
          {name ? (
            <Text type="subtitle" raw>
              {name}
            </Text>
          ) : (
            <Text type="subtitle" message="someone" />
          )}
          <Text themeColor="textSecondary" message="is_calling_you" />
          <View style={styles.incomingActions}>
            <Button variant="danger" label="decline" onPress={onDecline} />
            <Button label="accept" onPress={onAccept} />
          </View>
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    padding: Spacing.four,
  },
  incomingCard: {
    borderRadius: Spacing.four,
    padding: Spacing.four,
    gap: Spacing.two,
    alignItems: "center",
  },
  incomingActions: {
    flexDirection: "row",
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
});
