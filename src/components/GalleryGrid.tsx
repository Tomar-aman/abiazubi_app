import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { StoredFile } from '../api/types';
import { resolveMediaUrl } from '../config/env';
import { colors, fonts, radii } from '../theme/tokens';
import { Icon } from './Icon';
import { PressableScale } from './motion';

interface ImageViewerModalProps {
  visible: boolean;
  images: StoredFile[];
  initialIndex: number;
  onClose: () => void;
}

export function ImageViewerModal({
  visible,
  images,
  initialIndex,
  onClose,
}: ImageViewerModalProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = Dimensions.get('window');
  const [index, setIndex] = useState(initialIndex);
  const listRef = useRef<FlatList<StoredFile>>(null);

  React.useEffect(() => {
    if (visible) {
      setIndex(initialIndex);
      setTimeout(() => {
        listRef.current?.scrollToIndex({
          index: initialIndex,
          animated: false,
        });
      }, 10);
    }
  }, [visible, initialIndex]);

  if (!visible || images.length === 0) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <StatusBar barStyle="light-content" />
      <View style={styles.backdrop}>
        <View
          style={[styles.topBar, { paddingTop: Math.max(insets.top, 14) + 6 }]}
        >
          <Text style={styles.counter}>
            {index + 1} / {images.length}
          </Text>
          <PressableScale
            onPress={onClose}
            hitSlop={10}
            accessibilityRole="button"
            style={styles.closeBtn}
          >
            <Icon name="close" size={22} color={colors.white} />
          </PressableScale>
        </View>

        <FlatList
          ref={listRef}
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, idx) => `${item.url}-${idx}`}
          getItemLayout={(_, idx) => ({
            length: width,
            offset: width * idx,
            index: idx,
          })}
          onMomentumScrollEnd={e => {
            const next = Math.round(e.nativeEvent.contentOffset.x / width);
            setIndex(Math.max(0, Math.min(images.length - 1, next)));
          }}
          renderItem={({ item }) => (
            <View style={[styles.viewerSlide, { width, height: height - 120 }]}>
              <Image
                source={{ uri: resolveMediaUrl(item.url) }}
                style={{ width, height: height * 0.72 }}
                resizeMode="contain"
              />
            </View>
          )}
        />
      </View>
    </Modal>
  );
}

interface GalleryGridProps {
  images: StoredFile[];
}

export function GalleryGrid({ images }: GalleryGridProps) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  if (!images || images.length === 0) {
    return null;
  }

  const hasHero = images.length >= 5 || images.length === 1;
  const heroImage = hasHero ? images[0] : null;
  const gridImages = hasHero ? images.slice(1, 5) : images.slice(0, 4);
  const extraCount = images.length > 5 ? images.length - 5 : 0;

  return (
    <>
      <View style={styles.container}>
        {heroImage ? (
          <PressableScale
            onPress={() => setViewerIndex(0)}
            style={({ pressed }) => [styles.hero, pressed && { opacity: 0.9 }]}
          >
            <Image
              source={{ uri: resolveMediaUrl(heroImage.url) }}
              style={styles.fill}
              resizeMode="cover"
            />
          </PressableScale>
        ) : null}

        {gridImages.length > 0 ? (
          <View style={styles.grid}>
            {gridImages.map((img, idx) => {
              const actualIndex = hasHero ? idx + 1 : idx;
              const isLastWithMore =
                idx === gridImages.length - 1 && extraCount > 0;
              return (
                <PressableScale
                  key={`${img.url}-${actualIndex}`}
                  onPress={() => setViewerIndex(actualIndex)}
                  style={({ pressed }) => [
                    styles.tile,
                    pressed && { opacity: 0.9 },
                  ]}
                >
                  <Image
                    source={{ uri: resolveMediaUrl(img.url) }}
                    style={styles.fill}
                    resizeMode="cover"
                  />
                  {isLastWithMore ? (
                    <View style={styles.moreOverlay}>
                      <Text style={styles.moreText}>+{extraCount}</Text>
                    </View>
                  ) : null}
                </PressableScale>
              );
            })}
          </View>
        ) : null}
      </View>

      <ImageViewerModal
        visible={viewerIndex !== null}
        images={images}
        initialIndex={viewerIndex ?? 0}
        onClose={() => setViewerIndex(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  hero: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.n200,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tile: {
    width: '48.8%',
    aspectRatio: 4 / 3,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.n200,
    position: 'relative',
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  moreOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.white,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
  },
  viewerSlide: {
    justifyContent: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  counter: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.white,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
