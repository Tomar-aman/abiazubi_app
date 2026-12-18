import React, { useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { Icon, IconName } from './Icon';
import { PressableScale } from './motion';

export function FormHeader({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.fbar,
        {
          paddingTop: Math.max(insets.top, 8),
          height: 60 + Math.max(insets.top, 8),
        },
      ]}
    >
      <PressableScale
        onPress={onBack}
        hitSlop={6}
        accessibilityRole="button"
        style={({ pressed }) => [styles.bk, pressed && { opacity: 0.75 }]}
      >
        <Icon name="back" size={20} color={colors.n800} />
      </PressableScale>
      <Text style={styles.fbarTitle} numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
}

export function FormCard({
  icon,
  title,
  required,
  children,
  style,
}: {
  icon: IconName;
  title: string;
  required?: boolean;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.fcard, shadows.card, style]}>
      <View style={styles.fcardHead}>
        <Icon name={icon} size={20} color={colors.teal} />
        <Text style={styles.fcardTitle}>
          {title}
          {required ? <Text style={styles.req}> *</Text> : null}
        </Text>
      </View>
      {children}
    </View>
  );
}

interface FormFieldProps extends TextInputProps {
  label?: string;
  required?: boolean;
  leadIcon?: IconName;
  trailIcon?: IconName;
  onTrailPress?: () => void;
  readOnly?: boolean;
  hint?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function FormField({
  label,
  required,
  leadIcon,
  trailIcon,
  onTrailPress,
  readOnly = false,
  hint,
  error,
  containerStyle,
  style,
  ...inputProps
}: FormFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.field, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.req}> *</Text> : null}
        </Text>
      ) : null}

      <View
        style={[
          styles.inputWrap,
          inputProps.multiline && styles.inputMultiline,
          focused && !readOnly && styles.inputFocused,
          readOnly && styles.inputReadOnly,
          Boolean(error) && styles.inputError,
        ]}
      >
        {leadIcon ? (
          <Icon name={leadIcon} size={20} color={colors.teal} />
        ) : null}
        <TextInput
          {...inputProps}
          editable={!readOnly && inputProps.editable !== false}
          placeholderTextColor={colors.n400}
          onFocus={e => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
          style={[
            styles.inputText,
            inputProps.multiline && styles.inputTextMultiline,
            readOnly && styles.inputTextReadOnly,
            style,
          ]}
        />
        {trailIcon ? (
          onTrailPress ? (
            <PressableScale onPress={onTrailPress} hitSlop={8}>
              <Icon name={trailIcon} size={20} color={colors.n500} />
            </PressableScale>
          ) : (
            <Icon name={trailIcon} size={18} color={colors.n500} />
          )
        ) : null}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {hint ? (
        <View style={styles.hintRow}>
          <Icon name="lock" size={14} color={colors.n500} />
          <Text style={styles.hintText}>{hint}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function StatusSwitch({
  value,
  onChange,
  activeLabel,
  inactiveLabel,
  hint,
}: {
  value: boolean;
  onChange: (next: boolean) => void;
  activeLabel: string;
  inactiveLabel: string;
  hint: string;
}) {
  return (
    <PressableScale
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={styles.tglRow}
    >
      <View style={styles.tglTexts}>
        <Text
          style={[
            styles.tglTitle,
            value ? styles.tglOnText : styles.tglOffText,
          ]}
        >
          {value ? activeLabel : inactiveLabel}
        </Text>
        <Text style={styles.tglHint}>{hint}</Text>
      </View>
      <View
        style={[
          styles.tglTrack,
          { backgroundColor: value ? colors.successTrack : colors.n300 },
        ]}
      >
        <View
          style={[
            styles.tglThumb,
            value ? styles.tglThumbOn : styles.tglThumbOff,
          ]}
        />
      </View>
    </PressableScale>
  );
}

export function BottomActionBar({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.actionBar,
        shadows.actionBar,
        { paddingBottom: Math.max(insets.bottom, 14) },
      ]}
    >
      <View style={styles.actionBtns}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  fbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.n100,
  },
  bk: {
    width: 38,
    height: 38,
    borderRadius: radii.xl,
    backgroundColor: colors.n100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fbarTitle: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.n900,
  },
  fcard: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 16,
    marginBottom: 14,
  },
  fcardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  fcardTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.n900,
  },
  req: {
    color: colors.danger,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.fieldLabel,
    marginBottom: 6,
  },
  inputWrap: {
    height: 48,
    borderRadius: radii.xl,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.n200,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputMultiline: {
    height: undefined,
    minHeight: 120,
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  inputTextMultiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  inputFocused: {
    borderColor: colors.teal,
    borderWidth: 1.5,
  },
  inputReadOnly: {
    backgroundColor: colors.n100,
  },
  inputError: {
    borderColor: colors.danger,
  },
  inputText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.n900,
    paddingVertical: 0,
  },
  inputTextReadOnly: {
    color: colors.n700,
  },
  errorText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.danger,
    marginTop: 4,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  hintText: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.n500,
  },
  tglRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 4,
  },
  tglTexts: {
    flex: 1,
  },
  tglTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
  tglOnText: {
    color: colors.success,
  },
  tglOffText: {
    color: colors.n600,
  },
  tglHint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.n500,
  },
  tglTrack: {
    width: 46,
    height: 28,
    borderRadius: 14,
    padding: 3,
    justifyContent: 'center',
  },
  tglThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.white,
    ...shadows.heart,
  },
  tglThumbOn: {
    alignSelf: 'flex-end',
  },
  tglThumbOff: {
    alignSelf: 'flex-start',
  },
  actionBar: {
    backgroundColor: colors.white,
    paddingTop: 14,
    paddingHorizontal: 16,
  },
  actionBtns: {
    flexDirection: 'row',
    gap: 10,
  },
});
