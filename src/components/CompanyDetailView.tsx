import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { CompanyJobSummary, StoredFile, Address } from '../api/types';
import { useT } from '../i18n';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import {
  displayWebsite,
  formatAddress,
  openEmail,
  openPhone,
  openWebsite,
} from '../utils/format';
import { FavHeart } from './Chip';
import { CompanyLogo } from './CompanyLogo';
import { ContactRow } from './ContactRow';
import { DocumentList } from './DocumentList';
import { GalleryGrid } from './GalleryGrid';
import { Icon } from './Icon';
import { JobCard } from './JobCard';
import { RichTextView } from './RichTextView';
import { TealHeader } from './TealHeader';
import { VideoList } from './VideoList';
import { PressableScale } from './motion';

export interface CompanyDetailViewData {
  _id: string;
  name: string;
  logo: StoredFile | null;
  email: string;
  phone: string;
  mobile: string;
  website: string;
  address: Address;
  description: string;
  videos: string[];
  images: StoredFile[];
  documents: StoredFile[];
  citiesText: string;
  jobs: CompanyJobSummary[];
}

interface CompanyDetailViewProps {
  data: CompanyDetailViewData;
  isPreview?: boolean;
  isFavourite?: boolean;
  onToggleFavourite?: () => void;
  onBack: () => void;
  onJobPress?: (jobId: string) => void;
  isJobFavourite?: (jobId: string) => boolean;
  onToggleJobFavourite?: (job: CompanyJobSummary) => void;
}

export function CompanyDetailView({
  data,
  isPreview = false,
  isFavourite = false,
  onToggleFavourite,
  onBack,
  onJobPress,
  isJobFavourite,
  onToggleJobFavourite,
}: CompanyDetailViewProps) {
  const { t } = useT();
  const addressText = formatAddress(data.address);
  const hasContact =
    Boolean(data.email?.trim()) ||
    Boolean(data.phone?.trim()) ||
    Boolean(data.mobile?.trim()) ||
    Boolean(data.website?.trim()) ||
    Boolean(addressText);

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TealHeader paddingBottom={70} contentStyle={styles.headRow}>
          <PressableScale
            onPress={onBack}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.backBtn,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Icon
              name={isPreview ? 'visibility' : 'back'}
              size={18}
              color={colors.white}
            />
            <Text style={styles.backText}>
              {isPreview ? t('preview') : t('back')}
            </Text>
          </PressableScale>

          {isPreview ? (
            <PressableScale
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel={t('close')}
              style={styles.glassCircle}
            >
              <Icon name="close" size={20} color={colors.white} />
            </PressableScale>
          ) : (
            <FavHeart
              active={isFavourite}
              onPress={() => onToggleFavourite?.()}
              glass
              accessibilityLabel={data.name}
            />
          )}
        </TealHeader>

        <View style={[styles.detailCard, shadows.float]}>
          <View style={styles.detailTop}>
            <CompanyLogo
              name={data.name}
              logoUrl={data.logo?.url}
              size={72}
              radius={10}
              borderless
              style={shadows.logoDetail}
            />
            <View style={styles.detailTitleCol}>
              <Text style={styles.companyName} numberOfLines={2}>
                {data.name}
              </Text>
              {/* the cities; the full address is in the contact box */}
              {data.citiesText ? (
                <View style={styles.addrRow}>
                  <Icon name="location" size={16} color={colors.teal} />
                  <Text style={styles.addrText}>{data.citiesText}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.content}>
          {hasContact ? (
            <>
              <Text style={styles.sec}>{t('contact')}</Text>
              <View style={[styles.card, shadows.card]}>
                {data.email?.trim() ? (
                  <ContactRow
                    icon="email"
                    label={t('email')}
                    value={data.email}
                    onPress={() =>
                      openEmail(data.email, { companyName: data.name })
                    }
                  />
                ) : null}
                {data.phone?.trim() ? (
                  <ContactRow
                    icon="phone"
                    label={t('phone')}
                    value={data.phone}
                    onPress={() => openPhone(data.phone)}
                  />
                ) : null}
                {data.mobile?.trim() ? (
                  <ContactRow
                    icon="phone"
                    label={t('mobile')}
                    value={data.mobile}
                    onPress={() => openPhone(data.mobile)}
                  />
                ) : null}
                {data.website?.trim() ? (
                  <ContactRow
                    icon="web"
                    label={t('website')}
                    value={displayWebsite(data.website)}
                    onPress={() => openWebsite(data.website)}
                  />
                ) : null}
                {addressText ? (
                  <ContactRow
                    icon="location"
                    label={t('address')}
                    value={addressText}
                  />
                ) : null}
              </View>
            </>
          ) : null}

          {data.description?.trim() ? (
            <>
              <Text style={styles.sec}>{t('aboutUs')}</Text>
              <RichTextView html={data.description} />
            </>
          ) : null}

          {data.videos && data.videos.length > 0 ? (
            <>
              <View style={styles.secRow}>
                <Text style={styles.secNoMargin}>{t('videos')}</Text>
                <Text style={styles.secCount}>
                  {data.videos.length === 1
                    ? t('videoCountSingular')
                    : t('videoCountPlural', { count: data.videos.length })}
                </Text>
              </View>
              <VideoList videos={data.videos} />
            </>
          ) : null}

          {data.images && data.images.length > 0 ? (
            <>
              <View style={styles.secRow}>
                <Text style={styles.secNoMargin}>{t('gallery')}</Text>
                <Text style={styles.secCount}>
                  {data.images.length === 1
                    ? t('imageCountSingular')
                    : t('imageCountPlural', { count: data.images.length })}
                </Text>
              </View>
              <GalleryGrid images={data.images} />
            </>
          ) : null}

          {data.documents && data.documents.length > 0 ? (
            <>
              <View style={styles.secRow}>
                <Text style={styles.secNoMargin}>{t('documents')}</Text>
                <Text style={styles.secCount}>
                  {data.documents.length === 1
                    ? t('fileCountSingular')
                    : t('fileCountPlural', { count: data.documents.length })}
                </Text>
              </View>
              <DocumentList documents={data.documents} />
            </>
          ) : null}

          {data.jobs && data.jobs.length > 0 ? (
            <>
              <Text style={styles.secJobs}>{t('openPositions')}</Text>
              {data.jobs.map(job => (
                <JobCard
                  key={job._id}
                  title={job.title}
                  jobTypeLabel={job.jobTypes?.[0]?.name}
                  chipVariant="neutral"
                  showLogo={false}
                  citiesText={data.citiesText}
                  phone={job.phone || data.phone || data.mobile}
                  email={job.applicationEmail || data.email}
                  isFavourite={isJobFavourite ? isJobFavourite(job._id) : false}
                  onToggleFavourite={() => onToggleJobFavourite?.(job)}
                  onPress={() => onJobPress?.(job._id)}
                />
              ))}
            </>
          ) : null}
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  headRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.glassSubtle,
    paddingVertical: 7,
    paddingRight: 14,
    paddingLeft: 10,
    borderRadius: radii.md,
    minHeight: 36,
  },
  backText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.white,
  },
  glassCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailCard: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    marginTop: -48,
    marginHorizontal: 16,
    padding: 18,
  },
  detailTop: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  detailTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  companyName: {
    fontFamily: fonts.extraBold,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.2,
    color: colors.n900,
  },
  addrRow: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'flex-start',
    marginTop: 6,
  },
  addrText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.n700,
  },
  content: {
    paddingHorizontal: 16,
  },
  sec: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.n800,
    marginTop: 24,
    marginBottom: 12,
  },
  secRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 12,
  },
  secNoMargin: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.n800,
  },
  secCount: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.n500,
  },
  secJobs: {
    fontFamily: fonts.extraBold,
    fontSize: 19,
    color: colors.n900,
    marginTop: 24,
    marginBottom: 12,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
});
