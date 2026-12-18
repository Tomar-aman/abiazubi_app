import { useQuery } from '@tanstack/react-query';
import { extractYouTubeId } from '../utils/format';

export interface YouTubeMeta {
  title: string;
  thumbnailUrl: string;
}

async function fetchYouTubeOEmbed(url: string): Promise<YouTubeMeta> {
  const videoId = extractYouTubeId(url);
  const fallbackThumb = videoId
    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    : '';

  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        url,
      )}&format=json`,
      { headers: { Accept: 'application/json' } },
    );
    if (!res.ok) {
      return { title: 'YouTube Video', thumbnailUrl: fallbackThumb };
    }
    const data = (await res.json()) as {
      title?: string;
      thumbnail_url?: string;
    };
    return {
      title: data.title || 'YouTube Video',
      thumbnailUrl: data.thumbnail_url || fallbackThumb,
    };
  } catch {
    return { title: 'YouTube Video', thumbnailUrl: fallbackThumb };
  }
}

export function useYouTubeMeta(url: string) {
  return useQuery({
    queryKey: ['youtube-oembed', url],
    queryFn: () => fetchYouTubeOEmbed(url),
    staleTime: 24 * 60 * 60 * 1000,
    enabled: Boolean(url),
  });
}
