import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useT } from '../i18n';
import { colors, fonts, radii } from '../theme/tokens';
import { Icon } from './Icon';
import { RichTextView } from './RichTextView';
import { TealHeader } from './TealHeader';
import { PressableScale } from './motion';

const DESC_TEXT = { color: colors.whiteSoft, fontSize: 13.5, lineHeight: 21 };

/** Teal header of the content pages (Kontakt, Preise, legal): back button, centred title, optional HTML description. */
export function PageHero({
  title,
  descriptionHtml,
  onBack,
  paddingBottom = 64,
}: {
  title: string;
  descriptionHtml?: string;
  onBack: () => void;
  paddingBottom?: number;
}) {
  const { t } = useT();
  return (
    <TealHeader paddingBottom={paddingBottom}>
      <PressableScale
        onPress={onBack}
        accessibilityRole="button"
        style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
      >
        <Icon name="back" size={18} color={colors.white} />
        <Text style={styles.backText}>{t('back')}</Text>
      </PressableScale>
      <Text style={styles.heading}>{title}</Text>
      {descriptionHtml ? (
        <View style={styles.desc}>
          <RichTextView
            html={descriptionHtml}
            inset={48}
            textStyle={DESC_TEXT}
            linkColor={colors.white}
          />
        </View>
      ) : null}
    </TealHeader>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.glassSubtle,
    paddingVertical: 7,
    paddingRight: 14,
    paddingLeft: 10,
    borderRadius: radii.md,
    minHeight: 36,
  },
  pressed: {
    opacity: 0.8,
  },
  backText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.white,
  },
  heading: {
    fontFamily: fonts.extraBold,
    fontSize: 28,
    letterSpacing: -0.3,
    color: colors.white,
    textAlign: 'center',
    marginTop: 18,
  },
  desc: {
    marginTop: 6,
    alignItems: 'center',
  },
});
