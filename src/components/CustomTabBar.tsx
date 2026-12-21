import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { Icon, IconName } from './Icon';
import { motion, PressableScale } from './motion';

interface CustomTabBarProps extends BottomTabBarProps {
  iconMap: Record<string, { active: IconName; inactive: IconName }>;
}

export function CustomTabBar({
  state,
  descriptors,
  navigation,
  iconMap,
}: CustomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 10);

  return (
    <View
      style={[
        styles.bar,
        shadows.tabBar,
        { paddingBottom: bottomPad, height: 68 + bottomPad },
      ]}
    >
      <View style={styles.tabs}>
        {state.routes.map((route, idx) => {
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title ?? route.name;
          const isFocused = state.index === idx;
          const icons = iconMap[route.name] ?? {
            active: 'home',
            inactive: 'home',
          };

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <PressableScale
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={label}
              scaleTo={0.92}
              style={styles.tab}
            >
              <TabIcon
                focused={isFocused}
                name={isFocused ? icons.active : icons.inactive}
              />
              <Text
                style={[styles.label, isFocused && styles.labelActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
              >
                {label}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

function TabIcon({ focused, name }: { focused: boolean; name: IconName }) {
  const progress = useRef(new Animated.Value(focused ? 1 : 0)).current;
  const bounce = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    Animated.timing(progress, {
      toValue: focused ? 1 : 0,
      duration: motion.base,
      easing: motion.easeOut,
      useNativeDriver: true,
    }).start();
    if (first.current) {
      first.current = false;
      return;
    }
    if (focused) {
      bounce.setValue(0.82);
      Animated.spring(bounce, {
        toValue: 1,
        useNativeDriver: true,
        damping: 9,
        stiffness: 260,
        mass: 0.7,
      }).start();
    }
  }, [focused, progress, bounce]);

  return (
    <View style={styles.pill}>
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          styles.pillActive,
          {
            opacity: progress,
            transform: [
              {
                scaleX: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.4, 1],
                }),
              },
            ],
          },
        ]}
      />
      <Animated.View style={{ transform: [{ scale: bounce }] }}>
        <Icon
          name={name}
          size={20}
          color={focused ? colors.teal : colors.n400}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    paddingTop: 8,
  },
  tabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 1,
    gap: 2,
    minHeight: 44,
    justifyContent: 'center',
  },
  pill: {
    paddingVertical: 3,
    paddingHorizontal: 16,
    borderRadius: radii.pill,
  },
  pillActive: {
    borderRadius: radii.pill,
    backgroundColor: colors.activeTabPill,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.n400,
  },
  labelActive: {
    fontFamily: fonts.bold,
    color: colors.teal,
  },
});
