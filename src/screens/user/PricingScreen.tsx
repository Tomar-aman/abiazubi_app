import React from 'react';
import {
  Linking,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { usePricing } from '../../api/public';
import type { PricingPlan } from '../../api/types';
import { PageHero } from '../../components/PageHero';
import { PlanCard } from '../../components/PlanCard';
import {
  DetailSkeleton,
  EmptyState,
  ErrorState,
} from '../../components/States';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { colors } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Pricing'>;

export function PricingScreen({ navigation }: Props) {
  const { t } = useT();
  const q = usePricing();

  // a plan button opens its link, or the contact form when no link is set
  const choose = (plan: PricingPlan) => {
    if (plan.buttonUrl) {
      Linking.openURL(plan.buttonUrl).catch(() => undefined);
    } else {
      navigation.navigate('Contact');
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={styles.root}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={q.isRefetching}
            onRefresh={() => {
              q.refetch();
            }}
            tintColor={colors.white}
            colors={[colors.teal]}
          />
        }
      >
        <PageHero
          title={q.data?.heading || t('pricing')}
          descriptionHtml={q.data?.description}
          onBack={() => navigation.goBack()}
        />
        <View style={styles.body}>
          {q.isLoading ? (
            <DetailSkeleton />
          ) : q.isError ? (
            <ErrorState onRetry={() => q.refetch()} />
          ) : q.data?.plans.length ? (
            q.data.plans.map(plan => (
              <PlanCard
                key={plan._id}
                plan={plan}
                onPress={() => choose(plan)}
              />
            ))
          ) : (
            <EmptyState icon="money" line1={t('pricingEmpty')} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingBottom: 32,
  },
  body: {
    marginTop: -44,
    paddingHorizontal: 16,
    gap: 14,
  },
});
