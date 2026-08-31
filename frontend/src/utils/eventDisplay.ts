import type { Event } from '../types';

export function getEventName(event: Partial<Event> & { name?: string; title?: string }): string {
  return event.name || event.title || 'Evento';
}

function sanitizeImageUrl(value?: string): string | null {
  if (!value) return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.includes('google.com/url') || trimmed.includes('source=web')) {
    return null;
  }

  const normalized = trimmed.replace(/\s+/g, '');
  if (!/^https?:\/\//i.test(normalized) && !normalized.startsWith('data:image/')) {
    return null;
  }

  return normalized;
}

export function getEventImageUrl(
  event: Partial<Event> & { imageUrl?: string; images?: Array<{ url?: string; order?: number }> }
): string {
  const images = [...(event.images ?? [])]
    .map((image) => ({ ...image, url: sanitizeImageUrl(image?.url) }))
    .filter((image) => Boolean(image?.url))
    .sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));

  return images[0]?.url || sanitizeImageUrl(event.imageUrl) || '/placeholder.svg';
}

export function formatCurrencyCOP(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function isVideoUrl(url: string): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  return lower.includes('.mp4') || lower.includes('.webm') || lower.includes('.mov') || lower.includes('video');
}

export function getEventMediaItems(event: Partial<Event> & { images?: Array<{ url?: string; order?: number }> }) {
  const urls = [...(event.images ?? [])]
    .map((image) => ({ ...image, url: sanitizeImageUrl(image?.url) }))
    .filter((image) => Boolean(image?.url))
    .sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0))
    .map((image) => image.url as string);

  return urls.length > 0 ? urls : [getEventImageUrl(event)];
}
