import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ApiError } from '../../api/client';
import { useJobDetail } from '../../api/public';
import { Button } from '../../components/Button';
import { BottomActionBar } from '../../components/FormComponents';
import { Icon } from '../../components/Icon';
import { JobDetailView } from '../../components/JobDetailView';
import { DetailSkeleton, ErrorState } from '../../components/States';
import { TealHeader } from '../../components/TealHeader';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { useAppData } from '../../store/AppDataContext';
import { colors, fonts, radii } from '../../theme/tokens';
import { formatCities, openEmail } from '../../utils/format';
import { PressableScale } from '../../components/motion';

type Props = NativeStackScreenProps<RootStackParamList, 'JobDetail'>;

export function JobDetailScreen({ route, navigation }: Props) {
  const { jobId } = route.params;
  const { t } = useT();
  const query = useJobDetail(jobId);
  const { isFavourite, toggleJobFavourite, removeFavourite } = useAppData();

  const is404 = query.error instanceof ApiError && query.error.status === 404;

  useEffect(() => {
    if (is404) {
      removeFavourite('job', jobId);
    }
  }, [is404, jobId, removeFavourite]);

  if (query.isLoading) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" />
        <TealHeader paddingBottom={70}>
          <PressableScale
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Icon name="back" size={18} color={colors.white} />
            <Text style={styles.backText}>{t('back')}</Text>
          </PressableScale>
        </TealHeader>
        <DetailSkeleton />
      </View>
    );
  }

  if (query.isError || !query.data) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" />
        <TealHeader paddingBottom={40}>
          <PressableScale
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Icon name="back" size={18} color={colors.white} />
            <Text style={styles.backText}>{t('back')}</Text>
          </PressableScale>
        </TealHeader>
        <View style={styles.errorWrap}>
          {is404 ? (
            <ErrorState
              message={t('jobNotAvailable')}
              onRetry={() => navigation.goBack()}
            />
          ) : (
            <ErrorState onRetry={() => query.refetch()} />
          )}
        </View>
      </View>
    );
  }

  const job = query.data;
  const applyEmail = job.applicationEmail || job.company?.email || '';
  const contactPhone =
    job.phone || job.company?.phone || job.company?.mobile || '';
  const contactWebsite = job.website || job.company?.website || '';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <JobDetailView
        data={{
          _id: job._id,
          title: job.title,
          jobTypes: job.jobTypes,
          description: job.description || '',
          images: job.images,
          documents: job.documents,
          contactEmail: applyEmail,
          contactPhone,
          contactWebsite,
          companyId: job.company?._id || '',
          companyName: job.company?.name || '',
          companyLogo: job.company?.logo ?? null,
          companyAddress: job.company?.address ?? {
            street: '',
            zip: '',
            city: '',
          },
          companyCitiesText: formatCities(job.company?.cities),
        }}
        isFavourite={isFavourite('job', job._id)}
        onToggleFavourite={() => toggleJobFavourite(job)}
        onBack={() => navigation.goBack()}
        onOpenCompany={
          job.company?._id
            ? () =>
                navigation.navigate('CompanyDetail', {
                  companyId: job.company._id,
                })
            : undefined
        }
        bottomBar={
          applyEmail ? (
            <BottomActionBar>
              <Button
                label={t('applyNow')}
                variant="primary"
                onPress={() => openEmail(applyEmail, { jobTitle: job.title })}
                rightIcon={<Icon name="arrow" size={20} color={colors.white} />}
                style={styles.applyBtn}
                textStyle={styles.applyBtnText}
              />
            </BottomActionBar>
          ) : null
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
  },
  backText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.white,
  },
  errorWrap: {
    padding: 16,
  },
  applyBtn: {
    flex: 1,
  },
  applyBtnText: {
    fontSize: 15,
  },
});
