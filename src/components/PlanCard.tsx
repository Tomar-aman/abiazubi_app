import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { PricingPlan } from '../api/types';
import { useT } from '../i18n';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { Button } from './Button';
import { Icon } from './Icon';
import { FadeInView } from './motion';

export const formatPrice = (n: number) =>
  Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',');

/** One tariff: name, short text, price "39 € / Monat", button, feature list with check marks. */
export function PlanCard({
  plan,
  onPress,
}: {
  plan: PricingPlan;
  onPress: () => void;
}) {
  const { t } = useT();
  return (
    <FadeInView
      style={[
        styles.card,
        plan.highlighted ? [styles.cardHighlight, shadows.float] : shadows.card,
      ]}
    >
      <View style={styles.nameRow}>
        <Text style={styles.name}>{plan.name}</Text>
        {plan.highlighted ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{t('pricingRecommended')}</Text>
          </View>
        ) : null}
      </View>
      {plan.description ? (
        <Text style={styles.desc}>{plan.description}</Text>
      ) : null}

      <View style={styles.priceRow}>
        <Text style={styles.price}>{formatPrice(plan.price)}</Text>
        <Text style={styles.currency}>€</Text>
        <Text style={styles.period}>
          {' / '}
          {plan.period || t('pricingPerMonth')}
        </Text>
      </View>

      {plan.buttonText ? (
        <Button
          label={plan.buttonText}
          variant={plan.highlighted ? 'primary' : 'outline'}
          onPress={onPress}
          style={styles.btn}
        />
      ) : null}

      {plan.features.length ? (
        <View style={styles.features}>
          {plan.features.map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <View style={[styles.check, shadows.glowGreen]}>
                {/* dark copy 1px lower = a small shadow under the white tick */}
                <View style={styles.tickShadow}>
                  <Icon name="check" size={14} color={colors.checkGreenDark} />
                </View>
                <Icon name="check" size={14} color={colors.white} />
              </View>
              <Text style={styles.featureText}>{f}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.n100,
  },
  cardHighlight: {
    borderColor: colors.teal,
    borderWidth: 1.5,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    flex: 1,
    fontFamily: fonts.extraBold,
    fontSize: 20,
    color: colors.teal,
  },
  badge: {
    backgroundColor: colors.orangeTint,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colors.orange,
  },
  desc: {
    fontFamily: fonts.regular,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.n600,
    marginTop: 6,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 14,
  },
  price: {
    fontFamily: fonts.extraBold,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1,
    color: colors.n800,
  },
  currency: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.n800,
    marginLeft: 3,
    marginTop: 6,
  },
  period: {
    fontFamily: fonts.regular,
    fontSize: 12.5,
    color: colors.n600,
    marginTop: 10,
  },
  btn: {
    marginTop: 16,
  },
  features: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.n100,
    gap: 10,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.checkGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -1,
  },
  tickShadow: {
    position: 'absolute',
    top: 5,
    left: 4,
  },
  featureText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.n800,
  },
});
