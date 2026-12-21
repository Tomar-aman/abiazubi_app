import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import type { ContactPage } from '../api/types';
import { useT } from '../i18n';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { Icon } from './Icon';
import { FadeInView, PressableScale } from './motion';

/** "Kontaktieren Sie uns gerne:" box: phone (tap = call), timing, e-mail (tap = mail). Hidden when empty. */
export function ContactInfoBox({ page }: { page: ContactPage }) {
  const { t } = useT();
  if (!page.phone && !page.email && !page.boxTitle) {
    return null;
  }
  const tel = `tel:${page.phone.replace(/[^0-9+]/g, '')}`;
  return (
    <FadeInView style={[styles.card, shadows.float]}>
      <View style={styles.icon}>
        <Icon name="phone" size={22} color={colors.orange} />
      </View>
      {page.boxTitle ? <Text style={styles.title}>{page.boxTitle}</Text> : null}
      {page.phone ? (
        <PressableScale
          onPress={() => Linking.openURL(tel).catch(() => undefined)}
          accessibilityRole="link"
          hitSlop={8}
        >
          <Text style={styles.phone}>{page.phone}</Text>
        </PressableScale>
      ) : null}
      {page.timing ? <Text style={styles.timing}>{page.timing}</Text> : null}
      {page.email ? (
        <>
          <View style={styles.divider} />
          <PressableScale
            onPress={() =>
              Linking.openURL(
                `mailto:${page.email}?subject=${encodeURIComponent(
                  t('contactEmailSubject'),
                )}`,
              ).catch(() => undefined)
            }
            accessibilityRole="link"
            hitSlop={8}
          >
            <Text style={styles.email}>{page.email}</Text>
          </PressableScale>
        </>
      ) : null}
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radii.xxl,
    backgroundColor: colors.orangeTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.n900,
    textAlign: 'center',
  },
  phone: {
    fontFamily: fonts.extraBold,
    fontSize: 22,
    color: colors.teal,
    marginTop: 8,
    textAlign: 'center',
  },
  timing: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.n500,
    marginTop: 2,
    textAlign: 'center',
  },
  divider: {
    alignSelf: 'stretch',
    height: 1,
    backgroundColor: colors.n100,
    marginVertical: 16,
  },
  email: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.n900,
    textAlign: 'center',
  },
});
