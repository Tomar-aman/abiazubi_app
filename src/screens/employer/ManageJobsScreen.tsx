import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ApiError } from '../../api/client';
import {
  deleteEmployerJob,
  useEmployerJobsInfinite,
  useMyCompany,
} from '../../api/employer';
import { useJobTypes } from '../../api/public';
import type { EmployerJob } from '../../api/types';
import { Chip, StatusBadge } from '../../components/Chip';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Icon } from '../../components/Icon';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/States';
import { TealHeader } from '../../components/TealHeader';
import { useToast } from '../../components/Toast';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { colors, fonts, radii, shadows } from '../../theme/tokens';
import { formatCities } from '../../utils/format';
import {
  AnimatedModal,
  FadeInView,
  PressableScale,
} from '../../components/motion';

export function ManageJobsScreen() {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { showToast } = useToast();

  const companyQuery = useMyCompany();
  const jobTypesQuery = useJobTypes();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [jobTypeId, setJobTypeId] = useState('');
  const [typeModalOpen, setTypeModalOpen] = useState(false);

  const [jobToDelete, setJobToDelete] = useState<EmployerJob | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const jobsQuery = useEmployerJobsInfinite({
    search: debouncedSearch,
    jobTypeId,
  });

  const jobs = useMemo(
    () => jobsQuery.data?.pages.flatMap(p => p.items) ?? [],
    [jobsQuery.data],
  );
  const jobTypes = jobTypesQuery.data?.items ?? [];
  const selectedTypeName =
    jobTypes.find(jt => jt._id === jobTypeId)?.name || t('all');
  const companyCities = formatCities(companyQuery.data?.cities);

  const handleConfirmDelete = async () => {
    if (!jobToDelete) {
      return;
    }
    setDeleting(true);
    try {
      await deleteEmployerJob(jobToDelete._id);
      setJobToDelete(null);
      await jobsQuery.refetch();
      showToast(t('jobDeleted'));
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, 'error');
      } else {
        showToast(t('somethingWrong'), 'error');
      }
    } finally {
      setDeleting(false);
    }
  };

  const renderHeader = () => (
    <View>
      <TealHeader paddingBottom={64}>
        {navigation.canGoBack() ? (
          <PressableScale
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          >
            <Icon name="back" size={18} color={colors.white} />
            <Text style={styles.backText}>{t('back')}</Text>
          </PressableScale>
        ) : null}
        <Text style={styles.headTitle}>{t('manageJobs')}</Text>
        <Text style={styles.headSub}>{t('manageJobsSub')}</Text>
      </TealHeader>

      <View style={[styles.searchCard, shadows.float]}>
        <View style={styles.searchInputBox}>
          <Icon name="search" size={20} color={colors.teal} />
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder={t('searchJobsPlaceholder')}
            placeholderTextColor={colors.n400}
            returnKeyType="search"
            style={styles.searchText}
          />
        </View>

        <PressableScale
          onPress={() => setTypeModalOpen(true)}
          accessibilityRole="button"
          style={styles.filterBtn}
        >
          <Icon name="tune" size={20} color={colors.teal} />
          <Text style={styles.filterText} numberOfLines={1}>
            {selectedTypeName}
          </Text>
          <Icon name="chevron" size={20} color={colors.n500} />
        </PressableScale>
      </View>

      <View style={styles.spacer} />
    </View>
  );

  const renderItem = ({
    item,
    index,
  }: {
    item: EmployerJob;
    index: number;
  }) => (
    <FadeInView index={index} style={styles.itemWrap}>
      <View style={[styles.mcard, shadows.card]}>
        <View style={styles.mcardTop}>
          <View style={styles.mcardMain}>
            {item.jobTypes && item.jobTypes.length > 0 ? (
              <View style={styles.chipsRow}>
                {item.jobTypes.map(jt => (
                  <Chip key={jt._id} label={jt.name} variant="teal" />
                ))}
              </View>
            ) : null}

            <Text style={styles.jobTitle}>{item.title}</Text>

            <View style={styles.subRow}>
              <Icon name="business" size={16} color={colors.n500} />
              <Text style={styles.subText} numberOfLines={1}>
                {item.company?.name || companyQuery.data?.name || ''}
              </Text>
            </View>

            {companyCities ? (
              <View style={styles.subRow}>
                <Icon name="location" size={16} color={colors.n500} />
                <Text style={styles.subText} numberOfLines={1}>
                  {companyCities}
                </Text>
              </View>
            ) : null}
          </View>

          <StatusBadge
            active={item.status === 'active'}
            label={
              item.status === 'active' ? t('activeBadge') : t('inactiveBadge')
            }
          />
        </View>

        <View style={styles.acts}>
          <PressableScale
            onPress={() => navigation.navigate('EditJob', { jobId: item._id })}
            style={({ pressed }) => [
              styles.actBtn,
              styles.actEdit,
              pressed && { opacity: 0.78 },
            ]}
          >
            <Icon name="edit" size={16} color={colors.teal} />
            <Text style={styles.actEditText}>{t('edit')}</Text>
          </PressableScale>

          <PressableScale
            onPress={() => setJobToDelete(item)}
            style={({ pressed }) => [
              styles.actBtn,
              styles.actDel,
              pressed && { opacity: 0.78 },
            ]}
          >
            <Icon name="delete" size={16} color={colors.danger} />
            <Text style={styles.actDelText}>{t('delete')}</Text>
          </PressableScale>
        </View>
      </View>
    </FadeInView>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <FlatList
        data={jobsQuery.isError ? [] : jobs}
        keyExtractor={item => item._id}
        ListHeaderComponent={renderHeader()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onEndReached={() => {
          if (jobsQuery.hasNextPage && !jobsQuery.isFetchingNextPage) {
            jobsQuery.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={jobsQuery.isRefetching && !jobsQuery.isFetchingNextPage}
            onRefresh={() => {
              jobsQuery.refetch();
            }}
            tintColor={colors.teal}
            colors={[colors.teal]}
          />
        }
        ListEmptyComponent={
          <View style={styles.stateWrap}>
            {jobsQuery.isLoading ? (
              <ListSkeleton count={3} />
            ) : jobsQuery.isError ? (
              <ErrorState onRetry={() => jobsQuery.refetch()} />
            ) : (
              <EmptyState
                icon="work"
                line1={t('noEmployerJobs')}
                actionLabel={t('createFirstJob')}
                onAction={() =>
                  navigation.navigate('EditJob', { jobId: 'new' })
                }
              />
            )}
          </View>
        }
        ListFooterComponent={
          jobsQuery.isFetchingNextPage ? (
            <ActivityIndicator
              size="small"
              color={colors.teal}
              style={styles.footerLoader}
            />
          ) : undefined
        }
      />

      <PressableScale
        onPress={() => navigation.navigate('EditJob', { jobId: 'new' })}
        accessibilityRole="button"
        accessibilityLabel={t('createJobTitle')}
        style={({ pressed }) => [
          styles.fabWrap,
          shadows.glowOrange,
          { bottom: 20 + Math.min(insets.bottom, 12) },
          pressed && { opacity: 0.88 },
        ]}
      >
        <LinearGradient
          colors={[colors.orange, colors.orangeDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabGrad}
        >
          <Icon name="add" size={26} color={colors.white} />
        </LinearGradient>
      </PressableScale>

      <AnimatedModal
        visible={typeModalOpen}
        variant="sheet"
        overlayStyle={styles.modalOverlay}
        onRequestClose={() => setTypeModalOpen(false)}
      >
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>{t('jobTypeLabel')}</Text>
          <PressableScale
            onPress={() => {
              setJobTypeId('');
              setTypeModalOpen(false);
            }}
            style={[styles.typeRow, !jobTypeId && styles.typeRowActive]}
          >
            <Text
              style={[
                styles.typeRowText,
                !jobTypeId && styles.typeRowTextActive,
              ]}
            >
              {t('all')}
            </Text>
            {!jobTypeId ? (
              <Icon name="check" size={20} color={colors.teal} />
            ) : null}
          </PressableScale>
          {jobTypes.map(jt => {
            const active = jobTypeId === jt._id;
            return (
              <PressableScale
                key={jt._id}
                onPress={() => {
                  setJobTypeId(jt._id);
                  setTypeModalOpen(false);
                }}
                style={[styles.typeRow, active && styles.typeRowActive]}
              >
                <Text
                  style={[
                    styles.typeRowText,
                    active && styles.typeRowTextActive,
                  ]}
                >
                  {jt.name}
                </Text>
                {active ? (
                  <Icon name="check" size={20} color={colors.teal} />
                ) : null}
              </PressableScale>
            );
          })}
        </View>
      </AnimatedModal>

      <ConfirmDialog
        visible={Boolean(jobToDelete)}
        icon="delete"
        title={t('deleteJobTitle')}
        body={t('deleteJobBody', { title: jobToDelete?.title || '' })}
        cancelLabel={t('cancel')}
        confirmLabel={t('delete')}
        destructive
        loading={deleting}
        onCancel={() => setJobToDelete(null)}
        onConfirm={handleConfirmDelete}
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
    paddingBottom: 96,
  },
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
    marginBottom: 12,
  },
  pressed: {
    opacity: 0.8,
  },
  backText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.white,
  },
  headTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 25,
    lineHeight: 30,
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
    flexDirection: 'row',
    gap: 10,
    marginTop: -44,
    marginHorizontal: 16,
  },
  searchInputBox: {
    flex: 1,
    minWidth: 0,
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
  searchText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.n900,
    paddingVertical: 0,
  },
  filterBtn: {
    width: 118,
    height: 52,
    borderRadius: radii.xl,
    backgroundColor: colors.n50,
    borderWidth: 1,
    borderColor: colors.n200,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  filterText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.n800,
  },
  spacer: {
    height: 18,
  },
  itemWrap: {
    paddingHorizontal: 16,
  },
  mcard: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingTop: 14,
    paddingHorizontal: 14,
    paddingBottom: 12,
    marginBottom: 12,
  },
  mcardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  mcardMain: {
    flex: 1,
    minWidth: 0,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  jobTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.n900,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  subText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.n500,
  },
  acts: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.n100,
  },
  actBtn: {
    flex: 1,
    height: 36,
    borderRadius: radii.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actEdit: {
    backgroundColor: colors.tealTint,
  },
  actEditText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.teal,
  },
  actDel: {
    backgroundColor: colors.dangerTint,
  },
  actDelText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.danger,
  },
  stateWrap: {
    paddingHorizontal: 16,
  },
  footerLoader: {
    paddingVertical: 16,
  },
  fabWrap: {
    position: 'absolute',
    right: 20,
    width: 58,
    height: 58,
    borderRadius: radii.tileLg,
    overflow: 'hidden',
    zIndex: 6,
  },
  fabGrad: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    paddingTop: 10,
    paddingHorizontal: 20,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.n200,
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 18,
    color: colors.n900,
    marginBottom: 12,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: radii.xl,
  },
  typeRowActive: {
    backgroundColor: colors.tealTint,
  },
  typeRowText: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.n800,
  },
  typeRowTextActive: {
    fontFamily: fonts.bold,
    color: colors.teal,
  },
});
