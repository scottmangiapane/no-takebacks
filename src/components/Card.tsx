import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { STACK_GAP } from '../theme';
import { Button } from './Button';

interface Props {
  title: ReactNode;
  /** A button beside the title, to leave what the card is about. */
  back?: { title: string; onPress: () => void };
  children?: ReactNode;
}

/** What's under the board: something about the position on it. Its parts stay in the same places as it changes. */
export function Card({ title, back, children }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>{title}</View>
        {back && <Button title={back.title} onPress={back.onPress} small />}
      </View>
      {children}
    </View>
  );
}

/** One or two lines to watch, side by side. */
export const CardLines = ({ children }: { children: ReactNode }) => <View style={styles.lines}>{children}</View>;

const styles = StyleSheet.create({
  // Room for the title and the lines, which take a moment to appear.
  card: { minHeight: 100, gap: 8 },
  // As tall as a button, whether or not it has one.
  top: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: STACK_GAP },
  lines: { flexDirection: 'row', gap: 8 },
});
