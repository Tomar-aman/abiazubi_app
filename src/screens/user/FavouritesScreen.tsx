import React, { useMemo, useState } from 'react';
import { FlatList, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { FavouriteSnapshot } from '../../api/types';
import { CompanyCard } from '../../components/CompanyCard';
import { Icon } from '../../components/Icon';
import { JobCard } from '../../components/JobCard';
import { SegmentedControl } from '../../components/SegmentedControl';
import { EmptyState } from '../../components/States';
import { TealHeader } from '../../components/TealHeader';
import { useScreenText } from '../../api/screenTexts';
import { useT } from '../../i18n';
import type {
  RootStackParamList,
  UserTabParamList,
} from '../../navigation/types';
import { useAppData } from '../../store/AppDataContext';
import { colors, fonts, radii } from '../../theme/tokens';
import { formatCities } from '../../utils/format';
import { FadeInView, PressableScale } from '../../components/motion';

export function FavouritesScreen() {
  const { t } = useT();
  const st = useScreenText();
  const rootNav =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const tabNav = useNavigation<BottomTabNavigationProp<UserTabParamList>>();
  const { favourites, confirmRemoveFavourite } = useAppData();

  const [segment, setSegment] = useState<'job' | 'company'>('company');
  const [jobSortDesc, setJobSortDesc] = useState(true);
  const [companySortAsc, setCompanySortAsc] = useState(true);

  const items = useMemo(() => {
    const filtered = favourites.filter(f => f.type === segment);
    if (segment === 'job') {
      return [...filtered].sort((a, b) =>
        jobSortDesc ? b.savedAt - a.savedAt : a.savedAt - b.savedAt,
      );
    }
    return [...filtered].sort((a, b) =>
      companySortAsc
        ? a.title.localeCompare(b.title, 'de')
        : b.title.localeCompare(a.title, 'de'),
    );
  }, [favourites, segment, jobSortDesc, companySortAsc]);

  const renderHeader = () => (
    <View>
      <TealHeader paddingBottom={64}>
        <Text style={styles.headTitle}>{st('favoritesTitle')}</Text>
        <Text style={styles.headSub}>{st('favoritesSub')}</Text>
      </TealHeader>

      <SegmentedControl
        segments={[
          { key: 'company', label: t('tabCompanies'), icon: 'business' },
          { key: 'job', label: t('tabJobs'), icon: 'work' },
        ]}
        value={segment}
        onChange={setSegment}
      />

      <View style={styles.sortRow}>
        <PressableScale
          onPress={() =>
            segment === 'job'
              ? setJobSortDesc(prev => !prev)
              : setCompanySortAsc(prev => !prev)
          }
          style={styles.sortBtn}
        >
          <Text style={styles.sortText}>
            {segment === 'job'
              ? jobSortDesc
                ? t('recent')
                : 'A–Z'
              : companySortAsc
              ? 'A–Z'
              : 'Z–A'}
          </Text>
          <Icon name="chevron" size={18} color={colors.n700} />
        </PressableScale>
      </View>
    </View>
  );

  const renderItem = ({
    item,
    index,
  }: {
    item: FavouriteSnapshot;
    index: number;
  }) => {
    const citiesText = formatCities(item.cities);
    if (item.type === 'company') {
      return (
        <FadeInView index={index} style={styles.itemWrap}>
          <CompanyCard
            name={item.title}
            logoUrl={item.logoUrl}
            citiesText={citiesText}
            phone={item.phone}
            email={item.email}
            isFavourite
            onToggleFavourite={() =>
              confirmRemoveFavourite('company', item.id, item.title)
            }
            onPress={() =>
              rootNav.navigate('CompanyDetail', { companyId: item.id })
            }
          />
        </FadeInView>
      );
    }

    return (
      <FadeInView index={index} style={styles.itemWrap}>
        <JobCard
          title={item.title}
          jobTypeLabel={item.jobType}
          chipVariant="teal"
          companyName={item.subtitle}
          logoUrl={item.logoUrl}
          citiesText={citiesText}
          phone={item.phone}
          email={item.email}
          isFavourite
          onToggleFavourite={() =>
            confirmRemoveFavourite('job', item.id, item.title)
          }
          onPress={() => rootNav.navigate('JobDetail', { jobId: item.id })}
        />
      </FadeInView>
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <FlatList
        data={items}
        keyExtractor={item => `${item.type}:${item.id}`}
        ListHeaderComponent={renderHeader()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            {segment === 'company' ? (
              <EmptyState
                line1={t('favEmptyCompanyLine1')}
                line2={t('favEmptyCompanyLine2')}
                actionLabel={t('discoverCompanies')}
                onAction={() => tabNav.navigate('Companies')}
              />
            ) : (
              <EmptyState
                line1={t('favEmptyJobLine1')}
                line2={t('favEmptyJobLine2')}
                actionLabel={t('discoverJobs')}
                onAction={() => tabNav.navigate('Jobs')}
              />
            )}
          </View>
        }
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
  sortRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 12,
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
  emptyWrap: {
    paddingHorizontal: 16,
  },
});
