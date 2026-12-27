import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { color, STACK_GAP, textStyle } from '../theme';

export const Spinner = ({ tint = color.accent }: { tint?: string }) => <ActivityIndicator size="small" color={tint} />;

/** Says what the person is waiting for. */
export function Waiting({ text }: { text: string }) {
  return (
    <View style={styles.row}>
      <Spinner />
      <Text role="status" style={[textStyle.detail, { flexShrink: 1 }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: STACK_GAP },
});
