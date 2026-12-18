import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  GestureResponderEvent,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  PressableProps,
  PressableStateCallbackType,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { colors } from '../theme/tokens';

/** Shared timing so every transition in the app feels the same. */
export const motion = {
  fast: 160,
  base: 260,
  slow: 360,
  easeOut: Easing.bezier(0.22, 1, 0.36, 1),
  easeIn: Easing.bezier(0.4, 0, 1, 1),
  spring: { damping: 18, stiffness: 260, mass: 0.9 },
} as const;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PressableScaleProps = PressableProps & {
  /** Scale while pressed. 1 disables the effect. */
  scaleTo?: number;
};

function isFullScreenFill(style: ViewStyle | undefined) {
  return (
    !!style &&
    style.position === 'absolute' &&
    style.top === 0 &&
    style.left === 0 &&
    style.right === 0 &&
    style.bottom === 0
  );
}

/**
 * Drop-in replacement for Pressable that springs down slightly while pressed.
 * Accepts the same props, including a style callback.
 */
export function PressableScale({
  style,
  scaleTo = 0.97,
  onPressIn,
  onPressOut,
  disabled,
  ...rest
}: PressableScaleProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const [pressed, setPressed] = useState(false);

  const resolved =
    typeof style === 'function'
      ? style({ pressed, hovered: false } as PressableStateCallbackType)
      : style;
  const flat = StyleSheet.flatten(resolved) as ViewStyle | undefined;
  const target = isFullScreenFill(flat) ? 1 : scaleTo;

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      ...motion.spring,
    }).start();
  };

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={(e: GestureResponderEvent) => {
        setPressed(true);
        if (target !== 1) {
          animateTo(target);
        }
        onPressIn?.(e);
      }}
      onPressOut={(e: GestureResponderEvent) => {
        setPressed(false);
        if (target !== 1) {
          animateTo(1);
        }
        onPressOut?.(e);
      }}
      style={[
        resolved as StyleProp<ViewStyle>,
        target !== 1 && { transform: [{ scale }] },
      ]}
    />
  );
}

interface FadeInViewProps {
  children: React.ReactNode;
  /** Position in a list; the first items enter one after another. */
  index?: number;
  delay?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
}

/** Fades and lifts its content in when it mounts. */
export function FadeInView({
  children,
  index = 0,
  delay,
  distance = 14,
  style,
}: FadeInViewProps) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: motion.slow,
      delay: delay ?? (index < 8 ? index * 55 : 0),
      easing: motion.easeOut,
      useNativeDriver: true,
    }).start();
    // Runs once on mount by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [distance, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** Soft breathing opacity for skeleton placeholders. */
export function PulseView({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const value = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(value, {
          toValue: 0.5,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(value, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [value]);

  return (
    <Animated.View style={[style, { opacity: value }]}>
      {children}
    </Animated.View>
  );
}

interface AnimatedModalProps {
  visible: boolean;
  onRequestClose: () => void;
  /** Tap on the dimmed area. Defaults to onRequestClose. */
  onBackdropPress?: () => void;
  /** sheet slides up from the bottom; dialog fades and springs in. */
  variant?: 'sheet' | 'dialog';
  /** Layout of the layer that holds the content (justifyContent, padding, backgroundColor = dim colour). */
  overlayStyle?: StyleProp<ViewStyle>;
  keyboardAvoiding?: boolean;
  children: React.ReactNode;
}

/**
 * Modal with a fading backdrop and an independently animated panel,
 * so the dim layer never slides with the sheet. Stays mounted until the
 * exit animation has finished.
 */
export function AnimatedModal({
  visible,
  onRequestClose,
  onBackdropPress,
  variant = 'sheet',
  overlayStyle,
  keyboardAvoiding = false,
  children,
}: AnimatedModalProps) {
  const [mounted, setMounted] = useState(visible);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
    }
  }, [visible]);

  useEffect(() => {
    if (!mounted) {
      return;
    }
    if (visible) {
      const enter =
        variant === 'dialog'
          ? Animated.spring(progress, {
              toValue: 1,
              useNativeDriver: true,
              damping: 16,
              stiffness: 220,
              mass: 0.8,
            })
          : Animated.timing(progress, {
              toValue: 1,
              duration: motion.slow,
              easing: motion.easeOut,
              useNativeDriver: true,
            });
      enter.start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: variant === 'dialog' ? motion.fast : motion.base - 40,
        easing: motion.easeIn,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setMounted(false);
        }
      });
    }
  }, [visible, mounted, variant, progress]);

  const flat = (StyleSheet.flatten(overlayStyle) ?? {}) as ViewStyle;
  const { backgroundColor = colors.overlay, ...layout } = flat;

  const backdropOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const panelAnim =
    variant === 'dialog'
      ? {
          opacity: backdropOpacity,
          transform: [
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.9, 1],
              }),
            },
          ],
        }
      : {
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [Dimensions.get('window').height, 0],
              }),
            },
          ],
        };

  const content = keyboardAvoiding ? (
    <KeyboardAvoidingView
      style={[styles.fill, layout]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      pointerEvents="box-none"
    >
      {children}
    </KeyboardAvoidingView>
  ) : (
    children
  );

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={onRequestClose}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor, opacity: backdropOpacity },
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onBackdropPress ?? onRequestClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />
      </Animated.View>
      <Animated.View
        pointerEvents="box-none"
        style={[styles.fill, !keyboardAvoiding && layout, panelAnim]}
      >
        {content}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
