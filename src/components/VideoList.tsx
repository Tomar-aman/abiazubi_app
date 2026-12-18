import React from 'react';
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useYouTubeMeta } from '../api/youtube';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { normalizeWebsiteUrl } from '../utils/format';
import { Icon } from './Icon';
import { PressableScale } from './motion';

function VideoCard({ url }: { url: string }) {
  const { data } = useYouTubeMeta(url);
  const title = data?.title || 'YouTube Video';
  const thumb = data?.thumbnailUrl || '';

  return (
    <PressableScale
      onPress={() => {
        const target = normalizeWebsiteUrl(url);
        if (target) {
          Linking.openURL(target).catch(() => undefined);
        }
      }}
      style={({ pressed }) => [
        styles.video,
        shadows.card,
        pressed && { opacity: 0.9 },
      ]}
    >
      <LinearGradient
        colors={[colors.n800, colors.n900]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {thumb ? (
        <Image
          source={{ uri: thumb }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      ) : null}
      <View style={styles.scrim} />
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>
      <View style={styles.playBtn}>
        <Icon name="play" size={26} color={colors.white} />
      </View>
      <View style={styles.cap}>
        <Text style={styles.capText}>▶ YouTube</Text>
      </View>
    </PressableScale>
  );
}

export function VideoList({ videos }: { videos: string[] }) {
  if (!videos || videos.length === 0) {
    return null;
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      {videos.map((url, idx) => (
        <VideoCard key={`${url}-${idx}`} url={url} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: 12,
    paddingRight: 16,
  },
  video: {
    width: 300,
    aspectRatio: 16 / 9,
    borderRadius: radii.xxl,
    overflow: 'hidden',
    position: 'relative',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(26, 32, 44, 0.35)',
  },
  title: {
    position: 'absolute',
    left: 12,
    top: 10,
    right: 12,
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.white,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  playBtn: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -30,
    marginTop: -21,
    width: 60,
    height: 42,
    borderRadius: radii.xl,
    backgroundColor: colors.youtubeRed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cap: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  capText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.white,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});
