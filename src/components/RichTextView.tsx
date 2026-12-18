import React from 'react';
import { Linking, useWindowDimensions } from 'react-native';
import RenderHtml from 'react-native-render-html';
import { colors, fonts } from '../theme/tokens';

const SYSTEM_FONTS = [
  fonts.regular,
  fonts.medium,
  fonts.semiBold,
  fonts.bold,
  fonts.extraBold,
];

const BASE_STYLE = {
  fontFamily: fonts.regular,
  fontSize: 14,
  lineHeight: 24,
  color: colors.n700,
} as const;

const TAGS_STYLES = {
  p: { marginTop: 0, marginBottom: 10 },
  h3: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.n800,
    marginTop: 14,
    marginBottom: 6,
  },
  h4: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.n800,
    marginTop: 14,
    marginBottom: 6,
  },
  strong: { fontFamily: fonts.bold, color: colors.n800 },
  b: { fontFamily: fonts.bold, color: colors.n800 },
  em: { fontStyle: 'italic' as const },
  i: { fontStyle: 'italic' as const },
  u: { textDecorationLine: 'underline' as const },
  ul: { paddingLeft: 18, marginTop: 0, marginBottom: 10 },
  ol: { paddingLeft: 18, marginTop: 0, marginBottom: 10 },
  li: { marginBottom: 4 },
  a: { color: colors.teal, textDecorationLine: 'underline' as const },
};

interface RichTextViewProps {
  html: string;
  /** Overrides for the base text style (e.g. white text on a teal header, small print). */
  textStyle?: { fontSize?: number; lineHeight?: number; color?: string };
  /** Overrides for link colour. */
  linkColor?: string;
  /** Horizontal space the text does not get (default 32). */
  inset?: number;
}

export function RichTextView({
  html,
  textStyle,
  linkColor,
  inset = 32,
}: RichTextViewProps) {
  const { width } = useWindowDimensions();

  if (!html?.trim()) {
    return null;
  }

  return (
    <RenderHtml
      contentWidth={Math.max(200, width - inset)}
      source={{ html }}
      systemFonts={SYSTEM_FONTS}
      baseStyle={textStyle ? { ...BASE_STYLE, ...textStyle } : BASE_STYLE}
      tagsStyles={
        linkColor
          ? { ...TAGS_STYLES, a: { ...TAGS_STYLES.a, color: linkColor } }
          : TAGS_STYLES
      }
      renderersProps={{
        a: {
          onPress: (_, href) => {
            if (href) {
              Linking.openURL(href).catch(() => undefined);
            }
          },
        },
      }}
    />
  );
}
