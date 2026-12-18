import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useT } from '../i18n';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { openEmail, openPhone } from '../utils/format';
import { FavHeart } from './Chip';
import { CompanyLogo } from './CompanyLogo';
import { Icon } from './Icon';
import { PressableScale } from './motion';

interface CompanyCardProps {
  name: string;
  logoUrl?: string | null;
  citiesText: string;
  phone?: string;
  email?: string;
  isFavourite: boolean;
  onToggleFavourite: () => void;
  onPress: () => void;
}

export function CompanyCard({
  name,
  logoUrl,
  citiesText,
  phone,
  email,
  isFavourite,
  onToggleFavourite,
  onPress,
}: CompanyCardProps) {
  const { t } = useT();
  const hasPhone = Boolean(phone?.trim());
  const hasEmail = Boolean(email?.trim());

  return (
    <PressableScale
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        shadows.card,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.head}>
        <CompanyLogo name={name} logoUrl={logoUrl} size={48} />
        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={2}>
            {name}
          </Text>
        </View>
        <FavHeart
          active={isFavourite}
          onPress={onToggleFavourite}
          accessibilityLabel={name}
        />
      </View>

      {citiesText ? (
        <View style={styles.meta}>
          <View style={styles.metaRow}>
            <Icon name="location" size={18} color={colors.n400} />
            <Text style={styles.metaTextLight} numberOfLines={1}>
              {citiesText}
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.foot}>
        <View style={styles.miniActions}>
          {hasPhone ? (
            <PressableScale
              onPress={() => openPhone(phone)}
              hitSlop={4}
              style={styles.miniBtn}
            >
              <Icon name="phone" size={16} color={colors.teal} />
              <Text style={styles.miniBtnText}>{t('call')}</Text>
            </PressableScale>
          ) : null}
          {hasEmail ? (
            <PressableScale
              onPress={() => openEmail(email, { companyName: name })}
              hitSlop={4}
              style={styles.miniBtn}
            >
              <Icon name="email" size={16} color={colors.teal} />
              <Text style={styles.miniBtnText}>{t('email')}</Text>
            </PressableScale>
          ) : null}
        </View>
        <View style={styles.link}>
          <Text style={styles.linkText}>{t('viewProfile')}</Text>
          <Icon name="arrow" size={18} color={colors.teal} />
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 12,
    marginBottom: 12,
  },
  pressed: {
    opacity: 0.94,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.n900,
  },
  meta: {
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaTextLight: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.n500,
  },
  foot: {
    borderTopWidth: 1,
    borderTopColor: colors.n100,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  miniActions: {
    flexDirection: 'row',
    gap: 8,
    flexShrink: 1,
  },
  miniBtn: {
    height: 34,
    paddingHorizontal: 10,
    borderRadius: radii.lg,
    backgroundColor: colors.tealTint,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  miniBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.teal,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  linkText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.teal,
  },
});
