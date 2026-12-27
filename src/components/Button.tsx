import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { color, PRESSED, RADIUS, textStyle } from '../theme';
import { Spinner } from './Waiting';
import { ControlIcon, type ControlIconName } from './icons';

interface Props {
  /** Shown as text, or read out when there is an icon. */
  title: string;
  /** Read out instead of the title, when that isn't clear on its own. */
  label?: string;
  icon?: ControlIconName;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
  /** Shows a spinner instead of the title, and can't be pressed. */
  busy?: boolean;
  /** For use beside or among other things. */
  small?: boolean;
  style?: ViewStyle;
}

export function Button({ title, label, icon, onPress, primary, disabled, busy, small, style }: Props) {
  // A dimmed accent looks like mud.
  const lit = primary && !disabled;
  const tint = lit ? color.onAccent : color.text;
  return (
    <Pressable
      role="button"
      aria-label={label ?? title}
      aria-busy={busy}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        small && styles.small,
        lit && { backgroundColor: color.accent },
        pressed && PRESSED,
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {icon ? (
        <ControlIcon name={icon} color={tint} />
      ) : (
        // Still there while it's busy, so the button stays as wide.
        <Text style={[textStyle.strong, { color: tint }, busy && { opacity: 0 }]}>{title}</Text>
      )}
      {busy && <View style={styles.busy}><Spinner tint={tint} /></View>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48, paddingHorizontal: 18, borderRadius: RADIUS.control,
    alignItems: 'center', justifyContent: 'center', backgroundColor: color.raised,
  },
  busy: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  small: { minHeight: 44, paddingHorizontal: 14 },
});
