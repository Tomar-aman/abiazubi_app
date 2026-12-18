import { Linking } from 'react-native';
import type { Address, City, StoredFile } from '../api/types';
import { MARK_PALETTE } from '../theme/tokens';

/**
 * Formats an address as `street, zip city`, skipping empty parts.
 */
export function formatAddress(address?: Address | null): string {
  if (!address) {
    return '';
  }
  const cityPart = [address.zip?.trim(), address.city?.trim()]
    .filter(Boolean)
    .join(' ');
  return [address.street?.trim(), cityPart].filter(Boolean).join(', ');
}

/**
 * Joins city names with ", ".
 */
export function formatCities(
  cities?: Array<Pick<City, 'name'>> | string[] | null,
): string {
  if (!cities || cities.length === 0) {
    return '';
  }
  return cities
    .map(c => (typeof c === 'string' ? c : c.name))
    .filter(Boolean)
    .join(', ');
}

/**
 * Strips URL scheme for display (e.g. `https://www.example.de` -> `www.example.de`).
 */
export function displayWebsite(url?: string | null): string {
  if (!url) {
    return '';
  }
  return url
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
}

/**
 * Ensures a website URL has `https://` before opening in browser.
 */
export function normalizeWebsiteUrl(url?: string | null): string {
  if (!url) {
    return '';
  }
  const trimmed = url.trim();
  if (!trimmed) {
    return '';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export async function openPhone(phone?: string | null): Promise<void> {
  if (!phone) {
    return;
  }
  const clean = phone.replace(/\s+/g, '');
  if (!clean) {
    return;
  }
  await Linking.openURL(`tel:${clean}`).catch(() => undefined);
}

/**
 * Application e-mail template (German, the same for every e-mail button).
 * Job buttons fill in the job title; company buttons (no job) send an unsolicited application.
 */
export function applicationEmail(opts: {
  jobTitle?: string;
  companyName?: string;
}) {
  const job = opts.jobTitle?.trim();
  const intro = job
    ? `ich bin auf Ihre Stellenanzeige aufmerksam geworden:\n${job}`
    : `ich bin auf Ihr Unternehmen aufmerksam geworden${
        opts.companyName?.trim() ? `:\n${opts.companyName.trim()}` : '.'
      }`;
  const apply = job
    ? 'Hiermit bewerbe ich mich auf die von Ihnen ausgeschriebene Stelle in Ihrem Unternehmen.'
    : 'Hiermit bewerbe ich mich initiativ in Ihrem Unternehmen.';
  const body = [
    'Sehr geehrte/r Herr/Frau ,',
    '',
    intro,
    '',
    `${apply} Nachfolgend übersende ich Ihnen im Anhang meine Bewerbungsunterlagen. Über eine positive Rückmeldung würde ich mich freuen.`,
    '',
    'Für Rückfragen bin ich gerne für Sie erreichbar.',
    '',
    'Mit freundlichen Grüßen,',
    '',
  ].join('\n');
  return { subject: job ? `Bewerbung: ${job}` : 'Initiativbewerbung', body };
}

/**
 * Opens the phone's e-mail app (Gmail, Outlook, … – whatever the user has / picks)
 * with recipient, subject and the application text filled in.
 */
export async function openEmail(
  email?: string | null,
  opts: { jobTitle?: string; companyName?: string } = {},
): Promise<void> {
  if (!email) {
    return;
  }
  const trimmed = email.trim();
  if (!trimmed) {
    return;
  }
  const { subject, body } = applicationEmail(opts);
  // CRLF line breaks: understood by Gmail, Outlook, Samsung Mail and iOS Mail
  const qs = `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    body.replace(/\n/g, '\r\n'),
  )}`;
  await Linking.openURL(`mailto:${trimmed}${qs}`).catch(() => undefined);
}

export async function openWebsite(url?: string | null): Promise<void> {
  const normalized = normalizeWebsiteUrl(url);
  if (!normalized) {
    return;
  }
  await Linking.openURL(normalized).catch(() => undefined);
}

/**
 * Determines file badge label (`PDF` vs `Word`) from mimeType/name.
 */
export function getDocumentKind(
  file: Pick<StoredFile, 'mimeType' | 'name'>,
): 'pdf' | 'word' {
  const mime = file.mimeType?.toLowerCase() || '';
  const name = file.name?.toLowerCase() || '';
  if (mime === 'application/pdf' || name.endsWith('.pdf')) {
    return 'pdf';
  }
  return 'word';
}

/**
 * Generates up to 2 uppercase initials from a company name.
 */
export function getCompanyInitials(name?: string | null): string {
  if (!name) {
    return 'UR';
  }
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(w => /^[A-Za-z0-9ÄÖÜäöüß]/.test(w));
  if (parts.length === 0) {
    return 'UR';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function getMarkColor(seed?: string | null): string {
  if (!seed) {
    return MARK_PALETTE[0];
  }
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = Math.abs(hash * 31 + seed.charCodeAt(i)) % 1000000007;
  }
  return MARK_PALETTE[hash % MARK_PALETTE.length];
}

/**
 * Strips HTML tags and decodes common entities to count plain-text characters
 * for the 2000-char limit in screens 14 & 18.
 */
export function htmlToPlainText(html?: string | null): string {
  if (!html) {
    return '';
  }
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h3|h4)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isYouTubeUrl(url: string): boolean {
  const trimmed = url.trim();
  return /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/)|youtu\.be\/)[\w-]+/i.test(
    trimmed,
  );
}

export function extractYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?.*v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i,
  );
  return match ? match[1] : null;
}
