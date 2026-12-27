import { AppError } from '../utils/AppError.js';

const YOUTUBE_VIDEO_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/**
 * Valida e normaliza URLs de vídeos do YouTube nos formatos:
 * - youtube.com/watch?v=VIDEO_ID
 * - youtu.be/VIDEO_ID
 * - youtube.com/shorts/VIDEO_ID
 */
export const youtubeProvider = {
  parseAndValidate(rawUrl) {
    if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
      throw new AppError(
        'A URL do YouTube é obrigatória.',
        400,
        'YOUTUBE_URL_REQUIRED',
      );
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(rawUrl.trim());
    } catch {
      throw new AppError(
        'A URL informada não é uma URL válida.',
        400,
        'INVALID_YOUTUBE_URL',
        { url: rawUrl },
      );
    }

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new AppError(
        'A URL do YouTube deve utilizar protocolo http ou https.',
        400,
        'INVALID_YOUTUBE_URL',
        { url: rawUrl },
      );
    }

    const hostname = parsedUrl.hostname.toLowerCase().replace(/^(www|m)\./, '');
    const pathname = parsedUrl.pathname.replace(/\/+$/, '');
    let videoId = null;

    if (hostname === 'youtu.be') {
      const candidate = pathname.slice(1).split('/')[0];
      if (candidate && pathname.slice(1).indexOf('/') === -1) {
        videoId = candidate;
      }
    } else if (hostname === 'youtube.com') {
      if (pathname === '/watch') {
        videoId = parsedUrl.searchParams.get('v');
      } else if (pathname.startsWith('/shorts/')) {
        const rest = pathname.slice('/shorts/'.length);
        if (rest && !rest.includes('/')) {
          videoId = rest;
        }
      }
    }

    if (!videoId || !YOUTUBE_VIDEO_ID_REGEX.test(videoId)) {
      throw new AppError(
        'URL do YouTube inválida. Use um link no formato youtube.com/watch?v=..., youtu.be/... ou youtube.com/shorts/...',
        400,
        'INVALID_YOUTUBE_URL',
        {
          url: rawUrl,
          supportedFormats: [
            'https://www.youtube.com/watch?v=VIDEO_ID',
            'https://youtu.be/VIDEO_ID',
            'https://www.youtube.com/shorts/VIDEO_ID',
          ],
        },
      );
    }

    return {
      videoId,
      normalizedUrl: `https://www.youtube.com/watch?v=${videoId}`,
      originalUrl: rawUrl.trim(),
    };
  },
};
