import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import LinearGradient, {
  type LinearGradientProps,
} from 'react-native-linear-gradient';

type GradientViewProps = Pick<
  LinearGradientProps,
  'colors' | 'start' | 'end'
> & {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

/**
 * A View with a gradient background. Use it for boxes whose height comes
 * from their content: on iOS (new architecture) a LinearGradient that wraps
 * its children ignores its own padding when it is sized, so the content gets
 * cut off. Here a normal View is sized and the gradient only fills it.
 */
export function GradientView({
  colors,
  start,
  end,
  style,
  children,
}: GradientViewProps) {
  return (
    <View style={style}>
      <LinearGradient
        colors={colors}
        start={start}
        end={end}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}
