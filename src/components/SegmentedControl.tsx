import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { Icon, IconName } from './Icon';
import { PressableScale } from './motion';

export interface Segment<K extends string> {
  key: K;
  label: string;
  icon: IconName;
}

interface SegmentedControlProps<K extends string> {
  segments: Segment<K>[];
  value: K;
  onChange: (key: K) => void;
}

const PAD = 6;
const GAP = 6;

/** White card with a teal pill that slides to the active segment. */
export function SegmentedControl<K extends string>({
  segments,
  value,
  onChange,
}: SegmentedControlProps<K>) {
  const [width, setWidth] = useState(0);
  const activeIndex = Math.max(
    0,
    segments.findIndex(s => s.key === value),
  );
  const position = useRef(new Animated.Value(activeIndex)).current;

  useEffect(() => {
    Animated.spring(position, {
      toValue: activeIndex,
      useNativeDriver: true,
      damping: 20,
      stiffness: 240,
      mass: 0.9,
    }).start();
  }, [activeIndex, position]);

  const count = segments.length;
  const segWidth =
    width > 0 ? (width - PAD * 2 - GAP * (count - 1)) / count : 0;

  const onLayout = (e: LayoutChangeEvent) =>
    setWidth(e.nativeEvent.layout.width);

  return (
    <View style={[styles.seg, shadows.float]} onLayout={onLayout}>
      {segWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            shadows.glowTeal,
            {
              width: segWidth,
              transform: [
                {
                  translateX: position.interpolate({
                    inputRange: [0, Math.max(1, count - 1)],
                    outputRange: [0, (segWidth + GAP) * Math.max(1, count - 1)],
                  }),
                },
              ],
            },
          ]}
        />
      ) : null}
      {segments.map(s => {
        const on = s.key === value;
        return (
          <PressableScale
            key={s.key}
            onPress={() => onChange(s.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={styles.segBtn}
          >
            <Icon
              name={s.icon}
              size={18}
              color={on ? colors.white : colors.n600}
            />
            <Text style={[styles.segText, on && styles.segTextOn]}>
              {s.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  seg: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: PAD,
    flexDirection: 'row',
    gap: GAP,
    marginTop: -44,
    marginHorizontal: 16,
  },
  indicator: {
    position: 'absolute',
    top: PAD,
    left: PAD,
    height: 44,
    borderRadius: radii.xl,
    backgroundColor: colors.teal,
  },
  segBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.n600,
  },
  segTextOn: {
    color: colors.white,
  },
});
