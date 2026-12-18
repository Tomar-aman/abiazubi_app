import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useT } from '../i18n';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { Button } from './Button';
import { Icon, IconName } from './Icon';
import { FadeInView, PulseView } from './motion';

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <PulseView style={styles.list}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} style={[styles.card, shadows.card]}>
          <View style={styles.head}>
            <View style={styles.logoSkel} />
            <View style={styles.lines}>
              <View style={[styles.line, styles.w35h14]} />
              <View style={[styles.line, styles.w78h18]} />
            </View>
          </View>
          <View style={[styles.line, styles.w55h14]} />
          <View style={styles.footSkel}>
            <View style={[styles.line, styles.skelPill]} />
            <View style={[styles.line, styles.w84h16]} />
          </View>
        </View>
      ))}
    </PulseView>
  );
}

export function DetailSkeleton() {
  return (
    <PulseView style={styles.detailWrap}>
      <View style={[styles.detailCard, shadows.float]}>
        <View style={styles.head}>
          <View style={[styles.logoSkel, styles.logoSkelLg]} />
          <View style={styles.lines}>
            <View style={[styles.line, styles.w75h22]} />
            <View style={[styles.line, styles.w55h14]} />
          </View>
        </View>
      </View>
      <View style={[styles.card, shadows.card, styles.detailCardSpacer]}>
        <View style={[styles.line, styles.w60h16]} />
        <View style={[styles.line, styles.w80h14]} />
        <View style={[styles.line, styles.w70h14]} />
      </View>
    </PulseView>
  );
}

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useT();
  return (
    <FadeInView style={[styles.stateBox, shadows.card]}>
      <Text style={styles.errorText}>{message || t('somethingWrong')}</Text>
      <Button
        label={t('tryAgain')}
        variant="teal"
        onPress={onRetry}
        style={styles.retryBtn}
      />
    </FadeInView>
  );
}

interface EmptyStateProps {
  icon?: IconName;
  line1: string;
  line2?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = 'favB',
  line1,
  line2,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <FadeInView style={styles.tip}>
      <View style={styles.tipCircle}>
        <Icon name={icon} size={18} color={colors.violet} />
      </View>
      <Text style={styles.tipText}>
        {line1}
        {line2 ? `\n${line2}` : ''}
      </Text>
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          variant="outline"
          onPress={onAction}
          rightIcon={<Icon name="arrow" size={16} color={colors.teal} />}
          style={styles.tipBtn}
          textStyle={styles.tipBtnText}
        />
      ) : null}
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 16,
    gap: 12,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoSkel: {
    width: 48,
    height: 48,
    borderRadius: radii.xl,
    backgroundColor: colors.n100,
  },
  lines: {
    flex: 1,
    gap: 8,
  },
  line: {
    borderRadius: radii.sm,
    backgroundColor: colors.n100,
  },
  w35h14: { width: '35%', height: 14 },
  w78h18: { width: '78%', height: 18 },
  w55h14: { width: '55%', height: 14 },
  w84h16: { width: 84, height: 16 },
  w75h22: { width: '75%', height: 22 },
  w60h16: { width: '60%', height: 16 },
  w80h14: { width: '80%', height: 14 },
  w70h14: { width: '70%', height: 14 },
  skelPill: { width: 120, height: 30, borderRadius: 10 },
  logoSkelLg: { width: 72, height: 72 },
  detailCardSpacer: { marginTop: 22 },
  footSkel: {
    borderTopWidth: 1,
    borderTopColor: colors.n100,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailWrap: {
    paddingHorizontal: 16,
  },
  detailCard: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 18,
    marginTop: -48,
  },
  stateBox: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 20,
    alignItems: 'center',
    gap: 14,
  },
  errorText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.n700,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: 20,
  },
  tip: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.n300,
    borderRadius: radii.card,
    padding: 18,
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  tipCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.violetTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.n600,
    textAlign: 'center',
  },
  tipBtn: {
    height: 40,
    borderRadius: radii.md,
    paddingHorizontal: 16,
  },
  tipBtnText: {
    fontSize: 13,
  },
});
