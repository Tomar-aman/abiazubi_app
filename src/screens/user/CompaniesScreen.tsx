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
import { useCities, useCompaniesInfinite } from '../../api/public';
import type { Company } from '../../api/types';
import { CityPickerModal } from '../../components/CityPickerModal';
import { CompanyCard } from '../../components/CompanyCard';
import { Icon } from '../../components/Icon';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/States';
import { TealHeader } from '../../components/TealHeader';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { useAppData } from '../../store/AppDataContext';
import { colors, fonts, radii, shadows } from '../../theme/tokens';
import { formatCities } from '../../utils/format';
import { FadeInView, PressableScale } from '../../components/motion';

const LETTERS = [
  '',
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
  'R',
  'S',
  'T',
  'U',
  'V',
  'W',
  'X',
  'Y',
  'Z',
];

export function CompaniesScreen() {
  const { t } = useT();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { selectedCity, setSelectedCity, isFavourite, toggleCompanyFavourite } =
    useAppData();
  const { data: citiesData } = useCities();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [letter, setLetter] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [cityPickerOpen, setCityPickerOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useCompaniesInfinite({
    cityId: selectedCity?._id ?? '',
    search: debouncedSearch,
    letter,
    sortDir,
  });

  const companies = useMemo(
    () => query.data?.pages.flatMap(p => p.items) ?? [],
    [query.data],
  );
  const total = query.data?.pages[0]?.total ?? 0;

  const renderHeader = () => (
    <View>
      <TealHeader paddingBottom={64}>
        <Text style={styles.headTitle}>{t('companiesHeadTitle')}</Text>
        <Text style={styles.headSub}>{t('companiesHeadSub')}</Text>
      </TealHeader>

      <View style={[styles.searchCard, shadows.float]}>
        <View style={styles.inputBox}>
          <Icon name="search" size={20} color={colors.teal} />
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder={t('companiesSearchPlaceholder')}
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
            {selectedCity ? selectedCity.name : t('allCities')}
          </Text>
          <Icon name="chevron" size={20} color={colors.n500} />
        </PressableScale>
      </View>

      <View style={styles.filterSection}>
        <Text style={styles.overline}>{t('filterByLetter')}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.lettersRow}
        >
          {LETTERS.map(l => {
            const active = letter === l;
            return (
              <PressableScale
                key={l || 'ALL'}
                onPress={() => setLetter(l)}
                style={[
                  styles.key,
                  active && styles.keyOn,
                  active && shadows.glowTeal,
                ]}
              >
                <Text style={[styles.keyText, active && styles.keyTextOn]}>
                  {l || t('all')}
                </Text>
              </PressableScale>
            );
          })}
        </ScrollView>

        <View style={styles.resultBar}>
          <Text style={styles.countText}>
            {query.isLoading
              ? ''
              : total === 1
              ? t('companiesCountSingular', { count: total })
              : t('companiesCountPlural', { count: total })}
          </Text>
          <PressableScale
            onPress={() =>
              setSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'))
            }
            style={styles.sortBtn}
          >
            <Text style={styles.sortText}>
              {sortDir === 'asc' ? 'A–Z' : 'Z–A'}
            </Text>
            <Icon name="chevron" size={18} color={colors.n700} />
          </PressableScale>
        </View>
      </View>
    </View>
  );

  const renderItem = ({ item, index }: { item: Company; index: number }) => (
    <FadeInView index={index} style={styles.itemWrap}>
      <CompanyCard
        name={item.name}
        logoUrl={item.logo?.url}
        citiesText={formatCities(item.cities)}
        phone={item.phone || item.mobile}
        email={item.email}
        isFavourite={isFavourite('company', item._id)}
        onToggleFavourite={() => toggleCompanyFavourite(item)}
        onPress={() =>
          navigation.navigate('CompanyDetail', { companyId: item._id })
        }
      />
    </FadeInView>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <FlatList
        data={query.isError ? [] : companies}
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
                icon="business"
                line1={t('noCompaniesFound')}
                actionLabel={
                  debouncedSearch || letter || selectedCity
                    ? t('resetFilters')
                    : undefined
                }
                onAction={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                  setLetter('');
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
  filterSection: {
    paddingTop: 18,
    paddingHorizontal: 16,
  },
  overline: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.n500,
    textTransform: 'uppercase',
  },
  lettersRow: {
    gap: 8,
    marginTop: 10,
    paddingRight: 16,
  },
  key: {
    minWidth: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.n100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  keyOn: {
    backgroundColor: colors.teal,
    paddingHorizontal: 12,
  },
  keyText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.n700,
  },
  keyTextOn: {
    color: colors.white,
  },
  resultBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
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
