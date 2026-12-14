import { Modal, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { DangerButton, PrimaryButton } from './buttons';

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
            <ThemedText type="subtitle" raw>
              {name}
            </ThemedText>
          ) : (
            <ThemedText type="subtitle" message="someone" />
          )}
          <ThemedText themeColor="textSecondary" message="is_calling_you" />
          <View style={styles.incomingActions}>
            <DangerButton label="decline" onPress={onDecline} />
            <PrimaryButton label="accept" onPress={onAccept} />
          </View>
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.four,
  },
  incomingCard: {
    borderRadius: Spacing.four,
    padding: Spacing.four,
    gap: Spacing.two,
    alignItems: 'center',
  },
  incomingActions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
});
