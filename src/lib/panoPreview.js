function normalizeHex(color) {
  const value = String(color || '').trim();
  const short = /^#([0-9a-f]{3})$/i.exec(value);
  if (short) return `#${short[1].split('').map(char => char + char).join('')}`;
  return /^#[0-9a-f]{6}$/i.test(value) ? value : null;
}

function relativeLuminance(color) {
  const hex = normalizeHex(color);
  if (!hex) return null;
  const channels = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
  const [r, g, b] = channels.map(value => value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(foreground, background) {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  if (first === null || second === null) return null;
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getPanoPreviewWarnings(form, resolution) {
  const warnings = [];
  const schoolName = String(form?.school_name || '').trim();
  const subtitle = String(form?.header_subtitle || '').trim();
  const height = Number(resolution?.height) || 1080;
  const resolutionScale = Math.min((Number(resolution?.width) || 1920) / 1920, height / 1080);
  const footerHeight = ((Number(form?.marquee_padding_y) || 12) * 2 + (Number(form?.marquee_font_size) || 22) * 1.25) * resolutionScale;
  const footerRatio = footerHeight / height;
  const contrast = getContrastRatio(form?.marquee_text_color || '#ffffff', form?.marquee_bg_color || '#1e3a5f');

  if (schoolName.length > 54) warnings.push({ id: 'school-name', level: 'warning', text: 'Okul adı uzun; header içinde iki satıra geçebilir.' });
  if (subtitle.length > 72) warnings.push({ id: 'subtitle', level: 'warning', text: 'Başlık altı yazı uzun; küçük ekranlarda sıkışabilir.' });
  if (footerRatio > 0.09) warnings.push({ id: 'footer-height', level: 'warning', text: 'Kayan şerit yüksekliği widget alanını belirgin biçimde daraltıyor.' });
  if (contrast !== null && contrast < 4.5) warnings.push({ id: 'contrast', level: 'warning', text: 'Kayan şeritte yazı ve arka plan kontrastı düşük.' });

  return warnings;
}
