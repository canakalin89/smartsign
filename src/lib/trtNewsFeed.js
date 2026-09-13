import { recordHealthSuccess } from './healthStatus.js';

export const TRT_EGITIM_RSS = 'https://www.trthaber.com/egitim_articles.rss';
export const NEWS_MAX_AGE_DAYS = 7;

const NEWS_MAX_ITEMS = 12;
const DAY_MS = 24 * 60 * 60 * 1000;

const NEWS_ENDPOINTS = [
  '/api/trt-egitim-news',
  '/.netlify/functions/trt-egitim-news',
  TRT_EGITIM_RSS,
];

function textFrom(node, tagName) {
  return node.querySelector(tagName)?.textContent?.trim() || '';
}

function extractImageUrl(item) {
  const enclosure = item.querySelector('enclosure');
  if (enclosure) {
    const type = enclosure.getAttribute('type') || '';
    const url = enclosure.getAttribute('url');
    if (url && (type.startsWith('image/') || !type)) return url;
  }

  const mediaThumb = item.getElementsByTagNameNS('*', 'thumbnail')[0];
  if (mediaThumb) {
    const url = mediaThumb.getAttribute('url');
    if (url) return url;
  }

  const mediaContents = item.getElementsByTagNameNS('*', 'content');
  for (const mediaContent of mediaContents) {
    const medium = mediaContent.getAttribute('medium') || '';
    const type = mediaContent.getAttribute('type') || '';
    const url = mediaContent.getAttribute('url');
    if (url && (medium === 'image' || type.startsWith('image/'))) return url;
  }

  const feedImage = item.getElementsByTagNameNS('*', 'image')[0];
  if (feedImage) {
    const href = feedImage.getAttribute('href') || feedImage.getAttribute('url');
    if (href) return href;
  }

  const htmlText = textFrom(item, 'description') ||
    item.getElementsByTagNameNS('*', 'encoded')[0]?.textContent || '';
  const imgMatch = htmlText.match(/<img[^>]+src=["']([^"']+)["']/i);
  return imgMatch?.[1] || null;
}

function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstSentence(text) {
  if (!text) return '';
  const match = text.match(/^[\s\S]*?[.!?…](?=\s|$|["'»”])/);
  return (match ? match[0] : text)
    .replace(/\s*(Yazının devamı.*|Devamı.*|Daha fazlası.*|Habere göre.*)$/i, '')
    .trim();
}

export function isRecentNewsDate(value, now = Date.now()) {
  const publishedAt = new Date(value).getTime();
  if (!Number.isFinite(publishedAt)) return false;

  const age = now - publishedAt;
  return age >= 0 && age <= NEWS_MAX_AGE_DAYS * DAY_MS;
}

function parseRss(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('RSS okunamadı');

  return Array.from(doc.querySelectorAll('item'))
    .map((item, index) => ({
      id: textFrom(item, 'guid') || textFrom(item, 'link') || `news-${index}`,
      title: textFrom(item, 'title'),
      summary: firstSentence(stripHtml(textFrom(item, 'description'))),
      image: extractImageUrl(item),
      publishedAt: textFrom(item, 'pubDate'),
    }))
    .filter(item => item.title && isRecentNewsDate(item.publishedAt))
    .slice(0, NEWS_MAX_ITEMS);
}

export async function fetchTrtEducationNews() {
  let lastError = null;
  for (const endpoint of NEWS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        headers: { Accept: 'application/rss+xml, application/xml, text/xml' },
        cache: 'no-store',
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const news = parseRss(await response.text());
      if (news.length > 0) recordHealthSuccess('news');
      return news;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Haberler alınamadı');
}
