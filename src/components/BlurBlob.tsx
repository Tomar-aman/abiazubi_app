import React, { useId, useMemo } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

interface BlurBlobProps {
  /** Diameter of the circle before blurring (CSS width/height). */
  size: number;
  /** rgba() colour, as in the design. */
  color: string;
  /** CSS `filter: blur(Npx)` value. */
  blur?: number;
  /** Absolute position of the unblurred circle (top/right/bottom/left). */
  style?: StyleProp<ViewStyle>;
}

function parseRgba(color: string) {
  const m = color.match(/rgba?\(([^)]+)\)/);
  if (!m) {
    return { rgb: color, alpha: 1 };
  }
  const [r, g, b, a = '1'] = m[1].split(',').map(s => s.trim());
  return { rgb: `rgb(${r},${g},${b})`, alpha: parseFloat(a) };
}

// Abramowitz–Stegun approximation of erf.
function erf(x: number) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) *
      t +
      0.254829592) *
      t *
      Math.exp(-ax * ax);
  return sign * y;
}

/**
 * A circle softened like CSS `filter: blur()`. React Native has no blur
 * filter, so the Gaussian falloff is drawn as an SVG radial gradient.
 */
export function BlurBlob({ size, color, blur = 55, style }: BlurBlobProps) {
  const id = useId().replace(/:/g, '');
  const R = size / 2;
  const sigma = blur;
  const extent = R + 2.5 * sigma;
  const pad = extent - R;
  const { rgb, alpha } = parseRgba(color);

  const stops = useMemo(() => {
    // Peak brightness of a blurred disc, then an erf edge profile.
    const peak = 1 - Math.exp(-(R * R) / (2 * sigma * sigma));
    return Array.from({ length: 11 }, (_, i) => {
      const r = (extent * i) / 10;
      const edge = 0.5 * (1 - erf((r - R) / (sigma * Math.SQRT2)));
      return { offset: i / 10, opacity: alpha * Math.min(peak, edge) };
    });
  }, [R, sigma, extent, alpha]);

  return (
    <View
      pointerEvents="none"
      style={[styles.box, { width: size, height: size }, style]}
    >
      <Svg
        width={extent * 2}
        height={extent * 2}
        style={{ position: 'absolute', left: -pad, top: -pad }}
      >
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            {stops.map(s => (
              <Stop
                key={s.offset}
                offset={s.offset}
                stopColor={rgb}
                stopOpacity={s.opacity}
              />
            ))}
          </RadialGradient>
        </Defs>
        <Circle cx={extent} cy={extent} r={extent} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    overflow: 'visible',
  },
});
