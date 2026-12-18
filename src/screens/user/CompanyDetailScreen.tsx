import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ApiError } from '../../api/client';
import { useCompanyDetail } from '../../api/public';
import { CompanyDetailView } from '../../components/CompanyDetailView';
import { Icon } from '../../components/Icon';
import { DetailSkeleton, ErrorState } from '../../components/States';
import { TealHeader } from '../../components/TealHeader';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { useAppData } from '../../store/AppDataContext';
import { colors, fonts, radii } from '../../theme/tokens';
import { formatCities } from '../../utils/format';
import { PressableScale } from '../../components/motion';

type Props = NativeStackScreenProps<RootStackParamList, 'CompanyDetail'>;

export function CompanyDetailScreen({ route, navigation }: Props) {
  const { companyId } = route.params;
  const { t } = useT();
  const query = useCompanyDetail(companyId);
  const {
    isFavourite,
    toggleCompanyFavourite,
    toggleJobFavourite,
    removeFavourite,
  } = useAppData();

  const is404 = query.error instanceof ApiError && query.error.status === 404;

  useEffect(() => {
    if (is404) {
      removeFavourite('company', companyId);
    }
  }, [is404, companyId, removeFavourite]);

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
              message={t('companyNotAvailable')}
              onRetry={() => navigation.goBack()}
            />
          ) : (
            <ErrorState onRetry={() => query.refetch()} />
          )}
        </View>
      </View>
    );
  }

  const company = query.data;
  const citiesText = formatCities(company.cities);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <CompanyDetailView
        data={{
          _id: company._id,
          name: company.name,
          logo: company.logo,
          email: company.email,
          phone: company.phone,
          mobile: company.mobile,
          website: company.website,
          address: company.address,
          description: company.description,
          videos: company.videos,
          images: company.images,
          documents: company.documents,
          citiesText,
          jobs: company.jobs,
        }}
        isFavourite={isFavourite('company', company._id)}
        onToggleFavourite={() => toggleCompanyFavourite(company)}
        onBack={() => navigation.goBack()}
        onJobPress={jobId => navigation.navigate('JobDetail', { jobId })}
        isJobFavourite={jobId => isFavourite('job', jobId)}
        onToggleJobFavourite={job =>
          toggleJobFavourite({
            _id: job._id,
            title: job.title,
            jobTypes: job.jobTypes,
            applicationEmail: job.applicationEmail || company.email,
            phone: job.phone || company.phone || company.mobile,
            company: {
              _id: company._id,
              name: company.name,
              logo: company.logo,
              cities: company.cities,
              email: company.email,
              phone: company.phone,
              address: company.address,
            },
          })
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
});
