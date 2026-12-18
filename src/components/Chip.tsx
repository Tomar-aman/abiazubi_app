import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { Icon } from './Icon';
import { PressableScale } from './motion';

interface ChipProps {
  label: string;
  variant?: 'teal' | 'neutral' | 'outline' | 'glass';
  style?: StyleProp<ViewStyle>;
}

export function Chip({ label, variant = 'teal', style }: ChipProps) {
  return (
    <View
      style={[
        styles.chip,
        variant === 'teal' && styles.chipTeal,
        variant === 'neutral' && styles.chipNeutral,
        variant === 'outline' && styles.chipOutline,
        variant === 'glass' && styles.chipGlass,
        style,
      ]}
    >
      <Text
        style={[
          styles.chipText,
          variant === 'teal' && styles.textTeal,
          variant === 'neutral' && styles.textNeutral,
          variant === 'outline' && styles.textOutline,
          variant === 'glass' && styles.textGlass,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export function StatusBadge({
  active,
  label,
}: {
  active: boolean;
  label: string;
}) {
  return (
    <View
      style={[styles.statusBadge, active ? styles.statusOn : styles.statusOff]}
    >
      <View
        style={[
          styles.statusDot,
          { backgroundColor: active ? colors.success : colors.n500 },
        ]}
      />
      <Text
        style={[
          styles.statusText,
          { color: active ? colors.success : colors.n500 },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

interface FavHeartProps {
  active: boolean;
  onPress: () => void;
  size?: number;
  glass?: boolean;
  accessibilityLabel: string;
}

export function FavHeart({
  active,
  onPress,
  size = 34,
  glass = false,
  accessibilityLabel,
}: FavHeartProps) {
  const iconColor = glass
    ? active
      ? colors.violet
      : colors.white
    : active
    ? colors.violet
    : colors.n400;

  const pop = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    pop.setValue(active ? 0.6 : 0.85);
    Animated.spring(pop, {
      toValue: 1,
      useNativeDriver: true,
      damping: 7,
      stiffness: 300,
      mass: 0.6,
    }).start();
  }, [active, pop]);

  return (
    <PressableScale
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.fav,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: glass
            ? active
              ? colors.white
              : colors.glass
            : colors.white,
        },
        !glass && shadows.heart,
        pressed && { opacity: 0.8 },
      ]}
    >
      <Animated.View style={{ transform: [{ scale: pop }] }}>
        <Icon
          name={active ? 'favorite' : 'favB'}
          size={size >= 34 ? 19 : 17}
          color={iconColor}
        />
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: radii.sm,
    alignSelf: 'flex-start',
  },
  chipTeal: {
    backgroundColor: colors.tealTint,
  },
  chipNeutral: {
    backgroundColor: colors.n100,
  },
  chipOutline: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.n200,
  },
  chipGlass: {
    backgroundColor: colors.glassChip,
  },
  chipText: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  textTeal: {
    color: colors.teal,
  },
  textNeutral: {
    color: colors.n700,
  },
  textOutline: {
    color: colors.n700,
    fontFamily: fonts.semiBold,
  },
  textGlass: {
    color: colors.white,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: radii.pill,
  },
  statusOn: {
    backgroundColor: colors.successTint,
  },
  statusOff: {
    backgroundColor: colors.n100,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  fav: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
