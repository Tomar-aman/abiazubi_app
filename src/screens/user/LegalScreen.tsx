import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useLegalPage } from '../../api/public';
import { PageHero } from '../../components/PageHero';
import { RichTextView } from '../../components/RichTextView';
import {
  DetailSkeleton,
  EmptyState,
  ErrorState,
} from '../../components/States';
import { FadeInView } from '../../components/motion';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { colors, fonts, radii, shadows } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Legal'>;

/** "Datenschutz & AGB" and "Impressum": title + HTML content from the admin panel. */
export function LegalScreen({ navigation, route }: Props) {
  const { t, lang } = useT();
  const { slug } = route.params;
  const q = useLegalPage(slug);
  const fallbackTitle = slug === 'privacy' ? t('privacyTerms') : t('imprint');
  const updated = q.data?.updatedAt
    ? new Date(q.data.updatedAt).toLocaleDateString(
        lang === 'de' ? 'de-DE' : 'en-GB',
        { day: '2-digit', month: 'long', year: 'numeric' },
      )
    : '';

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
          title={q.data?.title || fallbackTitle}
          onBack={() => navigation.goBack()}
        />
        <View style={styles.body}>
          {q.isLoading ? (
            <DetailSkeleton />
          ) : q.isError ? (
            <ErrorState onRetry={() => q.refetch()} />
          ) : q.data?.content ? (
            <FadeInView style={[styles.card, shadows.card]}>
              <RichTextView html={q.data.content} inset={72} />
              {updated ? (
                <Text style={styles.updated}>
                  {t('legalUpdated', { date: updated })}
                </Text>
              ) : null}
            </FadeInView>
          ) : (
            <EmptyState icon="document" line1={t('legalEmpty')} />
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
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 20,
  },
  updated: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    color: colors.n500,
    marginTop: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.n100,
  },
});
