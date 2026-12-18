import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCities, useJobsInfinite, useJobTypes } from '../../api/public';
import type { Job } from '../../api/types';
import { CityPickerModal } from '../../components/CityPickerModal';
import { Icon } from '../../components/Icon';
import { JobCard } from '../../components/JobCard';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/States';
import { TealHeader } from '../../components/TealHeader';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { useAppData } from '../../store/AppDataContext';
import { colors, fonts, radii, shadows } from '../../theme/tokens';
import { formatCities } from '../../utils/format';
import { FadeInView, PressableScale } from '../../components/motion';

export function JobsScreen() {
  const { t } = useT();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { selectedCity, setSelectedCity, isFavourite, toggleJobFavourite } =
    useAppData();
  const { data: citiesData } = useCities();
  const { data: jobTypesData } = useJobTypes();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [jobTypeId, setJobTypeId] = useState('');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [cityPickerOpen, setCityPickerOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useJobsInfinite({
    cityId: selectedCity?._id ?? '',
    jobTypeId,
    search: debouncedSearch,
    sortDir,
  });

  const jobs = useMemo(
    () => query.data?.pages.flatMap(p => p.items) ?? [],
    [query.data],
  );
  const total = query.data?.pages[0]?.total ?? 0;
  const jobTypes = jobTypesData?.items ?? [];

  const renderHeader = () => (
    <View>
      <TealHeader paddingBottom={64}>
        <Text style={styles.headTitle}>{t('jobsHeadTitle')}</Text>
        <Text style={styles.headSub}>{t('jobsHeadSub')}</Text>
      </TealHeader>

      <View style={[styles.searchCard, shadows.float]}>
        <View style={styles.inputBox}>
          <Icon name="search" size={20} color={colors.teal} />
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder={t('jobsSearchPlaceholder')}
            placeholderTextColor={colors.n400}
            returnKeyType="search"
            style={styles.inputText}
          />
          {searchInput ? (
            <PressableScale onPress={() => setSearchInput('')} hitSlop={8}>
              <Icon name="close" size={18} color={colors.n400} />
            </PressableScale>
          ) : null}
        </View>

        <PressableScale
          onPress={() => setCityPickerOpen(true)}
          accessibilityRole="button"
          style={styles.inputBox}
        >
          <Icon name="location" size={20} color={colors.teal} />
          <Text
            style={[styles.cityText, selectedCity && styles.cityTextActive]}
            numberOfLines={1}
          >
            {selectedCity ? selectedCity.name : t('selectCity')}
          </Text>
          <Icon name="chevron" size={20} color={colors.n500} />
        </PressableScale>
      </View>

      <View style={styles.content}>
        {jobTypes.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            <PressableScale
              onPress={() => setJobTypeId('')}
              style={[styles.typeChip, !jobTypeId && styles.typeChipOn]}
            >
              <Text
                style={[
                  styles.typeChipText,
                  !jobTypeId && styles.typeChipTextOn,
                ]}
              >
                {t('all')}
              </Text>
            </PressableScale>
            {jobTypes.map(jt => {
              const active = jobTypeId === jt._id;
              return (
                <PressableScale
                  key={jt._id}
                  onPress={() => setJobTypeId(active ? '' : jt._id)}
                  style={[styles.typeChip, active && styles.typeChipOn]}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      active && styles.typeChipTextOn,
                    ]}
                  >
                    {jt.name}
                  </Text>
                </PressableScale>
              );
            })}
          </ScrollView>
        ) : null}

        <View style={styles.resultBar}>
          <Text style={styles.countText}>
            {query.isLoading
              ? ''
              : total === 1
              ? t('jobsCountSingular', { count: total })
              : t('jobsCountPlural', { count: total })}
          </Text>
          <PressableScale
            onPress={() =>
              setSortDir(prev => (prev === 'desc' ? 'asc' : 'desc'))
            }
            style={styles.sortBtn}
          >
            <Text style={styles.sortText}>
              {sortDir === 'desc' ? t('newest') : 'A–Z'}
            </Text>
            <Icon name="chevron" size={18} color={colors.n700} />
          </PressableScale>
        </View>
      </View>
    </View>
  );

  const renderItem = ({ item, index }: { item: Job; index: number }) => (
    <FadeInView index={index} style={styles.itemWrap}>
      <JobCard
        title={item.title}
        jobTypeLabel={item.jobTypes?.[0]?.name}
        chipVariant="teal"
        companyName={item.company?.name}
        logoUrl={item.company?.logo?.url}
        citiesText={formatCities(item.company?.cities)}
        phone={item.phone || item.company?.phone}
        email={item.applicationEmail || item.company?.email}
        isFavourite={isFavourite('job', item._id)}
        onToggleFavourite={() => toggleJobFavourite(item)}
        onPress={() => navigation.navigate('JobDetail', { jobId: item._id })}
      />
    </FadeInView>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <FlatList
        data={query.isError ? [] : jobs}
        keyExtractor={item => item._id}
        ListHeaderComponent={renderHeader()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage) {
            query.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isFetchingNextPage}
            onRefresh={() => {
              query.refetch();
            }}
            tintColor={colors.teal}
            colors={[colors.teal]}
          />
        }
        ListEmptyComponent={
          <View style={styles.stateWrap}>
            {query.isLoading ? (
              <ListSkeleton count={3} />
            ) : query.isError ? (
              <ErrorState onRetry={() => query.refetch()} />
            ) : (
              <EmptyState
                icon="work"
                line1={t('noJobsFound')}
                actionLabel={
                  debouncedSearch || jobTypeId || selectedCity
                    ? t('resetFilters')
                    : undefined
                }
                onAction={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                  setJobTypeId('');
                  setSelectedCity(null);
                }}
              />
            )}
          </View>
        }
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <ActivityIndicator
              size="small"
              color={colors.teal}
              style={styles.footerLoader}
            />
          ) : undefined
        }
      />

      <CityPickerModal
        visible={cityPickerOpen}
        cities={citiesData?.items ?? []}
        selectedCityId={selectedCity?._id ?? null}
        allowAll
        onSelect={city => setSelectedCity(city)}
        onClose={() => setCityPickerOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  listContent: {
    paddingBottom: 24,
  },
  headTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.3,
    color: colors.white,
    textAlign: 'center',
  },
  headSub: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.whiteSoft,
    textAlign: 'center',
    marginTop: 8,
  },
  searchCard: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 14,
    gap: 10,
    marginTop: -44,
    marginHorizontal: 16,
  },
  inputBox: {
    height: 52,
    borderRadius: radii.xl,
    backgroundColor: colors.n50,
    borderWidth: 1,
    borderColor: colors.n200,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.n900,
    paddingVertical: 0,
  },
  cityText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.n400,
  },
  cityTextActive: {
    color: colors.n900,
    fontFamily: fonts.medium,
  },
  content: {
    paddingTop: 14,
    paddingHorizontal: 16,
  },
  chipsRow: {
    gap: 8,
    paddingBottom: 6,
  },
  typeChip: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.n200,
    borderRadius: radii.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  typeChipOn: {
    backgroundColor: colors.teal,
    borderColor: colors.teal,
  },
  typeChipText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.n700,
  },
  typeChipTextOn: {
    color: colors.white,
  },
  resultBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
  },
  countText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.teal,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.n200,
    borderRadius: radii.md,
    paddingVertical: 6,
    paddingRight: 8,
    paddingLeft: 12,
  },
  sortText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.n700,
  },
  itemWrap: {
    paddingHorizontal: 16,
  },
  stateWrap: {
    paddingHorizontal: 16,
  },
  footerLoader: {
    paddingVertical: 16,
  },
});
